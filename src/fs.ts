import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import { join } from "node:path";

export async function exists(path: string): Promise<boolean> {
  try {
    await access(path, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

export async function readJson<T>(path: string): Promise<T> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as T;
  } catch (error) {
    throw new Error(`Failed to read JSON at ${path}: ${(error as Error).message}`);
  }
}

export async function findFirstExisting(cwd: string, names: string[]): Promise<string | undefined> {
  for (const name of names) {
    const candidate = join(cwd, name);
    if (await exists(candidate)) return candidate;
  }
  return undefined;
}
