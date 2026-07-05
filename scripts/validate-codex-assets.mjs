import { access } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";

const codexHome = process.env.CODEX_HOME ?? join(homedir(), ".codex");
const validations = [
  {
    script: join(codexHome, "skills", ".system", "skill-creator", "scripts", "quick_validate.py"),
    args: ["skills/controlled-development"]
  },
  {
    script: join(codexHome, "skills", ".system", "plugin-creator", "scripts", "validate_plugin.py"),
    args: ["."]
  }
];

for (const validation of validations) {
  try {
    await access(validation.script);
  } catch {
    process.stdout.write(`Skipping unavailable Codex validator: ${validation.script}\n`);
    continue;
  }
  await new Promise((resolve, reject) => {
    const child = spawn("python3", [validation.script, ...validation.args], {
      stdio: "inherit",
      shell: false
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${validation.script} exited with ${String(code)}`));
    });
  });
}
