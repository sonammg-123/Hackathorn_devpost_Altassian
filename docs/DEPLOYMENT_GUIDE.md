# Deploy JoeyGPT TeamMate

This project has **two separate deployments**. Complete both if you want a public project website and a working Jira integration for Codegeist.

## Part A — Publish the public demo website on Netlify

The website is a static product walkthrough. It uses fictional sample Jira issues and does not connect to a Jira account. It does not need environment variables, API keys, a server, or a database.

### Netlify setup

1. Push the repository to GitHub. The repository used for this project is [Hackathorn_devpost_Altassian](https://github.com/sonammg-123/Hackathorn_devpost_Altassian), on the `main` branch.
2. Sign in to [Netlify](https://app.netlify.com/).
3. Choose **Add new site** → **Import an existing project**.
4. Choose GitHub and authorize Netlify if asked.
5. Select `sonammg-123/Hackathorn_devpost_Altassian`.
6. Set the production branch to `main`.
7. Set the publish directory to `site`. Leave the base directory and build command empty.
8. Choose **Deploy site**.
9. When the first deploy completes, open the Netlify URL and test the sections listed below.

The repository already includes `netlify.toml` with `publish = "site"` and basic browser-security headers. Netlify should detect the publish directory automatically. If the Netlify UI shows a different directory, correct it to `site`.

### Test the live website

- Open the home page on desktop and mobile width.
- Use the navigation links to jump to Product, Try demo, and How it works.
- In the sample workspace, open Overview, Issue intelligence, and Smart handoffs.
- Search for `NOVA-142`; filter for issues needing attention; open an issue.
- Check that the right-side inspector displays sample context and risk signals.
- Prepare a handoff, then use **Copy handoff**. Clipboard permission may depend on the browser; the page provides a selection fallback.
- Use **Preview follow-up task**. The website must explain that it is a preview only and does not write to Jira.
- Confirm the footer and Source code links open the public repository.

Do not describe this Netlify page as a live Jira integration. It is the public walkthrough; the Forge app below reads Jira data.

## Part B — Deploy the real Jira app with Atlassian Forge

You need a computer with Node.js, npm, internet access, an Atlassian account, and a Jira Cloud site where you can install development apps. Use a test project with sample issues; do not test task creation on important production work.

### 1. Download the repository

Open PowerShell or Command Prompt:

```powershell
git clone https://github.com/sonammg-123/Hackathorn_devpost_Altassian.git
cd Hackathorn_devpost_Altassian
```

### 2. Check the project before deployment

Install Node.js 24.22.1 (the same version used in GitHub Actions), then run:

```powershell
npm install
npm run lint:js
npm run lint:jsx
npm run validate:site
npm test
```

All commands should finish without errors. The unit tests check the analysis logic; the site validation checks the static website's files, links, JavaScript syntax, and required DOM elements. These checks do not replace a real Jira installation test.

### 3. Install and sign in to Forge

```powershell
npm install --global @forge/cli@latest
forge --version
forge login
```

Sign in using the Atlassian account that owns the app. This project uses the Node.js 24 runtime and includes an MCP module; the repository documentation targets the latest Forge CLI. Follow the current Atlassian CLI guidance if the installed CLI reports a Node.js compatibility issue.

### 4. Register the app exactly once

Check `manifest.yml`. The initial repository contains a placeholder app ID. Run this once:

```powershell
forge register "JoeyGPT TeamMate"
```

Forge will replace the placeholder with an app ID in `manifest.yml`. Commit and push that manifest change to the same repository.

**Important:** Do not run `forge register` again just because you are deploying an update. Registering again can create a new app ID and disconnect the old app from environments and stored configuration. Use `forge deploy` for code updates.

### 5. Lint, deploy, and install on Jira

```powershell
forge lint
forge deploy -e development
forge install --demo-site -e development
```

The demo-site command installs the development version on your Forge demo site. To install it on a Jira Cloud site you control instead, use:

```powershell
forge install -e development -s YOUR-SITE.atlassian.net -p Jira
```

Replace `YOUR-SITE` with your Jira Cloud site hostname. Review the requested permissions in the install flow and approve only on the test site you intend to use.

### 6. Test the Jira integration

1. Open your Jira Cloud site and a test issue in the **new Jira issue view**.
2. Open the JoeyGPT TeamMate issue panel. The issue panel is not available in Jira's old issue view; Jira's current issue-panel documentation also notes that the panel button is visible only to users who can edit the issue.
3. Check that the context snapshot loads: summary, status, owner, priority, due date, and update date.
4. Check risk and blocker signals against the issue's due date, comments, and linked issues. Treat wording matches as signals to verify, not proof.
5. Prepare a handoff and run the project risk snapshot.
6. Review the suggested follow-up task. On a disposable test issue, click **Create this follow-up** only when you explicitly intend to create a Jira Task. Verify the new task and whether Jira linked it to the source issue.
7. Test using a second user with appropriate Jira permissions, if available.

If the app panel reports a permission or API error, check the user's project permissions and the scopes in `manifest.yml`. The app requests `read:jira-work` and `write:jira-work`; the write permission is for the explicit follow-up button.

### 7. Prepare a judge installation link

A development deployment on your own Jira site is not enough for judge access. When your app works on your test site:

1. Deploy the tested app to the production environment:
   ```powershell
   forge deploy -e production
   ```
2. Open the [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/) and select JoeyGPT TeamMate.
3. Open **Distribution** and edit **Distribution controls**.
4. Choose **Sharing** (not “Not sharing”). This allows site administrators outside your own organization to install the app using the link.
5. Select Jira as the Atlassian app the installation link should target, then save.
6. Copy the installation link. Test it with a separate Jira Cloud site/admin account before adding it to Devpost.
7. Put this installation link in the Devpost field for judges. Judges need to be site administrators on the Jira site where they install it.

Only share the link after you've checked the production installation and the requested permissions. Deploying a development build does not create this public judge installation link.

### 8. Verify Rovo and MCP before claiming those bonuses

- Check that Rovo is available and enabled on the Atlassian site. Rovo access depends on the site's plan and entitlement.
- Find the JoeyGPT TeamMate agent and test the read-only actions: inspect issue context, prepare handoff, and analyze project risks.
- For MCP, check the app's `rovo:mcp` declaration and verify the three read-only tools are exposed to a Rovo custom agent.
- External MCP access is disabled by default. A site or organization admin must enable exposure for the app installation in Atlassian Administration before an external MCP client can connect.
- Do not claim Rovo or MCP bonus eligibility in Devpost until you have demonstrated the feature on the actual Atlassian site. MCP is currently documented by Atlassian as a Preview capability.

## Part C — Make GitHub Actions show reliable checks

The workflow runs the following checks on pushes and pull requests:
- backend JavaScript syntax
- Forge UI Kit JSX parsing
- static Netlify site validation
- 17 offline unit tests (the test count may increase as code changes)

The Forge CLI can be installed in CI without logging in. The authenticated `forge lint` step runs only when both repository secrets exist:

- `FORGE_EMAIL`: the Atlassian account email used for Forge
- `FORGE_API_TOKEN`: an Atlassian API token for that account

To add them, open GitHub → repository **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. Never put either value in a source file, commit, README, or public issue. Without these two secrets, the workflow skips the authenticated Forge lint step and still runs the syntax checks, site validation, and unit tests.

## Part D — Prepare your Codegeist Devpost entry

Use the Netlify URL as the **public project website/demo** and this GitHub URL as the **source-code repository**:

- GitHub: https://github.com/sonammg-123/Hackathorn_devpost_Altassian
- Netlify: paste your deployed Netlify URL here after deployment.
- Main category target: **Apps for Software Teams**.
- Bonus targets: **Best Agents — Rovo** and **Atlassian MCP**, only after the corresponding features are deployed and shown working.

Before submitting:
- Add a concise description of the problem, solution, features, and how it uses Atlassian Forge/Jira.
- Add the public GitHub source link and the live Netlify walkthrough URL.
- Record a short, clear public demo video. The project plan suggests a 3–4 minute walkthrough; show the actual Jira integration for the main product claims, not only the fictional Netlify sample.
- Include an installation link or instructions for judges, after you have enabled app sharing and verified the installation flow.
- Complete the Devpost form and submit before the official deadline. The current official deadline is December 22, 2026 at 12:00 PM Pacific Time (December 23, 2026 at 1:30 AM India Standard Time). Check the official rules page in case the organizer changes the schedule.

## Troubleshooting without guessing

- **Netlify page is blank or assets are missing:** verify the publish directory is exactly `site`, the production branch is `main`, and the deployment completed. Do not point Netlify at the repository root or `src`.
- **Netlify preview works but Jira doesn't:** expected until the Forge app is separately registered, deployed, and installed.
- **Forge says app ID is invalid:** check that `forge register` completed and replaced the placeholder. Do not repeatedly register.
- **Issue panel doesn't appear:** use Jira's new issue view and check that your account can edit the issue.
- **Rovo/MCP isn't available:** check site plan/entitlement, app installation, Forge CLI version, and admin tool-exposure settings.
- **Follow-up task creation fails:** check Create Issues project permission and Jira issue type availability for the test project.
- **GitHub Actions skips Forge lint:** add both encrypted Forge secrets only if you want that authenticated CI check; the static checks and tests still run without them.### Let visitors create an account and use JoeyGPT

The Netlify page has two clearly separate experiences:

- **TeamMate sample walkthrough:** six fictional Jira issues, risk explanations, and handoff preview. It is interactive but does not connect to a visitor's Jira account or create a real Jira task.
- **Live JoeyGPT assistant:** the **Try live JoeyGPT** and **Create account / Sign in with Google** links open [joeygpt.netlify.app](https://joeygpt.netlify.app/) directly in a new tab. This avoids relying on third-party iframe and Google sign-in behavior.

The existing JoeyGPT app uses Firebase Google authentication. Its login endpoint verifies the Google token, looks up the user, and creates a database user record when that person signs in for the first time. Returning users are recognized. A visitor's steps are:

1. Open the live JoeyGPT app.
2. Choose **Continue with Google** and select a Google account. First-time users are registered automatically; there is no separate password form.
3. Once signed in, try Auto/Chat, Coding, PDF, PPT, Image, and Search modes. Video generation is not presented as a working JoeyGPT feature because its current mode redirects to a separate service.

The assistant uses its own JoeyGPT deployment and backend services; this Netlify TeamMate site does not copy, rebuild, or modify that private project. The real TeamMate Jira app is a different experience: it requires the Forge app to be registered, deployed, installed on a Jira Cloud site, and shared for judge access before visitors can use it with their own Jira issues. Do not describe the sample Jira walkthrough as a live Jira integration.

### Test the live website

- Open the home page on desktop and mobile width.
- Use the navigation links to jump to Product, Try demo, and How it works.
- In the sample workspace, open Overview, Issue intelligence, and Smart handoffs.
- Search for `NOVA-142`; filter for issues needing attention; open an issue.
- Check that the right-side inspector displays sample context and risk signals.
- Prepare a handoff, then use **Copy handoff**. Clipboard permission may depend on the browser; the page provides a selection fallback.
- Use **Preview follow-up task**. The website must explain that it is a preview only and does not write to Jira.
- Confirm the footer and Source code links open the public repository.

Do not describe this Netlify page as a live Jira integration. It is the public walkthrough; the Forge app below reads Jira data.

## Part B — Deploy the real Jira app with Atlassian Forge

You need a computer with Node.js, npm, internet access, an Atlassian account, and a Jira Cloud site where you can install development apps. Use a test project with sample issues; do not test task creation on important production work.

### 1. Download the repository

Open PowerShell or Command Prompt:

```powershell
git clone https://github.com/sonammg-123/Hackathorn_devpost_Altassian.git
cd Hackathorn_devpost_Altassian
```

### 2. Check the project before deployment

Install Node.js 24.22.1 (the same version used in GitHub Actions), then run:

```powershell
npm install
npm run lint:js
npm run lint:jsx
npm run validate:site
npm test
```

All commands should finish without errors. The unit tests check the analysis logic; the site validation checks the static website's files, links, JavaScript syntax, and required DOM elements. These checks do not replace a real Jira installation test.

### 3. Install and sign in to Forge

```powershell
npm install --global @forge/cli@latest
forge --version
forge login
```

Sign in using the Atlassian account that owns the app. This project uses the Node.js 24 runtime and includes an MCP module; the repository documentation targets the latest Forge CLI. Follow the current Atlassian CLI guidance if the installed CLI reports a Node.js compatibility issue.

### 4. Register the app exactly once

Check `manifest.yml`. The initial repository contains a placeholder app ID. Run this once:

```powershell
forge register "JoeyGPT TeamMate"
```

Forge will replace the placeholder with an app ID in `manifest.yml`. Commit and push that manifest change to the same repository.

**Important:** Do not run `forge register` again just because you are deploying an update. Registering again can create a new app ID and disconnect the old app from environments and stored configuration. Use `forge deploy` for code updates.

### 5. Lint, deploy, and install on Jira

```powershell
forge lint
forge deploy -e development
forge install --demo-site -e development
```

The demo-site command installs the development version on your Forge demo site. To install it on a Jira Cloud site you control instead, use:

```powershell
forge install -e development -s YOUR-SITE.atlassian.net -p Jira
```

Replace `YOUR-SITE` with your Jira Cloud site hostname. Review the requested permissions in the install flow and approve only on the test site you intend to use.

### 6. Test the Jira integration

1. Open your Jira Cloud site and a test issue in the **new Jira issue view**.
2. Open the JoeyGPT TeamMate issue panel. The issue panel is not available in Jira's old issue view; Jira's current issue-panel documentation also notes that the panel button is visible only to users who can edit the issue.
3. Check that the context snapshot loads: summary, status, owner, priority, due date, and update date.
4. Check risk and blocker signals against the issue's due date, comments, and linked issues. Treat wording matches as signals to verify, not proof.
5. Prepare a handoff and run the project risk snapshot.
6. Review the suggested follow-up task. On a disposable test issue, click **Create this follow-up** only when you explicitly intend to create a Jira Task. Verify the new task and whether Jira linked it to the source issue.
7. Test using a second user with appropriate Jira permissions, if available.

If the app panel reports a permission or API error, check the user's project permissions and the scopes in `manifest.yml`. The app requests `read:jira-work` and `write:jira-work`; the write permission is for the explicit follow-up button.

### 7. Prepare a judge installation link

A development deployment on your own Jira site is not enough for judge access. When your app works on your test site:

1. Deploy the tested app to the production environment:
   ```powershell
   forge deploy -e production
   ```
2. Open the [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/) and select JoeyGPT TeamMate.
3. Open **Distribution** and edit **Distribution controls**.
4. Choose **Sharing** (not “Not sharing”). This allows site administrators outside your own organization to install the app using the link.
5. Select Jira as the Atlassian app the installation link should target, then save.
6. Copy the installation link. Test it with a separate Jira Cloud site/admin account before adding it to Devpost.
7. Put this installation link in the Devpost field for judges. Judges need to be site administrators on the Jira site where they install it.

Only share the link after you've checked the production installation and the requested permissions. Deploying a development build does not create this public judge installation link.

### 8. Verify Rovo and MCP before claiming those bonuses

- Check that Rovo is available and enabled on the Atlassian site. Rovo access depends on the site's plan and entitlement.
- Find the JoeyGPT TeamMate agent and test the read-only actions: inspect issue context, prepare handoff, and analyze project risks.
- For MCP, check the app's `rovo:mcp` declaration and verify the three read-only tools are exposed to a Rovo custom agent.
- External MCP access is disabled by default. A site or organization admin must enable exposure for the app installation in Atlassian Administration before an external MCP client can connect.
- Do not claim Rovo or MCP bonus eligibility in Devpost until you have demonstrated the feature on the actual Atlassian site. MCP is currently documented by Atlassian as a Preview capability.

## Part C — Make GitHub Actions show reliable checks

The workflow runs the following checks on pushes and pull requests:
- backend JavaScript syntax
- Forge UI Kit JSX parsing
- static Netlify site validation
- 17 offline unit tests (the test count may increase as code changes)

The Forge CLI can be installed in CI without logging in. The authenticated `forge lint` step runs only when both repository secrets exist:

- `FORGE_EMAIL`: the Atlassian account email used for Forge
- `FORGE_API_TOKEN`: an Atlassian API token for that account

To add them, open GitHub → repository **Settings** → **Secrets and variables** → **Actions** → **New repository secret**. Never put either value in a source file, commit, README, or public issue. Without these two secrets, the workflow skips the authenticated Forge lint step and still runs the syntax checks, site validation, and unit tests.

## Part D — Prepare your Codegeist Devpost entry

Use the Netlify URL as the **public project website/demo** and this GitHub URL as the **source-code repository**:

- GitHub: https://github.com/sonammg-123/Hackathorn_devpost_Altassian
- Netlify: paste your deployed Netlify URL here after deployment.
- Main category target: **Apps for Software Teams**.
- Bonus targets: **Best Agents — Rovo** and **Atlassian MCP**, only after the corresponding features are deployed and shown working.

Before submitting:
- Add a concise description of the problem, solution, features, and how it uses Atlassian Forge/Jira.
- Add the public GitHub source link and the live Netlify walkthrough URL.
- Record a short, clear public demo video. The project plan suggests a 3–4 minute walkthrough; show the actual Jira integration for the main product claims, not only the fictional Netlify sample.
- Include an installation link or instructions for judges, after you have enabled app sharing and verified the installation flow.
- Complete the Devpost form and submit before the official deadline. The current official deadline is December 22, 2026 at 12:00 PM Pacific Time (December 23, 2026 at 1:30 AM India Standard Time). Check the official rules page in case the organizer changes the schedule.

## Troubleshooting without guessing

- **Netlify page is blank or assets are missing:** verify the publish directory is exactly `site`, the production branch is `main`, and the deployment completed. Do not point Netlify at the repository root or `src`.
- **Netlify preview works but Jira doesn't:** expected until the Forge app is separately registered, deployed, and installed.
- **Forge says app ID is invalid:** check that `forge register` completed and replaced the placeholder. Do not repeatedly register.
- **Issue panel doesn't appear:** use Jira's new issue view and check that your account can edit the issue.
- **Rovo/MCP isn't available:** check site plan/entitlement, app installation, Forge CLI version, and admin tool-exposure settings.
- **Follow-up task creation fails:** check Create Issues project permission and Jira issue type availability for the test project.
- **GitHub Actions skips Forge lint:** add both encrypted Forge secrets only if you want that authenticated CI check; the static checks and tests still run without them.
