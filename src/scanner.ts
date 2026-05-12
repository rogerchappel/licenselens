import { join } from "node:path";
import { exists } from "./fs.js";
import { readPackageLock } from "./packageLock.js";
import { evaluateDependency, loadPolicy } from "./policy.js";
import { readPnpmLock } from "./pnpmLock.js";
import type { DependencyRecord, PolicyDecision, ScanOptions, ScanResult } from "./types.js";

export async function scanProject(options: ScanOptions): Promise<ScanResult> {
  const cwd = options.cwd;
  const policy = options.policy ?? (await loadPolicy(cwd));
  const dependencies = await discoverDependencies(cwd, options.includeDev ?? false);
  const evaluated = dependencies.map((dep) => evaluateDependency(dep, policy));
  const summary = summarize(evaluated.map((dep) => dep.decision));
  return {
    cwd,
    generatedAt: new Date().toISOString(),
    dependencies: evaluated,
    summary,
    policy
  };
}

export async function discoverDependencies(cwd: string, includeDev = false): Promise<DependencyRecord[]> {
  const packageLock = join(cwd, "package-lock.json");
  if (await exists(packageLock)) return readPackageLock(packageLock, includeDev);

  const pnpmLock = join(cwd, "pnpm-lock.yaml");
  if (await exists(pnpmLock)) return readPnpmLock(pnpmLock, includeDev);

  const pkg = join(cwd, "package.json");
  if (await exists(pkg)) return readPackageJsonDeps(pkg);

  throw new Error(`No supported dependency metadata found in ${cwd}`);
}

async function readPackageJsonDeps(path: string): Promise<DependencyRecord[]> {
  const { readJson } = await import("./fs.js");
  const pkg = await readJson<{ dependencies?: Record<string, string>; devDependencies?: Record<string, string> }>(path);
  return Object.entries(pkg.dependencies ?? {}).map(([name, version]) => ({
    name,
    version,
    source: "package-json"
  }));
}

function summarize(decisions: PolicyDecision[]): ScanResult["summary"] {
  const summary = { allow: 0, warn: 0, deny: 0, unknown: 0, total: decisions.length };
  for (const decision of decisions) summary[decision] += 1;
  return summary;
}
