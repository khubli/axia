#!/usr/bin/env node
// Builds the public demo dashboard from made-up data: fictional companies,
// fictional roles, a fictional candidate. Nothing here comes from a real run.
//   node scripts/build-demo.mjs <out-dir>

import { resolve } from 'node:path';
import { buildSite } from '../src/site.mjs';
import { isoDate } from '../src/text.mjs';
import { normalizeMoonshots } from '../src/moonshots.mjs';
import { normalizeLayoffs } from '../src/layoffs.mjs';
import { normalizeTodo } from '../src/todo.mjs';
import { normalizeDeepDive } from '../src/deepdive.mjs';
import { jobId } from '../src/text.mjs';
import { mkdtempSync, writeFileSync as writeFile } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { briefLine } from '../src/changes.mjs';
import { DEFAULTS } from '../src/config.mjs';

const out = resolve(process.argv[2] ?? '_site');
const TZ = 'Europe/London';
const now = new Date();
const today = isoDate(now, TZ);

// Deterministic "randomness", so the demo looks the same on every build.
let seed = 20261015;
const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (list) => list[Math.floor(rand() * list.length)];
const daysAgo = (n) => isoDate(new Date(now.getTime() - n * 864e5), TZ);

const COMPANIES = [
  { name: 'Woodgrove Bank', url: 'https://woodgrove.wd3.myworkdayjobs.com/Careers', source: 'workday', listed: 1240 },
  { name: 'Contoso Pay', url: 'https://job-boards.greenhouse.io/contosopay', source: 'greenhouse', listed: 312 },
  { name: 'Fabrikam Capital', url: 'https://jobs.smartrecruiters.com/FabrikamCapital', source: 'smartrecruiters', listed: 488 },
  { name: 'Northwind Fintech', url: 'https://jobs.lever.co/northwind', source: 'lever', listed: 96 },
  { name: 'Tailspin Wealth', url: 'https://jobs.ashbyhq.com/tailspin', source: 'ashby', listed: 74 },
  { name: 'Litware Insurance', url: 'https://litware.wd5.myworkdayjobs.com/External', source: 'workday', listed: 655 },
  { name: 'Proseware Payments', url: 'https://job-boards.greenhouse.io/proseware', source: 'greenhouse', listed: 141 },
  { name: 'Adventure Works Bank', url: 'https://abcd.fa.em2.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1', source: 'oracle', listed: 402 },
  { name: 'Alpine Exchange', url: 'https://careers.example.com/alpine', source: null, listed: 0 },
];
const CITIES = ['London, United Kingdom', 'Manchester, United Kingdom', 'Edinburgh, United Kingdom', 'Dublin, Ireland', 'Amsterdam, Netherlands', 'Remote, United Kingdom', 'London, United Kingdom; Manchester, United Kingdom'];

