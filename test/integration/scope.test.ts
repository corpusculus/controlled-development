import assert from "node:assert/strict";
import test from "node:test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ArtifactRepository } from "../../src/artifacts/repository.js";
import { LifecycleService } from "../../src/lifecycle/service.js";
import { analyzeScope } from "../../src/scope/analyzer.js";
import { addCapability, commitAll, createProject } from "../helpers/project.js";

test("scope permits active capability and rejects another capability", async () => {
  const root = await createProject();
  await addCapability(root, "users");
  await addCapability(root, "billing", ["users"]);
  await commitAll(root, "add capabilities");
  const repository = new ArtifactRepository(root);
  const lifecycle = new LifecycleService(repository);
  await lifecycle.approveSystem();
  await lifecycle.approveCapability("billing");
  await commitAll(root, "approve billing");
  await lifecycle.beginCapability("billing", "build billing");

  await writeFile(join(root, "src", "capabilities", "billing", "index.ts"), "export const billing = true;\n");
  let result = await analyzeScope(root, await repository.authorization(), await repository.capabilities());
  assert.equal(result.allowed, true);

  await writeFile(join(root, "src", "capabilities", "users", "index.ts"), "export const users = false;\n");
  result = await analyzeScope(root, await repository.authorization(), await repository.capabilities());
  assert.equal(result.allowed, false);
  assert.deepEqual(result.unauthorizedPaths, ["src/capabilities/users/index.ts"]);
});

test("scope includes both sides of a rename", async () => {
  const root = await createProject();
  await addCapability(root, "billing");
  await commitAll(root, "add billing");
  const repository = new ArtifactRepository(root);
  const lifecycle = new LifecycleService(repository);
  await lifecycle.approveSystem();
  await lifecycle.approveCapability("billing");
  await commitAll(root, "approve billing");
  await lifecycle.beginCapability("billing", "rename billing file");
  await mkdir(join(root, "src", "capabilities", "billing", "nested"), { recursive: true });
  await writeFile(join(root, "src", "capabilities", "billing", "nested", "renamed.ts"), "export {};\n");
  const result = await analyzeScope(root, await repository.authorization(), await repository.capabilities());
  assert.equal(result.allowed, true);
});
