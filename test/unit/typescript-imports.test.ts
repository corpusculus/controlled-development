import assert from "node:assert/strict";
import test from "node:test";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { CapabilityRecord } from "../../src/types.js";
import { findTypeScriptDependencyViolations } from "../../src/scope/typescript-imports.js";

function capability(id: string, dependencies: string[]): CapabilityRecord {
  return {
    schemaVersion: 1,
    id,
    name: id,
    status: "draft",
    definition: `${id}/definition.md`,
    ownership: [`src/capabilities/${id}/**`],
    dependencies,
    requirements: [{ id: "R1", kind: "behavioral", statement: "works" }],
    verification: [{ id: "test", command: "true" }]
  };
}

test("TypeScript profile detects undeclared cross-capability import", async () => {
  const root = await mkdtemp(join(tmpdir(), "controlled-development-imports-"));
  await mkdir(join(root, ".design-control", "profiles"), { recursive: true });
  await mkdir(join(root, "src", "capabilities", "billing"), { recursive: true });
  await mkdir(join(root, "src", "capabilities", "users"), { recursive: true });
  await writeFile(
    join(root, ".design-control", "profiles", "typescript.json"),
    JSON.stringify({ enabled: true, sourceRoots: ["src"], checkStaticImports: true })
  );
  await writeFile(join(root, "src", "capabilities", "users", "index.ts"), "export const user = {};\n");
  await writeFile(
    join(root, "src", "capabilities", "billing", "index.ts"),
    'import { user } from "../users/index.js";\nexport { user };\n'
  );
  const violations = await findTypeScriptDependencyViolations(root, [
    capability("users", []),
    capability("billing", [])
  ]);
  assert.equal(violations.length, 1);
  assert.match(violations[0]!, /billing imports users/);
});
