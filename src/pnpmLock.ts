import { readFile } from "node:fs/promises";
import type { DependencyRecord } from "./types.js";

export async function readPnpmLock(path: string, includeDev = false): Promise<DependencyRecord[]> {
  const text = await readFile(path, "utf8");
  const records: DependencyRecord[] = [];
  for (const entry of packageBlocks(text)) {
    if (!includeDev && /^\s{4}dev:\s+true$/m.test(entry.block)) continue;
    const license = /^\s{4}license:\s+(.+)$/m.exec(entry.block)?.[1]?.replace(/^['"]|['"]$/g, "");
    records.push({
      name: entry.name,
      version: entry.version,
      license,
      source: "pnpm-lock"
    });
  }
  return dedupe(records);
}

function packageBlocks(text: string): Array<{ name: string; version: string; block: string }> {
  const entries: Array<{ name: string; version: string; block: string }> = [];
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const header = /^\s{2}['"]?(.+@[^:'"]+)['"]?:\s*$/.exec(lines[index] ?? "");
    if (!header?.[1]) continue;
    const spec = header[1];
    const at = spec.lastIndexOf("@");
    if (at <= 0) continue;
    const blockLines: string[] = [];
    for (let cursor = index + 1; cursor < lines.length; cursor += 1) {
      if (/^\s{2}['"]?.+@[^:'"]+['"]?:\s*$/.test(lines[cursor] ?? "")) break;
      blockLines.push(lines[cursor] ?? "");
    }
    entries.push({ name: spec.slice(0, at), version: spec.slice(at + 1), block: blockLines.join("\n") });
  }
  return entries;
}

function dedupe(records: DependencyRecord[]): DependencyRecord[] {
  const seen = new Map<string, DependencyRecord>();
  for (const record of records) seen.set(`${record.name}@${record.version}`, record);
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}
