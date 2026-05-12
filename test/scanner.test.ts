import test from "node:test";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { scanProject } from "../src/scanner.js";

const fixture = (name: string) => resolve("test/fixtures", name);

test("scans permissive package-lock projects", async () => {
  const result = await scanProject({ cwd: fixture("permissive") });
  assert.equal(result.summary.total, 2);
  assert.equal(result.summary.allow, 2);
  assert.equal(result.summary.deny, 0);
});

test("classifies mixed license policies", async () => {
  const result = await scanProject({ cwd: fixture("mixed") });
  assert.equal(result.summary.total, 4);
  assert.equal(result.summary.allow, 1);
  assert.equal(result.summary.warn, 2);
  assert.equal(result.summary.deny, 1);
});

test("flags missing license metadata", async () => {
  const result = await scanProject({ cwd: fixture("missing") });
  assert.equal(result.dependencies[0]?.decision, "warn");
  assert.match(result.dependencies[0]?.reasons.join(" ") ?? "", /missing/);
});
