import type { NormalizedLicense } from "./types.js";

const KNOWN_IDS = new Set([
  "MIT",
  "Apache-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "MPL-2.0",
  "LGPL-2.1-only",
  "LGPL-2.1-or-later",
  "LGPL-3.0-only",
  "LGPL-3.0-or-later",
  "GPL-2.0-only",
  "GPL-2.0-or-later",
  "GPL-3.0-only",
  "GPL-3.0-or-later",
  "AGPL-3.0-only",
  "AGPL-3.0-or-later",
  "Unlicense",
  "CC0-1.0",
  "0BSD"
]);

const ALIASES = new Map<string, string>([
  ["apache 2", "Apache-2.0"],
  ["apache-2", "Apache-2.0"],
  ["apache license 2.0", "Apache-2.0"],
  ["bsd", "BSD-3-Clause"],
  ["bsd-2", "BSD-2-Clause"],
  ["bsd-3", "BSD-3-Clause"],
  ["gpl-2", "GPL-2.0-only"],
  ["gpl-3", "GPL-3.0-only"],
  ["lgpl-3", "LGPL-3.0-only"],
  ["agpl-3", "AGPL-3.0-only"],
  ["public domain", "Unlicense"],
  ["unlicensed", "UNLICENSED"],
  ["proprietary", "UNLICENSED"]
]);

export function normalizeLicense(input: unknown): NormalizedLicense {
  const raw = licenseToString(input);
  if (!raw) {
    return { raw: "", ids: [], normalized: "NOASSERTION", confidence: "low", notes: ["missing license metadata"] };
  }

  const tokens = raw
    .replace(/[()]/g, " ")
    .split(/\s+(?:OR|AND|WITH|or|and|with)\s+|\s*[|/,]\s*/)
    .map((part) => part.trim())
    .filter(Boolean);

  const ids: string[] = [];
  const notes: string[] = [];
  for (const token of tokens) {
    const canonical = canonicalize(token);
    if (canonical) {
      ids.push(canonical);
    } else {
      notes.push(`unrecognized license token: ${token}`);
    }
  }

  const unique = [...new Set(ids)];
  const confidence = notes.length === 0 && unique.length > 0 ? "high" : unique.length > 0 ? "medium" : "low";
  return {
    raw,
    ids: unique,
    normalized: unique.length > 0 ? unique.join(" OR ") : raw,
    confidence,
    notes
  };
}

function licenseToString(input: unknown): string {
  if (typeof input === "string") return input.trim();
  if (Array.isArray(input)) return input.map(licenseToString).filter(Boolean).join(" OR ");
  if (input && typeof input === "object" && "type" in input) {
    const type = (input as { type?: unknown }).type;
    return typeof type === "string" ? type.trim() : "";
  }
  return "";
}

function canonicalize(token: string): string | undefined {
  const cleaned = token.trim().replace(/^licen[cs]e:?\s*/i, "");
  if (KNOWN_IDS.has(cleaned)) return cleaned;
  const upper = cleaned.toUpperCase();
  for (const id of KNOWN_IDS) {
    if (id.toUpperCase() === upper) return id;
  }
  return ALIASES.get(cleaned.toLowerCase());
}

export function isKnownLicense(id: string): boolean {
  return KNOWN_IDS.has(id);
}
