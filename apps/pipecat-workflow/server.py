import asyncio
import json
import os
import re
from contextlib import asynccontextmanager

import httpx
from dotenv import load_dotenv
from fastapi import BackgroundTasks, FastAPI, HTTPException, Request
from bot import bot
from livekit import api
from loguru import logger
from src.utils.call_status import report_call_status

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # MY_NEW_BRAND: LiveKit administration fails closed without owner-generated runtime credentials.
    for required_name in ("LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"):
        if not os.getenv(required_name, "").strip():
            raise RuntimeError(f"{required_name} is required and must not be blank")
    lkapi = api.LiveKitAPI()

    raw_numbers = [
        n.strip() for n in os.getenv("PHONE_NUMBERS", "").split(",") if n.strip()
    ]
    allow_all_inbound = os.getenv("ALLOW_ALL_INBOUND_SIP", "").lower() in {
        "1",
        "true",
        "yes",
    }
    if allow_all_inbound:
        numbers = []
        allowed_addresses = ["0.0.0.0/0", "::/0"]
    else:
        numbers = raw_numbers
        allowed_addresses = []
    allowed_numbers = []
    trunk_name = "Inbound Trunk"
    rule_name = "Inbound Rule"

    try:
        existing_trunks = await lkapi.sip.list_sip_inbound_trunk(
            api.ListSIPInboundTrunkRequest()
        )
        for trunk in existing_trunks.items:
            if trunk.name == trunk_name:
                await lkapi.sip.delete_sip_trunk(
                    api.DeleteSIPTrunkRequest(sip_trunk_id=trunk.sip_trunk_id)
                )

        existing_rules = await lkapi.sip.list_sip_dispatch_rule(
            api.ListSIPDispatchRuleRequest()
        )
        for rule in existing_rules.items:
            if rule.name == rule_name:
                await lkapi.sip.delete_sip_dispatch_rule(
                    api.DeleteSIPDispatchRuleRequest(
                        sip_dispatch_rule_id=rule.sip_dispatch_rule_id
                    )
                )

        headers_to_attributes = {
            "To": "sip.to",
            "P-Called-Party-ID": "sip.called",
            "Diversion": "sip.diversion",
        }
        request = api.CreateSIPInboundTrunkRequest(
            trunk=api.SIPInboundTrunkInfo(
                name=trunk_name,
                numbers=numbers,
                allowed_addresses=allowed_addresses,
                allowed_numbers=allowed_numbers,
                krisp_enabled=True,
                headers_to_attributes=headers_to_attributes,
            )
        )
        trunk = await lkapi.sip.create_sip_inbound_trunk(request)
        request = api.CreateSIPDispatchRuleRequest(
            dispatch_rule=api.SIPDispatchRuleInfo(
                name=rule_name,
                trunk_ids=[trunk.sip_trunk_id],
                rule=api.SIPDispatchRule(
                    dispatch_rule_individual=api.SIPDispatchRuleIndividual(
                        room_prefix="call-",
                    )
                ),
            )
        )
        await lkapi.sip.create_sip_dispatch_rule(request)

    except Exception as e:
        logger.error(f"Error during SIP setup: {e}")

    yield

    await lkapi.aclose()


app = FastAPI(lifespan=lifespan)

verifier = api.TokenVerifier()
webhook_receiver = api.WebhookReceiver(verifier)


def _extract_inbound_did(attrs: dict) -> str | None:
    candidates = [
        attrs.get("sip.trunkPhoneNumber"),
        attrs.get("sip.to"),
        attrs.get("sip.called"),
        attrs.get("sip.diversion"),
        attrs.get("sip.requestURI"),
        attrs.get("sip.uri"),
    ]
    for value in candidates:
        if not value:
            continue
        value = value.strip()
        if re.fullmatch(r"\+?\d+", value):
            return value
        match = re.search(r"(?:sip:|tel:)(\+?\d+)", value)
        if match:
            return match.group(1)
    return None


