# Project System Definition

This repository uses Controlled Development.

Start with `system/definition.md`, then define one business capability at a time under `capabilities/`.

## Tool setup

Install the isolated control tool:

```bash
npm install --ignore-scripts --prefix .design-control/tool
```

Run it from the repository root:

```bash
npm --prefix .design-control/tool run designctl -- validate --root "$PWD"
```

## Normal lifecycle

1. Complete and approve the system definition.
2. Copy `capabilities/_template/` to a named capability.
3. Complete and approve the capability specification.
4. Begin one authorized change.
5. Implement only within the declared ownership boundary.
6. Verify scope, traceability, and impacted checks.
7. Review the evidence and protect the capability.

See `docs/architecture/README.md` for the artifact map.
