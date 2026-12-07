import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { normalizeDeepDive, loadDeepDive, DEEPDIVE_CSP } from '../src/deepdive.mjs';
import worker from '../src/dashboard/worker.js';
import { loadSettings, ConfigError } from '../src/config.mjs';
import { siteData, renderSite, buildSite } from '../src/site.mjs';

function instance(settingsExtra = '', file = null) {
  const dir = mkdtempSync(join(tmpdir(), 'axia-deepdive-'));
  writeFileSync(join(dir, 'settings.yml'), 'titles:\n  include: [architect]\n' + settingsExtra);
  if (file != null) writeFileSync(join(dir, 'deepdive.yml'), file);
  mkdirSync(join(dir, 'prep'));
  writeFileSync(join(dir, 'prep', 'Briefing Audio.mp3'), 'ID3 made-up audio');
  writeFileSync(join(dir, 'prep', 'notes.pdf'), '%PDF-1.4 made up');
  writeFileSync(join(dir, 'prep', 'page.html'), '<script>alert(1)</script>');
  writeFileSync(join(dir, 'prep', 'run.js'), 'alert(1)');
  return dir;
}

const plan = (steps, extra = {}) => ({ plans: [{ company: 'Contoso Pay', title: 'Head of Payments', steps, ...extra }] });

test('a plan keeps its steps in order: links, audio and other files', () => {
  const dir = instance();
  const r = normalizeDeepDive(plan([
    { title: 'Briefing', file: 'prep/Briefing Audio.mp3', minutes: 22, note: 'Listen first.' },
    { title: 'Modernisation', link: 'https://example.com/mod', minutes: '15' },
    { title: 'Notes', file: 'prep/notes.pdf' },
  ], { role: 'https://axia.example.com/#greenhouse-contoso-1', location: 'Mumbai', note: 'Not posted.' }), { dir });
  assert.deepEqual(r.dropped, []);
  const [p] = r.plans;
  assert.equal(p.id, 'contoso-pay-head-of-payments');
  assert.equal(p.role, 'greenhouse-contoso-1', 'the dashboard link is read down to the role id');
  assert.deepEqual(p.steps.map((s) => [s.kind, s.title, s.minutes]), [['audio', 'Briefing', 22], ['link', 'Modernisation', 15], ['file', 'Notes', null]]);
  assert.equal(p.steps[0].url, 'deepdive/contoso-pay-head-of-payments/1-briefing-audio.mp3');
  assert.equal(p.steps[0].type, 'audio/mpeg');
  assert.equal(p.steps[1].url, 'https://example.com/mod');
  assert.deepEqual(r.files.map((f) => f.as), [p.steps[0].url, p.steps[2].url]);
});

test('unusable steps are skipped with a reason; nothing outside the settings folder or able to run script is published', () => {
  const dir = instance();
  const outside = mkdtempSync(join(tmpdir(), 'axia-outside-'));
  writeFileSync(join(outside, 'secret.mp3'), 'x');
  symlinkSync(join(outside, 'secret.mp3'), join(dir, 'prep', 'linked.mp3'));
  const r = normalizeDeepDive(plan([
    { title: 'Escape', file: '../secret.mp3' },
    { title: 'Absolute', file: join(outside, 'secret.mp3') },
    { title: 'Symlink', file: 'prep/linked.mp3' },
    { title: 'Script', file: 'prep/run.js' },
    { title: 'Script link', link: 'javascript:alert(1)' },
    { title: 'Bad fallback', link: 'ftp://example.com/notes', file: 'prep/notes.pdf' },
    { title: 'Missing', file: 'prep/none.mp3' },
    { link: 'https://example.com' },
    { title: 'Kept', link: 'https://example.com/ok' },
  ]), { dir });
  assert.deepEqual(r.plans[0].steps.map((s) => s.title), ['Kept']);
  assert.deepEqual(r.files, []);
  assert.equal(r.dropped.length, 8);
  assert.match(r.dropped.join('\n'), /Script.*not an audio file, HTML page/);
  assert.match(r.dropped.join('\n'), /Symlink.*inside your settings folder/);
  // A plan needs a company, a title and at least one step.
  const none = normalizeDeepDive({ plans: [{ title: 'No company', steps: [{ title: 'x', link: 'https://example.com' }] }, { company: 'Contoso Pay', title: 'Empty' }] }, { dir });
  assert.deepEqual(none.plans, []);
  assert.match(none.dropped.join('\n'), /needs a title and a company[\s\S]*has no usable steps/);
});