async def _handle_livekit_webhook(
    request: Request, background_tasks: BackgroundTasks
) -> dict:
    body_bytes = await request.body()
    auth_header = request.headers.get("Authorization")

    if not auth_header:
        raise HTTPException(401, "Missing Authorization header")

    try:
        event = webhook_receiver.receive(body_bytes.decode(), auth_header)
    except Exception as e:
        logger.warning("Invalid webhook", exc_info=e)
        raise HTTPException(401, f"Invalid webhook: {e}")

    if event.event in {
        "participant_left",
        "participant_disconnected",
        "track_unsubscribed",
        "track_unpublished",
    }:
        participant = getattr(event, "participant", None)
        track = getattr(event, "track", None)
        attrs = getattr(participant, "attributes", None)
        logger.info(
            "LiveKit disconnect event={} room={} participant={} kind={} sid={} reason={} attrs={} track_sid={} track_kind={}",
            event.event,
            getattr(event.room, "name", None),
            getattr(participant, "identity", None),
            getattr(participant, "kind", None),
            getattr(participant, "sid", None),
            getattr(participant, "disconnect_reason", None),
            attrs,
            getattr(track, "sid", None),
            getattr(track, "kind", None),
        )
        async with api.LiveKitAPI() as lkapi:
            try:
                rooms = await lkapi.room.list_rooms(
                    api.ListRoomsRequest(names=[event.room.name])
                )
                if len(rooms.rooms) == 0:
                    return {"status": "room_not_found"}

                # This is a backup in case the bot is killed before it can report the call completion itself. If the bot is still running, it will have already reported the call as completed, so this will be a no-op.
                call_id = _call_id_from_room(rooms.rooms[0])
                if call_id:
                    logger.info("Reporting call completed: call_id={}", call_id)
                    await report_call_status(call_id, "completed")

                participants = await lkapi.room.list_participants(
                    api.ListParticipantsRequest(room=event.room.name)
                )
                if len(participants.participants) == 1:
                    await lkapi.room.delete_room(
                        api.DeleteRoomRequest(room=event.room.name)
                    )
            except Exception as e:
                # Room may have been deleted already by the bot or a prior webhook
                logger.warning("Webhook room cleanup skipped (room gone?): {}", e)
                return {"status": "ok"}

    if (
        event.event == "participant_joined"
        and event.participant.kind == event.participant.Kind.SIP
    ):
        attrs = event.participant.attributes or {}

        inboundchannel = attrs.get("sip.trunkID")
        inboundcaller = attrs.get("sip.phoneNumber")

        if event.participant.identity == "human-agent":
            logger.info("Ignoring human agent join event")
            return

        if event.participant.identity == "outbound_call":
            logger.info(
                "Skipping outbound_call participant join — bot started by /outbound/call"
            )
            return

        inbounddid = _extract_inbound_did(attrs)

        if not inbounddid:
            logger.error("Missing inbound DID; attrs={}", attrs)
            raise HTTPException(400, "Missing inbound DID")

        url = f"{os.getenv('SYSTEM_API_BASE_URL')}/api/v1/dids/number/{inbounddid}"

        # MY_NEW_BRAND: Internal API calls use the required owner-supplied INTERNAL_ACCESS_TOKEN.
        internal_token = os.getenv("INTERNAL_ACCESS_TOKEN", "").strip()
        if not internal_token:
            raise HTTPException(503, "INTERNAL_ACCESS_TOKEN is required")
        headers = {"Authorization": internal_token}

        params = dict(
            inboundchannel=inboundchannel,
            inboundcaller=inboundcaller,
            inbounddid=inbounddid,
            room_name=event.room.name,
        )

        try:
            async with httpx.AsyncClient(timeout=5) as client:
                logger.info(f"Calling system API: {url}")
                resp = await client.get(url, params=params, headers=headers)
        except httpx.RequestError as ex:
            logger.error("API call failed", exc_info=ex)
            raise HTTPException(500, "Failed to call system API")

        if resp.is_success:
            response = resp.json()
            data = response.get("data", {})
            call_id = data.get("callID", None)

            if call_id:
                background_tasks.add_task(start_bot_process, event.room.name, call_id)
        else:
            body_preview = resp.text[:500] if resp.text else ""
            logger.error(
                "System API returned non-success status {}; body={}",
                resp.status_code,
                body_preview,
            )

    return {"status": "ok"}


@app.post("/livekit/webhook")
async def livekit_webhook(request: Request, background_tasks: BackgroundTasks):
    return await _handle_livekit_webhook(request, background_tasks)


# Allow webhook calls that keep the /pipecat prefix (Ingress forwards without rewrite)
@app.post("/pipecat/livekit/webhook")
async def livekit_webhook_prefixed(request: Request, background_tasks: BackgroundTasks):
    return await _handle_livekit_webhook(request, background_tasks)


def _call_id_from_room(room) -> str | None:
    metadata = getattr(room, "metadata", "") or ""
    if not metadata:
        return None
    try:
        return json.loads(metadata).get("call_id")
    except (json.JSONDecodeError, AttributeError):
        return None


async def _remember_room_call(room_name: str, call_id: str) -> None:
    if not room_name or not call_id:
        return
    try:
        async with api.LiveKitAPI() as lkapi:
            await lkapi.room.update_room_metadata(
                api.UpdateRoomMetadataRequest(
                    room=room_name, metadata=json.dumps({"call_id": call_id})
                )
            )
    except Exception as ex:
        logger.warning(
            "Failed to store call_id in room metadata room={} call_id={}: {}",
            room_name,
            call_id,
            ex,
        )


async def start_bot_process(room_name: str, call_id: str):
    logger.info("Starting bot task: room={} call_id={}", room_name, call_id)
    await _remember_room_call(room_name, call_id)
    asyncio.create_task(bot(room_name, call_id))


async def _delete_room(room_name: str) -> None:
    try:
        async with api.LiveKitAPI() as lkapi:
            await lkapi.room.delete_room(api.DeleteRoomRequest(room=room_name))
        logger.info("Deleted room after outbound cleanup: room={}", room_name)
    except Exception as ex:
        logger.warning("Failed to delete room room={}: {}", room_name, ex)


