# Feature map for Codegeist

| Codegeist problem | JoeyGPT TeamMate feature | Where it lives | What a judge can see |
|---|---|---|---|
| Context is spread across work items | Context Intelligence | Jira issue panel + Rovo action | Status, owner, priority, description, comments and linked issues |
| Work gets stuck | Blocker and Risk Signals | Deterministic analyzer | Overdue, stale, missing owner, blocked language and open dependency signals |
| Decisions get lost or shift | Decision Signals | Deterministic analyzer + Rovo prompt | Comment author/text and explicit warning that changes need verification |
| Ownership changes are painful | Smart Handoff | Jira issue panel + Rovo action | Copy-ready handoff summary with risks and next steps |
| Teams cannot see project risk quickly | Project Health Snapshot | Jira issue panel + Rovo action | Counts and top risk items from up to 30 visible issues |
| Recommendations should become work | Approved Follow-up | Jira issue panel | New Task created only after explicit user action |

## Trust boundary

The app distinguishes **facts**, **signals**, and **recommendations**. A due date is a Jira fact; a phrase such as "waiting on" is a text signal; a suggested next step is a recommendation. A keyword match is not proof that work is blocked or that two decisions conflict.

## Atlassian MCP bonus

The app exposes three read-only actions as Rovo MCP tools: `inspect-issue-context`, `prepare-task-handoff`, and `analyze-project-risks`. Jira task creation is intentionally not exposed as a Rovo action or MCP tool; it is triggered only by the explicit issue-panel button. Rovo MCP is Preview, requires Rovo enabled, and external client access must be enabled by an Atlassian admin.
