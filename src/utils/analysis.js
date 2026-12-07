const BLOCKER = /\b(blocked|blocker|waiting on|depends on|dependency|cannot proceed|stuck|awaiting|pending review)\b/i;
const DECISION = /\b(decided|decision|agreed|approved|confirmed|we will|must|should|instead|changed|revised|no longer|replace|correction)\b/i;
const CHANGE = /\b(actually|instead|changed to|no longer|not anymore|revised|correction|replace(?:d)?|updated decision)\b/i;
const DONE = new Set(['done', 'closed', 'resolved', 'complete', 'completed']);

export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(adfToText).filter(Boolean).join(' ');
  const ownText = typeof node.text === 'string' ? node.text : '';
  const childText = Array.isArray(node.content) ? node.content.map(adfToText).filter(Boolean).join(' ') : '';
  return [ownText, childText].filter(Boolean).join(' ');
}

export function truncate(value, max = 240) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length <= max ? text : text.slice(0, max - 1).trimEnd() + '…';
}

function isDone(fields) {
  return fields?.status?.statusCategory?.key === 'done' ||
    DONE.has(String(fields?.status?.name || '').toLowerCase());
}

function daysSince(value, now) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : Math.floor((now - parsed) / 86400000);
}

function calendarDaysSince(value, now) {
  // Jira due dates are date-only values. Compare calendar days so an issue
  // becomes overdue just after its due date ends, not 24 hours later.
  const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  const [, year, month, day] = match;
  const dueDay = Date.UTC(Number(year), Number(month) - 1, Number(day));
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.floor((today - dueDay) / 86400000);
}

function commentText(comment) {
  return adfToText(comment?.body) || String(comment?.body || '');
}

function linkedIssues(fields) {
  const links = Array.isArray(fields?.issuelinks) ? fields.issuelinks : [];
  return links.map((link) => {
    const target = link.outwardIssue || link.inwardIssue;
    if (!target) return null;
    const relation = link.outwardIssue ? link.type?.outward : link.type?.inward;
    const relationText = relation || link.type?.name || 'relates to';
    const statusName = target.fields?.status?.name || 'Unknown';
    const category = target.fields?.status?.statusCategory?.key || 'unknown';
    return {
      key: target.key,
      summary: target.fields?.summary || 'Linked issue',
      status: statusName,
      statusCategory: category,
      relation: relationText,
      blocksThisIssue: Boolean(link.inwardIssue) && /block/i.test(relationText),
      isOpen: category !== 'done' && !DONE.has(statusName.toLowerCase()),
    };
  }).filter(Boolean);
}

