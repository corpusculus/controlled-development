import assert from "node:assert/strict";
import test from "node:test";
import { ArtifactRepository } from "../../src/artifacts/repository.js";
import { ArtifactValidator } from "../../src/artifacts/validator.js";
import { projectPaths } from "../../src/artifacts/paths.js";
import { validateProject } from "../../src/artifacts/project-validator.js";
import { LifecycleService } from "../../src/lifecycle/service.js";
import { VerificationService } from "../../src/verification/service.js";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { addCapability, commitAll, createProject } from "../helpers/project.js";

test("system and capability approval become stale after specification edits", async () => {
  const root = await createProject();
  await addCapability(root, "billing");
  await commitAll(root, "add billing");
  const repository = new ArtifactRepository(root);
  const lifecycle = new LifecycleService(repository);

  await lifecycle.approveSystem("2026-07-05T00:00:00.000Z");
  await lifecycle.approveCapability("billing", "2026-07-05T00:01:00.000Z");
  await lifecycle.assertCapabilityApprovalCurrent(await repository.capability("billing"));

  const record = await repository.capability("billing");
  record.requirements[0]!.statement = "changed behavior";
  await repository.saveCapability(record);
  await assert.rejects(
    lifecycle.assertCapabilityApprovalCurrent(await repository.capability("billing")),
    /stale/
  );
});

test("implementation cannot begin before capability approval", async () => {
  const root = await createProject();
  await addCapability(root, "billing");
  await commitAll(root, "add billing");
  const lifecycle = new LifecycleService(new ArtifactRepository(root));
  await lifecycle.approveSystem();
  await assert.rejects(lifecycle.beginCapability("billing", "implement"), /spec-approved/);
});

test("protection closes authorization and later owned edits invalidate the baseline", async () => {
  const root = await createProject();
  await addCapability(root, "billing");
  await commitAll(root, "add billing");
  const repository = new ArtifactRepository(root);
  const lifecycle = new LifecycleService(repository);
  const validator = await ArtifactValidator.create(projectPaths(root).schemas);
  await lifecycle.approveSystem();
  await lifecycle.approveCapability("billing");
  await commitAll(root, "approve billing");
  await lifecycle.beginCapability("billing", "implement billing");
  await writeFile(join(root, "src", "capabilities", "billing", "index.ts"), "export const billing = true;\n");
  const report = await new VerificationService(repository, validator).verify();
  assert.equal(report.passed, true);
  await lifecycle.markCandidate("billing", "verification passed");
  await lifecycle.protectCapability("billing");
  await assert.rejects(repository.authorization(), /ENOENT/);

  let validation = await validateProject(repository, validator);
  assert.equal(validation.valid, true);
  await writeFile(join(root, "src", "capabilities", "billing", "index.ts"), "export const billing = false;\n");
  validation = await validateProject(repository, validator);
  assert.equal(validation.valid, false);
  assert.match(validation.errors.join("\n"), /protected baseline/);
});

test("protection rejects implementation changes made after verification", async () => {
  const root = await createProject();
  await addCapability(root, "billing");
  await commitAll(root, "add billing");
  const repository = new ArtifactRepository(root);
  const lifecycle = new LifecycleService(repository);
  const validator = await ArtifactValidator.create(projectPaths(root).schemas);
  await lifecycle.approveSystem();
  await lifecycle.approveCapability("billing");
  await commitAll(root, "approve billing");
  await lifecycle.beginCapability("billing", "implement billing");
  await writeFile(join(root, "src", "capabilities", "billing", "index.ts"), "export const billing = true;\n");
  await new VerificationService(repository, validator).verify();
  await lifecycle.markCandidate("billing", "verification passed");
  await writeFile(join(root, "src", "capabilities", "billing", "index.ts"), "export const billing = false;\n");
  await assert.rejects(lifecycle.protectCapability("billing"), /changed after verification/);
});
