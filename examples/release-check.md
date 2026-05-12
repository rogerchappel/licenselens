# Release check example

Use LicenseLens as a pre-release gate:

```bash
npm run build
licenselens check --cwd . --config licenselens.config.json --format human
licenselens report --cwd . --output reports/licenses.md
```

Suggested handling:

- `allow`: proceed.
- `warn`: review obligations and document a decision.
- `deny`: stop the release until the dependency is removed, replaced, or explicitly approved.
- missing/unknown: inspect package metadata manually; the tool stays conservative when it cannot classify confidently.
