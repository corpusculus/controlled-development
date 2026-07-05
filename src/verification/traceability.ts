import type { CapabilityRecord, TraceabilityRecord, TraceabilityResult } from "../types.js";

export function checkTraceability(
  capability: CapabilityRecord,
  traceability: TraceabilityRecord
): TraceabilityResult {
  if (traceability.capabilityId !== capability.id) {
    throw new Error(
      `Traceability belongs to ${traceability.capabilityId}, expected ${capability.id}`
    );
  }
  const knownChecks = new Set(capability.verification.map((check) => check.id));
  const mapped = new Map(
    traceability.mappings.map((mapping) => [mapping.requirementId, mapping.checks])
  );
  const missingRequirements = capability.requirements
    .filter((requirement) => requirement.kind === "behavioral" && !mapped.has(requirement.id))
    .map((requirement) => requirement.id);
  const unknownChecks = [...mapped.values()]
    .flat()
    .filter((check) => !knownChecks.has(check));
  return {
    capabilityId: capability.id,
    complete: missingRequirements.length === 0 && unknownChecks.length === 0,
    missingRequirements: [...new Set(missingRequirements)].sort(),
    unknownChecks: [...new Set(unknownChecks)].sort()
  };
}
