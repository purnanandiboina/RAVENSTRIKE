import { routeInput } from "./router.js";
import { runCoverage, runDetect, runEnrich, runIngest, runPackage, runSignalScope, runTriage } from "./modules.js";
import { BaselineMemory, SelfHealingGuard } from "./selfLearning.js";
import { assertSupportedPlatform } from "./platforms.js";
import { validateModuleOutput, validateRouterOutput, validateSoarHandoff } from "./validation.js";

export class RavenstrikeOrchestrator {
  constructor({ llmAdapter, ragAdapter = null }) {
    this.llmAdapter = llmAdapter;
    this.ragAdapter = ragAdapter;
    this.baseline = new BaselineMemory();
    this.heal = new SelfHealingGuard();
  }

  async run({ input, platform = "Generic" }) {
    assertSupportedPlatform(platform);
    const route = validateRouterOutput(routeInput(input));
    const rarity = this.baseline.rarityScore(input);
    this.baseline.observe(input);
    const ctx = { 
      input, 
      platform, 
      route, 
      rarity, 
      receivedAt: new Date().toISOString(),
      llmAdapter: this.llmAdapter,
      ragAdapter: this.ragAdapter
    };
    const metadata = { llm_provider: this.llmAdapter.name, rarity_score: rarity };
    try {
      if (route.target_module === "FULL_PIPELINE") {
        const ingest = await runIngest(ctx);
        const scope = validateModuleOutput("SIGNAL_SCOPE", await runSignalScope(ctx));
        const enrich = validateModuleOutput("ENRICH_PIPELINE", await runEnrich(ctx));
        const detect = validateModuleOutput("SIGMA_BUILD", await runDetect(ctx));
        const cover = validateModuleOutput("MITRE_COVERAGE", await runCoverage(ctx));
        const triage = validateModuleOutput("TRIAGE_ASSIST", await runTriage(ctx));
        const packageArtifact = validateSoarHandoff(
          await runPackage(ctx, { ingest, scope, enrich, detect, cover, triage })
        );
        return { route, metadata, steps: { ingest, scope, enrich, detect, cover, triage, package: packageArtifact } };
      }
      if (route.target_module === "SIGMA_BUILD") return { route, metadata, result: validateModuleOutput("SIGMA_BUILD", await runDetect(ctx)) };
      if (route.target_module === "ENRICH_PIPELINE") return { route, metadata, result: validateModuleOutput("ENRICH_PIPELINE", await runEnrich(ctx)) };
      if (route.target_module === "MITRE_COVERAGE") return { route, metadata, result: validateModuleOutput("MITRE_COVERAGE", await runCoverage(ctx)) };
      if (route.target_module === "TRIAGE_ASSIST") return { route, metadata, result: validateModuleOutput("TRIAGE_ASSIST", await runTriage(ctx)) };
      if (route.target_module !== "SIGNAL_SCOPE") {
        return { route, metadata, error: this.heal.moduleNotImplemented(route.target_module) };
      }
      return { route, metadata, result: validateModuleOutput("SIGNAL_SCOPE", await runSignalScope(ctx)) };
    } catch (error) {
      return { route, metadata, error: this.heal.onModuleError(error, route.target_module) };
    }
  }
}
