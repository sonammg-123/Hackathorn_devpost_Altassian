function nestedContext(payload, context) {
  return [
    payload?.context,
    payload?.payload?.context,
    context?.context,
    context,
  ].filter(Boolean);
}

function issueKeyFromUrl(value) {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value);
    const match = url.pathname.match(/\/browse\/([A-Z][A-Z0-9_]*-\d+)/i);
    return match?.[1]?.toUpperCase();
  } catch {
    return undefined;
  }
}

function projectKeyFromUrl(value) {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value);
    const match = url.pathname.match(/\/(?:projects|project-config)\/([A-Z][A-Z0-9_]*)/i);
    return match?.[1]?.toUpperCase();
  } catch {
    return undefined;
  }
}

export function getActionInput(payload, name, functionContext) {
  const explicit = payload?.[name] ?? payload?.inputs?.[name] ?? payload?.input?.[name] ?? payload?.payload?.[name];
  if (explicit !== undefined && explicit !== null && explicit !== '') return explicit;

  for (const current of nestedContext(payload, functionContext)) {
    const jira = current?.jira || current?.extension?.jira || {};
    if (name === 'issueKey') {
      const direct = jira.issueKey ?? current?.issueKey ?? current?.extension?.issue?.key;
      if (direct) return String(direct).toUpperCase();
      const fromUrl = issueKeyFromUrl(jira.url ?? current?.url);
      if (fromUrl) return fromUrl;
    }
    if (name === 'projectKey') {
      const direct = jira.projectKey ?? current?.projectKey ?? current?.extension?.project?.key;
      if (direct) return String(direct).toUpperCase();
      const fromUrl = projectKeyFromUrl(jira.url ?? current?.url);
      if (fromUrl) return fromUrl;
    }
  }
  return undefined;
}