// The fictional candidate: a platform engineering leader in payments.
const SCORED = [
  [86, 'Woodgrove Bank', 'Head of Payments Platform Engineering', 'A payments platform leadership role at the level you work at now, with a clear modernisation mandate.', ['Led a payments platform team of similar size', 'ISO 20022 and real-time payments depth', 'Design authority experience'], ['Expects card-scheme certification experience']],
  [81, 'Contoso Pay', 'Principal Architect, Real-Time Payments', 'Architecture ownership for instant payments, close to the work you have done on account-to-account rails.', ['Real-time payments architecture', 'Integration and event-driven design', 'Regulatory delivery'], ['Kafka at very high volume is named; yours is moderate']],
  [74, 'Northwind Fintech', 'Engineering Director, Core Platform', 'Director-level platform role at a growing fintech; the scope fits, the company is smaller than you are used to.', ['Platform ownership and roadmap', 'Leading managers of teams'], ['Startup pace and hands-on expectations', 'Equity-heavy compensation']],
  [68, 'Proseware Payments', 'Lead Solution Architect, ISO 20022 Migration', 'A focused migration role where your ISO 20022 work is the core requirement.', ['ISO 20022 migration end to end', 'Vendor and stakeholder management'], ['Narrower than your current scope', 'Contract-to-permanent']],
  [62, 'Fabrikam Capital', 'Platform Product Lead, Payments APIs', 'A technical product role on the payments API platform; product ownership rather than engineering leadership.', ['API platform depth', 'Works closely with engineering'], ['Formal product management experience is expected']],
  [58, 'Woodgrove Bank', 'Senior Engineering Manager, Card Issuing', 'Engineering management in card issuing; the level fits but card processing is a soft gap.', ['Team leadership', 'Regulated delivery'], ['No card issuing processor experience', 'One level below your current scope']],
  [56, 'Litware Insurance', 'Enterprise Architect, Finance Systems', 'Enterprise architecture in insurance finance systems; transferable governance, outside payments.', ['Architecture governance', 'Target-state roadmaps'], ['Insurance domain is new to you', 'General ledger depth expected']],
  [54, 'Tailspin Wealth', 'Delivery Lead, Open Banking', 'Delivery leadership for open banking integrations in wealth management.', ['Open banking APIs', 'Delivery leadership'], ['Agile coaching emphasis', 'Smaller team than you lead today']],
  [52, 'Adventure Works Bank', 'Engineering Manager, Fraud Platform', 'Fraud platform engineering management; good level fit, but fraud analytics is the core.', ['Platform leadership'], ['Fraud models and data science are central']],
  [51, 'Contoso Pay', 'Staff Engineer, Settlement Services', 'A senior individual-contributor role in settlement; strong domain fit, less leadership scope.', ['Settlement and reconciliation knowledge'], ['Hands-on Go development every day']],
  [47, 'Litware Insurance', 'Platform Architect, Cloud Landing Zones', 'Infrastructure platform architecture; the title matches, the platform is cloud infrastructure.', ['Architecture governance'], ['Terraform and landing zones are the core', 'No insurance or payments platform']],
  [44, 'Fabrikam Capital', 'Vice President, Treasury Operations', 'A treasury operations leadership role rather than technology.', ['Banking domain'], ['Operations management, not engineering', 'Treasury products are the core']],
  [41, 'Northwind Fintech', 'Senior Software Engineer, Payments', 'An individual engineering role, two levels below your scope.', ['Payments domain'], ['Mostly hands-on coding', 'Level mismatch']],
  [38, 'Woodgrove Bank', 'Data Platform Engineer', 'Data engineering on the analytics platform; outside your background.', ['Banking domain'], ['Spark and streaming pipelines are the core']],
  [34, 'Proseware Payments', 'Solutions Consultant (Pre-sales)', 'A customer-facing pre-sales role, which your criteria rule out.', ['Payments knowledge'], ['Pre-sales and quota']],
  [31, 'Tailspin Wealth', 'QA Automation Lead', 'Test automation leadership; your criteria rule out QA roles.', ['Delivery experience'], ['Test automation is the core']],
  [29, 'Adventure Works Bank', 'Network Security Architect', 'Security engineering for networks; not your function.', ['Architecture practice'], ['Network security is the core']],
  [26, 'Litware Insurance', 'Product Designer, Claims', 'A design role outside your field.', [], ['Design function', 'Insurance claims domain']],
  [22, 'Contoso Pay', 'Sales Engineer, Enterprise', 'A sales role; your criteria rule these out.', [], ['Sales function']],
];
const WAITING = [
  ['Woodgrove Bank', 'Head of Integration Architecture', 63],
  ['Fabrikam Capital', 'Director, Platform Engineering', 60],
  ['Litware Insurance', 'Solution Architect, Payments Modernisation', 58],
  ['Proseware Payments', 'Engineering Manager, Payments Gateway', 55],
  ['Adventure Works Bank', 'Lead Architect, Core Banking', 53],
  ['Tailspin Wealth', 'Platform Owner, Client Portal', 48],
  ['Northwind Fintech', 'Technical Product Manager, Ledger', 45],
  ['Contoso Pay', 'Architect, Merchant Onboarding', 42],
];

