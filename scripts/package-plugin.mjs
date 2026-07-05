import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const template = join(root, "skills", "controlled-development", "assets", "project-template");
const tool = join(template, ".design-control", "tool");
const packagedDist = join(tool, "dist");
const packagedSchemas = join(template, ".design-control", "schemas");
const distribution = join(root, "plugins", "controlled-development");

await rm(packagedDist, { recursive: true, force: true });
await rm(packagedSchemas, { recursive: true, force: true });
await mkdir(packagedDist, { recursive: true });
await mkdir(packagedSchemas, { recursive: true });
await cp(join(root, "dist", "src"), join(packagedDist, "src"), { recursive: true });
await cp(join(root, "schemas"), packagedSchemas, { recursive: true });
await writeFile(
  join(tool, "package.json"),
  `${JSON.stringify(
    {
      name: "controlled-development-tool",
      version: "0.1.0",
      private: true,
      type: "module",
      bin: { designctl: "./dist/src/cli/index.js" },
      scripts: { designctl: "node ./dist/src/cli/index.js" },
      dependencies: { ajv: "^8.20.0", "ajv-formats": "^3.0.1", typescript: "^6.0.3" },
      engines: { node: ">=22" }
    },
    null,
    2
  )}\n`,
  "utf8"
);

await rm(distribution, { recursive: true, force: true });
await mkdir(distribution, { recursive: true });
await cp(join(root, ".codex-plugin"), join(distribution, ".codex-plugin"), { recursive: true });
await cp(
  join(root, ".claude-plugin", "plugin.json"),
  join(distribution, ".claude-plugin", "plugin.json"),
  { recursive: true }
);
await cp(join(root, "skills"), join(distribution, "skills"), { recursive: true });
await cp(join(root, "README.md"), join(distribution, "README.md"));
await cp(join(root, "LICENSE"), join(distribution, "LICENSE"));
