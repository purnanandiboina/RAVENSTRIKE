import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

import { createAdapterFromEnv } from "../llm/providers.js";
import { RavenstrikeOrchestrator } from "../../core/orchestrator.js";
import { KnowledgeBaseAdapter } from "../rag/index.js";

const requestLog = [];

export async function startMcpServer() {
  const server = new Server(
    {
      name: "ravenstrike-mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "ravenstrike_run",
          description: "Run the RAVENSTRIKE detection-engineering pipeline (Ingest, Scope, Enrich, Detect, Cover, Triage, Package) on a given threat scenario or specific module using a slash command (e.g. /sigma encoded powershell).",
          inputSchema: {
            type: "object",
            properties: {
              input: {
                type: "string",
                description: "The threat scenario, alert text, or slash command to process.",
              },
              platform: {
                type: "string",
                description: "The target platform for query generation.",
                enum: ["QRadar", "CrowdStrike", "Sentinel", "Elastic", "Splunk", "Generic"],
                default: "Generic",
              },
            },
            required: ["input"],
          },
        },
      ],
    };
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === "ravenstrike_run") {
      try {
        const { input, platform = "Generic" } = request.params.arguments;
        
        // Security: Input length validation
        if (typeof input !== "string" || input.length > 2000) {
          throw new Error("Input payload exceeds maximum allowed length of 2000 characters.");
        }

        // Security: Simple in-memory rate limiting (max 5 per minute)
        const now = Date.now();
        while (requestLog.length > 0 && requestLog[0] < now - 60000) {
          requestLog.shift();
        }
        if (requestLog.length >= 5) {
          throw new Error("Rate limit exceeded. Maximum 5 requests per minute allowed via MCP.");
        }
        requestLog.push(now);

        const llmAdapter = createAdapterFromEnv();
        const ragAdapter = new KnowledgeBaseAdapter();
        
        const orchestrator = new RavenstrikeOrchestrator({ 
          llmAdapter, 
          ragAdapter 
        });

        const result = await orchestrator.run({ input, platform });
        
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error executing RAVENSTRIKE pipeline: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    }

    throw new Error(`Tool not found: ${request.params.name}`);
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("RAVENSTRIKE MCP server running on stdio");
}
