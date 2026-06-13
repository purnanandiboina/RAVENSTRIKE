import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const INDEX_PATH = path.resolve(__dirname, "../../../mock_siem_data/rag_index.json");

export class KnowledgeBaseAdapter {
  constructor() {
    this.index = [];
    this.loadIndex();
  }

  loadIndex() {
    try {
      if (fs.existsSync(INDEX_PATH)) {
        const data = fs.readFileSync(INDEX_PATH, "utf8");
        this.index = JSON.parse(data);
      }
    } catch (err) {
      console.warn(`[RAG] Failed to load RAG index from ${INDEX_PATH}: ${err.message}`);
      this.index = [];
    }
  }

  search(query, topK = 3) {
    if (!this.index.length) return [];
    
    // Simple keyword/token matching for PoC
    const tokens = query.toLowerCase().split(/\W+/).filter(Boolean);
    if (!tokens.length) return [];

    const scored = this.index.map(record => {
      let score = 0;
      const text = JSON.stringify(record).toLowerCase();
      for (const token of tokens) {
        if (text.includes(token)) score++;
      }
      return { record, score };
    });

    return scored
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map(s => s.record);
  }
}
