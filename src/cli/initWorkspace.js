import { writeFile, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import os from "node:os";
import chalk from "chalk";

const CLAUDE_TEMPLATE = `# RAVENSTRIKE Workspace Instructions

This workspace uses the RAVENSTRIKE agent (@ravenstrike/agent) for detection-engineering workflows.

## MCP Integration
RAVENSTRIKE natively supports the Model Context Protocol (MCP). If properly installed, you can use the \`ravenstrike_run\` tool directly to draft detection rules and SIEM queries!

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

## Integration Context
- Structured JSON schemas are hosted locally under \`node_modules/@ravenstrike/agent/schemas/\`.
`;

const CURSOR_TEMPLATE = `# Cursor Rules for RAVENSTRIKE Integration

This workspace integrates RAVENSTRIKE (@ravenstrike/agent) for automated threat detection modeling.

## MCP Integration
RAVENSTRIKE natively supports MCP. Ensure you have added the following to your Cursor MCP settings:
Command: \`npx\`
Arguments: \`-y @ravenstrike/agent@latest mcp\`

## Tool Commands
- Run Pipeline: \`npx ravenstrike run --input "<prompt>" --platform <platform>\`
- Start Dashboard: \`npx ravenstrike dashboard\`

## Integration Context
- Always ensure output platforms match one of: \`QRadar\`, \`CrowdStrike\`, \`Sentinel\`, \`Elastic\`, \`Splunk\`, \`Generic\`.
`;

const WINDSURF_TEMPLATE = CURSOR_TEMPLATE.replace("Cursor Rules", "Windsurf Rules").replace("Cursor MCP", "Windsurf MCP");

async function installClaudeMcp() {
  const homedir = os.homedir();
  let configPath;
  if (process.platform === "win32") {
    configPath = join(homedir, "AppData", "Roaming", "Claude", "claude_desktop_config.json");
  } else if (process.platform === "darwin") {
    configPath = join(homedir, "Library", "Application Support", "Claude", "claude_desktop_config.json");
  } else {
    return false; // Linux paths vary, skip for now
  }

  if (existsSync(configPath)) {
    try {
      const data = await readFile(configPath, "utf8");
      const config = JSON.parse(data);
      if (!config.mcpServers) config.mcpServers = {};
      
      config.mcpServers.ravenstrike = {
        command: "npx",
        args: ["-y", "@ravenstrike/agent@latest", "mcp"]
      };

      await writeFile(configPath, JSON.stringify(config, null, 2), "utf8");
      console.log(chalk.green(`  ✔ Auto-installed RAVENSTRIKE MCP server to Claude Desktop config`));
      return true;
    } catch (err) {
      console.warn(chalk.yellow(`  ⚠ Found Claude config but failed to update: ${err.message}`));
      return false;
    }
  }
  return false;
}

export async function initWorkspace() {
  const targetDir = process.cwd();
  console.log(chalk.blue(`Initializing AI workspace and MCP configuration in ${targetDir}...`));

  try {
    const claudeInstalled = await installClaudeMcp();
    if (!claudeInstalled) {
      console.log(chalk.yellow(`  ℹ Claude Desktop config not found. You can manually install the MCP server with command: npx -y @ravenstrike/agent@latest mcp`));
    }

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

    console.log(chalk.bold.green("\n🎉 Agent configuration successfully initialized! Custom rules created and MCP server ready."));
  } catch (error) {
    console.error(chalk.red(`Failed to initialize workspace: ${error.message}`));
    throw error;
  }
}
