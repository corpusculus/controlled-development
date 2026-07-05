export type SystemStatus = "draft" | "approved";
export type CapabilityStatus =
  | "draft"
  | "spec-approved"
  | "implementing"
  | "candidate"
  | "protected"
  | "reopened";

export interface Approval {
  digest: string;
  approvedAt: string;
  baseline: string;
}

export interface SystemRecord {
  schemaVersion: 1;
  id: string;
  name: string;
  status: SystemStatus;
  definition: string;
  assumptions?: string[];
  openQuestions?: string[];
  approval?: Approval;
}

export interface Requirement {
  id: string;
  kind: "behavioral" | "quality" | "constraint";
  statement: string;
}

export interface VerificationCheck {
  id: string;
  command: string;
  args?: string[];
  timeoutMs?: number;
}

export interface Transition {
  from: string;
  to: string;
  at: string;
  reason: string;
}

export interface CapabilityRecord {
  schemaVersion: 1;
  id: string;
  name: string;
  status: CapabilityStatus;
  definition: string;
  ownership: string[];
  dependencies: string[];
  requirements: Requirement[];
  verification: VerificationCheck[];
  approval?: Approval;
  protectedBaseline?: {
    commit: string;
    contentDigest: string;
    protectedAt: string;
  };
  history?: Transition[];
}

export interface ChangeAuthorization {
  schemaVersion: 1;
  kind: "capability" | "shared-foundation";
  capabilityId?: string;
  reason: string;
  baseline: string;
  openedAt: string;
  contractImpact?: "none" | "compatible" | "breaking" | "unknown";
  allowedControlChanges?: string[];
}

export interface TraceabilityRecord {
  schemaVersion: 1;
  capabilityId: string;
  mappings: Array<{ requirementId: string; checks: string[] }>;
}

export interface TraceabilityResult {
  capabilityId: string;
  complete: boolean;
  missingRequirements: string[];
  unknownChecks: string[];
}

export interface CheckResult {
  capabilityId: string;
  checkId: string;
  passed: boolean;
  exitCode: number | null;
  timedOut: boolean;
  durationMs: number;
  output: string;
}

export interface VerificationReport {
  schemaVersion: 1;
  generatedAt: string;
  authorization: string;
  implementationDigest: string;
  changedPaths: string[];
  controlPlaneChanges: string[];
  dependencyViolations: string[];
  impactedCapabilities: string[];
  traceability: TraceabilityResult[];
  checks: CheckResult[];
  passed: boolean;
  disclaimer: string;
}

export interface ScopeResult {
  allowed: boolean;
  changedPaths: string[];
  unauthorizedPaths: string[];
  ambiguousPaths: Array<{ path: string; owners: string[] }>;
  unownedPaths: string[];
  controlPlaneChanges: string[];
  impactedCapabilities: string[];
}
