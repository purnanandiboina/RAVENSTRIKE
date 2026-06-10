import { Modules } from "../types.js";

const slashToModule = {
  "/scope": Modules.SIGNAL_SCOPE,
  "/sigma": Modules.SIGMA_BUILD,
  "/yara": Modules.YARA_ASSIST,
  "/enrich": Modules.ENRICH_PIPELINE,
  "/coverage": Modules.MITRE_COVERAGE,
  "/query": Modules.QUERY_FORGE,
  "/triage": Modules.TRIAGE_ASSIST,
  "/landscape": Modules.LANDSCAPE_BRIEF
};

export function routeInput(input) {
  const trimmed = input.trim();
  const slash = Object.keys(slashToModule).find((k) => trimmed.startsWith(k));
  if (slash) {
    return { route_type: "slash_command", target_module: slashToModule[slash], classifier_confidence: 1, fallback_action: "none" };
  }
  if (/\bpipeline|full flow|end-to-end\b/i.test(trimmed)) {
    return { route_type: "full_pipeline", target_module: Modules.FULL_PIPELINE, classifier_confidence: 0.95, fallback_action: "none" };
  }
  if (/\bsigma|rule\b/i.test(trimmed)) return { route_type: "intent_classifier", target_module: Modules.SIGMA_BUILD, classifier_confidence: 0.87, fallback_action: "none" };
  return { route_type: "intent_classifier", target_module: Modules.SIGNAL_SCOPE, classifier_confidence: 0.72, fallback_action: "default_scope" };
}

