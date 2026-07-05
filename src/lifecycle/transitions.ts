import type { CapabilityRecord, CapabilityStatus } from "../types.js";

const legalTransitions: Record<CapabilityStatus, CapabilityStatus[]> = {
  draft: ["spec-approved"],
  "spec-approved": ["implementing"],
  implementing: ["candidate"],
  candidate: ["implementing", "protected"],
  protected: ["reopened"],
  reopened: ["candidate"]
};

export function transitionCapability(
  record: CapabilityRecord,
  to: CapabilityStatus,
  reason: string,
  at = new Date().toISOString()
): CapabilityRecord {
  if (!legalTransitions[record.status].includes(to)) {
    throw new Error(`Illegal capability transition: ${record.status} -> ${to}`);
  }
  return {
    ...record,
    status: to,
    history: [
      ...(record.history ?? []),
      { from: record.status, to, at, reason }
    ]
  };
}
