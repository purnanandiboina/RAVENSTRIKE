# RAVENSTRIKE Workspace Instructions

This workspace uses the RAVENSTRIKE agent (@ravenstrike/agent) for detection-engineering workflows.

## MCP Integration
RAVENSTRIKE natively supports the Model Context Protocol (MCP). If properly installed, you can use the `ravenstrike_run` tool directly to draft detection rules and SIEM queries!

## CLI Command Reference
- Run detection pipeline:
  ```bash
  npx ravenstrike run --input "<raw analyst text, alert, or log>" --platform <platform>
  ```
  Supported platforms: `QRadar`, `CrowdStrike`, `Sentinel`, `Elastic`, `Splunk`, `Generic`
- Launch terminal dashboard:
  ```bash
  npx ravenstrike dashboard
  ```

## Integration Context
- Structured JSON schemas are hosted locally under `node_modules/@ravenstrike/agent/schemas/`.
