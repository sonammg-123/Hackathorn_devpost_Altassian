import { fetchIssueReport, fetchProjectReport } from './index.js';

export function getActionInput(payload, name) {
  const explicit = payload?.[name] ?? payload?.inputs?.[name] ?? payload?.input?.[name] ?? payload?.payload?.[name];
  if (explicit !== undefined && explicit !== null && explicit !== '') return explicit;

  // Atlassian supplies current issue/project context when an action is invoked
  // from a Jira surface. This lets the agent resolve "this issue" reliably.
  if (name === 'issueKey') return payload?.context?.jira?.issueKey ?? payload?.context?.issueKey;
  if (name === 'projectKey') return payload?.context?.jira?.projectKey ?? payload?.context?.projectKey;
  return undefined;
}

function fail(message) {
  return { ok: false, message };
}

export async function inspectIssueAction(payload) {
  try {
    const report = await fetchIssueReport(getActionInput(payload, 'issueKey'));
    return { ok: true, ...report };
  } catch (error) {
    return fail(error.message || 'Could not inspect that Jira issue.');
  }
}

export async function prepareHandoffAction(payload) {
  try {
    const report = await fetchIssueReport(getActionInput(payload, 'issueKey'));
    return {
      ok: true,
      issueKey: report.issueKey,
      summary: report.summary,
      handoff: report.handoff,
      risks: report.risks,
      decisionsToVerify: report.decisions,
      nextSteps: report.nextSteps,
      evidence: report.evidence,
    };
  } catch (error) {
    return fail(error.message || 'Could not prepare the handoff.');
  }
}

export async function analyzeProjectAction(payload) {
  try {
    const report = await fetchProjectReport(getActionInput(payload, 'projectKey'));
    return { ok: true, ...report };
  } catch (error) {
    return fail(error.message || 'Could not analyze that project.');
  }
}

