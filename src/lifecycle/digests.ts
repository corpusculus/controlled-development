import { readFile } from "node:fs/promises";
import type { CapabilityRecord, SystemRecord } from "../types.js";
import { capabilityPaths, projectPaths } from "../artifacts/paths.js";
import { sha256, stableJson } from "../shared/hash.js";

export async function systemSpecDigest(root: string, record: SystemRecord): Promise<string> {
  const definition = await readFile(projectPaths(root).systemDefinition);
  const specification = {
    schemaVersion: record.schemaVersion,
    id: record.id,
    name: record.name,
    definition: record.definition,
    assumptions: record.assumptions ?? [],
    openQuestions: record.openQuestions ?? []
  };
  return sha256([stableJson(specification), "\0", definition]);
}

export async function capabilitySpecDigest(root: string, record: CapabilityRecord): Promise<string> {
  const definition = await readFile(capabilityPaths(root, record.id).definition);
  const traceability = await readFile(capabilityPaths(root, record.id).traceability);
  const specification = {
    schemaVersion: record.schemaVersion,
    id: record.id,
    name: record.name,
    definition: record.definition,
    ownership: [...record.ownership].sort(),
    dependencies: [...record.dependencies].sort(),
    requirements: record.requirements,
    verification: record.verification
  };
  return sha256([stableJson(specification), "\0", definition, "\0", traceability]);
}