const jobs = {};
let n = 1000;
for (const [score, company, title, summary, strengths, gaps] of SCORED) {
  const key = `${company.toLowerCase().replace(/\W+/g, '')}:${n++}`;
  const posted = pick([1, 2, 3, 5, 8, 12, 15, 21, 28, 35, 44, 220]);
  jobs[key] = {
    key, company, title, location: pick(CITIES), url: `https://careers.example.com/${key.replace(':', '/')}`,
    postedAt: daysAgo(posted), firstSeen: daysAgo(Math.min(posted, 1 + Math.floor(rand() * 10))), status: 'open',
    score: { value: score, scorer: 'ai', summary, strengths, gaps, model: 'claude-sonnet-5-5', resumeHash: 'a1b2c3d4e5f6', scoredOn: daysAgo(Math.floor(rand() * 5)) },
  };
}
for (const [company, title, value] of WAITING) {
  const key = `${company.toLowerCase().replace(/\W+/g, '')}:${n++}`;
  jobs[key] = {
    key, company, title, location: pick(CITIES), url: `https://careers.example.com/${key.replace(':', '/')}`,
    postedAt: daysAgo(Math.floor(rand() * 4)), firstSeen: today, status: 'open',
    score: { value, scorer: 'keyword', summary: 'Keyword estimate', strengths: [], gaps: [], scoredOn: today },
  };
}
// Two roles closed this week, to show the count.
for (const title of ['Platform Lead, Payments Hub', 'Engineering Manager, Payouts']) {
  const key = `contosopay:${n++}`;
  jobs[key] = { key, company: 'Contoso Pay', title, location: CITIES[0], url: 'https://careers.example.com/', postedAt: daysAgo(30), firstSeen: daysAgo(20), status: 'closed', closedOn: today, score: { value: 70, scorer: 'ai', summary: '', strengths: [], gaps: [] } };
}

// A role from a LinkedIn job-alert email (job_alerts): no posting text, so scored from the title, employer and place,
// and dated from its LinkedIn job number.
jobs['linkedin:alert:4000000001'] = {
  key: 'linkedin:alert:4000000001', company: 'Wingtip Trust Services India', title: 'Director – Head of IT, Trade Finance', location: CITIES[0],
  url: 'https://www.linkedin.com/jobs/view/4000000001/', postedAt: daysAgo(6), firstSeen: today, status: 'open', via: 'linkedin-alert',
  score: { value: 71, scorer: 'ai', summary: 'Known only from a job-alert email: a department head role at a mid-size bank centre, in your domain. Read the posting to confirm scope.', strengths: ['trade finance and payments platforms', 'head-of-department level'], gaps: ['no posting text to check the must-haves'], model: 'claude-sonnet-5-5', resumeHash: 'a1b2c3d4e5f6', scoredOn: today },
};

const byTitle = (t) => Object.values(jobs).find((j) => j.title === t);

