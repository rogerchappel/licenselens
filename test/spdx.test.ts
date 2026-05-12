import test from "node:test";
import assert from "node:assert/strict";
import { normalizeLicense } from "../src/spdx.js";

test("normalizes common SPDX ids and aliases", () => {
  assert.deepEqual(normalizeLicense("MIT").ids, ["MIT"]);
  assert.deepEqual(normalizeLicense("Apache 2").ids, ["Apache-2.0"]);
  assert.deepEqual(normalizeLicense("(MIT OR Apache-2.0)").ids, ["MIT", "Apache-2.0"]);
});

test("marks missing and custom licenses as low or medium confidence", () => {
  assert.equal(normalizeLicense(undefined).confidence, "low");
  const custom = normalizeLicense("WidgetCo-Community");
  assert.equal(custom.ids.length, 0);
  assert.equal(custom.confidence, "low");
});
