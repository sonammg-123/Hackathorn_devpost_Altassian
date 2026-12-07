import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
import { analyzeIssue, analyzeProject, buildFollowupDraft } from '../utils/analysis.js';

const resolver = new Resolver();
const ISSUE_FIELDS = 'summary,status,assignee,priority,description,issuetype,duedate,created,updated,issuelinks,comment';
const PROJECT_FIELDS = ['summary', 'status', 'assignee', 'priority', 'duedate', 'created', 'updated', 'issuelinks', 'issuetype'];

function assertIssueKey(issueKey) {
  if (typeof issueKey !== 'string' || !/^[A-Z][A-Z0-9_]*-\d+$/i.test(issueKey.trim())) {
    throw new Error('Enter a valid Jira issue key, for example TEAM-123.');
  }
  return issueKey.trim().toUpperCase();
}

function assertProjectKey(projectKey) {
  if (typeof projectKey !== 'string' || !/^[A-Z][A-Z0-9_]*$/i.test(projectKey.trim())) {
    throw new Error('Enter a valid Jira project key, for example TEAM.');
  }
  return projectKey.trim().toUpperCase();
}

async function jiraJson(response, label) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data?.errorMessages?.join('; ') || data?.message || `${label} failed (HTTP ${response.status}).`;
    throw new Error(detail);
  }
  return data;
}

export async function fetchIssueReport(issueKey) {
  const safeKey = assertIssueKey(issueKey);
  const response = await api.asUser().requestJira(
    route`/rest/api/3/issue/${safeKey}?fields=${ISSUE_FIELDS}`,
    { headers: { Accept: 'application/json' } }
  );
  const issue = await jiraJson(response, `Loading ${safeKey}`);
  return analyzeIssue(issue);
}

export async function fetchProjectReport(projectKey) {
  const safeKey = assertProjectKey(projectKey);
  const jql = `project = "${safeKey}" ORDER BY priority DESC, updated ASC`;
  const response = await api.asUser().requestJira('/rest/api/3/search/jql', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jql,
      maxResults: 30,
      fields: PROJECT_FIELDS,
    }),
  });
  const data = await jiraJson(response, `Searching project ${safeKey}`);
  const issues = Array.isArray(data.issues) ? data.issues : [];
  return analyzeProject(safeKey, issues);
}

export async function createFollowupIssue({ issueKey, summary, description, userApproved }) {
  const safeKey = assertIssueKey(issueKey);
  if (userApproved !== true) {
    throw new Error('Creation was not approved. Ask the user to confirm the exact task before creating it.');
  }
  const cleanSummary = String(summary || '').trim();
  const cleanDescription = String(description || '').trim();
  if (cleanSummary.length < 5 || cleanSummary.length > 120) {
    throw new Error('The follow-up title must be between 5 and 120 characters.');
  }
  if (cleanDescription.length < 10 || cleanDescription.length > 8000) {
    throw new Error('The follow-up description must be between 10 and 8,000 characters.');
  }

  const source = await api.asUser().requestJira(
    route`/rest/api/3/issue/${safeKey}?fields=project`,
    { headers: { Accept: 'application/json' } }
  );
  const sourceIssue = await jiraJson(source, `Checking source issue ${safeKey}`);
  const projectKey = sourceIssue.fields?.project?.key;
  if (!projectKey) throw new Error(`Could not determine the project for ${safeKey}.`);

  const adfDescription = {
    type: 'doc',
    version: 1,
    content: cleanDescription.split('\n').map((line) => ({
      type: 'paragraph',
      content: line ? [{ type: 'text', text: line }] : [],
    })),
  };
  const response = await api.asUser().requestJira('/rest/api/3/issue', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        project: { key: projectKey },
        summary: cleanSummary,
        description: adfDescription,
        issuetype: { name: 'Task' },
        labels: ['joeygpt-follow-up'],
      },
    }),
  });
  const created = await jiraJson(response, 'Creating follow-up issue');
  let linkedToSource = false;
  let linkWarning = null;
  try {
    const linkResponse = await api.asUser().requestJira('/rest/api/3/issueLink', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: { name: 'Relates' },
        inwardIssue: { key: created.key },
        outwardIssue: { key: safeKey },
      }),
    });
    if (!linkResponse.ok) {
      const linkData = await linkResponse.json().catch(() => ({}));
      linkWarning = linkData?.errorMessages?.join('; ') || `Jira created the task but did not create the issue link (HTTP ${linkResponse.status}).`;
    } else {
      linkedToSource = true;
    }
  } catch (linkError) {
    linkWarning = linkError.message || 'Jira created the task but linking it to the source issue failed.';
  }
  return {
    created: true,
    issueKey: created.key,
    issueId: created.id,
    sourceIssueKey: safeKey,
    linkedToSource,
    linkWarning,
    message: linkedToSource
      ? `Created ${created.key} and linked it to ${safeKey}.`
      : `Created ${created.key} in project ${projectKey}. Source: ${safeKey}. ${linkWarning || ''}`.trim(),
  };
}

resolver.define('getIssueInsights', async ({ payload }) => {
  try {
    const report = await fetchIssueReport(payload?.issueKey);
    return { ok: true, report: { ...report, suggestedFollowup: buildFollowupDraft(report) } };
  } catch (error) {
    return { ok: false, error: error.message || 'Could not analyze this issue.' };
  }
});

resolver.define('getProjectInsights', async ({ payload }) => {
  try {
    return { ok: true, report: await fetchProjectReport(payload?.projectKey) };
  } catch (error) {
    return { ok: false, error: error.message || 'Could not analyze this project.' };
  }
});

resolver.define('createFollowupForIssue', async ({ payload }) => {
  try {
    if (payload?.userApproved !== true) throw new Error('Use the Create follow-up button to approve this action.');
    const report = await fetchIssueReport(payload?.issueKey);
    const draft = buildFollowupDraft(report);
    const created = await createFollowupIssue({
      issueKey: report.issueKey,
      summary: payload?.summary || draft.summary,
      description: payload?.description || draft.description,
      userApproved: true,
    });
    return { ok: true, result: created };
  } catch (error) {
    return { ok: false, error: error.message || 'Could not create the follow-up.' };
  }
});

export const handler = resolver.getDefinitions();