// The posting's own must-haves, on the roles a visitor is likely to open first.
const MUSTS = {
  'Head of Payments Platform Engineering': [
    ['12+ years in payments technology', '12+ years in payments technology, including real-time schemes', 'yes'],
    ['Leading engineering managers', 'lead a group of engineering managers across several teams', 'yes'],
    ['Card-scheme certification', 'hands-on experience certifying with the major card schemes', 'no'],
  ],
  'Principal Architect, Real-Time Payments': [
    ['Instant payments architecture', 'own the target architecture for our instant payments platform', 'yes'],
    ['Kafka at high volume', 'event streaming with Kafka at tens of thousands of messages a second', 'partly'],
  ],
  'Engineering Director, Core Platform': [
    ['Platform roadmap ownership', 'own the core platform roadmap and its budget', 'yes'],
    ['Hands-on coding', 'stay hands-on, reviewing and writing code every week', 'partly'],
  ],
};
for (const j of Object.values(jobs)) {
  if (MUSTS[j.title]) j.score.musts = MUSTS[j.title].map(([requirement, quote, match]) => ({ requirement, quote, match }));
}
// The other scored roles get two or three must-haves from a small pool, so the Insights tab has something to count.
const POOL = [
  ['Public cloud platforms', 'experience designing services on AWS or Azure', ['no', 'partly', 'no']],
  ['Payments domain', 'deep knowledge of payments and clearing', ['yes', 'yes', 'partly']],
  ['Leading teams', 'proven people leadership of engineering teams', ['yes', 'yes', 'partly']],
  ['Java and Spring', 'strong Java and Spring Boot skills', ['no', 'partly', 'no']],
  ['Architecture governance', 'run design authority and architecture standards', ['yes', 'partly', 'yes']],
  ['Event-driven design', 'event-driven systems with Kafka', ['partly', 'no', 'partly']],
  ['GenAI adoption', 'drive adoption of GenAI tools across engineering', ['partly', 'partly', 'no']],
  ['Regulated delivery', 'delivery under regulatory and audit scrutiny', ['yes', 'partly', 'yes']],
];
for (const j of Object.values(jobs)) {
  if (j.score.scorer !== 'ai' || j.score.musts) continue;
  const k = 2 + Math.floor(rand() * 2), start = Math.floor(rand() * POOL.length);
  j.score.musts = Array.from({ length: k }, (_, i) => POOL[(start + i * 3) % POOL.length]).map(([requirement, quote, m]) => ({ requirement, quote, match: pick(m) }));
}

// The role's level against the candidate's (Lead Architect at a bank), as the model would label it.
const levelFor = (title) =>
  /\b(Head|Director|VP|Vice President|Chief)\b/.test(title) ? { vs: 'up', note: '≈ one grade above Lead Architect; leads managers' }
  : /\b(Principal|Lead|Staff|Architect)\b/.test(title) ? { vs: 'same', note: '≈ Lead Architect at your bank' }
  : /\b(Manager|Engineer|Analyst|Specialist)\b/.test(title) ? { vs: 'down', note: '≈ one grade below; asks 8+ years' }
  : null;
for (const j of Object.values(jobs)) {
  const level = j.score.scorer === 'ai' && levelFor(j.title);
  if (level) j.score.level = level;
}

// The four parts each AI score adds up from (Axia 1.33.0): the most even split that gives the score with the
// default weights, nudged a little per role so the parts differ the way a real read's would.
const W = DEFAULTS.scoring.weights;
const PARTS = ['level', 'domain', 'core', 'musts'];
function partsFor(score) {
  let best = null;
  const tilt = PARTS.map(() => rand() * 2 - 1);
  for (let l = 0; l <= 10; l++) for (let d = 0; d <= 10; d++) for (let c = 0; c <= 10; c++) for (let m = 0; m <= 10; m++) {
    const p = [l, d, c, m];
    if (Math.round(p.reduce((t, x, i) => t + (x / 10) * W[PARTS[i]], 0)) !== score) continue;
    const cost = p.reduce((t, x, i) => t + (x - score / 10 - tilt[i]) ** 2, 0);
    if (!best || cost < best.cost) best = { p, cost };
  }
  return best && Object.fromEntries(PARTS.map((k, i) => [k, best.p[i]]));
}
for (const j of Object.values(jobs)) {
  if (j.score.scorer !== 'ai') continue;
  const parts = partsFor(j.score.value);
  if (parts) Object.assign(j.score, { parts, hardStop: false });
}

// Pay ranges: one stated on the posting, one from the pay table, the rest AI estimates.
const PAY = {
  'Head of Payments Platform Engineering': { source: 'posting', currency: 'GBP', low: 140000, high: 165000, period: 'year', quote: 'Salary: £140,000 to £165,000 plus bonus' },
  'Principal Architect, Real-Time Payments': { source: 'table', currency: 'GBP', low: 118000, high: 135000, period: 'year', basis: 'Solution Architect, Principal' },
  'Engineering Director, Core Platform': { source: 'estimate', currency: 'GBP', low: 130000, high: 160000, period: 'year', basis: 'director level, fintech, London' },
  'Platform Product Lead, Payments APIs': { source: 'estimate', currency: 'GBP', low: 95000, high: 115000, period: 'year', basis: 'product lead, payments, London' },
};
for (const j of Object.values(jobs)) if (PAY[j.title]) j.score.pay = PAY[j.title];

