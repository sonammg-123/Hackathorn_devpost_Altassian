# Suggested judge demo (3–4 minutes)

Use a Jira development project with a few sample issues. Do not use confidential company information.

## Test data to prepare

Create an issue such as `TEAM-42`:

- Summary: Align login error responses.
- Status: In Progress.
- Priority: High.
- Description: Make login return a consistent error response.
- Link it to another open issue using a blocking relationship.
- Add one comment with a decision and a later comment using correction language (for example, "Actually, the team wants the other error response instead.").
- Give it a due date in the past for the demo.
- Leave it unassigned if the project permits this.

Create several other open issues so the project health view has something to inspect.

## Video sequence

1. **Problem (20 seconds):** explain that context and decisions are spread across issue descriptions, comments and linked work.
2. **Open the issue panel (30 seconds):** show context snapshot and risk indicators.
3. **Evidence (45 seconds):** show the open dependency, overdue due date, comments and decision-change signal. Explain that the app labels text matches as signals, not proof.
4. **Handoff (30 seconds):** show the prepared handoff.
5. **Project health (40 seconds):** scan the project and review the highest-risk issues.
6. **Human approval (30 seconds):** click Create suggested follow-up and show the returned Jira key.
7. **Rovo Agent (45 seconds):** ask it to inspect the issue or prepare a handoff; show an action result. Ask for a task recommendation without approving it and demonstrate that it does not create the task automatically. The Rovo tools are read-only; use the separate issue-panel button for the write.

## Be honest in the pitch

Say that this release uses deterministic evidence-based checks for its Jira panel and Rovo for natural-language interaction. Do not claim full semantic contradiction detection, automatic access to Confluence, or complete sprint forecasting.

## Bonus proof: Atlassian MCP

Show the Forge app manifest containing the `rovo:mcp` module and the three exposed read-only action keys. In a custom Rovo agent, demonstrate calling `inspect-issue-context` for the same issue shown in the panel. If presenting third-party MCP access, first have the Atlassian site/org admin enable tool exposure for the app; then connect a compatible client to `https://mcp.atlassian.com/forge/<app-id-uuid>` and complete Atlassian OAuth. Keep the create action out of the external MCP tool list.
