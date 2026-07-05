# CI Integration

The generated GitHub Actions workflow is a thin adapter around the provider-neutral CLI.

It performs:

1. A full-history checkout so the authorization baseline is available.
2. Installation of the isolated `.design-control/tool` package.
3. Artifact validation.
4. Verification when an active change authorization exists.

Other CI providers should run the same CLI commands from a clean checkout with enough Git history to resolve the recorded baseline.

Verification commands are trusted repository code. Run them with the same secret and permission restrictions used for application tests. Reports redact values from environment variables whose names resemble tokens, passwords, secrets, or API keys, but projects must still avoid printing secrets.
