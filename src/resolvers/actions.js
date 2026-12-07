import { fetchIssueReport, fetchProjectReport } from './index.js';

import { getActionInput } from '../utils/action-input.js';

function fail(message) {
  return { ok: false, message };
}

export async function inspectIssueAction(payload, context) {
  try {
    const report = await fetchIssueReport(getActionInput(payload, 'issueKey', context));
    return { ok: true, ...report };
  } catch (error) {
    return fail(error.message || 'Could not inspect that Jira issue.');
  }
}

export async function prepareHandoffAction(payload, context) {
  try {
    const report = await fetchIssueReport(getActionInput(payload, 'issueKey', context));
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

export async function analyzeProjectAction(payload, context) {
  try {
    const report = await fetchProjectReport(getActionInput(payload, 'projectKey', context));
    return { ok: true, ...report };
  } catch (error) {
    return fail(error.message || 'Could not analyze that project.');
  }
}

