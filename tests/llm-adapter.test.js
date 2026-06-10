import test from "node:test";
import assert from "node:assert/strict";

import { createAdapter } from "../src/adapters/llm/providers.js";

test("unknown LLM providers are rejected instead of silently using mock", () => {
  assert.throws(() => createAdapter({ provider: "mystery-provider" }), /Unsupported LLM provider/);
});
