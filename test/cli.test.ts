import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { main } from "../src/cli.js";

test("package exposes both long and short CLI names", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.equal(pkg.bin.licenselens, "./dist/src/cli.js");
  assert.equal(pkg.bin.llens, "./dist/src/cli.js");
});

test("CLI check exits non-zero when deny dependencies exist", async () => {
  const writes: string[] = [];
  const originalWrite = process.stdout.write;
  process.stdout.write = ((chunk: unknown) => {
    writes.push(String(chunk));
    return true;
  }) as typeof process.stdout.write;
  try {
    const code = await main(["check", "--cwd", resolve("test/fixtures/mixed"), "--format", "json"]);
    assert.equal(code, 2);
    assert.match(writes.join(""), /GPL-3.0-only/);
  } finally {
    process.stdout.write = originalWrite;
  }
});
