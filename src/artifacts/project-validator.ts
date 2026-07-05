import { access } from "node:fs/promises";
import { ArtifactRepository } from "./repository.js";
import { capabilityPaths, projectPaths } from "./paths.js";
import { ArtifactValidator } from "./validator.js";
import { capabilitySpecDigest, systemSpecDigest } from "../lifecycle/digests.js";
import { checkTraceability } from "../verification/traceability.js";
import { validateDependencyGraph } from "../scope/dependencies.js";
import { ownershipDigest } from "../shared/hash.js";

export interface ProjectValidation {
  valid: boolean;
  errors: string[];
}

export async function validateProject(
  repository: ArtifactRepository,
  validator: ArtifactValidator
): Promise<ProjectValidation> {
  const errors: string[] = [];
  const collect = async (label: string, operation: () => Promise<void>): Promise<void> => {
    try {
      await operation();
    } catch (error) {
      errors.push(`${label}: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  const system = await repository.system();
  await collect("system schema", async () => validator.validate("system", system));
  await collect("system definition", async () => access(projectPaths(repository.root).systemDefinition));
  if (system.status === "approved") {
    await collect("system approval", async () => {
      if (!system.approval) throw new Error("missing approval");
      if ((await systemSpecDigest(repository.root, system)) !== system.approval.digest) {
        throw new Error("stale approval digest");
      }
    });
  }

  const capabilities = await repository.capabilities();
  const ids = new Set<string>();
  const requirementIds = new Set<string>();
  for (const capability of capabilities) {
    await collect(`${capability.id} schema`, async () => validator.validate("capability", capability));
    if (ids.has(capability.id)) errors.push(`duplicate capability id: ${capability.id}`);
    ids.add(capability.id);
    await collect(`${capability.id} definition`, async () => access(capabilityPaths(repository.root, capability.id).definition));
    for (const requirement of capability.requirements) {
      const qualified = `${capability.id}:${requirement.id}`;
      if (requirementIds.has(qualified)) errors.push(`duplicate requirement id: ${qualified}`);
      requirementIds.add(qualified);
    }
    if (capability.approval) {
      await collect(`${capability.id} approval`, async () => {
        if ((await capabilitySpecDigest(repository.root, capability)) !== capability.approval?.digest) {
          throw new Error("stale approval digest");
        }
      });
    }
    if (capability.status === "protected") {
      await collect(`${capability.id} protected baseline`, async () => {
        if (!capability.protectedBaseline) throw new Error("missing protected baseline");
        const current = await ownershipDigest(repository.root, capability.ownership);
        if (current !== capability.protectedBaseline.contentDigest) {
          throw new Error("owned implementation differs from protected baseline");
        }
      });
    }
    await collect(`${capability.id} traceability`, async () => {
      const traceability = await repository.traceability(capability.id);
      validator.validate("traceability", traceability);
      const result = checkTraceability(capability, traceability);
      if (!result.complete) {
        throw new Error(
          `missing requirements [${result.missingRequirements.join(", ")}], unknown checks [${result.unknownChecks.join(", ")}]`
        );
      }
    });
  }
  await collect("dependency graph", async () => validateDependencyGraph(capabilities));
  return { valid: errors.length === 0, errors };
}
