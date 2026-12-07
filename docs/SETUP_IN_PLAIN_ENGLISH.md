# Setup in plain English

This project is a **new app**, separate from the JoeyGPT website that is already live.

## What is Forge?

Forge is Atlassian's app-building platform. Instead of making users open another website, Forge lets JoeyGPT appear inside Jira. Jira supplies the task information, and the app analyzes it.

## What is a Rovo Agent?

Rovo is Atlassian's AI teammate experience. We declare a JoeyGPT agent and give it safe tools (called actions). The agent can ask our app to read an issue, prepare a handoff, or analyze a project. It cannot create Jira tasks. A separate button in the issue panel creates the suggested task only when a person clicks it.

## What is the MCP bonus?

MCP is a standard way for AI assistants to use tools. JoeyGPT TeamMate exposes three safe, read-only Jira tools through Atlassian Rovo MCP: inspect an issue, prepare a handoff, and analyze project risks. Task creation is not exposed as a Rovo action or MCP tool; it is available only through the explicit button in the Jira panel. Rovo MCP is currently Preview, needs Rovo activated, and requires Forge CLI 13.3.0 or newer. An Atlassian site/org admin must enable third-party MCP exposure in Atlassian Administration before an external MCP client can connect.

## Why are there no model API keys?

The issue panel's checks are ordinary JavaScript rules. For example, it checks if a due date has passed, if an issue has not been updated for a while, or if a linked issue is still open. This means the main feature does not need a paid model API.

When the Rovo agent is available, Atlassian supplies the conversational AI part. Rovo access is controlled by Atlassian and depends on the site/plan. We cannot guarantee Rovo is free or enabled on every site.

## What you do to see it

1. Install a Node.js version supported by the current Forge CLI (currently documented Node 22.23.4+, 24.22.1+, or 26.12.1+) and the Forge CLI itself. The app functions are configured to run on Node.js 24.
2. Log in to Forge with the Atlassian account.
3. Run `forge register "JoeyGPT TeamMate"` once.
4. Run `forge lint` to check the app.
5. Run `forge deploy -e development` to upload it to Atlassian.
6. Run `forge install --demo-site -e development` to install it on a development Jira site.
7. Open a Jira issue in Jira's **new issue view** and open the JoeyGPT TeamMate panel.
8. For the MCP bonus, verify Rovo is activated and that the app exposes its three read-only tools to a custom Rovo agent. External MCP clients additionally need admin-enabled tool exposure.

A repository is just the online home for the source files. It is separate from the deployed app. Deploying this Forge project will not change the existing JoeyGPT site or its Render services.
