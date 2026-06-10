# RAVENSTRIKE Workspace Instructions

RAVENSTRIKE is an ESM Node.js application for SOC detection-engineering pipelines.

## Commands
- Run tests: `npm test`
- Run validation: `npm run validate`
- Run full checks (tests + validation): `npm run check`
- Run single pipeline command: `node bin/ravenstrike.js run --input "<input>" --platform <platform>`
- Run dashboard: `node bin/ravenstrike.js dashboard`

## Pipeline Flow & Architecture
Input -> Router -> Ingest -> Scope -> Enrich -> Detect -> Cover -> Triage -> Package

- **Router**: [router.js](file:///d:/Documents/Purna's%20Project/src/core/router.js) handles slash commands and intent classification.
- **Orchestrator**: [orchestrator.js](file:///d:/Documents/Purna's%20Project/src/core/orchestrator.js) runs stages and validates outputs.
- **Modules**: [modules.js](file:///d:/Documents/Purna's%20Project/src/core/modules.js) contains the deterministic stage implementations.
- **Validation**: JSON schemas are in [schemas/](file:///d:/Documents/Purna's%20Project/schemas/). Output validation happens in [validation.js](file:///d:/Documents/Purna's%20Project/src/core/validation.js).

## Guidelines
- Always preserve ESM imports and exports.
- Do not bypass JSON schema validation.
- All new detection module outputs must conform to [schemas/](file:///d:/Documents/Purna's%20Project/schemas/).
