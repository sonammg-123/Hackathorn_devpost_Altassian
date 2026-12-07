import { fetchIssueReport, fetchProjectReport } from './index.js';

function getInput(payload, name) {
  return payload?.[name] ?? payload?.inputs?.[name] ?? payload?.input?.[name] ?? payload?.payload?.[name];
}

function fail(message) {
  return { ok: false, message };
}

export async function inspectIssueAction(payload) {
  try {
    const report = await fetchIssueReport(getInput(payload, 'issueKey'));
    return { ok: true, ...report };
  } catch (error) {
    return fail(error.message || 'Could not inspect that Jira issue.');
  }
}

export async function prepareHandoffAction(payload) {
  try {
    const report = await fetchIssueReport(getInput(payload, 'issueKey'));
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
    const report = await fetchProjectReport(getInput(payload, 'projectKey'));
    return { ok: true, ...report };
  } catch (error) {
    return fail(error.message || 'Could not analyze that project.');
  }
}

