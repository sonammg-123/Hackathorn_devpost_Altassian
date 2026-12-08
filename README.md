# JoeyGPT TeamMate — Codegeist 2026

**From scattered context to clear action.**

Built independently by one developer as a solo project for Atlassian Codegeist 2026. The product is designed to help software teams; the project itself has one creator.

JoeyGPT TeamMate is a standalone Atlassian Forge application for Jira. It gives teams an evidence-first snapshot of an issue, highlights delivery risks and possible decision changes, prepares handoffs, and creates a follow-up task only after an explicit user click.

This repository is separate from the existing live JoeyGPT project. It does not import, modify, deploy, or depend on `sonammg-123/JoeyGPT`.

## Start here (plain English)

JoeyGPT TeamMate is a Jira project companion that helps teams spot delivery risks, understand blockers, check possible decision changes, and plan practical next steps. This repository contains both a local interactive website demo and a separate Atlassian Forge app that reads real Jira data when installed.

| Part | What it does | What you need |
|---|---|---|
| `site/` — interactive demo | A browser-based project workspace where you can create projects and work items, run transparent risk checks, and ask the local rules-based project helper questions. This helper is separate from the full JoeyGPT AI app. Demo data is saved in that browser on that device; it is not a shared cloud account or a live Jira connection. | Node.js 18 or newer; no API key or extra install needed |
| `src/` + `manifest.yml` — Jira app | The Atlassian Forge app: an issue panel, Rovo agent actions, and read-only MCP tools that analyze Jira information using the current user's permissions. | An Atlassian account, a Jira Cloud site, and the Forge CLI |

### Run the website in about 30 seconds

    git clone https://github.com/sonammg-123/Hackathorn_devpost_Altassian.git
    cd Hackathorn_devpost_Altassian
    npm run site

Open http://localhost:8080. To run the tests, open a second terminal in the repository and run:

    npm test

The demo server uses only Node.js built-ins. No `npm install`, database, API key, or Atlassian account is needed to explore the local website.

### How it works

    LOCAL DEMO
    Browser -> Node static server (npm run site) -> site/ website
                                          |
                                          +-> projects + work items in browser storage
                                          +-> transparent risk checks + JoeyGPT project advisor

    REAL JIRA APP
    Jira Cloud -> Forge app (src/ + manifest.yml) -> Jira-authorized issue data
                                                    -> risk signals + handoffs
                                                    -> Rovo agent / read-only MCP tools

### Folder map

| Path | What's inside |
|---|---|
| `site/` | Static website, interactive demo workspace, styles, favicon, and sandwich animation |
| `src/frontend/` | Forge issue-panel user interface |
| `src/resolvers/` | Forge resolvers and Rovo/MCP action handlers |
| `src/utils/` | Reusable input validation and deterministic Jira risk-analysis rules |
| `tests/` | Offline unit tests for the analysis and input logic |
| `scripts/` | Local static server and repository validation scripts |
| `docs/` | Setup, privacy, judge-demo, and hackathon submission guides |
| `manifest.yml` | Atlassian Forge app modules, scopes, and resources |
| `netlify.toml` | Netlify publish directory and response headers |
| `package.json` | Node scripts, engine requirement, and Forge dependencies |

## Opening the full JoeyGPT app

