import test from "node:test";
import assert from "node:assert/strict";

import { validateModuleOutput, validateRouterOutput } from "../src/core/validation.js";

test("router validation accepts the documented route contract", () => {
  assert.doesNotThrow(() => validateRouterOutput({
    route_type: "slash_command",
    target_module: "SIGMA_BUILD",
    classifier_confidence: 1,
    fallback_action: "none"
  }));
});

test("module validation rejects an invalid output", () => {
  assert.throws(
    () => validateModuleOutput("SIGNAL_SCOPE", { header: { agent: "WRONG" } }),
    /Schema validation failed/
  );
});
