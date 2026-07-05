import type { CapabilityRecord, ChangeAuthorization, ScopeResult } from "../types.js";
import { changedPaths } from "../shared/git.js";
import { globMatches } from "./glob.js";
import { reverseDependents, validateDependencyGraph } from "./dependencies.js";

const reservedControlPatterns = [
  ".design-control/schemas/**",
  ".design-control/policy/**",
  ".design-control/profiles/**",
  ".github/workflows/**",
  "system/**"
];

function ownersFor(path: string, capabilities: CapabilityRecord[]): string[] {
  return capabilities
    .filter((capability) => capability.ownership.some((pattern) => globMatches(pattern, path)))
    .map((capability) => capability.id)
    .sort();
}

function isAllowedControlChange(path: string, authorization: ChangeAuthorization): boolean {
  return (authorization.allowedControlChanges ?? []).some((pattern) => globMatches(pattern, path));
}

function isControlPlane(path: string): boolean {
  return (
    path.startsWith(".design-control/") ||
    path.startsWith("system/") ||
    path.startsWith(".github/workflows/") ||
    /(^|\/)(capability|traceability)\.json$/.test(path)
  );
}

export async function analyzeScope(
  root: string,
  authorization: ChangeAuthorization,
  capabilities: CapabilityRecord[]
): Promise<ScopeResult> {
  validateDependencyGraph(capabilities);
  const changes = await changedPaths(root, authorization.baseline);
  const unauthorizedPaths: string[] = [];
  const unownedPaths: string[] = [];
  const ambiguousPaths: Array<{ path: string; owners: string[] }> = [];
  const controlPlaneChanges = changes.filter(isControlPlane);

  for (const path of changes) {
    const owners = ownersFor(path, capabilities);
    if (owners.length > 1) {
      ambiguousPaths.push({ path, owners });
      continue;
    }

    if (authorization.kind === "shared-foundation") {
      if (
        reservedControlPatterns.some((pattern) => globMatches(pattern, path)) &&
        !isAllowedControlChange(path, authorization)
      ) {
        unauthorizedPaths.push(path);
      }
      continue;
    }

    if (isControlPlane(path)) {
      if (!isAllowedControlChange(path, authorization)) unauthorizedPaths.push(path);
      continue;
    }

    if (owners.length === 0) {
      unownedPaths.push(path);
      unauthorizedPaths.push(path);
      continue;
    }
    if (owners[0] !== authorization.capabilityId) unauthorizedPaths.push(path);
  }

  const active = authorization.capabilityId ? [authorization.capabilityId] : capabilities.map((item) => item.id);
  const activeRecord = authorization.capabilityId
    ? capabilities.find((item) => item.id === authorization.capabilityId)
    : undefined;
  const impactedCapabilities =
    authorization.kind === "shared-foundation" || activeRecord?.protectedBaseline
      ? reverseDependents(capabilities, active)
      : [...active].sort();

  return {
    allowed: unauthorizedPaths.length === 0 && ambiguousPaths.length === 0,
    changedPaths: changes,
    unauthorizedPaths: [...new Set(unauthorizedPaths)].sort(),
    ambiguousPaths,
    unownedPaths: [...new Set(unownedPaths)].sort(),
    controlPlaneChanges,
    impactedCapabilities
  };
}
