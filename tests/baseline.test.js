import test from "node:test";
import assert from "node:assert/strict";

import { RavenstrikeOrchestrator } from "../src/core/orchestrator.js";

test("the first observation is scored as rare before it is learned", async () => {
  const orchestrator = new RavenstrikeOrchestrator({ llmAdapter: { name: "test" } });

  const result = await orchestrator.run({ input: "never-seen-command", platform: "Generic" });

  assert.equal(result.metadata.rarity_score, 0.95);
});
