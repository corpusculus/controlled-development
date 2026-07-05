import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

async function json(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

const codexPlugin = await json(".codex-plugin/plugin.json");
const claudePlugin = await json(".claude-plugin/plugin.json");
const codexMarketplace = await json(".agents/plugins/marketplace.json");
const claudeMarketplace = await json(".claude-plugin/marketplace.json");
const skill = await readFile("skills/controlled-development/SKILL.md", "utf8");

requireValue(codexPlugin.name === "controlled-development", "Codex plugin name mismatch");
requireValue(claudePlugin.name === codexPlugin.name, "Claude and Codex plugin names differ");
requireValue(claudePlugin.version === codexPlugin.version, "Claude and Codex versions differ");
requireValue(skill.startsWith("---\nname: controlled-development\n"), "Skill frontmatter is invalid");
requireValue(!skill.includes("[TODO:"), "Skill contains TODO placeholders");
requireValue(
  codexMarketplace.plugins?.[0]?.source?.path === "./plugins/controlled-development",
  "Codex marketplace source mismatch"
);
requireValue(
  claudeMarketplace.plugins?.[0]?.source === "./plugins/controlled-development",
  "Claude marketplace source mismatch"
);

for (const path of [
  "plugins/controlled-development/.codex-plugin/plugin.json",
  "plugins/controlled-development/.claude-plugin/plugin.json",
  "plugins/controlled-development/skills/controlled-development/SKILL.md",
  "plugins/controlled-development/skills/controlled-development/assets/project-template/.design-control/tool/dist/src/cli/index.js"
]) {
  await access(path);
}

process.stdout.write("Cross-platform plugin structure is valid.\n");
