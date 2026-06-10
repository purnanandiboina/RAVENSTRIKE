export class LLMAdapter {
  constructor(name) {
    this.name = name;
  }

  async complete(_messages, _options = {}) {
    throw new Error("complete() not implemented");
  }
}

