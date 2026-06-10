# Usage Guide

## Command Help

```bash
node bin/ravenstrike.js --help
node bin/ravenstrike.js run --help
```

## Terminal Dashboard

```bash
npm run dash
```

Enter a threat scenario or supported slash command and press Enter. Use `q` or `Ctrl+C` to exit.

The dashboard echoes input locally. Do not paste unredacted secrets, customer data, or restricted alert content into an evaluation environment.

## Single-Module Runs

```bash
node bin/ravenstrike.js run --input "/scope encoded PowerShell" --platform CrowdStrike
node bin/ravenstrike.js run --input "/sigma encoded PowerShell" --platform QRadar
node bin/ravenstrike.js run --input "/enrich endpoint alert" --platform Generic
node bin/ravenstrike.js run --input "/coverage" --platform Generic
node bin/ravenstrike.js run --input "/triage suspicious process" --platform CrowdStrike
```

Implemented module routes are `/scope`, `/sigma`, `/enrich`, `/coverage`, and `/triage`. Other command names in the technical prompt are reserved for future modules.

## Full Workflow

```bash
node bin/ravenstrike.js run \
  --input "run full pipeline for encoded PowerShell" \
  --platform CrowdStrike
```

The result contains:

- `route`: routing decision
- `metadata`: adapter identity and rarity score
- `steps.ingest`: normalized intake metadata
- `steps.scope`: coverage assumptions and gaps
- `steps.enrich`: field mapping and context score
- `steps.detect`: Sigma-oriented artifact and platform query
- `steps.cover`: ATT&CK coverage summary
- `steps.triage`: analyst-facing investigation guidance
- `steps.package`: incident handoff artifact

## Important Limitations

- Current module content is a deterministic encoded PowerShell reference scenario.
- Platform selection changes query templates; it does not query a live SIEM.
- Baseline memory resets when the process exits.
- Generated artifacts require analyst validation before deployment.
