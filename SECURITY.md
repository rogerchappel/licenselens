# Security

LicenseLens reads local project metadata and emits local reports. It should not contact package registries, analytics services, or other network endpoints during scans.

## Supported versions

The initial `0.x` line receives best-effort fixes on `main`.

## Reporting a vulnerability

Open a private GitHub vulnerability report when available, or create an issue with sensitive details omitted and ask for a secure contact path.

Please include:

- Version or commit.
- Operating system and Node version.
- Reproduction steps using a minimal fixture if possible.
- Whether local files outside the requested project root were accessed.

## Design expectations

- No telemetry.
- No registry lookups in V1.
- No execution of dependency code.
- No secret scanning or collection.
- Errors should name the local file that failed without dumping unrelated environment data.
