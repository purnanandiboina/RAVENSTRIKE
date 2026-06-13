#!/usr/bin/env node
import { Command } from "commander";
import { runPipelineOnce } from "../src/cli/run.js";
import { startDashboard } from "../src/dashboard/index.js";
import { initWorkspace } from "../src/cli/initWorkspace.js";
import { startMcpServer } from "../src/adapters/mcp/index.js";

const program = new Command();
program
  .name("ravenstrike")
  .description("Production-ready detection-engineering workflow agent for SOC teams")
  .version("1.0.0")
  .showHelpAfterError();

program
  .command("run")
  .requiredOption("--input <text>", "Raw alert, log, command, or scenario input")
  .option("--platform <name>", "QRadar|CrowdStrike|Sentinel|Elastic|Splunk|Generic", "Generic")
  .action(async (opts) => {
    await runPipelineOnce({ input: opts.input, platform: opts.platform });
  });

program.command("dashboard").action(async () => {
  await startDashboard();
});

program
  .command("init-workspace")
  .description("Initialize AI agent workspace files (CLAUDE.md, .cursorrules, .windsurfrules)")
  .action(async () => {
    await initWorkspace();
  });

program
  .command("mcp")
  .description("Start the MCP server to expose RAVENSTRIKE tools to AI assistants")
  .action(async () => {
    await startMcpServer();
  });

try {
  if (!process.argv[2]) {
    await startDashboard();
  } else {
    await program.parseAsync(process.argv);
  }
} catch (error) {
  console.error(`ravenstrike: ${error.message}`);
  process.exitCode = 1;
}
