# Architecture

LicenseLens is intentionally small and offline.

## Flow

1. CLI parses command flags.
2. Scanner chooses the first supported local metadata source: npm lock, pnpm lock, then package.json.
3. SPDX-ish normalization extracts common license identifiers without network calls.
4. Policy evaluation maps each dependency to allow/warn/deny/unknown.
5. Reporters render human text, JSON, or Markdown.

## Boundaries

- No registry lookups in V1.
- No telemetry.
- No legal conclusions; reports are policy aids.
- Unknown or missing license data is surfaced explicitly.

## Extension points

Future readers can add parsers for other ecosystems by returning `DependencyRecord[]`, then reusing the existing policy and reporter modules.