// Gaps that keep coming up across the roles scored 55 to 89, as the weekly roll-up would group them.
const keysOf = (...titles) => titles.map((t) => byTitle(t).key);
const gaps = {
  on: daysAgo(2),
  sig: 'demo',
  total: Object.values(jobs).filter((j) => j.status === 'open' && j.score.scorer === 'ai' && j.score.value >= 55 && j.score.value <= 89).length,
  themes: [
    { theme: 'Card issuing and card-scheme experience', keys: keysOf('Head of Payments Platform Engineering', 'Senior Engineering Manager, Card Issuing') },
    { theme: 'A narrower scope than your current role', keys: keysOf('Lead Solution Architect, ISO 20022 Migration', 'Senior Engineering Manager, Card Issuing') },
    { theme: 'Experience outside payments (formal product work, insurance)', keys: keysOf('Platform Product Lead, Payments APIs', 'Enterprise Architect, Finance Systems') },
  ],
};

const settings = {
  report: { timezone: TZ, good_match: 65, show_from: 50 },
  scoring: { max_ai_scores_per_run: 40, weights: DEFAULTS.scoring.weights },
  dashboard: { url: '' },
  gaps: { enabled: true, min_score: 55, max_score: 89 },
  tailor: { enabled: true, done: 'tailored.json' },
  outcomes: DEFAULTS.outcomes,
};
const companies = Object.fromEntries(COMPANIES.filter((c) => c.source).map((c) => [c.name, { lastReadOk: today }]));
const summary = {
  runAt: now.toISOString(),
  today,
  companies: COMPANIES.map((c) => ({ company: c.name, url: c.url, source: c.source, status: c.source ? 'ok' : 'manual', error: null, listed: c.listed })),
  counts: { listed: COMPANIES.reduce((s, c) => s + c.listed, 0) },
  ai: { enabled: true, pending: WAITING.length, stoppedBecause: null },
  // What the filters left out, shown on the Companies tab for spot checks.
  nearMisses: {
    titles: [
      ['Adventure Works Bank', 'Executive Manager, Data Governance', 'second-look', 1],
      ['Adventure Works Bank', 'Senior Software Engineer, Payments', 'second-look', 3],
      ['Contoso Pay', 'Chapter Lead, Merchant Onboarding', 'unchecked', 1],
      ['Contoso Pay', 'Account Executive, Enterprise Sales', 'excluded', 2, 'Sales'],
      ['Fabrikam Capital', 'Associate, Credit Risk Analytics', 'second-look', 2],
      ['Litware Insurance', 'Claims Handler', 'second-look', 4],
      ['Litware Insurance', 'Graduate Intern, Technology', 'excluded', 6, 'Intern'],
      ['Woodgrove Bank', 'Business Analyst, Card Issuing', 'second-look', 2],
      ['Woodgrove Bank', 'Relationship Manager, Corporate Banking', 'second-look', 1],
    ].map(([company, title, why, roles, word]) => ({ company, title, url: 'https://careers.example.com/', roles, why, ...(word ? { word } : {}) })),
    titlesTotal: 9,
    places: [
      { place: 'New York, United States', roles: 7, example: 'Director, Platform Engineering · Fabrikam Capital' },
      { place: 'Bengaluru, India', roles: 4, example: 'Engineering Manager, Payments · Woodgrove Bank' },
      { place: 'Glasgow, United Kingdom', roles: 2, example: 'Solution Architect, Payments · Litware Insurance' },
    ],
    placesTotal: 3,
    placeRoles: 13,
  },
};

