import type { CapabilityRecord } from "../types.js";

export function validateDependencyGraph(capabilities: CapabilityRecord[]): void {
  const byId = new Map(capabilities.map((capability) => [capability.id, capability]));
  for (const capability of capabilities) {
    for (const dependency of capability.dependencies) {
      if (!byId.has(dependency)) {
        throw new Error(`${capability.id} depends on unknown capability ${dependency}`);
      }
    }
  }

  const visiting = new Set<string>();
  const visited = new Set<string>();
  const path: string[] = [];
  const visit = (id: string): void => {
    if (visiting.has(id)) {
      const cycleStart = path.indexOf(id);
      throw new Error(`Capability dependency cycle: ${[...path.slice(cycleStart), id].join(" -> ")}`);
    }
    if (visited.has(id)) return;
    visiting.add(id);
    path.push(id);
    for (const dependency of byId.get(id)?.dependencies ?? []) visit(dependency);
    path.pop();
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of byId.keys()) visit(id);
}

export function reverseDependents(capabilities: CapabilityRecord[], roots: string[]): string[] {
  const reverse = new Map<string, Set<string>>();
  for (const capability of capabilities) {
    for (const dependency of capability.dependencies) {
      const dependents = reverse.get(dependency) ?? new Set<string>();
      dependents.add(capability.id);
      reverse.set(dependency, dependents);
    }
  }
  const result = new Set(roots);
  const queue = [...roots];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const dependent of reverse.get(current) ?? []) {
      if (result.has(dependent)) continue;
      result.add(dependent);
      queue.push(dependent);
    }
  }
  return [...result].sort();
}
