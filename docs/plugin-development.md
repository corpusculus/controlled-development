# Plugin Development

## Source and package boundary

- `src/` contains the TypeScript control tool.
- `schemas/` contains canonical JSON Schemas.
- `skills/controlled-development/` contains workflow instructions and project assets.
- `scripts/package-plugin.mjs` compiles the control tool and copies compiled output and schemas into the project template.
- `.codex-plugin/` and `.claude-plugin/` contain product-specific manifests around the shared Agent Skill.
- `plugins/controlled-development/` is generated distribution output consumed by both marketplaces.

Generated runtime files under the project template are package output. Edit their root sources instead.

## Validation

Run `npm run check` before publishing or installing a new local build. It runs tests, packages the template, validates the skill, and validates the plugin manifest.

Test the packaged bootstrap in a clean temporary repository. Source-level tests alone do not prove that skill references, compiled modules, schemas, and dependencies were packaged correctly.
