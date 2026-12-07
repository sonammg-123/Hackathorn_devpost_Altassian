# JoeyGPT TeamMate — Codegeist 2026

**From scattered context to clear action.**

JoeyGPT TeamMate is a standalone Atlassian Forge app for Jira. It helps teams understand the context around a work item, surface blockers and risk signals, preserve decision history, prepare handoffs, and create a follow-up Jira task only after an explicit user action.

This repository is intentionally separate from the existing live JoeyGPT repository. It does not import, modify, deploy, or depend on the current JoeyGPT frontend or backend.

## What is implemented in this starter

- **Jira issue panel** using `jira:issuePanel` and the current Forge UI Kit.
- **Context Intelligence**: reads issue summary, description, status, owner, priority, due date, comments, and linked issues using the current user's Jira permissions.
- **Blocker and Risk Signals**: checks overdue due dates, blocked status/comment language, open linked dependencies, stale updates, missing owners, and missing descriptions.
- **Decision Signals**: surfaces comments that look like decisions and flags correction language such as "actually", "instead", or "no longer" for human verification. It does not claim that a semantic contradiction has been proven.
- **Smart Handoff**: creates a ready-to-share handoff containing context, risks, decisions to verify, and next steps.
- **Project Health Snapshot**: analyses up to 30 issues returned by a Jira JQL search, with counts and a short list of items to inspect.
- **Human-approved Follow-up**: creates a Task in the same project only when a person clicks the create button in the issue panel.
- **Rovo Agent and actions**: an app-based Rovo Agent with read-only issue/project actions. Jira task creation is available only through the issue panel button, not through Rovo or MCP tools.
- **Atlassian Rovo MCP server**: exposes the three read-only Jira tools to custom Rovo agents and MCP-compatible clients (Preview); the write operation is deliberately not exposed through MCP.
- **Unit tests** for the deterministic analysis logic.

## Cost and model approach

The core issue panel uses Jira data and deterministic checks. It does **not** call Groq, Gemini, OpenAI, Hugging Face, or another external model API, and it does not need an external model key. There are no external service endpoints or model-provider secrets in this project.

The conversational AI teammate is declared as an Atlassian **Rovo Agent**. Rovo's language-model service is provided by Atlassian; its availability depends on the Atlassian site, plan, feature entitlement, and usage limits. This project does not promise that Rovo is available on every free Jira site. If Rovo is not enabled, the Jira issue panel and deterministic analysis can still be tested independently.

The manifest also exposes the same read-only tools through **Rovo MCP** (currently Preview). Rovo MCP must be available on your site; the Forge CLI must be version 13.3.0 or newer. External MCP access is disabled by default and must be enabled by a site/org admin. The app exposes only read tools through MCP; Jira task creation is available only through the explicit button in the Jira panel.

Forge developer environments and Atlassian product access may have plan limits. Check your Atlassian account before relying on any free tier. Do not enter payment details just to follow this guide.

## Requirements

- A Node.js version accepted by the current Forge CLI (Atlassian currently documents Node.js 22.23.4+, 24.22.1+, or 26.12.1+ for the CLI; Node 22.16 is too old). The app function runtime is set to **Node.js 26.x**.
- npm.
- An Atlassian account and a Jira Cloud development/demo site.
- Access to Atlassian Forge and Rovo on that site for the bonus-agent and MCP demonstrations.
- Forge CLI 13.3.0 or newer for the Rovo MCP module.
- GitHub account if you want to publish this as a separate repository. The separate public repository is https://github.com/sonammg-123/Hackathorn_devpost_Altassian. This project is not part of the live `sonammg-123/JoeyGPT` repository.

## Run the tests first

```bash
npm test
```

The pure risk/decision/handoff logic does not need Forge credentials or network access.

## Set up Forge (one-time)

Install the current CLI and log in:

```bash
npm install -g @forge/cli@latest
forge --version
forge login
```

The Forge login step opens Atlassian authentication. It is not the same as JoeyGPT Google login.

## Register, deploy, and install

Run these commands from the root of this repository:

```bash
forge register "JoeyGPT TeamMate"
forge lint
forge deploy -e development
forge install --demo-site -e development
```

`forge register` creates a fresh Forge app identity and updates the placeholder `app.id` in `manifest.yml`. Do not run `forge register` repeatedly after the app has been deployed; it creates a new app identity and disconnects the previous app's environments/settings.

