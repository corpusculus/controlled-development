import { join } from "node:path";

export interface ProjectPaths {
  root: string;
  system: string;
  systemDefinition: string;
  capabilities: string;
  control: string;
  schemas: string;
  authorization: string;
  reports: string;
}

export function projectPaths(root: string): ProjectPaths {
  return {
    root,
    system: join(root, "system", "system.json"),
    systemDefinition: join(root, "system", "definition.md"),
    capabilities: join(root, "capabilities"),
    control: join(root, ".design-control"),
    schemas: join(root, ".design-control", "schemas"),
    authorization: join(root, ".design-control", "change-authorization.json"),
    reports: join(root, ".design-control", "reports")
  };
}

export function capabilityPaths(root: string, capabilityId: string) {
  const base = join(root, "capabilities", capabilityId);
  return {
    base,
    record: join(base, "capability.json"),
    definition: join(base, "definition.md"),
    traceability: join(base, "traceability.json"),
    evidence: join(base, "evidence", "latest.json")
  };
}
