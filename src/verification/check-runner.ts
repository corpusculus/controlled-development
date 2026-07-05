import { spawn } from "node:child_process";
import type { CapabilityRecord, CheckResult, VerificationCheck } from "../types.js";

const maxOutputBytes = 32 * 1024;

function redactSecrets(output: string, env: NodeJS.ProcessEnv): string {
  let redacted = output;
  for (const [key, value] of Object.entries(env)) {
    if (!value || value.length < 6 || !/(secret|token|password|api[_-]?key)/i.test(key)) continue;
    redacted = redacted.replaceAll(value, `[REDACTED:${key}]`);
  }
  return redacted.slice(0, maxOutputBytes);
}

export async function runCheck(
  root: string,
  capabilityId: string,
  check: VerificationCheck
): Promise<CheckResult> {
  const started = Date.now();
  const timeoutMs = check.timeoutMs ?? 120_000;
  return new Promise((resolve) => {
    const child = spawn(check.command, check.args ?? [], {
      cwd: root,
      env: process.env,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"]
    });
    const chunks: Buffer[] = [];
    let timedOut = false;
    const capture = (chunk: Buffer): void => {
      if (Buffer.concat(chunks).length < maxOutputBytes) chunks.push(chunk);
    };
    child.stdout.on("data", capture);
    child.stderr.on("data", capture);
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGTERM");
    }, timeoutMs);
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({
        capabilityId,
        checkId: check.id,
        passed: false,
        exitCode: null,
        timedOut,
        durationMs: Date.now() - started,
        output: redactSecrets(error.message, process.env)
      });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      const output = redactSecrets(Buffer.concat(chunks).toString("utf8"), process.env);
      resolve({
        capabilityId,
        checkId: check.id,
        passed: !timedOut && code === 0,
        exitCode: code,
        timedOut,
        durationMs: Date.now() - started,
        output
      });
    });
  });
}

export async function runCapabilityChecks(
  root: string,
  capability: CapabilityRecord
): Promise<CheckResult[]> {
  const results: CheckResult[] = [];
  for (const check of capability.verification) {
    results.push(await runCheck(root, capability.id, check));
  }
  return results;
}
