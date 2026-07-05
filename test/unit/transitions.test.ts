import assert from "node:assert/strict";
import test from "node:test";
import type { CapabilityRecord } from "../../src/types.js";
import { transitionCapability } from "../../src/lifecycle/transitions.js";

const draft: CapabilityRecord = {
  schemaVersion: 1,
  id: "billing",
  name: "Billing",
  status: "draft",
  definition: "capabilities/billing/definition.md",
  ownership: ["src/capabilities/billing/**"],
  dependencies: [],
  requirements: [{ id: "R1", kind: "behavioral", statement: "works" }],
  verification: [{ id: "billing-tests", command: "true" }]
};

test("legal lifecycle transition records history", () => {
  const approved = transitionCapability(draft, "spec-approved", "approved", "2026-07-05T00:00:00.000Z");
  assert.equal(approved.status, "spec-approved");
  assert.equal(approved.history?.[0]?.reason, "approved");
});

test("illegal lifecycle transition fails", () => {
  assert.throws(() => transitionCapability(draft, "protected", "skip"), /Illegal/);
});
