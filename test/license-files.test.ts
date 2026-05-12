import test from "node:test";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { scanProject } from "../src/scanner.js";

test("surfaces installed license file paths when present", async () => {
  const result = await scanProject({ cwd: resolve("test/fixtures/installed") });
  assert.match(result.dependencies[0]?.licenseFile ?? "", /LICENSE$/);
});
