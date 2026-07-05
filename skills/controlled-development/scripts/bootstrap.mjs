#!/usr/bin/env node
import { copyFile, mkdir, readdir, stat } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

function parse(argv) {
  const result = { target: process.cwd() };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--target" && argv[index + 1]) {
      result.target = argv[index + 1];
      index += 1;
    }
  }
  return result;
}

async function listFiles(root, current = root, output = []) {
  for (const entry of await readdir(current, { withFileTypes: true })) {
    const path = join(current, entry.name);
    if (entry.isDirectory()) await listFiles(root, path, output);
    else if (entry.isFile()) output.push(relative(root, path));
  }
  return output.sort();
}

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

const { target } = parse(process.argv.slice(2));
const targetRoot = resolve(target);
const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const templateRoot = resolve(scriptDirectory, "..", "assets", "project-template");
const files = await listFiles(templateRoot);
const conflicts = [];
for (const file of files) {
  const destination = join(targetRoot, file);
  if (await exists(destination)) conflicts.push(file);
}

if (conflicts.length > 0) {
  process.stderr.write(
    `Initialization stopped; these files already exist:\n${conflicts.map((file) => `- ${file}`).join("\n")}\n`
  );
  process.exitCode = 2;
} else {
  await mkdir(targetRoot, { recursive: true });
  for (const file of files) {
    const source = join(templateRoot, file);
    const destination = join(targetRoot, file);
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(source, destination);
  }
  process.stdout.write(
    `Controlled Development initialized in ${targetRoot}.\n` +
      "Install the isolated tool dependencies in .design-control/tool before running designctl.\n"
  );
}
