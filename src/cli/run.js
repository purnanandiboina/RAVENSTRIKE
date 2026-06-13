import chalk from "chalk";
import { createAdapterFromEnv } from "../adapters/llm/providers.js";
import { KnowledgeBaseAdapter } from "../adapters/rag/index.js";
import { RavenstrikeOrchestrator } from "../core/orchestrator.js";

export async function runPipelineOnce({ input, platform }) {
  const orchestrator = new RavenstrikeOrchestrator({ 
    llmAdapter: createAdapterFromEnv(),
    ragAdapter: new KnowledgeBaseAdapter()
  });
  const out = await orchestrator.run({ input, platform });
  console.log(chalk.cyan("RAVENSTRIKE RUN RESULT"));
  console.log(JSON.stringify(out, null, 2));
  return out;
}
