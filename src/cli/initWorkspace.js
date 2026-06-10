import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import chalk from "chalk";

const CLAUDE_TEMPLATE = `# RAVENSTRIKE Workspace Instructions

This workspace uses the RAVENSTRIKE agent (@ravenstrike/agent) for detection-engineering workflows.

## CLI Command Reference
- Run detection pipeline:
  \`\`\`bash
  npx ravenstrike run --input "<raw analyst text, alert, or log>" --platform <platform>
  \`\`\`
  Supported platforms: \`QRadar\`, \`CrowdStrike\`, \`Sentinel\`, \`Elastic\`, \`Splunk\`, \`Generic\`
- Launch terminal dashboard:
  \`\`\`bash
  npx ravenstrike dashboard
  \`\`\`

## System Architecture Reference
Inputs are routed and processed through a deterministic multi-stage pipeline:
1. **INGEST**: Record input and platforms.
2. **SCOPE**: Identify target MITRE technique, assumptions, and blind spots.
3. **ENRICH**: Map fields and score contextual priority.
4. **DETECT**: Generate parallel Sigma rules and platform query templates.
5. **COVER**: Report ATT&CK coverage matrices.
6. **TRIAGE**: Create investigator checklist and disposition.
7. **PACKAGE**: Assemble a unified SOAR-ready JSON incident package.

## Integration Guidelines
- Schema contracts for validation can be inspected in \`node_modules/@ravenstrike/agent/schemas/\`.
- All custom scripts generating inputs or processing RAVENSTRIKE packages should validate against the relevant schema.
`;

const CURSOR_TEMPLATE = `# Cursor Rules for RAVENSTRIKE Integration

This workspace integrates RAVENSTRIKE (@ravenstrike/agent) for automated threat detection modeling.

## Tool Commands
- Run Pipeline: \`npx ravenstrike run --input "<prompt>" --platform <platform>\`
- Start Dashboard: \`npx ravenstrike dashboard\`

## Integration Context
- Always ensure output platforms match one of: \`QRadar\`, \`CrowdStrike\`, \`Sentinel\`, \`Elastic\`, \`Splunk\`, \`Generic\`.
- Structured JSON schemas are hosted locally under \`node_modules/@ravenstrike/agent/schemas/\`. Use them for validating custom downstream integrations.
`;

const WINDSURF_TEMPLATE = `# Windsurf Rules for RAVENSTRIKE Integration

This workspace integrates RAVENSTRIKE (@ravenstrike/agent) for automated threat detection modeling.

## Tool Commands
- Run Pipeline: \`npx ravenstrike run --input "<prompt>" --platform <platform>\`
- Start Dashboard: \`npx ravenstrike dashboard\`

## Integration Context
- Always ensure output platforms match one of: \`QRadar\`, \`CrowdStrike\`, \`Sentinel\`, \`Elastic\`, \`Splunk\`, \`Generic\`.
- Structured JSON schemas are hosted locally under \`node_modules/@ravenstrike/agent/schemas/\`. Use them for validating custom downstream integrations.
`;

export async function initWorkspace() {
  const targetDir = process.cwd();
  console.log(chalk.blue(`Initializing AI workspace configuration in ${targetDir}...`));

  try {
    const files = [
      { name: "CLAUDE.md", content: CLAUDE_TEMPLATE },
      { name: ".cursorrules", content: CURSOR_TEMPLATE },
      { name: ".windsurfrules", content: WINDSURF_TEMPLATE }
    ];

    for (const file of files) {
      const filePath = join(targetDir, file.name);
      await writeFile(filePath, file.content, "utf8");
      console.log(chalk.green(`  ✔ Created ${file.name}`));
    }

    console.log(chalk.bold.green("\n🎉 AI Workspace successfully initialized! Custom rules created for Claude Code, Cursor, and Windsurf."));
  } catch (error) {
    console.error(chalk.red(`Failed to initialize workspace: ${error.message}`));
    throw error;
  }
}
