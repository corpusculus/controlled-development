import assert from "node:assert/strict";
import test from "node:test";
import { globMatches } from "../../src/scope/glob.js";

test("glob matcher handles capability trees and single segments", () => {
  assert.equal(globMatches("src/capabilities/billing/**", "src/capabilities/billing/index.ts"), true);
  assert.equal(globMatches("src/*/index.ts", "src/billing/index.ts"), true);
  assert.equal(globMatches("src/*/index.ts", "src/billing/nested/index.ts"), false);
  assert.equal(globMatches("capabilities/?/x", "capabilities/a/x"), true);
});
