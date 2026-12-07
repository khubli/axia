// Deep dive: study plans for roles you are preparing for, from a short file you keep by hand
// (settings.yml → deepdive.file, deepdive.yml by default). Each plan lists what to work through for
// one role, in order: links to pages you read, and files from your settings folder (an audio briefing,
// a study page, a PDF) that are published with your private dashboard. Axia never reads, scores or
// sends any of it, and it costs no AI calls.
//
// HTML pages are published under deepdive/ with a sandbox policy (site.mjs HEADERS, and worker.js
// when the dashboard has a Worker): their scripts run, but in an origin of their own, so they can't
// read the dashboard, its data on your device or your calls, or write anything through its API.
//
// The file looks like:
//   plans:
//     - company: Contoso Pay
//       title: Head of Payments Technology
//       role: greenhouse-contoso-123      # optional: the role's id on the dashboard (from its link,
//                                         # after the #), so the role shows its deep dive too
//       location: Mumbai                   # optional
//       note: From the recruiter's brief; not posted.   # optional
//       steps:                             # in the order to work through them
//         - title: Interview briefing
//           file: prep/contoso/briefing.mp3   # in your settings folder; audio gets a player
//           minutes: 22                    # optional
//           note: Listen first.            # optional
//         - title: Payments modernisation
//           file: prep/contoso/modernisation.html   # a study page, opened in a new tab
//           link: https://example.com/modernisation # optional with a file: the original, as a fallback
//         - title: Real-time payments
//           link: https://example.com/real-time
//
// Anything unusable is skipped with a reason in the run log; a bad file never stops the run.

import { existsSync, readFileSync, statSync, realpathSync, copyFileSync, mkdirSync } from 'node:fs';
import { basename, extname, join, resolve, sep } from 'node:path';
import { parse } from 'yaml';

const MAX_TEXT = 300;
const MAX_PLANS = 20;
const MAX_STEPS = 40;
// The policy deepdive/ files are served with: scripts run, links and downloads work, but in an origin of
// their own (no allow-same-origin), so the dashboard's data and API are out of reach. Only the dashboard
// itself may show them in a frame (its reader, so Back returns to the Deep dive list).
export const DEEPDIVE_CSP = "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads; frame-ancestors 'self'";
// Cloudflare serves files of up to 25 MiB from a dashboard.
export const MAX_FILE_BYTES = 25 * 1024 * 1024;
const AUDIO = { '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.wav': 'audio/wav' };
// Study pages: published sandboxed (see above), opened in a new tab.
const PAGE = ['.html', '.htm'];
// Other files the page can link to. Never scripts or anything else a browser would run.
const OTHER = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.txt'];

