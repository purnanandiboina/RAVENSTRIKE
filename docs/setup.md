# Setup Guide

## Prerequisites

- GitHub Desktop
- Node.js 20 or newer from [nodejs.org](https://nodejs.org/)
- npm, included with Node.js

Verify the installation in PowerShell or a terminal:

```powershell
node --version
npm --version
```

## Clone with GitHub Desktop

1. Open GitHub Desktop and select **File > Clone repository**.
2. Choose the **URL** tab.
3. Enter `https://github.com/purnanandiboina/RAVENSTRIKE`.
4. Choose a local folder and select **Clone**.
5. Open **Repository > Open in Terminal**.

Install the exact locked dependencies and run checks:

```powershell
npm ci
npm run check
```

## Start RAVENSTRIKE

Dashboard:

```powershell
npm run dash
```

Single command:

```powershell
node bin/ravenstrike.js run --input "/scope suspicious encoded PowerShell" --platform CrowdStrike
```

## Provider Configuration

No provider configuration is needed for the default mock adapter.

To select the OpenAI-compatible adapter for development:

```powershell
$env:RAVENSTRIKE_LLM_PROVIDER = "openai"
$env:OPENAI_API_KEY = "your-api-key"
$env:RAVENSTRIKE_OPENAI_MODEL = "gpt-4.1-mini"
$env:RAVENSTRIKE_LLM_TIMEOUT_MS = "30000"
```

Do not put credentials in tracked files. Environment-specific `.env` files are ignored by Git.

## Install from npm

After the package is published:

```powershell
npm install --global ravenstrike-agent
ravenstrike --help
ravenstrike dashboard
```

Until then, use the repository commands above.

## Troubleshooting

- If `node` is not found, restart the terminal after installing Node.js.
- If installation differs from the lockfile, use `npm ci` rather than `npm install`.
- If the dashboard cannot render, use the non-interactive `run` command and confirm the terminal supports ANSI output.
- On Windows with multiple Node managers, verify `where.exe node` and `where.exe npm` point to the intended installation.
