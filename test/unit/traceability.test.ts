import assert from "node:assert/strict";
import test from "node:test";
import type { CapabilityRecord } from "../../src/types.js";
import { checkTraceability } from "../../src/verification/traceability.js";

const capability: CapabilityRecord = {
  schemaVersion: 1,
  id: "billing",
  name: "Billing",
  status: "draft",
  definition: "capabilities/billing/definition.md",
  ownership: ["src/capabilities/billing/**"],
  dependencies: [],
  requirements: [
    { id: "R1", kind: "behavioral", statement: "creates subscription" },
    { id: "R2", kind: "constraint", statement: "uses provider" }
  ],
  verification: [{ id: "billing-tests", command: "true" }]
};

test("traceability requires every behavioral requirement", () => {
  const result = checkTraceability(capability, {
    schemaVersion: 1,
    capabilityId: "billing",
    mappings: []
  });
  assert.equal(result.complete, false);
  assert.deepEqual(result.missingRequirements, ["R1"]);
});

test("traceability rejects unknown check references", () => {
  const result = checkTraceability(capability, {
    schemaVersion: 1,
    capabilityId: "billing",
    mappings: [{ requirementId: "R1", checks: ["missing"] }]
  });
  assert.deepEqual(result.unknownChecks, ["missing"]);
});