// What the last run changed, as the brief at the top of the Roles tab shows it.
const firstScored = ['Principal Architect, Real-Time Payments', 'Delivery Lead, Open Banking', 'Data Platform Engineer'].map((t) => byTitle(t).key);
for (const key of firstScored) Object.assign(jobs[key], { firstSeen: today, score: { ...jobs[key].score, scoredOn: today } });
const changes = {
  since: new Date(now.getTime() - 24 * 36e5).toISOString(),
  new: [...firstScored, ...WAITING.slice(0, 5).map(([, t]) => byTitle(t).key)],
  scored: firstScored,
  moved: [{ key: byTitle('Lead Solution Architect, ISO 20022 Migration').key, from: 59 }],
  closed: ['Platform Lead, Payments Hub', 'Engineering Manager, Payouts'].map((t) => byTitle(t).key),
  reopened: [],
  notified: [byTitle('Principal Architect, Real-Time Payments').key],
  companies: { unreadable: [], stillUnreadable: [], recovered: ['Litware Insurance'], added: [], removed: [] },
  pending: { before: 11, now: WAITING.length },
};
summary.changes = { ...changes, line: briefLine({ changes, state: { jobs }, settings, aiPerRun: settings.scoring.max_ai_scores_per_run }) };
const history = [[0, 8, 2, 3, 1, 1, 8], [1, 4, 1, 6, 0, 2, 6], [2, 11, 0, 9, 2, 3, 3], [3, 2, 3, 2, 0, 1, 1], [4, 0, 1, 1, 0, 0, 0]]
  .map(([d, n, c, sc, g, l, p]) => ({ runAt: new Date(now.getTime() - d * 24 * 36e5).toISOString(), today: daysAgo(d), new: n, closed: c, scored: sc, good: g, look: l, pending: p }));

// A few calls on roles, as if made on the dashboard's buttons, oldest first. The shortlisted Payouts role
// has closed, so Your roles shows it under Closed. Shortlist sorts best match first, whatever the order
// the roles were marked in, with the role still waiting for a score last.
const calls = [['Head of Payments Platform Engineering', 'applied'], ['Engineering Director, Core Platform', 'shortlist'], ['Vice President, Treasury Operations', 'not-for-me', 'Operations, not technology'], ['Platform Lead, Payments Hub', 'applied', 'Recruiter call booked'], ['Engineering Manager, Payouts', 'shortlist', 'Ask an ex-colleague there first'],
  ['Engineering Manager, Payments Gateway', 'shortlist'], ['Lead Solution Architect, ISO 20022 Migration', 'shortlist', 'Narrow, but the ISO 20022 work is mine']];
const feedback = { roles: Object.fromEntries(calls.map(([t, verdict, reason = ''], i) => { const j = byTitle(t); return [j.key, { id: j.key.replace(/[^A-Za-z0-9]+/g, '-'), verdict, reason, at: new Date(now.getTime() - (calls.length - i) * 36e5).toISOString() }]; })) };
// One application that came back: what the Outcome row records.
feedback.roles[byTitle('Platform Lead, Payments Hub').key].outcome = { kind: 'rejected', reason: 'Went with another candidate', stage: 'After interviews', note: 'Internal move filled it', at: now.toISOString() };

