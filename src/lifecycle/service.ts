import { stat } from "node:fs/promises";
import type { CapabilityRecord, ChangeAuthorization, SystemRecord } from "../types.js";
import { ArtifactRepository } from "../artifacts/repository.js";
import { capabilityPaths } from "../artifacts/paths.js";
import { gitHead, gitIsClean } from "../shared/git.js";
import { ownershipDigest } from "../shared/hash.js";
import { capabilitySpecDigest, systemSpecDigest } from "./digests.js";
import { transitionCapability } from "./transitions.js";
import { checkTraceability } from "../verification/traceability.js";

export class LifecycleService {
  constructor(private readonly repository: ArtifactRepository) {}

  async approveSystem(now = new Date().toISOString()): Promise<SystemRecord> {
    const record = await this.repository.system();
    if (record.status !== "draft" && record.status !== "approved") {
      throw new Error(`System cannot be approved from ${String(record.status)}`);
    }
    if ((record.openQuestions ?? []).length > 0) {
      throw new Error("Resolve system open questions before approval");
    }
    const approval = {
      digest: await systemSpecDigest(this.repository.root, record),
      approvedAt: now,
      baseline: await gitHead(this.repository.root)
    };
    const approved: SystemRecord = { ...record, status: "approved", approval };
    await this.repository.saveSystem(approved);
    return approved;
  }

  async assertSystemApprovalCurrent(): Promise<void> {
    const record = await this.repository.system();
    if (record.status !== "approved" || !record.approval) {
      throw new Error("System definition is not approved");
    }
    const current = await systemSpecDigest(this.repository.root, record);
    if (current !== record.approval.digest) throw new Error("System approval is stale");
  }

  async approveCapability(id: string, now = new Date().toISOString()): Promise<CapabilityRecord> {
    await this.assertSystemApprovalCurrent();
    const record = await this.repository.capability(id);
    const traceability = await this.repository.traceability(id);
    const traceabilityResult = checkTraceability(record, traceability);
    if (!traceabilityResult.complete) {
      throw new Error(`${id} traceability is incomplete`);
    }
    const transitioned =
      record.status === "draft"
        ? transitionCapability(record, "spec-approved", "Founder approved capability specification", now)
        : record;
    if (transitioned.status !== "spec-approved") {
      throw new Error(`Capability cannot be spec-approved from ${record.status}`);
    }
    const approval = {
      digest: await capabilitySpecDigest(this.repository.root, transitioned),
      approvedAt: now,
      baseline: await gitHead(this.repository.root)
    };
    const approved = { ...transitioned, approval };
    await this.repository.saveCapability(approved);
    return approved;
  }

  async assertCapabilityApprovalCurrent(record: CapabilityRecord): Promise<void> {
    if (!record.approval) throw new Error(`${record.id} has no approved specification`);
    const current = await capabilitySpecDigest(this.repository.root, record);
    if (current !== record.approval.digest) {
      throw new Error(`${record.id} capability approval is stale`);
    }
  }

  async beginCapability(id: string, reason: string, now = new Date().toISOString()): Promise<void> {
    await this.assertSystemApprovalCurrent();
    const record = await this.repository.capability(id);
    if (record.status !== "spec-approved") {
      throw new Error(`${id} must be spec-approved before implementation begins`);
    }
    await this.assertCapabilityApprovalCurrent(record);
    if (!(await gitIsClean(this.repository.root))) {
      throw new Error("Commit approved definitions before beginning capability implementation");
    }
    const baseline = await gitHead(this.repository.root);
    const authorization: ChangeAuthorization = {
      schemaVersion: 1,
      kind: "capability",
      capabilityId: id,
      reason,
      baseline,
      openedAt: now,
      contractImpact: "none",
      allowedControlChanges: [
        ".design-control/change-authorization.json",
        `capabilities/${id}/capability.json`,
        `capabilities/${id}/traceability.json`,
        `capabilities/${id}/evidence/**`,
        ".design-control/reports/**"
      ]
    };
    await this.repository.saveAuthorization(authorization);
    await this.repository.saveCapability(
      transitionCapability(record, "implementing", reason, now)
    );
  }

  async reopenCapability(
    id: string,
    reason: string,
    contractImpact: ChangeAuthorization["contractImpact"] = "unknown",
    now = new Date().toISOString()
  ): Promise<void> {
    await this.assertSystemApprovalCurrent();
    const record = await this.repository.capability(id);
    if (record.status !== "protected") throw new Error(`${id} is not protected`);
    if (!(await gitIsClean(this.repository.root))) {
      throw new Error("Commit the protected baseline before reopening a capability");
    }
    const baseline = await gitHead(this.repository.root);
    const authorization: ChangeAuthorization = {
      schemaVersion: 1,
      kind: "capability",
      capabilityId: id,
      reason,
      baseline,
      openedAt: now,
      contractImpact,
      allowedControlChanges: [
        ".design-control/change-authorization.json",
        `capabilities/${id}/definition.md`,
        `capabilities/${id}/capability.json`,
        `capabilities/${id}/traceability.json`,
        `capabilities/${id}/evidence/**`,
        ".design-control/reports/**"
      ]
    };
    await this.repository.saveAuthorization(authorization);
    await this.repository.saveCapability(
      transitionCapability(record, "reopened", reason, now)
    );
  }

  async markCandidate(id: string, reason: string, now = new Date().toISOString()): Promise<void> {
    const record = await this.repository.capability(id);
    if (record.status !== "implementing" && record.status !== "reopened") {
      throw new Error(`${id} cannot become a candidate from ${record.status}`);
    }
    await this.repository.saveCapability(
      transitionCapability(record, "candidate", reason, now)
    );
  }

  async protectCapability(id: string, now = new Date().toISOString()): Promise<CapabilityRecord> {
    const record = await this.repository.capability(id);
    if (record.status !== "candidate") throw new Error(`${id} is not a verified candidate`);
    const report = await this.repository.report(id);
    if (!report.passed) throw new Error(`${id} has no passing verification report`);
    if (report.authorization !== `capability:${id}`) {
      throw new Error(`Verification report does not authorize ${id}`);
    }
    const currentImplementationDigest = await ownershipDigest(
      this.repository.root,
      record.ownership
    );
    if (report.implementationDigest !== currentImplementationDigest) {
      throw new Error(`${id} implementation changed after verification`);
    }
    const base = capabilityPaths(this.repository.root, id).base;
    await stat(base);
    const protectedRecord = transitionCapability(
      record,
      "protected",
      "Founder approved verification evidence",
      now
    );
    const completed: CapabilityRecord = {
      ...protectedRecord,
      protectedBaseline: {
        commit: await gitHead(this.repository.root),
        contentDigest: currentImplementationDigest,
        protectedAt: now
      }
    };
    await this.repository.saveCapability(completed);
    await this.repository.clearAuthorization();
    return completed;
  }
}
