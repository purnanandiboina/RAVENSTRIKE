import test from "node:test";
import assert from "node:assert/strict";

import { RavenstrikeOrchestrator } from "../src/core/orchestrator.js";

test("rejects unsupported platform names", async () => {
  const orchestrator = new RavenstrikeOrchestrator({ llmAdapter: { name: "test" } });

  await assert.rejects(
    orchestrator.run({ input: "test alert", platform: "UnknownSIEM" }),
    /Unsupported platform/
  );
});

test("full pipeline contains ingest through package delivery artifacts", async () => {
  const orchestrator = new RavenstrikeOrchestrator({ llmAdapter: { name: "test" } });

  const result = await orchestrator.run({
    input: "run full pipeline for encoded PowerShell",
    platform: "CrowdStrike"
  });

  assert.deepEqual(Object.keys(result.steps), [
    "ingest",
    "scope",
    "enrich",
    "detect",
    "cover",
    "triage",
    "package"
  ]);
  assert.match(result.steps.package.incident_id, /^RAVENSTRIKE-\d{8}-[A-Z0-9]{4}$/);
  assert.deepEqual(result.steps.package.affected_assets, []);
  assert.deepEqual(result.steps.package.observables, []);
  assert.match(result.steps.detect.sigma_rule, /tags:\n  - attack\.execution\n  - attack\.t1059\.001/);
  assert.match(result.steps.detect.sigma_rule, /falsepositives:/);
});

test("reserved modules return an explicit not-implemented response", async () => {
  const orchestrator = new RavenstrikeOrchestrator({ llmAdapter: { name: "test" } });

  const result = await orchestrator.run({ input: "/yara suspicious sample", platform: "Generic" });

  assert.equal(result.error.error_code, "MODULE_NOT_IMPLEMENTED");
  assert.match(result.error.message, /YARA_ASSIST/);
});
