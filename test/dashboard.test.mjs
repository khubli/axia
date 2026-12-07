import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { renderSite } from '../src/site.mjs';

// One syntax error anywhere in the page's script stops all of it: no roles, no filters, no tabs.
// Only a browser would show it, so parse every script of the template here (1.47.1).
test('every script in the dashboard page parses', () => {
  const html = renderSite({ jobs: [] });
  const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
  const code = scripts.filter(([, attrs]) => !/type="application\/json"/.test(attrs));
  assert.ok(code.length >= 2, 'the page has its scripts');
  for (const [, , src] of code) assert.doesNotThrow(() => new Script(src), (err) => err.message);
});

test('the service worker parses', () => {
  assert.doesNotThrow(() => new Script(readFileSync(new URL('../src/dashboard/sw.js', import.meta.url), 'utf8')));
});
