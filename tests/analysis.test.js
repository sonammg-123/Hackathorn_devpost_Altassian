import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeIssue, analyzeProject, buildFollowupDraft } from '../src/utils/analysis.js';

const sampleIssue = {
  key: 'TEAM-42',
  fields: {
    summary: 'Align login error responses',
    status: { name: 'In Progress', statusCategory: { key: 'indeterminate' } },
    assignee: null,
    priority: { name: 'High' },
    duedate: '2026-12-01',
    updated: '2026-11-20T10:00:00.000Z',
    description: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Make login return a consistent error response.' }] }] },
    issuelinks: [{ type: { name: 'Blocks', outward: 'blocks', inward: 'is blocked by' }, inwardIssue: { key: 'TEAM-41', fields: { summary: 'Auth token refresh', status: { name: 'To Do', statusCategory: { key: 'new' } } } } }],
    comment: { comments: [
      { author: { displayName: 'Ari' }, created: '2026-11-19T10:00:00.000Z', body: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'We agreed to return 401 for expired sessions.' }] }] } },
      { author: { displayName: 'Sam' }, created: '2026-11-20T10:00:00.000Z', body: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Actually, use 403 for expired sessions instead.' }] }] } },
    ] },
  },
};

test('analyzeIssue extracts status, owner, risks, linked dependencies and decision signals', () => {
  const report = analyzeIssue(sampleIssue, { now: '2026-12-07T12:00:00.000Z' });
  assert.equal(report.issueKey, 'TEAM-42');
  assert.equal(report.owner, 'Unassigned');
  assert.ok(report.risks.some((risk) => risk.id === 'overdue'));
  assert.ok(report.risks.some((risk) => risk.id === 'open-dependency'));
  assert.ok(report.risks.some((risk) => risk.id === 'decision-to-verify'));
  assert.equal(report.linkedIssues[0].key, 'TEAM-41');
  assert.match(report.handoff, /HANDOFF/);
});

test('completed issues do not get overdue or unassigned risk flags', () => {
  const issue = structuredClone(sampleIssue);
  issue.fields.status = { name: 'Done', statusCategory: { key: 'done' } };
  const report = analyzeIssue(issue, { now: '2026-12-07T12:00:00.000Z' });
  assert.equal(report.isDone, true);
  assert.ok(!report.risks.some((risk) => risk.id === 'overdue'));
  assert.ok(!report.risks.some((risk) => risk.id === 'unassigned'));
});

test('analyzeProject returns counts and a bounded list of top risks', () => {
  const report = analyzeProject('TEAM', [sampleIssue], { now: '2026-12-07T12:00:00.000Z' });
  assert.equal(report.projectKey, 'TEAM');
  assert.equal(report.scanned, 1);
  assert.equal(report.openCount, 1);
  assert.equal(report.overdueCount, 1);
  assert.equal(report.topRisks[0].issueKey, 'TEAM-42');
});

test('buildFollowupDraft includes source issue and suggested next steps', () => {
  const report = analyzeIssue(sampleIssue, { now: '2026-12-07T12:00:00.000Z' });
  const draft = buildFollowupDraft(report);
  assert.match(draft.summary, /TEAM-42/);
  assert.match(draft.description, /TEAM-42/);
  assert.match(draft.description, /Suggested next steps/);
});


test('same-day due date is not marked overdue before the day ends', () => {
  const issue = structuredClone(sampleIssue);
  issue.fields.duedate = '2026-12-07';
  issue.fields.status = { name: 'In Progress', statusCategory: { key: 'indeterminate' } };
  const report = analyzeIssue(issue, { now: '2026-12-07T12:00:00.000Z' });
  assert.ok(!report.risks.some((risk) => risk.id === 'overdue'));
});

test('a due date from the previous calendar day is immediately overdue', () => {
  const issue = structuredClone(sampleIssue);
  issue.fields.duedate = '2026-12-06';
  issue.fields.status = { name: 'In Progress', statusCategory: { key: 'indeterminate' } };
  const report = analyzeIssue(issue, { now: '2026-12-07T00:01:00.000Z' });
  assert.ok(report.risks.some((risk) => risk.id === 'overdue'));
});

test('blocked Jira status is surfaced even without a blocker comment', () => {
  const issue = structuredClone(sampleIssue);
  issue.fields.status = { name: 'Blocked', statusCategory: { key: 'indeterminate' } };
  issue.fields.comment = { comments: [] };
  const report = analyzeIssue(issue, { now: '2026-12-07T12:00:00.000Z' });
  assert.ok(report.risks.some((risk) => risk.id === 'blocker-signal'));
});

test('a completed linked dependency does not create an open-dependency risk', () => {
  const issue = structuredClone(sampleIssue);
  issue.fields.issuelinks[0].inwardIssue.fields.status = {
    name: 'Done', statusCategory: { key: 'done' }
  };
  const report = analyzeIssue(issue, { now: '2026-12-07T12:00:00.000Z' });
  assert.ok(!report.risks.some((risk) => risk.id === 'open-dependency'));
});

test('missing Jira fields are handled without throwing', () => {
  const report = analyzeIssue({ key: 'TEAM-99', fields: {} }, { now: '2026-12-07T12:00:00.000Z' });
  assert.equal(report.issueKey, 'TEAM-99');
  assert.equal(report.owner, 'Unassigned');
  assert.ok(Array.isArray(report.risks));
  assert.ok(report.handoff.includes('TEAM-99'));
});

test('project analysis limits the visible top-risk list to eight issues', () => {
  const issues = Array.from({ length: 12 }, (_, index) => {
    const issue = structuredClone(sampleIssue);
    issue.key = `TEAM-${100 + index}`;
    issue.fields.summary = `Test issue ${index}`;
    issue.fields.duedate = '2026-12-01';
    return issue;
  });
  const report = analyzeProject('TEAM', issues, { now: '2026-12-07T12:00:00.000Z' });
  assert.equal(report.scanned, 12);
  assert.equal(report.topRisks.length, 8);
});

test('ADF extraction handles nested content and plain strings', async () => {
  const { adfToText } = await import('../src/utils/analysis.js');
  const text = adfToText({
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }, { type: 'text', text: 'world' }] }]
  });
  assert.equal(text, 'Hello world');
  assert.equal(adfToText('plain text'), 'plain text');
});


test('invalid date values do not generate an overdue flag', () => {
  const issue = structuredClone(sampleIssue);
  issue.fields.duedate = 'not-a-date';
  const report = analyzeIssue(issue, { now: '2026-12-07T12:00:00.000Z' });
  assert.ok(!report.risks.some((risk) => risk.id === 'overdue'));
});
