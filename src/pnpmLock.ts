import { readFile } from "node:fs/promises";
import type { DependencyRecord } from "./types.js";

export async function readPnpmLock(path: string, includeDev = false): Promise<DependencyRecord[]> {
  const text = await readFile(path, "utf8");
  const records: DependencyRecord[] = [];
  const blockPattern = /^\s{2}(?:'|")?([^'"\n:]+)@([^'"\n:]+)(?:'|")?:\n([\s\S]*?)(?=^\s{2}(?:'|")?[^'"\n:]+@|\Z)/gm;
  for (const match of text.matchAll(blockPattern)) {
    const [, rawName, rawVersion, block] = match;
    if (!rawName || !rawVersion || !block) continue;
    if (!includeDev && /^\s{4}dev:\s+true$/m.test(block)) continue;
    const license = /^\s{4}license:\s+(.+)$/m.exec(block)?.[1]?.replace(/^['"]|['"]$/g, "");
    records.push({
      name: rawName.trim(),
      version: rawVersion.trim(),
      license,
      source: "pnpm-lock"
    });
  }
  return dedupe(records);
}

function dedupe(records: DependencyRecord[]): DependencyRecord[] {
  const seen = new Map<string, DependencyRecord>();
  for (const record of records) seen.set(`${record.name}@${record.version}`, record);
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}
