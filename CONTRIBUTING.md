# Contributing

Thanks for helping improve RAVENSTRIKE. The project is experimental, so focused changes with clear tests are especially valuable.

## Development Setup

```bash
git clone https://github.com/purnanandiboina/RAVENSTRIKE.git
cd RAVENSTRIKE
npm ci
npm test
npm run validate
```

## Pull Requests

1. Open an issue first for substantial behavior or architecture changes.
2. Keep changes focused and avoid unrelated refactors.
3. Add or update tests for behavior changes.
4. Update public schemas and documentation when contracts change.
5. Run `npm run check` before submitting.

Never include real alerts, credentials, customer identifiers, internal hostnames, or proprietary detection content in tests and examples.

## Commit Style

Use concise conventional-style messages where practical, such as:

```text
feat: add Sentinel query adapter
fix: score first baseline observation as rare
docs: clarify experimental learning behavior
```