// Stretch roles from a research task outside Axia, shown on the Moonshots tab (made up too).
const moonshots = {
  file: 'moonshots.json',
  report: normalizeMoonshots({
    updatedAt: new Date(now.getTime() - 9 * 36e5).toISOString(),
    summary: 'One new role since yesterday. The Bluesky Cloud architect role is still the best overall pick; Lucerne Bank\'s CTO search closes next week.',
    picks: [
      { label: 'Best overall', role: 'bluesky-principal-architect', note: 'Platform scale and brand you do not have today, with your integration work as the bridge.' },
      { label: 'Best executive role', role: 'lucerne-cto', note: 'A first CTO seat at a mid-size bank.' },
      { label: 'Best realistic stretch', role: 'margie-director-payments', note: 'Same domain, one level up.' },
    ],
    roles: [
      { id: 'bluesky-principal-architect', company: 'Bluesky Cloud', title: 'Principal Architect, Financial Services', location: 'London, United Kingdom', category: 'Big Tech', status: 'active', fit: 'Medium', why: 'Moves you from one bank\'s platforms to shaping how many banks run on a hyperscaler.', requirements: ['15+ years in architecture', 'Customer-facing advisory to banks', 'Cloud migration programmes'], gaps: ['No public-cloud certification', 'Little pre-sales experience'], url: 'https://careers.example.com/bluesky/123', firstSeen: daysAgo(4), lastVerified: daysAgo(0) },
      { id: 'lucerne-cto', company: 'Lucerne Bank', title: 'Chief Technology Officer', location: 'Edinburgh, United Kingdom', category: 'C-suite', status: 'closing', fit: 'Stretch', why: 'A step from leading a platform to owning the whole technology function.', requirements: ['Executive technology leadership', 'Board-level reporting', 'Regulated banking'], gaps: ['Has not held a P&L', 'No board exposure yet'], url: 'https://careers.example.com/lucerne/cto', firstSeen: daysAgo(9), lastVerified: daysAgo(0), closesOn: daysAgo(-6) },
      { id: 'margie-director-payments', company: 'Margie Payments', title: 'Director of Engineering, Real-Time Payments', location: 'London, United Kingdom', category: 'Fintech', status: 'new', fit: 'High', why: 'The domain you know at a fast-growing payments company, one level above your role today.', requirements: ['Leads managers of teams', 'Instant payments at scale'], gaps: ['Startup pace'], url: 'https://careers.example.com/margie/412', firstSeen: daysAgo(0), lastVerified: daysAgo(0) },
      { id: 'trey-staff-engineer', company: 'Trey Research', title: 'Staff Engineer, Developer Platform', location: 'Remote, United Kingdom', category: 'Big Tech', status: 'closed', fit: 'Stretch', why: 'A top-tier engineering brand.', url: 'https://careers.example.com/trey/9', firstSeen: daysAgo(12), note: 'The posting now says it has been filled.' },
    ],
    notes: ['Two companies\' careers sites could not be read today; their roles are carried over from yesterday.'],
  }),
};

// Tailor requests: one tailored by the (made-up) candidate's own tool, one waiting.
const tailored = byTitle('Head of Payments Platform Engineering');
const tailor = {
  requests: {
    [tailored.key.replace(/[^A-Za-z0-9]+/g, '-')]: { id: tailored.key.replace(/[^A-Za-z0-9]+/g, '-'), note: '', at: daysAgo(2) + 'T08:00:00.000Z', status: 'done', done: { at: daysAgo(1) + 'T07:30:00.000Z', folder: 'Applications/Woodgrove Bank/Head of Payments Platform Engineering', note: null } },
    'margie-director-payments': { id: 'margie-director-payments', note: 'Lead with instant payments', at: now.toISOString(), status: 'requested', done: null },
  },
};

// Recent layoffs, as a layoffs.yml would list them (made up, like everything here).
const layoffs = normalizeLayoffs({
  layoffs: [
    { company: 'Litware Insurance', announced: daysAgo(20), where: 'global', size: 'about 1,200 roles (4%)', note: 'mostly claims operations', link: 'https://news.example.com/litware-cuts' },
    { company: 'Fabrikam Capital', announced: daysAgo(70).slice(0, 7), where: 'UK', size: 'about 300 roles', link: 'https://news.example.com/fabrikam' },
  ],
}, { companies: COMPANIES.map((c) => c.name), today: daysAgo(0), months: 6 }).byCompany;

