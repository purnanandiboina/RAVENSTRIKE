export class BaselineMemory {
  constructor() {
    this.commandFrequency = new Map();
  }
  observe(commandLine) {
    const key = commandLine.toLowerCase();
    this.commandFrequency.set(key, (this.commandFrequency.get(key) ?? 0) + 1);
  }
  rarityScore(commandLine) {
    const count = this.commandFrequency.get(commandLine.toLowerCase()) ?? 0;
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
