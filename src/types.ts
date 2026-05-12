export type PolicyDecision = "allow" | "warn" | "deny" | "unknown";

export interface DependencyRecord {
  name: string;
  version: string;
  license?: string;
  licenseFile?: string;
  path?: string;
  source: "package-lock" | "pnpm-lock" | "package-json" | "node-modules";
  direct?: boolean;
}

export interface NormalizedLicense {
  raw: string;
  ids: string[];
  normalized: string;
  confidence: "high" | "medium" | "low";
  notes: string[];
}

export interface PolicyConfig {
  allow: string[];
  warn: string[];
  deny: string[];
  missing: "warn" | "deny" | "allow";
  unknown: "warn" | "deny" | "allow";
}

export interface EvaluatedDependency extends DependencyRecord {
  normalizedLicense: NormalizedLicense;
  decision: PolicyDecision;
  reasons: string[];
}

export interface ScanOptions {
  cwd: string;
  includeDev?: boolean;
  policy?: PolicyConfig;
}

export interface ScanResult {
  cwd: string;
  generatedAt: string;
  dependencies: EvaluatedDependency[];
  summary: Record<PolicyDecision, number> & { total: number };
  policy: PolicyConfig;
}

export interface CliResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}