test('settings: on by default, false turns it off; a bad file never stops the run', () => {
  assert.deepEqual(loadSettings(instance()).deepdive, { file: 'deepdive.yml' });
  assert.equal(loadSettings(instance('deepdive: false\n')).deepdive.file, '');
  assert.throws(() => loadSettings(instance('deepdive:\n  file: [a]\n')), ConfigError);
  const logs = [];
  const log = (l) => logs.push(l);
  const missing = instance();
  assert.equal(loadDeepDive(missing, loadSettings(missing), { log }), null, 'no file, no tab');
  const bad = instance('', 'plans: {');
  assert.equal(loadDeepDive(bad, loadSettings(bad), { log }), null);
  assert.match(logs.at(-1), /::warning::Deep dive: deepdive\.yml could not be read/);
  const good = instance('', 'plans:\n  - company: Contoso Pay\n    title: Head of Payments\n    steps:\n      - title: Briefing\n        file: prep/Briefing Audio.mp3\n');
  const r = loadDeepDive(good, loadSettings(good), { log });
  assert.equal(r.plans.length, 1);
  assert.match(logs.at(-1), /Deep dive: 1 plan, 1 step, 1 file from deepdive\.yml/);
});

test('the dashboard gets a Deep dive tab, and the files are published with it', () => {
  const dir = instance('', 'plans:\n  - company: Contoso Pay\n    title: Head of Payments\n    steps:\n      - title: Briefing\n        file: prep/Briefing Audio.mp3\n      - title: Modernisation\n        link: https://example.com/mod\n');
  const settings = loadSettings(dir);
  const deepdive = loadDeepDive(dir, settings, { log: () => {} });
  const view = {
    settings,
    state: { jobs: {}, companies: {} },
    summary: { runAt: '2026-10-15T03:00:00Z', today: '2026-10-15', firstRun: false, companies: [], counts: { listed: 0, open: 0, new: 0, closedToday: 0 }, ai: { enabled: true, scored: 0, failed: 0, pending: 0 }, newKeys: [] },
    deepdive,
  };
  const data = siteData(view, { minScore: 70 });
  assert.equal(data.deepdive.plans[0].steps.length, 2);
  assert.equal(data.deepdive.files, undefined, 'paths on the runner stay off the page');
  assert.equal(siteData({ ...view, deepdive: null }, { minScore: 70 }).deepdive, null);
  assert.match(renderSite(data), /id="tab-deepdive"/);
  const out = mkdtempSync(join(tmpdir(), 'axia-site-'));
  buildSite(view, out, { minScore: 70 });
  const published = join(out, 'deepdive/contoso-pay-head-of-payments/1-briefing-audio.mp3');
  assert.ok(existsSync(published));
  assert.equal(readFileSync(published, 'utf8'), 'ID3 made-up audio');
});

test('a study page is published sandboxed, with its original link as a fallback', async () => {
  const dir = instance();
  const r = normalizeDeepDive(plan([{ title: 'Modernisation', file: 'prep/page.html', link: 'https://example.com/mod', minutes: 8 }]), { dir });
  assert.deepEqual(r.dropped, []);
  const [step] = r.plans[0].steps;
  assert.equal(step.kind, 'page');
  assert.equal(step.url, 'deepdive/contoso-pay-head-of-payments/1-page.html');
  assert.equal(step.also, 'https://example.com/mod');
  // Scripts run, but in an origin of their own: never allow-same-origin.
  assert.match(DEEPDIVE_CSP, /^sandbox /);
  assert.doesNotMatch(DEEPDIVE_CSP, /allow-same-origin/);
  const out = mkdtempSync(join(tmpdir(), 'axia-site-'));
  buildSite({ ...siteView(dir), deepdive: { plans: r.plans, files: r.files } }, out, { minScore: 70 });
  const headers = readFileSync(join(out, '_headers'), 'utf8');
  assert.ok(headers.includes('/deepdive/*\n  Content-Security-Policy: ' + DEEPDIVE_CSP + '\n  ! X-Frame-Options\n'));
  // Only the dashboard may frame a study page (its reader, so Back returns to the list): the deep dive rule
  // comes after the site-wide X-Frame-Options: DENY, which it removes, since _headers rules apply in order.
  assert.match(DEEPDIVE_CSP, /; frame-ancestors 'self'$/);
  assert.ok(headers.indexOf('/deepdive/*') > headers.indexOf('X-Frame-Options: DENY'));
  assert.ok(existsSync(join(out, step.url)));
  // Served through the dashboard's Worker, the same policy holds; the rest of the page is untouched.
  const env = { ASSETS: { fetch: async () => new Response('<p>page</p>', { headers: { 'Content-Type': 'text/html', 'X-Frame-Options': 'DENY' } }) } };
  const res = await worker.fetch(new Request('https://axia.example.test/deepdive/x/1-page.html'), env);
  assert.equal(res.headers.get('Content-Security-Policy'), DEEPDIVE_CSP);
  assert.equal(res.headers.get('X-Frame-Options'), null);
  assert.equal(await res.text(), '<p>page</p>');
  const home = await worker.fetch(new Request('https://axia.example.test/'), env);
  assert.equal(home.headers.get('Content-Security-Policy'), null);
});

function siteView(dir) {
  return {
    settings: loadSettings(dir),
    state: { jobs: {}, companies: {} },
    summary: { runAt: '2026-10-15T03:00:00Z', today: '2026-10-15', firstRun: false, companies: [], counts: { listed: 0, open: 0, new: 0, closedToday: 0 }, ai: { enabled: true, scored: 0, failed: 0, pending: 0 }, newKeys: [] },
  };
}
