import { readdir } from "node:fs/promises";
import { join } from "node:path";

const LICENSE_FILE_PATTERN = /^(licen[cs]e|copying|notice)(\..*)?$/i;

export async function findLicenseFile(packageDir: string): Promise<string | undefined> {
  try {
    const entries = await readdir(packageDir);
    const match = entries.find((entry) => LICENSE_FILE_PATTERN.test(entry));
    return match ? join(packageDir, match) : undefined;
  } catch {
    return undefined;
  }
}
