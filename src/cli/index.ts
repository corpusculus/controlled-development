#!/usr/bin/env node
import { resolve } from "node:path";
import { ArtifactRepository } from "../artifacts/repository.js";
import { projectPaths } from "../artifacts/paths.js";
import { ArtifactValidator } from "../artifacts/validator.js";
import { validateProject } from "../artifacts/project-validator.js";
import { LifecycleService } from "../lifecycle/service.js";
import { VerificationService } from "../verification/service.js";
import { renderHumanReport } from "../reporting/human.js";
import { confirm, option, parseArgs } from "./args.js";

const help = `designctl commands:
  validate
  approve-system --confirm
  approve-capability <id> --confirm
  begin <id> --reason <text> --confirm
  reopen <id> --reason <text> [--contract-impact none|compatible|breaking|unknown] --confirm
  verify
  protect <id> --confirm
  report <id>
`;

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  if (args.command === "help" || args.options.help) {
    process.stdout.write(help);
    return;
  }
  const root = resolve(option(args, "root", process.cwd()));
  const repository = new ArtifactRepository(root);
  const validator = await ArtifactValidator.create(projectPaths(root).schemas);
  const lifecycle = new LifecycleService(repository);

  switch (args.command) {
    case "validate": {
      const result = await validateProject(repository, validator);
      if (!result.valid) throw new Error(result.errors.join("\n"));
      process.stdout.write("Project controls are valid.\n");
      break;
    }
    case "approve-system":
      confirm(args);
      await lifecycle.approveSystem();
      process.stdout.write("System definition approved.\n");
      break;
    case "approve-capability": {
      confirm(args);
      const id = args.positionals[0];
      if (!id) throw new Error("Capability id is required");
      await lifecycle.approveCapability(id);
      process.stdout.write(`${id} specification approved.\n`);
      break;
    }
    case "begin": {
      confirm(args);
      const id = args.positionals[0];
      if (!id) throw new Error("Capability id is required");
      await lifecycle.beginCapability(id, option(args, "reason"));
      process.stdout.write(`${id} implementation authorized.\n`);
      break;
    }
    case "reopen": {
      confirm(args);
      const id = args.positionals[0];
      if (!id) throw new Error("Capability id is required");
      const impact = option(args, "contract-impact", "unknown") as
        | "none"
        | "compatible"
        | "breaking"
        | "unknown";
      await lifecycle.reopenCapability(id, option(args, "reason"), impact);
      process.stdout.write(`${id} reopened.\n`);
      break;
    }
    case "verify": {
      const service = new VerificationService(repository, validator);
      const report = await service.verify();
      const authorization = await repository.authorization();
      if (report.passed && authorization.capabilityId) {
        await lifecycle.markCandidate(authorization.capabilityId, "Verification passed");
      }
      process.stdout.write(renderHumanReport(report));
      if (!report.passed) process.exitCode = 1;
      break;
    }
    case "protect": {
      confirm(args);
      const id = args.positionals[0];
      if (!id) throw new Error("Capability id is required");
      await lifecycle.protectCapability(id);
      process.stdout.write(`${id} protected.\n`);
      break;
    }
    case "report": {
      const id = args.positionals[0];
      if (!id) throw new Error("Capability id is required");
      process.stdout.write(renderHumanReport(await repository.report(id)));
      break;
    }
    default:
      throw new Error(`Unknown command ${args.command}\n\n${help}`);
  }
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
