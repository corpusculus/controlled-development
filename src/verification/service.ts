import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { VerificationReport } from "../types.js";
import { ArtifactRepository } from "../artifacts/repository.js";
import { projectPaths } from "../artifacts/paths.js";
import { ArtifactValidator } from "../artifacts/validator.js";
import { analyzeScope } from "../scope/analyzer.js";
import { checkTraceability } from "./traceability.js";
import { runCapabilityChecks } from "./check-runner.js";
import { renderHumanReport } from "../reporting/human.js";
import { findTypeScriptDependencyViolations } from "../scope/typescript-imports.js";
import { ownershipDigest, sha256 } from "../shared/hash.js";

export const evidenceDisclaimer =
  "This report proves only that declared scope, traceability, contracts, and checks passed. " +
  "It does not prove unspecified behavior is correct or that the implementation has no defects.";

export class VerificationService {
  constructor(
    private readonly repository: ArtifactRepository,
    private readonly validator: ArtifactValidator
  ) {}

  async verify(): Promise<VerificationReport> {
    const authorization = await this.repository.authorization();
    this.validator.validate("authorization", authorization);
    const capabilities = await this.repository.capabilities();
    for (const capability of capabilities) this.validator.validate("capability", capability);
    const scope = await analyzeScope(this.repository.root, authorization, capabilities);
    const dependencyViolations = await findTypeScriptDependencyViolations(
      this.repository.root,
      capabilities
    );
    const traceability = [];
    const checks = [];

    for (const capabilityId of scope.impactedCapabilities) {
      const capability = capabilities.find((item) => item.id === capabilityId);
      if (!capability) throw new Error(`Unknown impacted capability ${capabilityId}`);
      const trace = await this.repository.traceability(capabilityId);
      this.validator.validate("traceability", trace);
      traceability.push(checkTraceability(capability, trace));
      checks.push(...(await runCapabilityChecks(this.repository.root, capability)));
    }

    const report: VerificationReport = {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      authorization:
        authorization.kind === "capability"
          ? `capability:${authorization.capabilityId ?? "missing"}`
          : "shared-foundation",
      implementationDigest: authorization.capabilityId
        ? await ownershipDigest(
            this.repository.root,
            capabilities.find((item) => item.id === authorization.capabilityId)?.ownership ?? []
          )
        : sha256(scope.changedPaths),
      changedPaths: scope.changedPaths,
      controlPlaneChanges: scope.controlPlaneChanges,
      dependencyViolations,
      impactedCapabilities: scope.impactedCapabilities,
      traceability,
      checks,
      passed:
        scope.allowed &&
        dependencyViolations.length === 0 &&
        traceability.every((item) => item.complete) &&
        checks.every((item) => item.passed),
      disclaimer: evidenceDisclaimer
    };
    this.validator.validate("report", report);
    const activeId = authorization.capabilityId ?? "shared-foundation";
    await this.repository.saveReport(activeId, report);
    await writeFile(
      join(projectPaths(this.repository.root).reports, "latest.md"),
      renderHumanReport(report),
      "utf8"
    );
    return report;
  }
}
