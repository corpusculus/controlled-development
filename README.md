# Controlled Development

Controlled Development is a Codex and Claude Code plugin for designing and delivering one verified capability at a time. It combines a guided founder interview with deterministic repository checks for scope, traceability, dependencies, and declared tests.

## What it controls

- A readable system definition approved before capability work
- One active business capability per ordinary change
- Explicit capability inputs, outputs, failures, dependencies, and owned paths
- Requirement-to-check traceability
- Detection of out-of-scope edits
- Dependent regression checks when protected behavior is reopened
- Concise evidence reports before founder approval

Passing checks provide bounded evidence, not proof that software has no defects.

## Develop the plugin

```bash
npm install
npm run check
```

The packaging step compiles the TypeScript control tool and copies it with the schemas into the skill's project template.

## Install from GitHub

### Codex

```bash
codex plugin marketplace add corpusculus/controlled-development
codex plugin add controlled-development@controlled-development
```

Start a new thread and invoke `$controlled-development`.

### Claude Code

```text
/plugin marketplace add corpusculus/controlled-development
/plugin install controlled-development@controlled-development-marketplace
```

Invoke `/controlled-development-marketplace:controlled-development`.

## Use locally

Point Codex or Claude Code at the local plugin during development and ask it to define a new system, build the next capability, verify a change, or reopen protected behavior.

The generated repository contains its own isolated `.design-control/tool` package so it does not impose a framework or root package manager on the application.

## Security boundary

The workflow is intended to prevent and detect accidental scope expansion by a cooperating coding agent. A malicious actor with repository write access can alter code, policy, tests, and history; v1 does not cryptographically attest human approval.
