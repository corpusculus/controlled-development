import { readdir, readFile } from "node:fs/promises";
import { dirname, extname, join, relative, resolve } from "node:path";
import ts from "typescript";
import type { CapabilityRecord } from "../types.js";
import { globMatches } from "./glob.js";

interface TypeScriptProfile {
  enabled: boolean;
  sourceRoots: string[];
  checkStaticImports: boolean;
}

async function collectTypeScriptFiles(directory: string, output: string[]): Promise<void> {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collectTypeScriptFiles(path, output);
    else if (entry.isFile() && [".ts", ".tsx", ".mts", ".cts"].includes(extname(entry.name))) output.push(path);
  }
}

function owner(path: string, capabilities: CapabilityRecord[]): CapabilityRecord | undefined {
  return capabilities.find((capability) =>
    capability.ownership.some((pattern) => globMatches(pattern, path))
  );
}

export async function findTypeScriptDependencyViolations(
  root: string,
  capabilities: CapabilityRecord[]
): Promise<string[]> {
  const profilePath = join(root, ".design-control", "profiles", "typescript.json");
  let profile: TypeScriptProfile;
  try {
    profile = JSON.parse(await readFile(profilePath, "utf8")) as TypeScriptProfile;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  if (!profile.enabled || !profile.checkStaticImports) return [];

  const files: string[] = [];
  for (const sourceRoot of profile.sourceRoots) {
    await collectTypeScriptFiles(resolve(root, sourceRoot), files);
  }
  const violations = new Set<string>();
  for (const file of files) {
    const relativeFile = relative(root, file).replaceAll("\\", "/");
    const sourceOwner = owner(relativeFile, capabilities);
    if (!sourceOwner) continue;
    const source = await readFile(file, "utf8");
    for (const imported of ts.preProcessFile(source).importedFiles) {
      if (!imported.fileName.startsWith(".")) continue;
      const targetPath = relative(root, resolve(dirname(file), imported.fileName)).replaceAll("\\", "/");
      const targetOwner = owner(targetPath, capabilities);
      if (!targetOwner || targetOwner.id === sourceOwner.id) continue;
      if (!sourceOwner.dependencies.includes(targetOwner.id)) {
        violations.add(
          `${sourceOwner.id} imports ${targetOwner.id} from ${relativeFile} without declaring the dependency`
        );
      }
    }
  }
  return [...violations].sort();
}
