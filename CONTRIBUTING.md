# Contributing

Thanks for helping improve LicenseLens.

## Local setup

```bash
npm install
npm test
npm run check
npm run build
npm run smoke
```

## Principles

- Keep scans local-first and deterministic.
- Prefer explicit uncertainty over silent assumptions.
- Add fixtures for every parser or policy behavior change.
- Do not add telemetry, registry calls, or secret handling without a clear design discussion.

## Pull requests

Good PRs include:

- A short problem statement.
- Tests or fixtures for behavior changes.
- Updated README/docs when CLI output or flags change.
- A note about any license-policy tradeoff.

## Commit style

Use small, meaningful commits such as `feat:`, `fix:`, `test:`, `docs:`, and `chore:`.