// A to-do list, as a todo.yml would hold it, with two items ticked off on the dashboard (made up too).
const todoItems = normalizeTodo({
  todo: [
    { task: 'Rewrite the resume summary around payments platforms', id: 'summary', group: 'Resume', priority: 'now', details: 'Lead with outcomes: what changed for the bank, then how. Tools last.' },
    { task: 'Put numbers on scale: teams, systems, budget', id: 'scale', group: 'Resume', priority: 'now' },
    { task: 'Book a cloud architect certification', id: 'cloud-cert', group: 'Learning', priority: 'now', details: 'Public cloud is the most common gap in the roles that fit best.', link: 'https://learn.microsoft.com/credentials/' },
    { task: 'Write up one AI governance decision for the portfolio site', id: 'ai-writeup', group: 'Portfolio', priority: 'next' },
    { task: 'Read up on event-driven design for design reviews', id: 'event-driven', group: 'Learning', priority: 'next' },
    { task: 'Ask two former colleagues for referrals', id: 'referrals', group: 'Network', priority: 'later' },
    { task: 'Update the headline on the professional profile', id: 'headline', group: 'Profile', priority: 'now' },
  ],
}).items;
const ticksMade = { items: {
  headline: { done: true, note: 'Matched it to the resume summary', at: new Date(now - 2 * 864e5).toISOString() },
  scale: { done: false, note: 'Waiting on the budget figure', at: new Date(now - 864e5).toISOString() },
} };
const todo = { items: todoItems, ticks: ticksMade };

// Two study plans, as a deepdive.yml would hold them (made up): one for a role on the list, one for a role
// a recruiter sent that was never posted. The briefing is a second of silence, so the player has a file.
const ddDir = mkdtempSync(join(tmpdir(), 'axia-demo-'));
const silence = Buffer.alloc(44 + 8000);
silence.write('RIFF', 0); silence.writeUInt32LE(36 + 8000, 4); silence.write('WAVEfmt ', 8); silence.writeUInt32LE(16, 16);
silence.writeUInt16LE(1, 20); silence.writeUInt16LE(1, 22); silence.writeUInt32LE(8000, 24); silence.writeUInt32LE(8000, 28);
silence.writeUInt16LE(1, 32); silence.writeUInt16LE(8, 34); silence.write('data', 36); silence.writeUInt32LE(8000, 40); silence.fill(128, 44);
writeFile(join(ddDir, 'briefing.wav'), silence);
writeFile(join(ddDir, 'modernisation.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Payments modernisation</title>' +
  '<style>body{font:16px/1.6 system-ui,sans-serif;max-width:40rem;margin:2rem auto;padding:0 1rem}</style></head><body><h1>Payments modernisation</h1>' +
  '<p>A made-up study page for the demo: one payments hub between the channels and the rails, so each channel connects once.</p></body></html>');
const deepdive = normalizeDeepDive({
  plans: [
    {
      company: 'Contoso Pay', title: 'Head of Payments', location: 'Mumbai',
      note: 'From the recruiter\'s brief; not posted. First round with the CTO next week.',
      steps: [
        { title: 'Interview briefing: the ask, your evidence, your gaps', file: 'briefing.wav', minutes: 20, note: 'Listen first.' },
        { title: 'Payments modernisation: where banks are heading', file: 'modernisation.html', link: 'https://example.com/study/modernisation', minutes: 15 },
        { title: 'Real-time payments, end to end', link: 'https://example.com/study/real-time', minutes: 20 },
        { title: 'ISO 20022 and cross-border messaging', link: 'https://example.com/study/iso-20022', minutes: 20 },
        { title: 'Cards and ATM switching', link: 'https://example.com/study/cards', minutes: 25, note: 'Your biggest gap: spend the most time here.' },
      ],
    },
    {
      company: 'Woodgrove Bank', title: 'Head of Payments Platform Engineering', role: jobId(byTitle('Head of Payments Platform Engineering').key),
      steps: [
        { title: 'Woodgrove\'s platform strategy, from the annual report', link: 'https://example.com/woodgrove/annual-report', minutes: 30 },
        { title: 'Card-scheme certification: what it involves', link: 'https://example.com/study/scheme-certification', minutes: 15 },
      ],
    },
  ],
}, { dir: ddDir });

buildSite({ state: { jobs, companies, gaps, history }, summary, settings, feedback, tailor, moonshots, layoffs, todo, deepdive }, out, { minScore: 65, demo: true });
console.log(`Demo dashboard written to ${out}`);
