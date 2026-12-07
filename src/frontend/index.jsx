import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, { Box, Button, Heading, Inline, Lozenge, SectionMessage, Spinner, Stack, Text } from '@forge/react';
import { invoke, view } from '@forge/bridge';

const appearance = (level) => level === 'high' ? 'danger' : level === 'medium' ? 'warning' : 'success';

function App() {
  const [issueKey, setIssueKey] = useState('');
  const [projectKey, setProjectKey] = useState('');
  const [report, setReport] = useState(null);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadIssue = useCallback(async (key) => {
    if (!key) return;
    setLoading(true); setError(''); setNotice('');
    try {
      const result = await invoke('getIssueInsights', { issueKey: key });
      if (!result?.ok) throw new Error(result?.error || 'Issue analysis failed.');
      setReport(result.report);
    } catch (err) { setError(err.message || 'Could not read this Jira issue.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let active = true;
    view.getContext().then((ctx) => {
      if (!active) return;
      const key = ctx?.extension?.issue?.key || ctx?.platformContext?.issueKey || '';
      const projectId = ctx?.extension?.project?.key || ctx?.platformContext?.projectKey || key.split('-')[0] || '';
      setIssueKey(key); setProjectKey(projectId);
      if (key) loadIssue(key); else setLoading(false);
    }).catch((err) => { if (active) { setError(err.message || 'Could not read Jira context.'); setLoading(false); } });
    return () => { active = false; };
  }, [loadIssue]);

  const runProject = async () => {
    setBusy(true); setNotice('');
    try {
      const result = await invoke('getProjectInsights', { projectKey });
      if (!result?.ok) throw new Error(result?.error || 'Project analysis failed.');
      setProject(result.report);
    } catch (err) { setNotice(err.message || 'Could not analyze project.'); }
    finally { setBusy(false); }
  };

  const createFollowup = async () => {
    // Clicking this dedicated button is the explicit approval step. UI Kit runs without a normal DOM, so do not rely on window.confirm().
    if (!report) return;
    setBusy(true); setNotice('');
    try {
      const result = await invoke('createFollowupForIssue', { issueKey: report.issueKey, summary: report.suggestedFollowup?.summary, description: report.suggestedFollowup?.description, userApproved: true });
      if (!result?.ok) throw new Error(result?.error || 'The follow-up was not created.');
      setNotice(result.result?.message || `Created ${result.result?.issueKey}.`);
    } catch (err) { setNotice(err.message || 'Could not create follow-up.'); }
    finally { setBusy(false); }
  };

  if (loading) return <Box padding="space.200"><Inline alignBlock="center" space="space.100"><Spinner /><Text>Reading Jira context…</Text></Inline></Box>;
  if (error) return <Box padding="space.200"><SectionMessage appearance="error" title="JoeyGPT could not load this report"><Text>{error}</Text><Text>Check that you can view this issue and that the app has been granted its requested permissions.</Text></SectionMessage></Box>;
  if (!issueKey) return <Box padding="space.200"><SectionMessage appearance="warning" title="Open a Jira issue first"><Text>Open an issue in Jira's new issue view and launch this panel again.</Text></SectionMessage></Box>;
  if (!report) return <Box padding="space.200"><Text>No issue report is available.</Text></Box>;

  return <Box padding="space.200"><Stack space="space.200">
    <Inline alignBlock="center" spread="space-between"><Stack space="space.050"><Heading size="large" as="h2">JoeyGPT TeamMate</Heading><Text>{report.issueKey} · {report.summary}</Text></Stack><Lozenge appearance={appearance(report.riskLevel)}>{report.riskLevel.toUpperCase()} RISK</Lozenge></Inline>
    <SectionMessage appearance="information" title="Context snapshot"><Text>Status: {report.status} · Owner: {report.owner} · Priority: {report.priority}</Text><Text>Due date: {report.dueDate || 'Not set'} · Updated: {report.updated ? new Date(report.updated).toLocaleDateString() : 'Unknown'}</Text></SectionMessage>
    <Heading size="medium" as="h3">Risk and blocker signals</Heading>
    {report.risks.length ? report.risks.map((risk) => <Box key={risk.id} padding="space.100" backgroundColor="color.background.neutral.subtle"><Stack space="space.050"><Inline alignBlock="center" space="space.100"><Lozenge appearance={appearance(risk.severity)}>{risk.severity.toUpperCase()}</Lozenge><Text weight="semibold">{risk.title}</Text></Inline><Text>{risk.detail}</Text><Text color="color.text.subtlest">Evidence source: {risk.source}</Text></Stack></Box>) : <SectionMessage appearance="success" title="No obvious risk signals found"><Text>Current Jira fields and comments did not trigger these checks. This does not guarantee the issue is risk-free.</Text></SectionMessage>}
    <Heading size="medium" as="h3">Decisions to verify</Heading>
    {report.decisions.length ? report.decisions.map((d, i) => <Box key={`${d.created || 'decision'}-${i}`} padding="space.100" backgroundColor="color.background.neutral.subtle"><Stack space="space.050"><Inline alignBlock="center" space="space.100"><Text weight="semibold">{d.author}</Text>{d.possibleChange ? <Lozenge appearance="inprogress">VERIFY CHANGE</Lozenge> : null}</Inline><Text>{d.text}</Text></Stack></Box>) : <Text>No decision-related comments were detected in the returned comments.</Text>}
    <Text color="color.text.subtlest">These are keyword-based signals, not proof of contradictory decisions. Confirm the latest agreement with the team.</Text>
    <Heading size="medium" as="h3">Recommended next steps</Heading>{report.nextSteps.map((step, i) => <Inline key={`${i}-${step}`} alignBlock="start" space="space.100"><Lozenge>{i + 1}</Lozenge><Text>{step}</Text></Inline>)}
    <Heading size="medium" as="h3">Smart handoff</Heading><SectionMessage appearance="discovery" title="Ready-to-share handoff"><Text>{report.handoff}</Text></SectionMessage>
    <Heading size="medium" as="h3">Suggested follow-up task</Heading><SectionMessage appearance="warning" title="Review before creating"><Stack space="space.100"><Text weight="semibold">{report.suggestedFollowup?.summary}</Text><Text>{report.suggestedFollowup?.description}</Text><Text>Nothing is created until you explicitly confirm.</Text></Stack></SectionMessage>
    <Inline alignBlock="center" space="space.100"><Button appearance="primary" onClick={createFollowup} isDisabled={busy}>{busy ? 'Working…' : 'Create this follow-up'}</Button><Button appearance="subtle" onClick={() => loadIssue(issueKey)}>Refresh</Button></Inline>
    <Heading size="medium" as="h3">Project health</Heading><Text>Scan up to 30 issues from project {projectKey} for overdue, stale, blocked and high-priority signals.</Text><Button onClick={runProject} isDisabled={busy || !projectKey}>{busy ? 'Working…' : 'Analyze project risks'}</Button>
    {project ? <SectionMessage appearance="discovery" title={`Project ${project.projectKey} snapshot`}><Stack space="space.100"><Text>Scanned: {project.scanned} · Open: {project.openCount} · Done: {project.doneCount}</Text><Text>Overdue: {project.overdueCount} · Blockers: {project.blockerCount} · Stale: {project.staleCount} · High priority: {project.highPriorityCount}</Text>{project.topRisks.map((item) => <Box key={item.issueKey}><Text weight="semibold">{item.issueKey}: {item.summary}</Text><Text>{item.status} · {item.owner} · {item.reasons.join(', ')}</Text></Box>)}<Text color="color.text.subtlest">{project.limitation}</Text></Stack></SectionMessage> : null}
    {notice ? <SectionMessage appearance="information" title="JoeyGPT update"><Text>{notice}</Text></SectionMessage> : null}
    <Text color="color.text.subtlest">Jira-authorized data and deterministic checks only. No issue content is sent to external model providers.</Text>
  </Stack></Box>;
}

ForgeReconciler.render(<App />);
