import { LLMAdapter } from "./base.js";

export class MockAdapter extends LLMAdapter {
  constructor() {
    super("mock");
  }

  async complete(messages) {
    const last = messages[messages.length - 1]?.content ?? "";
    return { text: `MOCK_RESPONSE: ${last}` };
  }
}

export class OpenAIAdapter extends LLMAdapter {
  constructor({ apiKey, model = "gpt-4.1-mini", baseUrl = "https://api.openai.com/v1", timeoutMs = 30000 }) {
    super("openai");
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.timeoutMs = timeoutMs;
  }

  async complete(messages) {
    if (!this.apiKey) throw new Error("OPENAI_API_KEY missing");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    let response;
    try {
      response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify({ model: this.model, messages }),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }
    if (!response.ok) throw new Error(`OpenAI error: ${response.status}`);
    const data = await response.json();
    return { text: data.choices?.[0]?.message?.content ?? "" };
  }
}

export class GenericHTTPAdapter extends LLMAdapter {
  constructor({ baseUrl, model = "default", apiKey = "", timeoutMs = 30000 }) {
    super("generic_http");
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.model = model;
    this.apiKey = apiKey;
    this.timeoutMs = timeoutMs;
  }

  async complete(messages) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    let response;
    try {
      const headers = { "Content-Type": "application/json" };
      if (this.apiKey) headers["Authorization"] = `Bearer ${this.apiKey}`;
      response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({ model: this.model, messages }),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }
    if (!response.ok) throw new Error(`GenericHTTP error: ${response.status}`);
    const data = await response.json();
    return { text: data.choices?.[0]?.message?.content ?? "" };
  }
}

export class OllamaAdapter extends LLMAdapter {
  constructor({ baseUrl = "http://localhost:11434/api", model = "llama3", timeoutMs = 60000 }) {
    super("ollama");
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.model = model;
    this.timeoutMs = timeoutMs;
  }

  async complete(messages) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    let response;
    try {
      response = await fetch(`${this.baseUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: this.model, messages, stream: false }),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timeout);
    }
    if (!response.ok) throw new Error(`Ollama error: ${response.status}`);
    const data = await response.json();
    return { text: data.message?.content ?? "" };
  }
}

export function createAdapter({
  provider = "mock",
  apiKey,
  model,
  baseUrl,
  timeoutMs
} = {}) {
  const normalized = provider.toLowerCase();
  if (normalized === "mock") return new MockAdapter();
  if (normalized === "openai") return new OpenAIAdapter({ apiKey, model, baseUrl, timeoutMs });
  if (normalized === "generic_http") return new GenericHTTPAdapter({ apiKey, model, baseUrl, timeoutMs });
  if (normalized === "ollama") return new OllamaAdapter({ model, baseUrl, timeoutMs });
  
  throw new Error(`Unsupported LLM provider: ${provider}`);
}

export function createAdapterFromEnv() {
  return createAdapter({
    provider: process.env.RAVENSTRIKE_LLM_PROVIDER ?? "mock",
    apiKey: process.env.OPENAI_API_KEY,
    model: process.env.RAVENSTRIKE_OPENAI_MODEL ?? "gpt-4.1-mini",
    baseUrl: process.env.RAVENSTRIKE_OPENAI_BASE_URL ?? "https://api.openai.com/v1",
    timeoutMs: Number(process.env.RAVENSTRIKE_LLM_TIMEOUT_MS ?? 30000)
  });
}