The **Help & JoeyGPT** area includes an **Open JoeyGPT** link to the standalone [JoeyGPT app](https://joeygpt.netlify.app/). It opens in a new tab. The full assistant runs as a separate application; it does not automatically receive or share the TeamMate browser workspace. TeamMate's quick project helper remains local and uses the task details entered into this demo.

## Features

- Jira issue panel with a context snapshot: summary, status, assignee, priority, due date, comments, and linked work.
- Deterministic risk signals for overdue work, stale updates, missing owners/descriptions, blocked language, and open dependencies.
- Decision-change signals that are explicitly labelled as heuristics to verify, not proven contradictions.
- Smart handoff containing known context, risk signals, decisions to verify, and next steps.
- Project health snapshot for up to 30 issues visible to the current user.
- Human-approved follow-up Task creation in the source issue's project, followed by an issue link when Jira permits it.
- App-based Rovo Agent with three read-only tools.
- Rovo MCP module exposing the same three read-only tools (Preview).
- Offline unit tests for the deterministic analysis logic.

## Cost model

The Jira panel's analysis is deterministic JavaScript. It does not call Groq, Gemini, OpenAI, Hugging Face, or any external model API, and needs no model API key. The conversational component is an Atlassian Rovo Agent; Rovo availability and any usage limits depend on the Atlassian site and plan. The core panel still works without Rovo.

Rovo MCP is a Preview capability. It requires Rovo to be active and Forge CLI 13.3.0 or newer. External MCP access is disabled by default and must be enabled by an Atlassian site/org admin. No task-creation operation is exposed through Rovo or MCP.

## Quick start

Requirements: Node.js supported by the current Forge CLI (Atlassian currently documents 22.23.4+, 24.22.1+, or 26.12.1+ for the CLI), npm, an Atlassian account, a Jira Cloud development site, and Forge CLI 13.3.0+ for the MCP module.

```bash
npm test
npm install -g @forge/cli@latest
forge --version
forge login
forge register "JoeyGPT TeamMate"   # run once; creates the Forge app ID
forge lint
forge deploy -e development
forge install --demo-site -e development
```

Open a Jira issue in Jira's **new issue view**, then open the JoeyGPT TeamMate issue panel. The panel does not work in Jira's old issue view. To use your own site, replace the demo install command with `forge install -e development -s YOUR-SITE.atlassian.net -p Jira`.

Use `forge tunnel -e development` for development and `forge logs -e development` to inspect logs. After changes, run `forge lint` and `forge deploy -e development` again.

## What the analysis means

JoeyGPT separates Jira facts, heuristic signals, and recommendations. A past due date is a Jira fact; a comment phrase like "waiting on" is a signal; a suggested next action is a recommendation. Signals are not proof that a task is blocked. Project analysis is limited to up to 30 issues returned by the current query, not a complete sprint forecast.

## Permissions and privacy

The app reads Jira information as the current user using `api.asUser()`. Jira permissions remain in force. It asks for `read:jira-work` and `write:jira-work`; the write scope is used only by the issue-panel follow-up button. No issue content is sent to an external model provider or stored in an app database. No secrets or API keys are needed for the deterministic panel.

Rovo and MCP actions are read-only. The follow-up task is not exposed as a Rovo/MCP tool. The panel button is a real Jira write operation; test using a development project and account with Create Issues permission.

## Codegeist submission

- Main category: **Apps for Software Teams**
- Bonus targets: **Best Agents — Rovo** and **Best app with Atlassian MCP** (claim only after live validation)
- Demo: show issue context, evidence-backed risk signals, handoff, project health, Rovo actions, MCP tools, and an explicitly approved follow-up task.
- Submission needs a judge installation link and a public YouTube demo under five minutes.

See `docs/SETUP_IN_PLAIN_ENGLISH.md`, `docs/JUDGES_DEMO.md`, `docs/PRIVACY_AND_SAFETY.md`, and `docs/HACKATHON_SUBMISSION.md`.

## Repository

This project is published at https://github.com/sonammg-123/Hackathorn_devpost_Altassian. The live JoeyGPT repository remains separate: https://github.com/sonammg-123/JoeyGPT.

## Important status

This is an implementation baseline, not a claim of a completed submission. Offline tests can run without credentials. Forge registration, `forge lint`, deployment, Jira installation, Rovo entitlement, MCP exposure, follow-up creation, judge sharing, and the public YouTube demo must still be validated on the user's Atlassian account.

## Automated checks

GitHub Actions runs backend JavaScript syntax checks, JSX parsing, offline analysis tests, and Atlassian `forge lint` on every push and pull request to `main`, using Node.js 24.22.1 and the current Forge CLI. The direct Forge SDK dependencies are pinned to exact versions so a new `latest` release cannot silently change the app between builds. Run `npm run lint:js` and `npm test` locally. Forge's full `forge lint` and deployment checks still require the Forge CLI and a registered Forge app ID.
