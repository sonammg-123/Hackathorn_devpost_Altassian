import test from 'node:test';
import assert from 'node:assert/strict';
import { getActionInput } from '../src/utils/action-input.js';

test('explicit action inputs take precedence over Jira context', () => {
  assert.equal(
    getActionInput({ issueKey: 'TEAM-7', context: { jira: { url: 'https://example.atlassian.net/browse/TEAM-2' } } }, 'issueKey'),
    'TEAM-7'
  );
});

test('issue key can be read from Atlassian Jira URL context', () => {
  assert.equal(
    getActionInput({ context: { jira: { url: 'https://example.atlassian.net/browse/TEAM-42' } } }, 'issueKey'),
    'TEAM-42'
  );
});

test('issue key can be read from a separately supplied function context', () => {
  assert.equal(
    getActionInput({}, 'issueKey', { context: { jira: { url: 'https://example.atlassian.net/browse/OPS-18' } } }),
    'OPS-18'
  );
});

test('project key can be read from Jira project URL context', () => {
  assert.equal(
    getActionInput({ context: { jira: { url: 'https://example.atlassian.net/plugins/servlet/project-config/OPS/details' } } }, 'projectKey'),
    'OPS'
  );
});

test('missing or malformed context is handled safely', () => {
  assert.equal(getActionInput({}, 'issueKey'), undefined);
  assert.equal(getActionInput({ context: { jira: { url: 'not-a-url' } } }, 'issueKey'), undefined);
});