const text = (v, max = MAX_TEXT) => {
  if (v == null || typeof v === 'object') return '';
  const s = String(v).replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
};
const link = (v) => {
  try {
    const u = new URL(String(v ?? '').trim());
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
};
const slug = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
/** A role id, or the dashboard link to it (…/#<id>). */
const roleId = (v) => {
  const s = text(v, 400);
  if (!s) return null;
  const id = s.includes('#') ? s.slice(s.lastIndexOf('#') + 1) : s;
  return /^[\w.:-]{1,200}$/.test(id) ? id : null;
};

/**
 * The file's content → { plans, files, dropped }. `dir` is your settings folder: a step's file must be
 * inside it. `files` are the files to publish ({ from: absolute path, as: path on the dashboard }).
 */
export function normalizeDeepDive(raw, { dir }) {
  const list = Array.isArray(raw) ? raw : raw?.plans;
  if (list == null) return { plans: [], files: [], dropped: [] };
  if (!Array.isArray(list)) throw new Error('"plans" must be a list');
  const root = realpathSync(dir);
  const plans = [];
  const files = [];
  const dropped = [];
  const ids = new Set();
  for (const [i, p] of list.entries()) {
    const title = text(p?.title, 160);
    const company = text(p?.company, 120);
    const label = `plan ${i + 1}${title ? ` (${title})` : ''}`;
    if (!title || !company) { dropped.push(`${label}: needs a title and a company`); continue; }
    if (plans.length >= MAX_PLANS) { dropped.push(`${label}: only the first ${MAX_PLANS} plans are shown`); continue; }
    let id = slug(`${company} ${title}`) || `plan-${i + 1}`;
    while (ids.has(id)) id += '-2';
    ids.add(id);
    if (p.role != null && !roleId(p.role)) dropped.push(`${label}: role "${text(p.role, 60)}" is not a role id, so it is shown on its own`);
    const steps = [];
    for (const [k, s] of (Array.isArray(p.steps) ? p.steps : []).entries()) {
      const stepTitle = text(s?.title, 160);
      const where = `${label}, step ${k + 1}${stepTitle ? ` (${stepTitle})` : ''}`;
      if (!stepTitle) { dropped.push(`${where}: needs a title`); continue; }
      if (steps.length >= MAX_STEPS) { dropped.push(`${where}: only the first ${MAX_STEPS} steps are shown`); continue; }
      const minutes = Number(s.minutes);
      const step = { title: stepTitle, note: text(s.note) || null, minutes: Number.isFinite(minutes) && minutes > 0 && minutes < 1000 ? Math.round(minutes) : null };
      const url = s.link != null ? link(s.link) : null;
      if (s.link != null && !url) { dropped.push(`${where}: link must start with https://`); continue; }
      if (s.file == null) {
        if (!url) { dropped.push(`${where}: needs a link or a file`); continue; }
        steps.push({ ...step, kind: 'link', url });
        continue;
      }
      const rel = text(s.file, 400);
      const ext = extname(rel).toLowerCase();
      if (!AUDIO[ext] && !PAGE.includes(ext) && !OTHER.includes(ext)) { dropped.push(`${where}: ${rel} is not an audio file, HTML page, PDF, image or .txt`); continue; }
      const path = resolve(root, rel);
      if (!existsSync(path)) { dropped.push(`${where}: ${rel} is not in your settings folder`); continue; }
      const real = realpathSync(path);
      if (!real.startsWith(root + sep)) { dropped.push(`${where}: ${rel} must be inside your settings folder`); continue; }
      const size = statSync(real).size;
      if (size > MAX_FILE_BYTES) { dropped.push(`${where}: ${rel} is ${Math.round(size / 1048576)} MB, over the 25 MB a dashboard can serve`); continue; }
      const as = `deepdive/${id}/${k + 1}-${slug(basename(rel, ext)) || 'file'}${ext}`;
      files.push({ from: real, as });
      // With both, the file is the step and the link its fallback (say, where the page was first published).
      steps.push({ ...step, kind: AUDIO[ext] ? 'audio' : PAGE.includes(ext) ? 'page' : 'file', url: as, type: AUDIO[ext] ?? null, mb: Math.round((size / 1048576) * 10) / 10, ...(url ? { also: url } : {}) });
    }
    if (!steps.length) { dropped.push(`${label}: has no usable steps`); continue; }
    plans.push({ id, title, company, role: roleId(p.role), location: text(p.location, 120) || null, note: text(p.note, 600) || null, steps });
  }
  return { plans, files, dropped };
}

/** Read deepdive.yml from your settings folder → { plans, files } or null (no file, or turned off). */
export function loadDeepDive(dir, settings, { log = console.log } = {}) {
  const file = settings.deepdive?.file;
  if (!file) return null;
  const path = resolve(dir, file);
  if (!existsSync(path)) return null;
  try {
    const r = normalizeDeepDive(parse(readFileSync(path, 'utf8')) ?? {}, { dir });
    const steps = r.plans.reduce((n, p) => n + p.steps.length, 0);
    log(`Deep dive: ${r.plans.length} plan${r.plans.length === 1 ? '' : 's'}, ${steps} step${steps === 1 ? '' : 's'}, ${r.files.length} file${r.files.length === 1 ? '' : 's'} from ${file}` +
      (r.dropped.length ? ` (skipped: ${r.dropped.join('; ')})` : ''));
    return r.plans.length ? { plans: r.plans, files: r.files } : null;
  } catch (err) {
    log(`::warning::Deep dive: ${file} could not be read: ${err.message}. No Deep dive tab this run; the rest of the run is not affected.`);
    return null;
  }
}

/** Copy the plans' files into the built dashboard. */
export function publishDeepDiveFiles(outDir, files = []) {
  for (const f of files) {
    const to = join(outDir, f.as);
    mkdirSync(resolve(to, '..'), { recursive: true });
    copyFileSync(f.from, to);
  }
}
