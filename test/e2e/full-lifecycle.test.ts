import assert from "node:assert/strict";
import test from "node:test";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve, join } from "node:path";
import { writeFile } from "node:fs/promises";
import { addCapability, commitAll, createProject } from "../helpers/project.js";
import { readJson } from "../../src/shared/io.js";
import type { CapabilityRecord } from "../../src/types.js";

const execFileAsync = promisify(execFile);
const cli = resolve("dist/src/cli/index.js");

async function designctl(root: string, args: string[]): Promise<string> {
  const { stdout } = await execFileAsync(process.execPath, [cli, ...args, "--root", root], {
    encoding: "utf8"
  });
  return stdout;
}

test("CLI drives a capability from system approval to protected baseline", async () => {
  const root = await createProject();
  await addCapability(root, "users");
  await addCapability(root, "billing", ["users"]);
  await commitAll(root, "add synthetic SaaS capabilities");

  await designctl(root, ["approve-system", "--confirm"]);
  await designctl(root, ["approve-capability", "billing", "--confirm"]);
  await commitAll(root, "approve billing");
  await designctl(root, ["begin", "billing", "--reason", "build subscription flow", "--confirm"]);
  await writeFile(
    join(root, "src", "capabilities", "billing", "index.ts"),
    "export const subscription = true;\n"
  );

  const verification = await designctl(root, ["verify"]);
  assert.match(verification, /Result: PASS/);
  await designctl(root, ["protect", "billing", "--confirm"]);

  const protectedRecord = await readJson<CapabilityRecord>(
    join(root, "capabilities", "billing", "capability.json")
  );
  assert.equal(protectedRecord.status, "protected");
  assert.match(protectedRecord.protectedBaseline?.contentDigest ?? "", /^[a-f0-9]{64}$/);
  assert.match(await designctl(root, ["validate"]), /valid/);
});
