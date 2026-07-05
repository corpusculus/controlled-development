import { cp, mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { CapabilityRecord, SystemRecord, TraceabilityRecord } from "../../src/types.js";
import { writeJson } from "../../src/shared/io.js";

const execFileAsync = promisify(execFile);
const sourceRoot = resolve(dirname(new URL(import.meta.url).pathname), "../../..");

export async function git(cwd: string, args: string[]): Promise<string> {
  const { stdout } = await execFileAsync("git", args, { cwd, encoding: "utf8" });
  return stdout.trim();
}

export async function createProject(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "controlled-development-test-"));
  await mkdir(join(root, "system"), { recursive: true });
  await mkdir(join(root, "capabilities"), { recursive: true });
  await mkdir(join(root, ".design-control"), { recursive: true });
  await cp(join(sourceRoot, "schemas"), join(root, ".design-control", "schemas"), {
    recursive: true
  });
  const system: SystemRecord = {
    schemaVersion: 1,
    id: "test-system",
    name: "Test System",
    status: "draft",
    definition: "system/definition.md",
    assumptions: [],
    openQuestions: []
  };
  await writeJson(join(root, "system", "system.json"), system);
  await writeFile(join(root, "system", "definition.md"), "# Test System\n", "utf8");
  await git(root, ["init", "-q"]);
  await git(root, ["config", "user.email", "test@example.com"]);
  await git(root, ["config", "user.name", "Test"]);
  await git(root, ["add", "."]);
  await git(root, ["commit", "-qm", "initial"]);
  return root;
}

export async function addCapability(
  root: string,
  id: string,
  dependencies: string[] = []
): Promise<CapabilityRecord> {
  const directory = join(root, "capabilities", id);
  await mkdir(directory, { recursive: true });
  const record: CapabilityRecord = {
    schemaVersion: 1,
    id,
    name: id,
    status: "draft",
    definition: `capabilities/${id}/definition.md`,
    ownership: [`src/capabilities/${id}/**`],
    dependencies,
    requirements: [{ id: "R1", kind: "behavioral", statement: `${id} works` }],
    verification: [
      {
        id: `${id}-tests`,
        command: process.execPath,
        args: ["-e", "process.exit(0)"],
        timeoutMs: 10_000
      }
    ],
    history: []
  };
  const traceability: TraceabilityRecord = {
    schemaVersion: 1,
    capabilityId: id,
    mappings: [{ requirementId: "R1", checks: [`${id}-tests`] }]
  };
  await writeJson(join(directory, "capability.json"), record);
  await writeJson(join(directory, "traceability.json"), traceability);
  await writeFile(join(directory, "definition.md"), `# ${id}\n`, "utf8");
  await mkdir(join(root, "src", "capabilities", id), { recursive: true });
  await writeFile(join(root, "src", "capabilities", id, "index.ts"), `export const id = "${id}";\n`);
  return record;
}

export async function commitAll(root: string, message: string): Promise<void> {
  await git(root, ["add", "."]);
  await git(root, ["commit", "-qm", message]);
}
