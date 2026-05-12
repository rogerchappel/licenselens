export { main } from "./cli.js";
export { defaultPolicy, evaluateDependency, loadPolicy } from "./policy.js";
export { toHuman, toJson, toMarkdown } from "./reporter.js";
export { scanProject, discoverDependencies } from "./scanner.js";
export { normalizeLicense } from "./spdx.js";
export type { DependencyRecord, EvaluatedDependency, NormalizedLicense, PolicyConfig, PolicyDecision, ScanResult } from "./types.js";
