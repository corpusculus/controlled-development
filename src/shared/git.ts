import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

async function git(cwd: string, args: string[]): Promise<string> {
  try {
    const { stdout } = await execFileAsync("git", args, {
      cwd,
      encoding: "utf8",
      maxBuffer: 4 * 1024 * 1024
    });
    return stdout.trim();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Git command failed: git ${args.join(" ")}\n${message}`);
  }
}

export async function gitHead(cwd: string): Promise<string> {
  return git(cwd, ["rev-parse", "HEAD"]);
}

export async function gitRoot(cwd: string): Promise<string> {
  return git(cwd, ["rev-parse", "--show-toplevel"]);
}

export async function gitIsClean(cwd: string): Promise<boolean> {
  const tracked = await git(cwd, ["status", "--porcelain", "--untracked-files=all"]);
  return tracked.length === 0;
}

export async function changedPaths(cwd: string, baseline: string): Promise<string[]> {
  const status = await git(cwd, ["diff", "--name-status", "--find-renames", baseline, "--"]);
  const untracked = await git(cwd, ["ls-files", "--others", "--exclude-standard"]);
  const paths = new Set<string>();

  for (const line of status.split("\n").filter(Boolean)) {
    const fields = line.split("\t");
    const code = fields[0] ?? "";
    if (code.startsWith("R") || code.startsWith("C")) {
      if (fields[1]) paths.add(fields[1]);
      if (fields[2]) paths.add(fields[2]);
    } else if (fields[1]) {
      paths.add(fields[1]);
    }
  }
  for (const path of untracked.split("\n").filter(Boolean)) paths.add(path);
  return [...paths].sort();
}