If you prefer your own Jira Cloud site rather than the demo site:

```bash
forge install -e development -s YOUR-SITE.atlassian.net -p Jira
```

Open a Jira issue in the **new issue view**, then open the JoeyGPT TeamMate issue panel. The panel module is not supported in Jira's old issue view.

## Develop and view logs

```bash
forge tunnel -e development
```

In another terminal, after changes:

```bash
forge lint
forge deploy -e development
```

View runtime logs:

```bash
forge logs -e development
```

## Share with judges

When the app is ready, enable app sharing in the Atlassian Developer Console. For testers outside the app's contributor list, the app's distribution status must be set to **Sharing**. Then create an installation link following Atlassian's current "Start sharing your app" instructions. Do not use a private developer install link for judges who are not app contributors.

Before sharing, test with a non-admin account that has Browse Projects, Edit Issues (the issue-panel button requires edit permission), and Create Issues permissions. The app intentionally runs Jira requests as the current user and therefore does not bypass Jira permissions.

## Permissions

The manifest requests only these classic Jira scopes:

- `read:jira-work` — read issues and project work data.
- `write:jira-work` — create the follow-up task after an explicit click in the Jira panel.

Jira project permissions still apply. A user who cannot browse an issue cannot use the app to read it, even if the Forge app has the read scope.

## Important limitations to resolve before judging

1. **Rovo availability:** the agent only appears if Rovo is enabled for your Atlassian site and the app deploy passes Atlassian's checks.
2. **Confluence context:** this first release is Jira-focused. An app-based Rovo Agent installed only in Jira does not automatically read Confluence. Multi-product compatibility and Confluence scopes/modules are a separate extension.
3. **Decision conflicts:** the first release flags likely decision-change language. It does not claim to perform reliable semantic contradiction detection.
4. **Issue type:** follow-up creation uses the common Jira issue type `Task`. If your project uses a different issue type or disallows Task creation, adjust the `issuetype` in `src/resolvers/index.js` or project configuration.
5. **Project snapshot:** the report is limited to the first 30 results from the query, ordered by priority and update date. It is not a complete sprint forecast.
6. **Build validation:** this source bundle has not been deployed to your Atlassian site. You must run Forge CLI lint/deploy against your own account and resolve any tenant-specific permission or plan issues.

## GitHub repository

This folder is intended for a new repository named `JoeyGPT-Codegeist-2026`, separate from the live `sonammg-123/JoeyGPT` project. Follow [docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md) to publish it. The new GitHub repository has not been created automatically from this environment.

## Repository layout

```text
manifest.yml                 Forge app, Jira issue panel, Rovo Agent, MCP server, actions
src/index.js                 Forge function exports
src/frontend/index.jsx       Jira issue panel UI
src/resolvers/index.js       Jira API operations and UI resolvers
src/resolvers/actions.js     Rovo action handlers
src/utils/analysis.js        Pure risk, decision, project and handoff logic
tests/analysis.test.js       Offline unit tests
docs/                       Setup, GitHub, submission, privacy and judging notes
demo/                       Demo scenario for recording
```

## Privacy and security

- No external AI provider is configured.
- No Jira issue content is stored by this app in its own database.
- Jira REST calls run as the current user (`api.asUser()`).
- Issue creation is triggered only by an explicit click in the Jira issue panel; it is not callable through the Rovo Agent or MCP tools.
- The Rovo Agent and MCP tools are read-only. The follow-up task is created only by the separate Jira panel button.
- The app asks for the minimum Jira scopes needed for reading and creating work items.

## Hackathon positioning

**Category:** Apps for Software Teams  
**Bonus targets:** Best Agents — Rovo; Best app with Atlassian MCP  
**Main demonstration:** open a Jira issue, reveal the context and risk signals with evidence, produce a handoff, inspect project health, and create a proposed follow-up only after confirmation.

**MCP demonstration:** expose `inspect-issue-context`, `prepare-task-handoff`, and `analyze-project-risks` as MCP tools for a custom Rovo agent. For a third-party MCP client, an Atlassian site/org admin must explicitly enable tool exposure in Atlassian Administration; the endpoint is `https://mcp.atlassian.com/forge/<app-id-uuid>`. Rovo MCP is currently Preview and requires Rovo to be activated.

This is a working implementation baseline, not a claim of a completed hackathon submission. Forge deployment, Rovo entitlement, judge installation access, and the public YouTube demo still need to be completed and verified.