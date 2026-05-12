import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { normalizeLicense } from "./spdx.js";
import type { DependencyRecord, EvaluatedDependency, PolicyConfig, PolicyDecision } from "./types.js";

export const defaultPolicy: PolicyConfig = {
  allow: ["MIT", "Apache-2.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "Unlicense", "CC0-1.0", "0BSD"],
  warn: ["MPL-2.0", "LGPL-2.1-only", "LGPL-2.1-or-later", "LGPL-3.0-only", "LGPL-3.0-or-later"],
  deny: ["GPL-2.0-only", "GPL-2.0-or-later", "GPL-3.0-only", "GPL-3.0-or-later", "AGPL-3.0-only", "AGPL-3.0-or-later", "UNLICENSED"],
  missing: "warn",
  unknown: "warn"
};

export async function loadPolicy(cwd: string, configPath?: string): Promise<PolicyConfig> {
  const path = configPath ?? join(cwd, "licenselens.config.json");
  try {
    const parsed = JSON.parse(await readFile(path, "utf8")) as Partial<PolicyConfig>;
    return {
      allow: parsed.allow ?? defaultPolicy.allow,
      warn: parsed.warn ?? defaultPolicy.warn,
      deny: parsed.deny ?? defaultPolicy.deny,
      missing: parsed.missing ?? defaultPolicy.missing,
      unknown: parsed.unknown ?? defaultPolicy.unknown
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return defaultPolicy;
    throw new Error(`Failed to read policy config at ${path}: ${(error as Error).message}`);
  }
}

export function evaluateDependency(dep: DependencyRecord, policy: PolicyConfig): EvaluatedDependency {
  const normalizedLicense = normalizeLicense(dep.license);
  const reasons: string[] = [];
  let decision: PolicyDecision = "unknown";

  if (normalizedLicense.ids.length === 0) {
    decision = mapPolicyOutcome(dep.license ? policy.unknown : policy.missing);
    reasons.push(dep.license ? "license expression was not recognized" : "license metadata is missing");
  } else if (normalizedLicense.ids.some((id) => policy.deny.includes(id))) {
    decision = "deny";
    reasons.push("matches deny policy");
  } else if (normalizedLicense.ids.some((id) => policy.warn.includes(id))) {
    decision = "warn";
    reasons.push("matches warn policy");
  } else if (normalizedLicense.ids.every((id) => policy.allow.includes(id))) {
    decision = "allow";
    reasons.push("all license ids match allow policy");
  } else {
    decision = mapPolicyOutcome(policy.unknown);
    reasons.push("license id is not listed in allow/warn/deny policy");
  }

  return { ...dep, normalizedLicense, decision, reasons };
}

export function mapPolicyOutcome(outcome: "allow" | "warn" | "deny"): PolicyDecision {
  return outcome;
}
