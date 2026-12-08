# Codegeist 2026 submission checklist

## Project participation

This is an individual, solo-built project created and submitted by one developer. There are no co-builders or additional team members. The product serves software teams, but the hackathon entry is a single-person project. Use first-person singular (\"I built\", \"my project\") in the Devpost description and demo narration.

## Category and bonus targets

- Main category: **Apps for Software Teams**
- Bonus target 1: **Best Agents — Rovo**
- Bonus target 2: **Best app with Atlassian MCP**

Only claim a bonus in the Devpost form after the corresponding feature has been deployed and demonstrated on the Atlassian site used for judging.

## Required before submission

- [x] Separate public repository exists: https://github.com/sonammg-123/Hackathorn_devpost_Altassian.
- [ ] Install a Forge CLI-supported Node.js version and Forge CLI 13.3.0 or newer.
- [ ] Log in to Forge and register the app exactly once.
- [ ] Run `npm install`, `npm test`, and `forge lint`.
- [ ] Deploy to a Jira Cloud development site and install the app.
- [ ] Test on a non-admin account with Browse Projects, Edit Issues, and Create Issues permissions.
- [ ] Verify the Jira issue panel on Jira's new issue view.
- [ ] Verify the Rovo Agent appears and can call its read-only actions (requires Rovo on the site).
- [ ] Verify the three Rovo MCP tools are exposed to a custom Rovo agent. If using a third-party MCP client, have a site/org admin enable external tool exposure and complete OAuth.
- [ ] Test a real follow-up creation and verify the new task links to its source issue.
- [ ] Enable app sharing and create a judge installation link.
- [ ] Record and publish a public YouTube demo under five minutes.
- [ ] Complete the full Devpost submission form before the deadline.

## Suggested video outline

1. State the problem: issue context, decisions, blockers, and dependencies are scattered.
2. Open a real Jira issue and show JoeyGPT's context snapshot.
3. Show risk evidence and the decisions-to-verify section.
4. Generate a handoff and scan the project for risk signals.
5. Show the Rovo Agent reading the same issue.
6. Show the MCP tools available to a custom Rovo agent.
7. Review the suggested follow-up and click the Jira issue-panel button; show the created task and source link.

Do not claim that the app has been deployed, shared, or tested with judges until those steps have actually happened.
