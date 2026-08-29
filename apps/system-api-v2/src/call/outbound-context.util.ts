/**
 * Outbound call overlay: CSV `intro` column is resolved with `{cust_name}` / `{agent_name}` first,
 * then the instruction line is built. The agent’s stored `context` is also token-substituted so
 * `{cust_name}` / `{agent_name}` work in the dashboard prompt (not only in the CSV intro cell).
 *
 * Redis key `outbound_context:${room_name}` is written by CallService with
 * `room_name === call_${toNumber}` (same string LiveKit uses as `event.room.name` when the SIP
 * leg joins). DidController reads this key when `room_name` is passed on GET .../dids/number/:didNumber.
 */

export type OutboundOverlayInput = {
  fromNumber?: string;
  toNumber?: string;
  custName?: string;
  agentName?: string;
  intro?: string;
  direction?: string;
  /** @deprecated use custName */
  name?: string;
};

export function resolveOutboundIntroTokens(
  introTemplate: string,
  custName: string,
  agentName: string
): string {
  return introTemplate.replace(/\{cust_name\}/gi, custName).replace(/\{agent_name\}/gi, agentName);
}

export function buildOutboundContextOverlay(
  baseContext: string,
  overlay: OutboundOverlayInput
): { context: string; applied: boolean; payload: Record<string, string> } {
  const custRaw = overlay.custName ?? overlay.name ?? '';
  const custName = custRaw.trim();
  const agentName = (overlay.agentName ?? '').trim();
  const introRaw = (overlay.intro ?? '').trim();

  if (!custName && !agentName && !introRaw) {
    return {
      context: baseContext,
      applied: false,
      payload: {},
    };
  }

  const resolvedIntro = resolveOutboundIntroTokens(introRaw, custName, agentName);
  const displayCust = custName || 'the user';

  let line = `You are calling ${displayCust}.`;
  if (agentName) {
    line += ` You are speaking as ${agentName}.`;
  }
  // line += ` Start the call with this exact intro line to the user: «${resolvedIntro}».`;

  const resolvedBaseContext = resolveOutboundIntroTokens(baseContext, custName, agentName);
  const merged = resolvedBaseContext ? `${line}\n\n${resolvedBaseContext}` : line;

  return {
    context: merged,
    applied: true,
    payload: {
      custName,
      agentName,
      introRaw,
      resolvedIntro,
    },
  };
}
