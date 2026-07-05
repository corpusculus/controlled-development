import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const script = resolve("skills/controlled-development/scripts/bootstrap.mjs");

test("bootstrap installs once and refuses conflicts without overwriting", async () => {
  const target = await mkdtemp(join(tmpdir(), "controlled-development-bootstrap-"));
  const first = await execFileAsync(process.execPath, [script, "--target", target], { encoding: "utf8" });
  assert.match(first.stdout, /initialized/);
  await stat(join(target, "system", "system.json"));

  await assert.rejects(
    execFileAsync(process.execPath, [script, "--target", target], { encoding: "utf8" }),
    (error: unknown) => {
      const candidate = error as { code?: number; stderr?: string };
      return candidate.code === 2 && /already exist/.test(candidate.stderr ?? "");
    }
  );
});
