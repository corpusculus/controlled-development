import assert from "node:assert/strict";
import test from "node:test";
import type { CapabilityRecord } from "../../src/types.js";
import { reverseDependents, validateDependencyGraph } from "../../src/scope/dependencies.js";

function capability(id: string, dependencies: string[]): CapabilityRecord {
  return {
    schemaVersion: 1,
    id,
    name: id,
    status: "draft",
    definition: `${id}/definition.md`,
    ownership: [`${id}/**`],
    dependencies,
    requirements: [{ id: "R1", kind: "behavioral", statement: "works" }],
    verification: [{ id: "test", command: "true" }]
  };
}

test("reverse dependents includes transitive consumers", () => {
  const graph = [capability("users", []), capability("billing", ["users"]), capability("reports", ["billing"])];
  validateDependencyGraph(graph);
  assert.deepEqual(reverseDependents(graph, ["users"]), ["billing", "reports", "users"]);
});

test("dependency graph rejects cycles", () => {
  const graph = [capability("users", ["billing"]), capability("billing", ["users"])];
  assert.throws(() => validateDependencyGraph(graph), /users -> billing -> users|billing -> users -> billing/);
});
