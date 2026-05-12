import test from "node:test";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { discoverDependencies } from "../src/scanner.js";

test("reads pnpm lockfile package license hints", async () => {
  const deps = await discoverDependencies(resolve("test/fixtures/pnpm"));
  assert.deepEqual(deps.map((dep) => dep.name), ["chalk", "copy-left"]);
  assert.equal(deps.find((dep) => dep.name === "chalk")?.license, "MIT");
});

test("can include pnpm dev dependencies", async () => {
  const deps = await discoverDependencies(resolve("test/fixtures/pnpm"), true);
  assert.ok(deps.some((dep) => dep.name === "dev-only"));
});
