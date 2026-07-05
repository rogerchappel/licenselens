# Release License Review Demo

This demo uses the checked-in mixed fixture to show the three release-review
surfaces LicenseLens provides: a human scan, a CI exit code, and a Markdown
report that can be attached to release notes.

## Run the demo

```sh
bash demo/run-release-license-review.sh
```

The script builds the local CLI, scans `test/fixtures/mixed`, verifies that
`check` exits `2` when denied dependencies are present, and writes a temporary
Markdown report.

## How to adapt it

Use `scan` while reviewing a release candidate locally:

```sh
licenselens scan --cwd . --format human
```

Use `check` in CI when policy failures should block a release:

```sh
licenselens check --cwd . --format json
```

Use `report` when a PR, release note, or audit folder needs an inspectable
artifact:

```sh
licenselens report --cwd . --output LICENSELENS.md
```

LicenseLens stays offline. If lock metadata is missing or unknown, the output
surfaces that uncertainty instead of querying registries or inventing license
metadata.
