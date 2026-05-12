import { dirname, join } from "node:path";
import { exists, readJson } from "./fs.js";
import { findLicenseFile } from "./licenseFiles.js";
import type { DependencyRecord } from "./types.js";

interface PackageLock {
  lockfileVersion?: number;
  packages?: Record<string, LockPackage>;
  dependencies?: Record<string, LockPackage>;
}

interface LockPackage {
  version?: string;
  license?: unknown;
  dev?: boolean;
  resolved?: string;
  dependencies?: Record<string, string>;
}

export async function readPackageLock(path: string, includeDev = false): Promise<DependencyRecord[]> {
  const lock = await readJson<PackageLock>(path);
  if (lock.packages) return readLockfilePackages(path, lock.packages, includeDev);
  return readLegacyDependencies(lock.dependencies ?? {}, includeDev);
}

async function readLockfilePackages(path: string, packages: Record<string, LockPackage>, includeDev: boolean): Promise<DependencyRecord[]> {
  const rootDeps = new Set(Object.keys(packages[""]?.dependencies ?? {}));
  const records: DependencyRecord[] = [];
  for (const [pkgPath, pkg] of Object.entries(packages)) {
    if (!pkgPath.startsWith("node_modules/") || !pkg.version) continue;
    if (pkg.dev && !includeDev) continue;
    const name = pkgPath.replace(/^node_modules\//, "");
    const packageDir = join(dirname(path), pkgPath);
    const packageJsonPath = join(packageDir, "package.json");
    const licenseFromInstalled = await readInstalledLicense(packageJsonPath);
    const licenseFile = await findLicenseFile(packageDir);
    records.push({
      name,
      version: pkg.version,
      license: stringifyLicense(pkg.license ?? licenseFromInstalled),
      licenseFile,
      path: pkgPath,
      source: "package-lock",
      direct: rootDeps.has(name)
    });
  }
  return dedupe(records);
}

function readLegacyDependencies(deps: Record<string, LockPackage>, includeDev: boolean): DependencyRecord[] {
  const records: DependencyRecord[] = [];
  for (const [name, dep] of Object.entries(deps)) {
    if (dep.dev && !includeDev) continue;
    records.push({ name, version: dep.version ?? "0.0.0", license: stringifyLicense(dep.license), source: "package-lock" });
  }
  return dedupe(records);
}

async function readInstalledLicense(packageJsonPath: string): Promise<unknown> {
  if (!(await exists(packageJsonPath))) return undefined;
  try {
    const pkg = await readJson<{ license?: unknown; licenses?: unknown }>(packageJsonPath);
    return pkg.license ?? pkg.licenses;
  } catch {
    return undefined;
  }
}

function stringifyLicense(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(stringifyLicense).filter(Boolean).join(" OR ") || undefined;
  if (value && typeof value === "object" && "type" in value) {
    const type = (value as { type?: unknown }).type;
    return typeof type === "string" ? type : undefined;
  }
  return undefined;
}

function dedupe(records: DependencyRecord[]): DependencyRecord[] {
  const seen = new Map<string, DependencyRecord>();
  for (const record of records) seen.set(`${record.name}@${record.version}`, record);
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}
