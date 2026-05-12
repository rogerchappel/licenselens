import type { EvaluatedDependency, ScanResult } from "./types.js";

export function toJson(result: ScanResult): string {
  return `${JSON.stringify(result, null, 2)}\n`;
}

export function toMarkdown(result: ScanResult): string {
  const lines = [
    "# LicenseLens Report",
    "",
    `Generated: ${result.generatedAt}`,
    `Project: \`${result.cwd}\``,
    "",
    "## Summary",
    "",
    `- Total dependencies: ${result.summary.total}`,
    `- Allow: ${result.summary.allow}`,
    `- Warn: ${result.summary.warn}`,
    `- Deny: ${result.summary.deny}`,
    `- Unknown: ${result.summary.unknown}`,
    "",
    "## Dependencies",
    "",
    "| Package | Version | License | License file | Decision | Reason |",
    "| --- | --- | --- | --- | --- | --- |"
  ];

  for (const dep of result.dependencies) {
    lines.push(`| ${escapeCell(dep.name)} | ${escapeCell(dep.version)} | ${escapeCell(dep.normalizedLicense.normalized)} | ${escapeCell(dep.licenseFile ?? "not found")} | ${dep.decision} | ${escapeCell(dep.reasons.join("; "))} |`);
  }

  lines.push("", legalNote());
  return `${lines.join("\n")}\n`;
}

export function toHuman(result: ScanResult): string {
  const rows = result.dependencies.map(formatDependency);
  return [
    `LicenseLens scanned ${result.summary.total} dependencies`,
    `allow=${result.summary.allow} warn=${result.summary.warn} deny=${result.summary.deny} unknown=${result.summary.unknown}`,
    "",
    ...rows,
    "",
    legalNote()
  ].join("\n");
}

function formatDependency(dep: EvaluatedDependency): string {
  const icon = dep.decision === "allow" ? "✓" : dep.decision === "deny" ? "✕" : dep.decision === "warn" ? "!" : "?";
  const licenseFile = dep.licenseFile ? ` license-file=${dep.licenseFile}` : " license-file=not-found";
  return `${icon} ${dep.name}@${dep.version} ${dep.normalizedLicense.normalized}${licenseFile} — ${dep.decision} (${dep.reasons.join("; ")})`;
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function legalNote(): string {
  return "LicenseLens is a local policy aid, not legal advice.";
}
