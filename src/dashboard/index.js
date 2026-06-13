import blessed from "blessed";
import { createAdapterFromEnv } from "../adapters/llm/providers.js";
import { KnowledgeBaseAdapter } from "../adapters/rag/index.js";
import { RavenstrikeOrchestrator } from "../core/orchestrator.js";

export async function startDashboard() {
  const screen = blessed.screen({ smartCSR: true, title: "RAVENSTRIKE Dashboard" });
  const orchestrator = new RavenstrikeOrchestrator({ 
    llmAdapter: createAdapterFromEnv(),
    ragAdapter: new KnowledgeBaseAdapter()
  });

  const log = blessed.log({ top: 0, left: 0, width: "100%", height: "75%", border: "line", label: " Pipeline Events ", scrollable: true, keys: true });
  const input = blessed.textbox({ bottom: 0, left: 0, width: "80%", height: 3, border: "line", label: " Input ", inputOnFocus: true });
  const hint = blessed.box({ bottom: 0, left: "80%", width: "20%", height: 3, border: "line", content: "Enter=Run\nq=Quit" });
  screen.append(log); screen.append(input); screen.append(hint);

  input.on("submit", async (value) => {
    const text = value.trim();
    if (!text) return;
    log.add(`> ${text}`);
    const result = await orchestrator.run({ input: text, platform: "Generic" });
    log.add(JSON.stringify(result.route));
    if (result.error) log.add(JSON.stringify(result.error));
    else log.add("ok: module executed");
    input.clearValue();
    screen.render();
    input.focus();
  });

  screen.key(["q", "C-c"], () => process.exit(0));
  input.focus();
  screen.render();
}

