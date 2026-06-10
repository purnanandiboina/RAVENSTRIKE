# Architecture

RAVENSTRIKE is a small ESM Node.js application organized around explicit pipeline stages and validated data contracts.

## Runtime Flow

1. **Route**: slash commands take priority; other text uses deterministic intent rules.
2. **Ingest**: record input type, timestamp, platform label, and raw analyst text.
3. **Scope**: identify a reference threat scenario, telemetry assumptions, and blind spots.
4. **Enrich**: produce normalized-field mappings and a contextual priority score.
5. **Detect**: generate a Sigma-oriented artifact and a platform query template.
6. **Cover**: summarize ATT&CK coverage and priority gaps.
7. **Triage**: create an analyst checklist and disposition guidance.
8. **Package**: produce an incident-shaped handoff artifact.

Module outputs are checked against the schemas in `schemas/` before they leave the orchestrator.

## Component Boundaries

- `src/core/router.js`: command and intent routing only.
- `src/core/orchestrator.js`: stage ordering, baseline observation, validation, and guarded failures.
- `src/core/modules.js`: deterministic reference implementations for pipeline artifacts.
- `src/core/validation.js`: JSON Schema registration and output validation.
- `src/adapters/llm/`: provider-neutral completion interface with mock and OpenAI-compatible implementations.
- `src/dashboard/`: local Blessed terminal interface.

## Learning and Healing Scope

The current baseline is process-local frequency memory. It demonstrates rarity scoring but is not persisted and is not suitable for fleet-wide anomaly decisions. The error guard converts module failures into structured responses; it does not modify code, retry unsafe actions, or autonomously change detection logic.

Future implementations should add persistence and feedback behind interfaces, keep analyst approval for rule changes, record provenance, and provide rollback for learned suppressions.

## Extension Points

- SIEM ingestion adapters for QRadar, CrowdStrike LogScale, Sentinel, Elastic, and Splunk
- Threat-intelligence and asset-context enrichers
- Additional LLM providers implementing `LLMAdapter`
- Persistent baselines with tenant and data-source isolation
- SOAR delivery adapters with explicit dry-run and approval modes
- Additional detection modules beyond the encoded PowerShell reference scenario

## Trust Boundaries

- Treat all analyst and SIEM input as untrusted data.
- Keep provider credentials in environment variables or a secret manager.
- Do not execute generated queries or response actions automatically.
- Validate module output before delivery.
- Redact sensitive alert content before sharing logs or issue reports.
