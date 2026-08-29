import os

import httpx
from loguru import logger


async def report_call_status(
    call_id: str,
    status: str,
    reason: str | None = None,
    duration_secs: float | None = None,
) -> None:
    """Report an outbound call outcome to the system API.
    status: one of "answered" | "completed" | "voicemail" | "no_answer" | "failed".
    """
    base_url = os.getenv("SYSTEM_API_BASE_URL")
    if not base_url or not call_id:
        return

    url = f"{base_url}/api/v1/campaigns/calls/{call_id}/status"
    # MY_NEW_BRAND: Fail closed when the owner has not configured INTERNAL_ACCESS_TOKEN.
    internal_token = os.getenv("INTERNAL_ACCESS_TOKEN", "").strip()
    if not internal_token:
        logger.warning("Call status was not sent because INTERNAL_ACCESS_TOKEN is unset")
        return
    headers = {"Authorization": internal_token}
    payload: dict = {"status": status}
    if reason:
        payload["reason"] = reason
    if duration_secs is not None:
        payload["durationSecs"] = round(duration_secs)

    try:
        async with httpx.AsyncClient(timeout=5) as client:
            await client.post(url, json=payload, headers=headers)
        logger.info("Reported call status call_id={} status={}", call_id, status)
    except httpx.RequestError as ex:
        logger.warning(
            "Failed to report call status call_id={} status={} error={}",
            call_id,
            status,
            ex,
        )
