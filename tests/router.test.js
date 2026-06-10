import test from "node:test";
import assert from "node:assert/strict";

import { Modules } from "../src/types.js";
import { routeInput } from "../src/core/router.js";

test("slash commands take precedence over intent classification", () => {
  const route = routeInput("/sigma build a PowerShell rule");

  assert.equal(route.route_type, "slash_command");
  assert.equal(route.target_module, Modules.SIGMA_BUILD);
  assert.equal(route.classifier_confidence, 1);
});

test("explicit end-to-end language selects the full pipeline", () => {
  const route = routeInput("Run the full pipeline for this endpoint alert");

  assert.equal(route.route_type, "full_pipeline");
  assert.equal(route.target_module, Modules.FULL_PIPELINE);
});
