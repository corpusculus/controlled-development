import assert from "node:assert/strict";
import test from "node:test";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ArtifactRepository } from "../../src/artifacts/repository.js";
import { ArtifactValidator } from "../../src/artifacts/validator.js";
import { projectPaths } from "../../src/artifacts/paths.js";
import { LifecycleService } from "../../src/lifecycle/service.js";
import { VerificationService } from "../../src/verification/service.js";
import { addCapability, commitAll, createProject } from "../helpers/project.js";

test("verification reports passing scope, traceability, and checks", async () => {
  const root = await createProject();
  await addCapability(root, "billing");
  await commitAll(root, "add billing");
  const repository = new ArtifactRepository(root);
  const lifecycle = new LifecycleService(repository);
  await lifecycle.approveSystem();
  await lifecycle.approveCapability("billing");
  await commitAll(root, "approve billing");
  await lifecycle.beginCapability("billing", "implement billing");
  await writeFile(join(root, "src", "capabilities", "billing", "index.ts"), "export const billing = true;\n");
  const validator = await ArtifactValidator.create(projectPaths(root).schemas);
  const report = await new VerificationService(repository, validator).verify();
  assert.equal(report.passed, true);
  assert.deepEqual(report.impactedCapabilities, ["billing"]);
  assert.deepEqual(report.dependencyViolations, []);
  assert.match(report.disclaimer, /does not prove/);
});

test("verification fails an out-of-scope change even when checks pass", async () => {
  const root = await createProject();
  await addCapability(root, "users");
  await addCapability(root, "billing");
  await commitAll(root, "add capabilities");
  const repository = new ArtifactRepository(root);
  const lifecycle = new LifecycleService(repository);
  await lifecycle.approveSystem();
  await lifecycle.approveCapability("billing");
  await commitAll(root, "approve billing");
  await lifecycle.beginCapability("billing", "implement billing");
  await writeFile(join(root, "src", "capabilities", "users", "index.ts"), "export const users = false;\n");
  const validator = await ArtifactValidator.create(projectPaths(root).schemas);
  const report = await new VerificationService(repository, validator).verify();
  assert.equal(report.passed, false);
  assert.equal(report.checks.every((check) => check.passed), true);
});
