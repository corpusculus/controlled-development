import type { VerificationReport } from "../types.js";

function mark(value: boolean): string {
  return value ? "PASS" : "FAIL";
}

export function renderHumanReport(report: VerificationReport): string {
  const lines = [
    "# Capability verification",
    "",
    `Result: ${mark(report.passed)}`,
    `Authorization: ${report.authorization}`,
    `Implementation digest: ${report.implementationDigest}`,
    `Generated: ${report.generatedAt}`,
    "",
    "## Scope",
    "",
    `Changed paths: ${report.changedPaths.length}`,
    `Impacted capabilities: ${report.impactedCapabilities.join(", ") || "none"}`,
    `Control-plane changes: ${report.controlPlaneChanges.join(", ") || "none"}`,
    `Dependency violations: ${report.dependencyViolations.join("; ") || "none"}`,
    "",
    "## Traceability",
    ""
  ];
  for (const item of report.traceability) {
    lines.push(
      `- ${mark(item.complete)} ${item.capabilityId}` +
        `${item.missingRequirements.length ? `; missing ${item.missingRequirements.join(", ")}` : ""}` +
        `${item.unknownChecks.length ? `; unknown checks ${item.unknownChecks.join(", ")}` : ""}`
    );
  }
  lines.push("", "## Checks", "");
  for (const check of report.checks) {
    lines.push(
      `- ${mark(check.passed)} ${check.capabilityId}/${check.checkId} (${check.durationMs} ms)` +
        `${check.timedOut ? " timed out" : ""}`
    );
  }
  lines.push("", "## Limits", "", report.disclaimer, "");
  return lines.join("\n");
}
