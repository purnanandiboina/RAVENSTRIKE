import fs from "node:fs";
import path from "node:path";

const BASELINE_PATH = path.resolve(process.cwd(), "baseline_memory.json");

export class BaselineMemory {
  constructor() {
    this.commandFrequency = new Map();
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(BASELINE_PATH)) {
        const data = fs.readFileSync(BASELINE_PATH, "utf8");
        const parsed = JSON.parse(data);
        this.commandFrequency = new Map(Object.entries(parsed));
      }
    } catch (e) {
      console.warn("[BaselineMemory] Failed to load persistent memory.");
    }
  }

  save() {
    try {
      const obj = Object.fromEntries(this.commandFrequency);
      fs.writeFileSync(BASELINE_PATH, JSON.stringify(obj, null, 2), "utf8");
    } catch (e) {
      console.warn("[BaselineMemory] Failed to save persistent memory.");
    }
  }

  observe(commandLine) {
    if (!commandLine || typeof commandLine !== "string") return;
    let key = commandLine.toLowerCase();
    if (key.length > 500) {
      key = key.substring(0, 500); // Truncate excessively large inputs
    }
    
    this.commandFrequency.set(key, (this.commandFrequency.get(key) ?? 0) + 1);

    // Enforce 1000 entry limit (FIFO eviction)
    if (this.commandFrequency.size > 1000) {
      const firstKey = this.commandFrequency.keys().next().value;
      this.commandFrequency.delete(firstKey);
    }

    this.save();
  }

  rarityScore(commandLine) {
    if (!commandLine || typeof commandLine !== "string") return 0.95;
    let key = commandLine.toLowerCase();
    if (key.length > 500) key = key.substring(0, 500);
    const count = this.commandFrequency.get(key) ?? 0;
    if (count === 0) return 0.95;
    if (count < 3) return 0.7;
    return 0.2;
  }
}

export class SelfHealingGuard {
  moduleNotImplemented(moduleName) {
    return {
      status: "ERROR",
      error_code: "MODULE_NOT_IMPLEMENTED",
      message: `${moduleName} is reserved but not implemented in this release.`,
      details: ["No fallback module was executed."],
      next_action: "Use an implemented command or contribute the module adapter."
    };
  }

  onModuleError(error, moduleName) {
    return {
      status: "ERROR",
      error_code: "SCHEMA_VALIDATION_FAILED",
      message: `${moduleName} failed: ${error.message}`,
      details: ["Switching to safe fallback route", "Returning minimal triage-safe object"],
      next_action: "Route to SIGNAL_SCOPE with reduced assumptions"
    };
  }
}
