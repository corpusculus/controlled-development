import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative } from "node:path";
import { globMatches } from "../scope/glob.js";

export function sha256(parts: Array<string | Buffer>): string {
  const hash = createHash("sha256");
  for (const part of parts) hash.update(part);
  return hash.digest("hex");
}

export function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  if (value && typeof value === "object") {
    const object = value as Record<string, unknown>;
    return `{${Object.keys(object)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableJson(object[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

async function collectFiles(root: string, current: string, output: string[]): Promise<void> {
  const entries = await readdir(current, { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(current, entry.name);
    if (entry.isDirectory()) await collectFiles(root, path, output);
    else if (entry.isFile()) output.push(relative(root, path));
  }
}

export async function directoryDigest(root: string): Promise<string> {
  if (!(await stat(root)).isDirectory()) throw new Error(`${root} is not a directory`);
  const files: string[] = [];
  await collectFiles(root, root, files);
  const parts: Array<string | Buffer> = [];
  for (const file of files) {
    parts.push(file, "\0", await readFile(join(root, file)), "\0");
  }
  return sha256(parts);
}

export async function ownershipDigest(root: string, patterns: string[]): Promise<string> {
  const files: string[] = [];
  await collectFiles(root, root, files);
  const owned = files
    .filter((file) => !file.startsWith(".git/") && !file.includes("/node_modules/"))
    .filter((file) => patterns.some((pattern) => globMatches(pattern, file)))
    .sort();
  const parts: Array<string | Buffer> = [];
  for (const file of owned) {
    parts.push(file, "\0", await readFile(join(root, file)), "\0");
  }
  return sha256(parts);
}
