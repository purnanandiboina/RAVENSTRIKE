import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import Ajv2020 from "ajv/dist/2020.js";

const schemaDirectory = new URL("../../schemas/", import.meta.url);
const schemaNames = [
  "module_common.schema.json",
  "router_output.schema.json",
  "module_1_output.schema.json",
  "module_2_output.schema.json",
  "module_3_output.schema.json",
  "module_4_output.schema.json",
  "module_5_output.schema.json",
  "module_6_output.schema.json",
  "triage_brief.schema.json",
  "module_7_output.schema.json",
  "module_8_output.schema.json",
  "soar_handoff.schema.json"
];

const ajv = new Ajv2020({
  allErrors: true,
  strict: false,
  formats: {
    "date-time": /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/,
    uri: /^https?:\/\//
  }
});
for (const name of schemaNames) {
  const url = new URL(name, schemaDirectory);
  ajv.addSchema(JSON.parse(readFileSync(fileURLToPath(url), "utf8")));
}

const moduleSchemas = Object.freeze({
  SIGNAL_SCOPE: "https://ravenstrike.local/schemas/module_1_output.schema.json",
  SIGMA_BUILD: "https://ravenstrike.local/schemas/module_2_output.schema.json",
  YARA_ASSIST: "https://ravenstrike.local/schemas/module_3_output.schema.json",
  ENRICH_PIPELINE: "https://ravenstrike.local/schemas/module_4_output.schema.json",
  MITRE_COVERAGE: "https://ravenstrike.local/schemas/module_5_output.schema.json",
  QUERY_FORGE: "https://ravenstrike.local/schemas/module_6_output.schema.json",
  TRIAGE_ASSIST: "https://ravenstrike.local/schemas/module_7_output.schema.json",
  LANDSCAPE_BRIEF: "https://ravenstrike.local/schemas/module_8_output.schema.json"
});

function assertValid(schemaId, value) {
  const validate = ajv.getSchema(schemaId);
  if (!validate) throw new Error(`Schema not registered: ${schemaId}`);
  if (!validate(value)) {
    const detail = ajv.errorsText(validate.errors, { separator: "; " });
    throw new Error(`Schema validation failed: ${detail}`);
  }
  return value;
}

export function validateRouterOutput(route) {
  return assertValid("https://ravenstrike.local/schemas/router_output.schema.json", route);
}

export function validateModuleOutput(moduleName, output) {
  const schemaId = moduleSchemas[moduleName];
  if (!schemaId) throw new Error(`No output schema registered for module: ${moduleName}`);
  return assertValid(schemaId, output);
}

export function validateSoarHandoff(output) {
  return assertValid("https://ravenstrike.local/schemas/soar_handoff.schema.json", output);
}
