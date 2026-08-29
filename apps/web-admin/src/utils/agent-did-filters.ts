import type { AgentModel, DirectInwardDialingModel } from 'src/models';

/** Placeholder DID — agents may use it when no real line is assigned. */
export const NULL_DID_NUMBER = '000';

export function isNullDidNumber(didNumber: string | undefined | null): boolean {
  return didNumber === NULL_DID_NUMBER;
}

/**
 * DIDs selectable when creating or editing an agent:
 * - always include the null placeholder (000)
 * - include unassigned numbers
 * - on edit, keep the agent's current DID even if bound to this agent
 */
export function filterDidsForAgentDropdown(
  dids: DirectInwardDialingModel[] | undefined,
  agents: AgentModel[] | undefined,
  currentDidId?: string
): DirectInwardDialingModel[] {
  if (!dids?.length) {
    return [];
  }

  const assignedDidIds = new Set(
    (agents ?? []).map((agent) => agent.didId?.toString()).filter(Boolean)
  );
  const current = currentDidId?.toString();

  return dids.filter((did) => {
    const id = did.id?.toString();
    if (isNullDidNumber(did.didNumber)) {
      return true;
    }
    if (current && id === current) {
      return true;
    }
    return id ? !assignedDidIds.has(id) : false;
  });
}

/**
 * Agents selectable for outbound campaigns:
 * - must have a DID assigned
 * - exclude agents on the null placeholder (000)
 */
export function filterAgentsForCampaignDropdown(
  agents: AgentModel[] | undefined,
  dids: DirectInwardDialingModel[] | undefined
): AgentModel[] {
  if (!agents?.length || !dids?.length) {
    return [];
  }

  const didById = new Map(dids.map((did) => [did.id?.toString(), did]));

  return agents.filter((agent) => {
    const did = didById.get(agent.didId?.toString());
    if (!did) {
      return false;
    }
    return !isNullDidNumber(did.didNumber);
  });
}