export function analyzeIssue(issue, options = {}) {
  const now = options.now ? new Date(options.now) : new Date();
  const fields = issue?.fields || {};
  const status = fields.status?.name || 'Unknown';
  const done = isDone(fields);
  const description = adfToText(fields.description);
  const comments = Array.isArray(fields.comment?.comments) ? fields.comment.comments : [];
  const linked = linkedIssues(fields);
  const updatedDays = daysSince(fields.updated, now);
  const dueDays = fields.duedate ? calendarDaysSince(fields.duedate, now) : null;
  const risks = [];
  const decisions = [];
  const evidence = [];
  const addRisk = (id, severity, title, detail, source) => risks.push({ id, severity, title, detail, source });

  if (!done && dueDays !== null && dueDays > 0) {
    addRisk('overdue', 'high', 'Past due date', 'Due date was ' + fields.duedate + '.', 'Jira due date');
  }

  const blockerComments = comments.filter((comment) => BLOCKER.test(commentText(comment)));
  const statusBlocked = /block/i.test(status);
  if (!done && (statusBlocked || blockerComments.length)) {
    const last = blockerComments[blockerComments.length - 1];
    addRisk(
      'blocker-signal',
      'high',
      statusBlocked ? 'Issue status indicates a blocker' : 'Possible blocker mentioned',
      statusBlocked ? 'Jira status is "' + status + '".' : truncate(commentText(last), 180),
      statusBlocked ? 'Jira status' : 'Comment by ' + (last?.author?.displayName || 'a teammate')
    );
  }

  const dependencies = linked.filter((item) => item.blocksThisIssue && item.isOpen);
  if (!done && dependencies.length) {
    const dep = dependencies[0];
    addRisk('open-dependency', 'high', 'Linked dependency is still open',
      dep.key + ' (' + dep.status + ') ' + dep.relation + ' this work.', 'Linked Jira issue');
  }

  if (!done && updatedDays !== null && updatedDays >= 7) {
    addRisk('stale', updatedDays >= 14 ? 'high' : 'medium', 'No recent update',
      'Last updated ' + updatedDays + ' days ago.', 'Jira updated timestamp');
  }
  if (!done && !fields.assignee) {
    addRisk('unassigned', 'medium', 'No assignee',
      'This work item does not currently have an assignee.', 'Jira assignee field');
  }
  if (!done && !description.trim()) {
    addRisk('missing-description', 'medium', 'Description is missing',
      'The issue has no description to clarify scope or acceptance criteria.', 'Jira description field');
  }

  comments.forEach((comment) => {
    const body = commentText(comment);
    if (DECISION.test(body)) {
      decisions.push({
        author: comment.author?.displayName || 'Unknown author',
        created: comment.created || null,
        text: truncate(body, 220),
        possibleChange: CHANGE.test(body),
        source: 'Jira comment',
      });
    }
  });

  const changes = decisions.filter((decision) => decision.possibleChange);
  if (!done && changes.length) {
    addRisk('decision-to-verify', 'medium', 'Possible decision change to verify',
      changes.length + ' comment(s) contain correction or change language. Confirm which decision is current.',
      'Jira comments');
  }

  const nextSteps = [];
  if (dependencies.length) nextSteps.push('Confirm the owner and expected completion date of ' + dependencies[0].key + '.');
  if (blockerComments.length || statusBlocked) nextSteps.push('Ask the team to confirm the exact blocker and the action needed to remove it.');
  if (changes.length) nextSteps.push('Confirm the latest decision and update the issue description or acceptance criteria so they match.');
  if (dueDays !== null && dueDays > 0) nextSteps.push('Agree on a realistic revised due date and communicate the impact.');
  if (!fields.assignee && !done) nextSteps.push('Assign one directly responsible owner.');
  if (!description.trim() && !done) nextSteps.push('Add the expected outcome and clear acceptance criteria.');
  if (updatedDays !== null && updatedDays >= 7 && !done) nextSteps.push('Request a brief status update before the next planning checkpoint.');
  if (!nextSteps.length && !done) nextSteps.push('Confirm acceptance criteria and the next milestone before moving the issue forward.');
  if (done) nextSteps.push('Capture any reusable learning before closing the handoff.');

  const issueKey = issue?.key || 'Unknown issue';
  const summary = fields.summary || 'Untitled issue';
  const recentDecisions = decisions.slice(-5).reverse();
  if (description) evidence.push({ label: 'Issue description', text: truncate(description, 260) });
  comments.slice(-3).forEach((comment) => {
    const body = commentText(comment);
    if (body) evidence.push({
      label: 'Comment by ' + (comment.author?.displayName || 'teammate'),
      text: truncate(body, 220),
    });
  });

  const owner = fields.assignee?.displayName || 'Unassigned';
  const priority = fields.priority?.name || 'Not set';
  const handoff = [
    'HANDOFF — ' + issueKey + ': ' + summary,
    'Status: ' + status + ' | Owner: ' + owner + ' | Priority: ' + priority,
    'Objective: ' + truncate(description || 'No description has been provided.', 280),
    'Risks: ' + (risks.length ? risks.map((risk) => risk.title + ' — ' + risk.detail).join(' | ') : 'No obvious risk signals found by the current checks.'),
    'Decisions to verify: ' + (recentDecisions.length ? recentDecisions.map((decision) => decision.author + ': ' + decision.text).join(' | ') : 'No decision-related comments were detected.'),
    'Next steps: ' + nextSteps.join(' '),
  ].join('\n');

  return {
    issueKey, summary, status,
    statusCategory: fields.status?.statusCategory?.key || 'unknown',
    owner, priority, dueDate: fields.duedate || null, updated: fields.updated || null,
    updatedDays, isDone: done, risks,
    riskLevel: risks.some((risk) => risk.severity === 'high') ? 'high' :
      risks.some((risk) => risk.severity === 'medium') ? 'medium' : 'low',
    decisions: recentDecisions, possibleDecisionChanges: changes,
    blockerEvidence: blockerComments.slice(-3).map((comment) => ({
      author: comment.author?.displayName || 'Unknown author',
      created: comment.created || null,
      text: truncate(commentText(comment), 220),
    })),
    linkedIssues: linked, nextSteps, evidence, handoff,
  };
}

export function analyzeProject(projectKey, issues = [], options = {}) {
  const reports = issues.map((issue) => analyzeIssue(issue, options));
  const open = reports.filter((report) => !report.isDone);
  const countRisk = (id) => open.filter((report) => report.risks.some((risk) => risk.id === id)).length;
  const score = (report) => report.risks.reduce((total, risk) =>
    total + (risk.severity === 'high' ? 3 : risk.severity === 'medium' ? 2 : 1), 0);
  const risky = open.filter((report) => report.risks.length).sort((a, b) => score(b) - score(a)).slice(0, 8);

  return {
    projectKey,
    scanned: reports.length,
    openCount: open.length,
    doneCount: reports.length - open.length,
    overdueCount: countRisk('overdue'),
    blockerCount: open.filter((report) => report.risks.some((risk) =>
      ['blocker-signal', 'open-dependency'].includes(risk.id))).length,
    staleCount: countRisk('stale'),
    highPriorityCount: reports.filter((report) => /highest|high|critical|blocker/i.test(report.priority)).length,
    topRisks: risky.map((report) => ({
      issueKey: report.issueKey, summary: report.summary, status: report.status, owner: report.owner,
      riskLevel: report.riskLevel, reasons: report.risks.slice(0, 3).map((risk) => risk.title),
    })),
    limitation: 'This report covers only the issues returned by Jira search for the current user. It is a signal-based snapshot, not a guaranteed sprint forecast.',
  };
}

export function buildFollowupDraft(report) {
  const risk = report?.risks?.[0];
  const summary = risk ? 'Resolve: ' + risk.title + ' for ' + report.issueKey : 'Follow up on ' + report.issueKey;
  const description = [
    'Follow-up created from ' + report.issueKey + ': ' + report.summary,
    '',
    'Why this follow-up is suggested:',
    risk ? risk.title + ': ' + risk.detail : 'Capture and complete the next agreed action.',
    '',
    'Suggested next steps:',
    ...(report.nextSteps || []).map((step) => '- ' + step),
    '',
    'Please review the source issue and confirm the acceptance criteria before starting.',
  ].join('\n');
  return { summary: truncate(summary, 120), description };
}