async def dial_outbound_call(
    room_name: str, call_id: str, to_number: str, from_number: str, sip_trunk_id: str
) -> None:
    logger.info(
        "Dialing outbound SIP: room={} to={} from={} trunk={}",
        room_name,
        to_number,
        from_number,
        sip_trunk_id,
    )
    # Step 1: Dial immediately, non-blocking.
    try:
        async with api.LiveKitAPI() as lkapi:
            await lkapi.sip.create_sip_participant(
                api.CreateSIPParticipantRequest(
                    room_name=room_name,
                    sip_call_to=to_number,
                    sip_number=from_number,
                    sip_trunk_id=sip_trunk_id,
                    participant_identity="outbound_call",
                    participant_name="Outbound Call",
                    wait_until_answered=False,
                    krisp_enabled=True,
                    play_dialtone=True,
                )
            )
        logger.info("Outbound SIP dial initiated: room={}", room_name)
    except Exception as ex:
        logger.error(
            "Outbound SIP dial failed: room={} error={}", room_name, ex, exc_info=True
        )
        await report_call_status(call_id, "failed", reason=str(ex))
        return

    # Step 2: Pre-warm bot while ringing so STT/TTS are ready when callee answers.
    try:
        await start_bot_process(room_name, call_id)
    except Exception as ex:
        logger.error(
            "Bot pre-warm failed: room={} call_id={} error={}",
            room_name,
            call_id,
            ex,
            exc_info=True,
        )
        await report_call_status(call_id, "failed", reason=str(ex))
        await _delete_room(room_name)
        return

    # Step 3: Poll sip.callStatus until "active" (answered) or participant gone (rejected/no answer).
    logger.info("Waiting for outbound answer: room={}", room_name)
    while True:
        try:
            async with api.LiveKitAPI() as lkapi:
                participant = await lkapi.room.get_participant(
                    api.RoomParticipantIdentity(
                        room=room_name, identity="outbound_call"
                    )
                )
            status = participant.attributes.get("sip.callStatus")
            if status == "active":
                logger.info("Outbound call answered: room={}", room_name)
                await report_call_status(call_id, "answered")
                break
            await asyncio.sleep(1)
        except Exception as ex:
            logger.warning(
                "Outbound call ended before answer: room={} reason={}", room_name, ex
            )
            await report_call_status(call_id, "no_answer", reason=str(ex))
            await _delete_room(room_name)
            return


@app.post("/outbound/call")
async def create_outbound_call(request: Request, background_tasks: BackgroundTasks):
    body = await request.json()
    room_name = body.get("room_name", "").strip()
    to_number = body.get("to_number", "").strip()
    from_number = body.get("from_number", "").strip()
    sip_trunk_id = (
        body.get("sip_trunk_id") or os.getenv("LIVEKIT_SIP_TRUNK", "")
    ).strip()

    if not room_name or not to_number or not from_number:
        raise HTTPException(400, "room_name, to_number, and from_number are required")

    url = f"{os.getenv('SYSTEM_API_BASE_URL')}/api/v1/dids/number/{from_number}"
    # MY_NEW_BRAND: Internal API calls use the required owner-supplied INTERNAL_ACCESS_TOKEN.
    internal_token = os.getenv("INTERNAL_ACCESS_TOKEN", "").strip()
    if not internal_token:
        raise HTTPException(503, "INTERNAL_ACCESS_TOKEN is required")
    headers = {"Authorization": internal_token}

    try:
        async with httpx.AsyncClient(timeout=10) as client:
            logger.info(
                "Fetching call config for outbound: url={} room={}", url, room_name
            )
            resp = await client.get(
                url, params={"room_name": room_name}, headers=headers
            )
    except httpx.RequestError as ex:
        logger.error("System API call failed for outbound: {}", ex, exc_info=True)
        raise HTTPException(500, "Failed to reach system API")

    if not resp.is_success:
        logger.error(
            "System API returned {} for outbound DID lookup: {}",
            resp.status_code,
            resp.text[:500],
        )
        raise HTTPException(502, f"System API error: {resp.status_code}")

    call_id = resp.json().get("data", {}).get("callID")
    if not call_id:
        raise HTTPException(502, "System API did not return a callID")

    logger.info("Outbound call_id={} room={} — queuing dial", call_id, room_name)
    # Non-blocking: dial + answer-poll run in the background so the caller (e.g. the
    # campaign worker) isn't held until the callee answers. Outcome flows back via
    # report_call_status / the bot teardown callback.
    background_tasks.add_task(
        dial_outbound_call, room_name, call_id, to_number, from_number, sip_trunk_id
    )
    return {"status": "ok", "call_id": call_id}


if __name__ == "__main__":
    import uvicorn

    host = "0.0.0.0"
    port = int(os.getenv("APP_PORT"))
    uvicorn.run(app, host=host, port=port)
