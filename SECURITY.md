# Security

## Reporting a problem

Please don't open a public issue for a security problem. Use GitHub's **Report a vulnerability** (Security tab → Advisories) on this repository, with steps to reproduce. You'll get a reply within a week.

## How Axia keeps your data private

- **Your data stays in your accounts.** Resume, criteria, company list, scores and run logs live in your own private repository. This repository holds only code.
- **The dashboard requires a login.** It is published to your Cloudflare account on your domain, with the `workers.dev` address and preview URLs switched off. After every publish Axia requests it as a stranger. Unless a Cloudflare Access login answers, it immediately replaces the page with one that holds no data and fails the run.
- **Your calls are written only through your login.** The dashboard's Applied / Shortlist / Not for me buttons save to a Workers KV store in your Cloudflare account, through the dashboard's own Worker on the same Access-protected address. The Worker also refuses requests that carry no Access token, writes from any other site, and anything malformed. Each run copies the calls, with the posting text, into your private repository.
- **The Tailor token can only start workflows.** With `tailor.dispatch` set, the token you give the action is saved as a secret of your dashboard's Worker and never reaches the page. Create it fine-grained, for the one repository that holds your tailoring workflow, with only Actions: read and write: it can start workflows there but not change your files.
- **The weekly review changes nothing by itself.** It proposes `criteria.md` edits as a pull request in your own repository, with the workflow's own token; you merge or close it.
- **Saved lists run on your computer only if you set them up.** The optional `axia-lists.yml` workflow runs on a self-hosted runner on your own computer. Use one only with a private repository, since on a public one anyone's pull request could run code there. It needs no secrets: it reads the public job lists of the boards you name and commits them to `data/lists/` in your repository with the workflow's own token.
- **Job-alert emails are read, never changed.** With `job_alerts` on, Axia signs in to your mailbox with the app password you give it and opens it read-only: nothing is marked read, moved or deleted. It fetches only emails from the job sites' alert senders and keeps only each role's title, employer, place, link and dates, and the newest LinkedIn job number seen each day (to work out when roles were posted), in `data/jobs.json` in your private repository. An app password can open your whole mailbox, so keep it only as a GitHub secret, and revoke it in your Google account if you stop using alerts.
- **Deep dive files are published only behind your login, and study pages run sandboxed.** The files your `deepdive.yml` names are copied into the dashboard, behind the same Cloudflare Access login as the page. Only audio, HTML, PDF, image and .txt files from inside your settings folder are published (a link that leads outside it is refused), never scripts. Everything under `deepdive/` is served with `Content-Security-Policy: sandbox` without `allow-same-origin`, by the published headers and again by the Worker, and opened in a sandboxed frame. Only the dashboard itself may frame these files (`frame-ancestors 'self'` in place of `X-Frame-Options: DENY`, which still covers every other file), so a study page's scripts run in an origin of their own: they can't read the dashboard or the results it keeps on your device, and the Worker refuses their writes (their origin is not the dashboard's).
- **Secrets are never printed.** Tokens reach the action as inputs from your repository's secrets; GitHub masks them in logs.
- **What leaves your accounts:** each scored posting, with your resume and criteria (and `levels.md`, plus that employer's lines from `pay.yml`, if you have them), goes to the AI provider you chose (Claude, OpenRouter or another OpenAI-compatible API). Messages go to your Telegram bot or your email. A Tailor click with `tailor.dispatch` set sends the role's id and your note to GitHub to start your workflow.
- **On your devices:** the installed app keeps the last results it loaded so it works offline. Remove the app or clear site data to delete them.

## Supported versions

Fixes go into the latest `v1` release.
