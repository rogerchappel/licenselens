# LicenseLens

LicenseLens is a local-first TypeScript CLI that inventories dependency licenses and checks them against a small, readable policy. It is built for OSS maintainers and agentic release flows that need a deterministic answer to: “is anything here worth stopping the release for?”

It does **not** call package registries, send telemetry, or pretend to be legal advice.

## Install

```bash
npm install --save-dev licenselens
```

For local development from this repo:

```bash
npm install
npm run build
node dist/src/cli.js scan --cwd test/fixtures/permissive
```

## Commands

```bash
licenselens scan --cwd . --format human
licenselens check --cwd . --format json
licenselens report --cwd . --output LICENSELENS.md
```

The package also publishes the short alias `llens` for the same CLI:

```bash
llens check --cwd . --format human
```

- `scan` prints an inventory with allow/warn/deny decisions.
- `check` exits `2` when denied dependencies are present, which makes it CI-friendly.
- `report` writes a Markdown report for release notes, PRs, or audit folders.

To see all three surfaces against a fixture-backed release review, run:

```sh
bash demo/run-release-license-review.sh
```

The walkthrough is documented in
[docs/tutorials/release-license-review.md](docs/tutorials/release-license-review.md),
with promotion-ready hooks in
[docs/promo/release-license-review-hooks.md](docs/promo/release-license-review-hooks.md).

## Policy config

Create `licenselens.config.json` in your project root:

```json
{
  "allow": ["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC"],
  "warn": ["MPL-2.0", "LGPL-3.0-only"],
  "deny": ["GPL-3.0-only", "AGPL-3.0-only", "UNLICENSED"],
  "missing": "warn",
  "unknown": "deny"
}
```

Defaults allow common permissive licenses, warn on weak copyleft or missing/unknown metadata, and deny GPL/AGPL/UNLICENSED.

## Supported inputs

- npm `package-lock.json` v2/v3 package entries.
- npm legacy lock `dependencies` entries when license metadata is present.
- pnpm lock package blocks with `license` hints.
- `package.json` dependency names as a last-resort inventory, marked as missing license metadata.

V1 intentionally stays offline. If lock metadata is incomplete, LicenseLens reports uncertainty instead of hiding it.

## Example output

```text
LicenseLens scanned 4 dependencies
allow=1 warn=1 deny=2 unknown=0

✓ ok-lib@1.0.0 Apache-2.0 — allow (all license ids match allow policy)
! mpl-lib@2.0.0 MPL-2.0 — warn (matches warn policy)
✕ gpl-lib@3.0.0 GPL-3.0-only — deny (matches deny policy)
✕ mystery-lib@4.0.0 Some-Custom-License — deny (license expression was not recognized)
```

## Development

```bash
npm test
npm run check
npm run build
npm run smoke
bash scripts/validate.sh
```
## CLI Help Smoke

Confirm the packaged command starts and prints its help text before relying on a release tarball or downstream automation:

```bash
npm run build
node ./dist/src/cli.js --help
```

The command should exit successfully, print the available options, and avoid reading project files or contacting external services.

## Safety and legal note

LicenseLens is a release-readiness aid, not legal advice. Treat deny/warn results as prompts for human review. The CLI reads local files only and has no telemetry, registry lookups, or secrets handling.

## Release readiness

Run the same checks expected before opening or cutting a release:

```sh
npm run check
npm run test
npm run build
npm run smoke
npm run package:smoke
npm run release:check
```

Use `npm pack --dry-run` to confirm the published package contains the CLI/runtime files plus README, license, security, support, and release notes.

## Release Verification

Before publishing or tagging a release, run the same verification path used by CI:

- `npm run release:check`
- `npm run package:smoke`

See `docs/release-readiness.md` for the package surface, CLI bins, and reviewer checklist.
