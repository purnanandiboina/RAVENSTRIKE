# RAVENSTRIKE

RAVENSTRIKE is an experimental, installable Node.js agent for detection-engineering workflows. It turns analyst input into scoped detections, Sigma-oriented artifacts, platform queries, triage context, and an incident handoff package through a terminal CLI or dashboard.

> [!IMPORTANT]
> The current operational core is usable for local evaluation and extension, but RAVENSTRIKE is not a replacement for SIEM correlation, analyst review, or production change controls. Live SIEM/SOAR delivery, persistent learning, and autonomous remediation are roadmap capabilities.

## Current Status

| Capability | Status |
| --- | --- |
| Slash-command and intent routing | Implemented |
| Full ingest-to-package workflow | Implemented with deterministic example modules |
| Sigma and platform-query artifacts | Implemented for the encoded PowerShell reference scenario |
| Output validation against JSON Schema | Implemented |
| Terminal dashboard | Implemented |
| Mock and OpenAI-compatible LLM adapters | Implemented adapter boundary; workflow integration is experimental |
| Baseline rarity scoring | In-memory experimental implementation |
| Live QRadar/CrowdStrike ingestion | Planned extension |
| Persistent learning and automated recovery | Planned extension |
| Direct SOAR delivery | Planned extension |

## Requirements

- Node.js 20 or newer
- npm 10 or newer

## Quick Start

```bash
git clone https://github.com/purnanandiboina/RAVENSTRIKE.git
cd RAVENSTRIKE
npm ci
npm test
npm run dash
```

Run a single module:

```bash
node bin/ravenstrike.js run --input "/sigma detect encoded PowerShell" --platform CrowdStrike
```

Run the full workflow:

```bash
node bin/ravenstrike.js run --input "run full pipeline for encoded PowerShell" --platform QRadar
```

## Supported Platform Labels

`QRadar`, `CrowdStrike`, `Sentinel`, `Elastic`, `Splunk`, and `Generic`.

Platform labels select the current output template. They do not establish a live connection to the named product.

## LLM Configuration

The default `mock` adapter requires no credentials. To select the OpenAI-compatible adapter:

```powershell
$env:RAVENSTRIKE_LLM_PROVIDER = "openai"
$env:OPENAI_API_KEY = "your-api-key"
$env:RAVENSTRIKE_OPENAI_MODEL = "gpt-4.1-mini"
```

API keys are read from the environment and must never be committed. The current deterministic modules do not yet delegate their output generation to the adapter.

## Architecture

```text
Input -> Router -> Ingest -> Scope -> Enrich -> Detect -> Cover -> Triage -> Package
                   |          JSON Schema validation          |
                   +---- in-memory baseline + error guard ----+
```

See [Architecture](docs/architecture.md) for component boundaries and extension points.

## Repository Layout

```text
bin/          CLI entry point
src/          Runtime, adapters, dashboard, and pipeline modules
schemas/      Public JSON output contracts
tests/        Automated tests and schema fixtures
examples/     Safe example inputs
docs/         Setup, usage, publishing, and technical references
```

## Documentation

- [Setup and GitHub Desktop](docs/setup.md)
- [First public upload with GitHub Desktop](docs/github-desktop.md)
- [Usage](docs/usage.md)
- [Architecture](docs/architecture.md)
- [Publishing to npm](docs/publishing.md)
- [System prompt reference](docs/reference/system-prompt.md)
- [Runtime specification](docs/reference/runtime-spec.md)
- [Contributing](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)

## Development Checks

```bash
npm test
npm run validate
npm run check:public
npm audit --audit-level=high
npm pack --dry-run
```

## Security and Data Handling

Inputs may contain sensitive SOC data. The dashboard currently displays submitted text in the local terminal, so sanitize production alert content before evaluation. Report vulnerabilities using the process in [SECURITY.md](SECURITY.md).

## License

MIT. See [LICENSE](LICENSE).
