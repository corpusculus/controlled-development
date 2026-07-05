import { readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import type {
  CapabilityRecord,
  ChangeAuthorization,
  SystemRecord,
  TraceabilityRecord,
  VerificationReport
} from "../types.js";
import { readJson, writeJson } from "../shared/io.js";
import { capabilityPaths, projectPaths } from "./paths.js";

export class ArtifactRepository {
  constructor(readonly root: string) {}

  async system(): Promise<SystemRecord> {
    return readJson<SystemRecord>(projectPaths(this.root).system);
  }

  async saveSystem(record: SystemRecord): Promise<void> {
    await writeJson(projectPaths(this.root).system, record);
  }

  async capability(id: string): Promise<CapabilityRecord> {
    return readJson<CapabilityRecord>(capabilityPaths(this.root, id).record);
  }

  async saveCapability(record: CapabilityRecord): Promise<void> {
    await writeJson(capabilityPaths(this.root, record.id).record, record);
  }

  async capabilities(): Promise<CapabilityRecord[]> {
    const root = projectPaths(this.root).capabilities;
    const entries = await readdir(root, { withFileTypes: true });
    const records: CapabilityRecord[] = [];
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (!entry.isDirectory() || entry.name.startsWith("_")) continue;
      records.push(await readJson<CapabilityRecord>(join(root, entry.name, "capability.json")));
    }
    return records;
  }

  async traceability(id: string): Promise<TraceabilityRecord> {
    return readJson<TraceabilityRecord>(capabilityPaths(this.root, id).traceability);
  }

  async authorization(): Promise<ChangeAuthorization> {
    return readJson<ChangeAuthorization>(projectPaths(this.root).authorization);
  }

  async saveAuthorization(record: ChangeAuthorization): Promise<void> {
    await writeJson(projectPaths(this.root).authorization, record);
  }

  async clearAuthorization(): Promise<void> {
    await rm(projectPaths(this.root).authorization, { force: true });
  }

  async saveReport(capabilityId: string, report: VerificationReport): Promise<void> {
    await writeJson(capabilityPaths(this.root, capabilityId).evidence, report);
    await writeJson(join(projectPaths(this.root).reports, "latest.json"), report);
  }

  async report(capabilityId: string): Promise<VerificationReport> {
    return readJson<VerificationReport>(capabilityPaths(this.root, capabilityId).evidence);
  }
}
