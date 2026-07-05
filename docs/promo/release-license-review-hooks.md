# Release License Review Hooks

## Short launch note

LicenseLens gives Node maintainers a local-first license policy check for
release candidates. It reads lockfiles, applies a small allow/warn/deny policy,
and can produce human, JSON, or Markdown output without registry lookups or
telemetry.

## Social hooks

- "Before a release, I want a boring answer: which dependency licenses are
  allowed, warned, denied, missing, or unknown? LicenseLens keeps that check
  local and reviewable."
- "License policy checks should be CI-friendly without becoming legal theater.
  LicenseLens exits `2` on denied dependencies and writes a Markdown report for
  the release trail."
- "If lockfile metadata is incomplete, LicenseLens reports uncertainty instead
  of hiding it behind a network lookup."

## Demo clip beats

1. Run `bash demo/run-release-license-review.sh`.
2. Show the human scan for a mixed fixture.
3. Show `check` returning exit code `2` for denied dependencies.
4. Show the generated Markdown report header.
5. Close on the local-first constraints: no package registry calls, no
   telemetry, and no legal-advice claims.
