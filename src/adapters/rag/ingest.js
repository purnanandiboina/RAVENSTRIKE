import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOCK_DATA_DIR = path.resolve(__dirname, "../../../mock_siem_data");
const RAW_FILE = path.join(MOCK_DATA_DIR, "raw_siem_logs.json");
const INDEX_FILE = path.join(MOCK_DATA_DIR, "rag_index.json");

// Basic PII & Secret Sanitization
function sanitize(text) {
  let cleaned = text;
  // Redact IPv4
  cleaned = cleaned.replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, "[REDACTED_IPv4]");
  // Redact IPv6
  cleaned = cleaned.replace(/\b(?:[a-fA-F0-9]{1,4}:){7}[a-fA-F0-9]{1,4}\b/g, "[REDACTED_IPv6]");
  // Redact emails
  cleaned = cleaned.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, "[REDACTED_EMAIL]");
  // Redact MAC addresses
  cleaned = cleaned.replace(/\b([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})\b/g, "[REDACTED_MAC]");
  // Redact AWS API Keys (AKIA...)
  cleaned = cleaned.replace(/\b(?:AKIA|ABIA|ACCA|ASIA)[0-9A-Z]{16}\b/g, "[REDACTED_AWS_KEY]");
  // Redact UUIDs/GUIDs
  cleaned = cleaned.replace(/\b[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}\b/g, "[REDACTED_UUID]");
  return cleaned;
}

export function runIngestion() {
  if (!fs.existsSync(RAW_FILE)) {
    console.error(`[RAG Ingest] Raw data file not found: ${RAW_FILE}`);
    return;
  }

  try {
    const rawData = fs.readFileSync(RAW_FILE, "utf8");
    const rawJson = JSON.parse(rawData);

    if (!Array.isArray(rawJson)) {
      throw new Error("Expected an array of log objects in raw_siem_logs.json");
    }

    console.log(`[RAG Ingest] Processing ${rawJson.length} raw logs...`);
    const sanitizedIndex = rawJson.map(log => {
      const logString = JSON.stringify(log);
      const cleanedString = sanitize(logString);
      return JSON.parse(cleanedString);
    });

    fs.writeFileSync(INDEX_FILE, JSON.stringify(sanitizedIndex, null, 2), "utf8");
    console.log(`[RAG Ingest] Successfully sanitized and indexed data to ${INDEX_FILE}`);
  } catch (err) {
    console.error(`[RAG Ingest] Error during ingestion: ${err.message}`);
  }
}

// Allow running directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runIngestion();
}
