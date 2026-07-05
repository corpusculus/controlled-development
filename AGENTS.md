# Controlled Development

This repository implements the `controlled-development` Codex plugin.

## Commands

- Install dependencies: `npm install`
- Run tests: `npm test`
- Build the packaged plugin: `npm run package:plugin`
- Run all validation: `npm run check`

## Constraints

- Keep the skill focused; move detailed guidance into `references/`.
- Keep the generated project artifacts language-independent.
- Treat the TypeScript CLI and CI as enforcement; prose instructions are advisory.
- Never claim that passing checks prove the absence of defects.
- Do not add provider-specific SaaS implementations to the base template.

## Done

A change is complete when unit and integration tests pass, the packaged template is current, and both the skill and plugin validators pass.
