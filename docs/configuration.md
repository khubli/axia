# Configuration

Everything lives in your private repository (see [setup.md](setup.md)). Paths are relative to the folder holding `settings.yml`.

## companies.yml

```yaml
companies:
  - name: Stripe
    url: https://job-boards.greenhouse.io/stripe
  - name: Big Bank                 # several boards, counted once per role
    url:
      - https://bigbank.wd3.myworkdayjobs.com/en-US/External
      - https://bigbank.wd3.myworkdayjobs.com/en-US/Campus
  - name: Paused Co
    url: https://jobs.lever.co/paused
    enabled: false                 # stops watching; its roles leave the dashboard
  - name: Branded Co               # a SuccessFactors site on the employer's own domain
    url: https://careers.branded.example/search/?locationsearch=India
    platform: successfactors
  - name: JP Morgan
    url: https://jpmc.fa.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1001/jobs
    rank: 4                        # optional: your own ranking, 1 = favourite (for hiring heat)
    news: JPMorgan Chase           # optional: the name the news uses, when it differs (for hiring heat)
```

The address decides how a company is read:

| Job site | Address looks like |
|---|---|
| Workday | `https://<company>.wd<N>.myworkdayjobs.com/<site>` (a language part such as `/en-US` is fine; filters picked on the site, such as `?locations=<id>`, carry over) |
| Greenhouse | `https://job-boards.greenhouse.io/<company>` or `boards.greenhouse.io/<company>` |
| Lever | `https://jobs.lever.co/<company>` (also `jobs.eu.lever.co`) |
| Ashby | `https://jobs.ashbyhq.com/<company>` |
| SmartRecruiters | `https://jobs.smartrecruiters.com/<company>` |
| Oracle Recruiting Cloud | `https://<host>.oraclecloud.com/hcmUI/CandidateExperience/<lang>/sites/<site>` (also `.oraclecloud.eu`) |
| Goldman Sachs | `https://higher.gs.com` |
| Amazon | `https://www.amazon.jobs/en/search?country=IND` (the search's filters carry over) |
| Google | `https://www.google.com/about/careers/applications/jobs/results?location=India` (filters carry over) |
| Eightfold | `https://<company>.eightfold.ai/careers?location=India`; on the employer's own domain add `platform: eightfold` |
| TurboHire | `https://<company>.turbohire.co/dashboardv2` (every open role, with descriptions) |
| Phenom | the site's search page, such as `https://careers.<company>.com/global/en/search-results?country=India`, plus `platform: phenom` |
| iCIMS (Jibe) | the site's job list, such as `https://jobs.<company>.com/jobs?location=India`, plus `platform: jibe` |
| D. E. Shaw | `https://www.deshawindia.com/careers` (India) or `https://www.deshaw.com/careers` |
| Avature | `https://<company>.avature.net/<portal>`, such as `https://bloomberg.avature.net/careers` |
| Talentsoft | the site's job list, such as `https://jobs.ca-cib.com/job/list-of-jobs.aspx?facet_JobCountry=96`, plus `platform: talentsoft` (not needed on `<company>.talent-soft.com`) |
| Groupe BPCE | `https://recrutement.natixis.com/en/our-job-offers/?tax_place=inde` or `https://recrutement.bpce.fr/…` (filters carry over) |
| RippleHire | `https://<company>.ripplehire.com/candidate/?token=<token>&source=CAREERSITE` (the link on the employer's careers page) |
| Radancy (TalentBrew) | the site's search page for the place you want, such as `https://www.schwabjobs.com/search-jobs/India/33995/2/1269750/22/79/50/2`, plus `platform: radancy` |
| Kula | `https://careers.kula.ai/<company>`, such as `https://careers.kula.ai/slice` |
| Cornerstone OnDemand | `https://<company>.csod.com/ux/ats/careersite/<n>/home?c=<company>` (add `&country=in` to read one country) |
| Scout (Dezerv) | `https://scout.dezerv.in/careers?org=dezerv` |
| Keka Hire | `https://<company>.keka.com/careers/` |
| Société Générale | `https://careers.societegenerale.com/en/search?refinementList[jobLocation][0]=IND` (the site's place filter carries over) |
| M2P Fintech | `https://careers.m2pfintech.com/view-jobs/` |
| Trakstar Hire | `https://<company>.hire.trakstar.com/` (also the older `<company>.recruiterbox.com`) |
| Zerodha | `https://careers.zerodha.com/` |
| Deutsche Bank | `https://careers.db.com/professionals/search-roles/?country=India` (a country name, or the site's country id; without it, every country) |
| CWS jobs plugin | the site's job search page, such as `https://www.<company>jobs.com/job-search-results/`, plus `platform: cws` |

Eightfold sites on the employer's own domain (`portal.careers.<company>.com`) also need the platform named: `platform: eightfold`. `?location=` narrows the search, and `?domain=` names the company domain the site uses when it isn't the address's own; for `<company>.eightfold.ai` it is taken to be `<company>.com`.

SAP SuccessFactors career sites usually sit on the employer's own domain (`careers.<company>.com`), so the address can't identify them: add `platform: successfactors` and use the address of the site's search page. You can tell one by the `/search/` and `/job/…/<number>/` addresses and "Results 1 – 25 of N" above the list. Search terms on the address narrow what is read: `?locationsearch=India` reads only the roles the site places in India, which keeps an employer with thousands of roles to a few dozen requests, and `?q=` adds keywords. Add `&locale=en_GB` if the site's roles are in another language. Newer sites are read through their JSON search API, older ones from their search pages, 25 roles a page.

Phenom career sites also sit on the employer's own domain, so add `platform: phenom`. You can tell one by `/<country>/<language>/search-results` and `/job/<id>` addresses, and `phenompeople.com` in the page's source. The country and language in the address (`/global/en/`) are kept; a site without them is read as `/us/en/`. Terms on the address work like the site's own filters: `?country=India` reads only the roles the site places in India, and other filter names the site uses (such as `city=Pune`) can be added the same way; `?keywords=` adds search words. Requisition codes some employers add to the end of a title (`Technical Architect_3313`) are left off.

iCIMS career sites built on Jibe (`/jobs` and `/jobs/<number>` addresses, and an `/api/jobs` list behind the page) need `platform: jibe` too. Terms on the address carry over as the site's own filters, so `?location=India` reads only the roles the site places in India. Each role comes with its description, so no posting is read separately. The older iCIMS portals on `<company>.icims.com` are a different site and are not read.

Avature career sites (`<company>.avature.net/<portal>`) have no public feed, so their search pages are read, at whatever page size the site gives (Bloomberg's is 12), and every role worldwide is listed; your `locations` then keep the ones you want. A posting's text is read from its own page only when the role is about to be scored. The pages give no posting date. Avature sites on the employer's own domain, and portals that don't use Avature's standard search page, are not read.

Talentsoft (Cegid) career sites publish every role, with its description, in an RSS feed, so one request reads the whole list. On the employer's own domain add `platform: talentsoft`; `<company>.talent-soft.com` is recognised on its own. Click a country in the site's filters and copy the address: `facet_JobCountry=96` (or the feed's own `Rss_JobCountry=96`) reads only that country's roles. `LCID` picks the language (2057, English, unless the address says otherwise).

Groupe BPCE's career sites (`recrutement.natixis.com`, `recrutement.bpce.fr`) are read through the search their own pages use, each role with its description. The site's filters carry over from the address, so `?tax_place=inde` reads only the roles in India. Some roles are posted only in French.

RippleHire career sites (`<company>.ripplehire.com`) are read through the list their own pages use. Copy the link from the employer's careers page: its `token` names the company's public job list, and an address without one (such as a sign-in page) is not read. Every role is listed, a thousand per request, and your `locations` keep the ones you want. A posting's text and date are read from its own page only when the role is about to be scored. If the employer changes its token, the company shows as unreadable until the address is updated.

Radancy (TalentBrew) career sites sit on the employer's own domain, so they need `platform: radancy`. Search the site for a place or keyword and copy the address of that results page: the page says which search it shows, and that search is then read from the site's results list, 100 roles a request. A posting's text and date are read from its own page only when the role is about to be scored. Radancy pages often show the city and state without the country (Schwab's say "Hyderabad, Telangana"), so keep the city in your `locations`.

Kula career sites (`careers.kula.ai/<company>`, which an employer's own careers page often shows inside its site, as slice's does) are read through the list the page uses, 100 roles a request, each with its description, offices and posting date. If the employer's page doesn't say where it comes from, look for `careers.kula.ai` in its job links.

Cornerstone OnDemand career sites (`<company>.csod.com/ux/ats/careersite/<n>/home?c=<company>`) are read through the search their own pages use: the page hands out a short-lived public token, and the search then gives every open role with its description, 100 a request. Pick a country in the site's filters and the address gets `&country=<code>` (`in` for India), which reads only that country's roles; without it every role worldwide is listed and your `locations` keep the ones you want. Roles open in several countries list them all ("Chennai, India; Singapore"). Some employers put only a short teaser in the description the search gives; Axia scores what it gets.

Keka Hire career sites (`<company>.keka.com/careers/`) are read through the job widget their own page uses: the page names the company's portal, and one request then gives every open role with its description, offices and posting date.

Société Générale's career site is read through the search its own pages use: the site hands out a short-lived public token, and the search then gives every open role with its description, 100 a request. Pick a place in the site's filters and copy the address: `refinementList[jobLocation][0]=IND` reads only the roles in India (city ids from the same filter work too). Without it every role worldwide is listed and your `locations` keep the ones you want. A role posted in both English and French counts once.

M2P Fintech's career site is read through the list its jobs page uses, in one request. A posting's text is read from its own page only when the role is about to be scored. The office code M2P adds to each place ("Chennai, Tamil Nadu, India (CHE)") is left off.

Trakstar Hire career sites (`<company>.hire.trakstar.com`, formerly Recruiterbox) show their roles on a plain page, so they are read through the public list Trakstar publishes for job widgets on an employer's own site, 100 roles a request, each with its description and office. The list gives no posting date. If the employer's careers page doesn't say where its roles come from, look for `hire.trakstar.com` in its "View openings" link.

Zerodha's career site is read through the list its own page uses, in one request, each role with its description. Roles open in place on that one page, so a role's link is the careers page with the role's name after the `#`. The list gives no posting date.

Deutsche Bank's career site is read through the public search its own pages use, 100 roles a request, each with its posting date; a role's text is read from its own small file only when the role is about to be scored. `?country=India` reads only the roles in India (2026: about 250, in Pune, Bengaluru and Mumbai); without it every country is read.

Some employer career sites (often WordPress sites built by Radancy) load their search from `jobsapi-google.m-cloud.io`; you can tell one by `var cws_opts` in the page's source. Name such a site with `platform: cws` and the address of its job search page. The page names the company, and the jobs API then gives every open role worldwide with its description and opening date, 100 a request, so your `locations` keep the ones you want. Places come with a two-letter country code (`Hyderabad, Telangana, IN`), so keep the city in your `locations`.

Scout is Dezerv's own hiring system (`scout.<company>.in/careers?org=<company>`). One public list gives every open role with its description and posting date. The `org` on the address names the company, and an address without one is not read.

Oracle's job list pages only as far as 10,000 postings. On a site listing more, the older postings are read by posting date as well, in date ranges small enough for the list, so none are missed.

Any other address is shown as "check by hand" with a link, so nothing silently drops out. To list a site as "check by hand" even though Axia could read its address, add `platform: manual`: for example a Workday search page that turns Axia away, which then stays the link you open. Nothing is read from it, so its open roles stay as they were, the same as for a board that fails to load: after 7 days without a successful read they close, and roles you marked Applied stay on **Your roles**. When the site is read again, its roles come back with their scores and your calls.

**Moving a company to another careers site.** Many employers list the same roles on two sites: an applicant system such as Workday, and a main careers site on Phenom, Radancy or Eightfold. If one stops working for you, point the company's `url` at the other. On the next run, each open role from the site it left carries on under the new site's link when the new site lists the same title in at least one of the same cities (or both sites list that title only once). It keeps its score, its history and your call on the dashboard, and it isn't announced as new. Roles that can't be matched close, and the new site's other roles arrive as new. This only happens for a site you took out of `companies.yml`; two sites listed side by side are read as two.

### Sites that block GitHub's servers

Since 17 Nov 2026, Workday shows a "check you're a browser" page to most requests from GitHub's servers, so a daily run on GitHub can't read Workday boards. If the company has another careers site, move it there (above). If not, list it as `platform: manual` to check it by hand from the dashboard's link, or let your own computer read those boards and save their lists for the daily run. That only works while the site lets your computer's requests through; since 19 Nov 2026 Workday also challenges Axia from some home connections.

- A second workflow, `axia-lists.yml`, runs on your computer and reads only the boards on the platforms you name (`fetch-only: workday`). It saves each board's roles in `data/lists/`, with the posting text of the roles in your titles and places, and commits them. It scores nothing, sends nothing, publishes nothing and uses no AI, so it needs no secrets.
- The daily run on GitHub reads every board as usual. Only when a board can't be read does it use that board's saved list, and only if the list is newer than the board's last good read and under 7 days old. Roles on the list are scored, sent and shown as usual, and roles no longer on it close. The **Companies** tab says "Read from your saved list of" and the day it was saved.
- If your computer is off, its job waits for it (GitHub keeps a job queued for up to a day), so the daily run uses the last list saved. After 7 days without a list, the company's roles close as they would without one.

To set it up (about 15 minutes, once):

1. In your **private** repository: **Settings → Actions → Runners → New self-hosted runner**. Pick your computer's system and run the commands GitHub shows. When `config.sh` asks for labels, type `axia`. On Windows you also need [Git for Windows](https://git-scm.com/download/win), for its `bash`. If WSL is installed, plain `bash` opens WSL's instead, so start the runner with Git's `bin` folder first on its `PATH` (for example `set "PATH=C:\Program Files\Git\bin;%PATH%"` before `run.cmd`).
2. Install the runner as a service so it starts by itself: `sudo ./svc.sh install && sudo ./svc.sh start` on Linux, `./svc.sh install && ./svc.sh start` on macOS (it runs while you're logged in), or, on Windows, a small `.cmd` in your Startup folder (`shell:startup`) that sets that `PATH` and runs `start "" /min <runner folder>\run.cmd`, so it runs under your own account whenever you are logged in.
3. Copy [`examples/instance/.github/workflows/axia-lists.yml`](../examples/instance/.github/workflows/axia-lists.yml) into your repository's `.github/workflows/`. It runs at 18:23 and 22:23 India time, before the daily run; change the times to suit you.
4. **Actions → Axia saved lists → Run workflow** once, and check that it lists each board with "open roles saved".

Use a self-hosted runner only on a private repository: on a public one, anyone's pull request could run code on your computer. The fetch reads each board once, at the same pace and with the same user agent as the daily run. If a site shows your own connection its bot check too, the fetch stops there and says so.

## Job-alert emails

Some employers can only be read on a site that turns Axia away, and some you have never heard of. Job sites already email you about both. With `job_alerts` on, each run also reads those emails from your own mailbox, and their roles go through the same title and place filters, scoring, messages and dashboard as roles from careers sites. Today Axia reads LinkedIn's job alerts (`jobalerts-noreply@linkedin.com`) and its "jobs similar to" and application emails (`jobs-noreply@linkedin.com`). Axia never opens LinkedIn itself: it reads only the emails LinkedIn already sent you.

```yaml
job_alerts:
  linkedin: true                 # [false] read LinkedIn's job-alert emails
  days: 30                       # [30] a role stays listed this many days after the last email that named it
  max_age: 25                    # [25] a role posted longer ago than this is left out (7 to 365)
  ignore: [Northwind Traders]    # [[]] employers you never want roles from, such as your current one (the name, or the name followed by more words)
  mailbox: ''                    # [''] the folder to read; empty reads Gmail's All Mail (any language), else INBOX
  host: imap.gmail.com           # [imap.gmail.com] your mail server's IMAP address
  port: 993                      # [993]
```

- **What a role from an email has.** An alert gives a role's title, employer, place and link, but no posting text, so it is scored from those three and the summary says so. On the dashboard, each role says where it was found: **Careers site** or **LinkedIn alert**, in its row and as "Found in" in its details. The **Source** filter beside the level filter shows only one or the other. A role's link from an email opens it on LinkedIn.
- **Your companies.** An employer that is one of your companies takes that company's name. Names are compared without accents, case or spaces, and either may have more words than the other ("Contoso Pay India" and "Contoso Pay", "Fabrikam Capital" and "Fabrikam Capital of Asia"), as long as the shorter one has 6 letters or more. If its careers site was read that day and lists the same title, the site's posting is the role, with its text, so the email is left out. A title the site doesn't list is kept, since a site may not carry every role (another entity of the group, or an address filtered to one country). When the site is read again after a few days without, a role from an email carries over to the site's posting with the same title in the same city, keeping your call, and is scored again with the posting text. If you already have the role from the company's own site (the same title, open or closed in the last 45 days), the email doesn't add a second one: it keeps that role listed, or lists it again, with its score, posting text and your call, while emails name it. So a role stays listed while the site can't be read, as long as emails name it. A paused company (`enabled: false`) and an employer in `ignore` are left out.
- **Reposts and cities.** Job sites often repost a role under a new id every few days, and list one posting once for each city. Roles from emails that agree on employer and title are one role, listed in all their cities ("Pune, Maharashtra, India; Bengaluru, Karnataka, India"). The one already scored, or that you made a call on, is kept, with the newest email's link. A place that is only a country ("India") is left out when a city in it is named. A role you made a call on is never folded into another.
- **When a role closes.** An email doesn't say when a role is taken down, and many roles in "jobs similar to" and application emails were posted months ago and no longer take applications. Axia never opens LinkedIn to check. But LinkedIn numbers its job posts in order, a few hundred thousand a day, so a role's number says roughly when it was posted. Each run notes the newest number in each day's emails, works out the pace from those notes, and dates every role from its number, to within a few days. The dashboard shows it as "posted about" that day. A role posted more than `max_age` days ago has most likely stopped taking applications: it is left out and isn't scored, and one already listed closes, unless you made a call on it. A role reposted under a new number counts from its newest post. Roles are dated once the notes span a week; the first run with this reads the last `days` days of emails to get there. Otherwise a role stays listed until no email has named it for `days` days, and then closes.
- **What is read.** The mailbox is opened read-only over IMAP: nothing is marked read, moved or deleted. Only emails from those senders are fetched, from two days before the last run (the last `days` days on the first run), at most 200 a run. Each role's title, employer, place, link and the days it was first and last emailed, and the newest job number seen each day, are kept in `data/jobs.json`. Nothing else from your mailbox is kept or sent anywhere.
- **Signing in.** Add the `IMAP_USER` (your address) and `IMAP_PASSWORD` secrets and pass them as the action's `imap-user` and `imap-password`. For Gmail, `IMAP_PASSWORD` is an [app password](https://myaccount.google.com/apppasswords) (it needs 2-Step Verification), the same kind as `SMTP_PASSWORD`; spaces in it are ignored. If you already send messages by email, leave both empty and Axia uses `SMTP_USER` and `SMTP_PASSWORD`. If the mailbox can't be read, the run carries on, roles from earlier emails stay listed, and after three runs in a row you get one message.
- **Getting more roles in.** On LinkedIn, set up job alerts for the titles and cities you want (a search, then **Set alert**), daily, by email. Each alert email lists up to about ten roles.

## settings.yml

Every key is optional except `titles.include`. Defaults in brackets.

```yaml
resume: cv.md                    # [cv.md] your resume in Markdown

titles:
  include: [Architect, Engineering Manager]   # a role is kept when its title has one of these
  exclude: [Intern, Sales]                    # ...and none of these (whole words)
  second_look: true                           # [true] titles in your places that miss your words get a look from the model; it can only let roles in

locations:
  include: [London, Remote]      # whole words, matched against the role's location
  keep_unknown: true             # [true] keep roles listed without a location
  countries: [India]             # [India] the countries you're looking in: hiring heat looks for hiring news there, and layoffs there weigh more

scoring:
  provider: auto                 # [auto] auto, claude-code, anthropic, openrouter, openai-compatible or keyword
                                 #   auto: Anthropic key, then Claude token, then OpenRouter key, then LLM_API_KEY + base_url
  model: sonnet                  # [sonnet] Claude: sonnet, opus or haiku. OpenRouter / OpenAI-compatible: the provider's model id
  effort: medium                 # [medium] low, medium or high: how hard the model thinks (Claude, and OpenRouter models that reason)
  base_url: ''                   # [none] openai-compatible only, e.g. https://api.openai.com/v1; openrouter defaults to its own
  criteria: criteria.md          # [criteria.md] what a good role looks like for you
  levels: levels.md              # [levels.md] your level and what it is called at the companies you watch; optional
  pay: pay.yml                   # [pay.yml] optional pay figures you know of (below); false leaves the table out
  max_ai_scores_per_run: 40      # [40] the rest wait for the next run; the action's max-ai-scores input raises it for one run
  rescore_on_edit: all           # [all] what an edit to cv.md or criteria.md re-scores: all, none, or a score such as 50 (below)
  batch_size: 8                  # [8] roles per request (Claude subscription, OpenRouter, OpenAI-compatible)
  weights: { level: 20, domain: 25, core: 35, musts: 20 }   # [these] how much each part of a fit counts; adds up to 100 (below)
  keywords: [payments, platform] # [] make a role more promising for the AI queue, and lift keyword estimates

report:
  timezone: Europe/London        # [UTC] for dates on the dashboard and in messages
  good_match: 65                 # [65] the dashboard's "good match" band
  show_from: 50                  # [50] the "worth a look" band starts here

notify:
  min_score: 65                  # [65] message when a role first scores this or more
  weekly: monday                 # [monday] the weekly "still running" note; false turns it off

dashboard:
  domain: jobs.example.com       # [none] your Cloudflare Access-protected address; empty uses workers.dev
  worker: axia                   # [axia] the Cloudflare Worker's name
  url: https://jobs.example.com  # [https://<domain>] used for links in messages
  public: false                  # [false] true skips the login check; only for a demo with no personal data
  feedback: true                 # [true] Applied / Shortlist / Not for me buttons on each role, saved to your Cloudflare account

review:
  day: sunday                    # [sunday] the weekly review of your calls; false turns it off
  max_roles: 60                  # [60] your most recent calls it checks against (plus everything in calibration/roles.yml)

moonshots:
  file: moonshots.json           # [moonshots.json] stretch roles you track elsewhere, shown on their own tab; false turns it off

layoffs:                         # false turns it off
  file: layoffs.yml              # [layoffs.yml] recent layoffs at your companies, kept by hand (below); no file, no labels
  months: 6                      # [6] a label shows for this many calendar months after the month it was announced

heat:                            # hiring heat per company (below); false turns it off
  news: true                     # [true] once a week, a free Google News search per company for hiring news
  signals: signals.yml           # [signals.yml] hiring signals you add by hand (below); no file, none
  days: 60                       # [60] how long a signal counts
  x_handles: []                  # [[]] recruiters on X whose hiring posts to read weekly (needs X_BEARER_TOKEN)
  x_companies: 10                # [10] also read X posts naming your top companies by rank with hiring words
  x_max_posts: 40                # [40] posts read from X a week at most (X bills per post read)

job_alerts:                      # roles from job-alert emails in your mailbox (above); off unless you name a site
  linkedin: false                # [false] read LinkedIn's job-alert emails
  days: 30                       # [30] a role stays listed this many days after the last email that named it
  ignore: []                     # [[]] employers you never want roles from

tailor:                          # true is short for enabled: true
  enabled: false                 # [false] a Tailor for this role button on each role and moonshot, queued for your own tailoring tool
  done: tailored.json            # [tailored.json] the file your tool writes when a request is done
  dispatch: ''                   # [''] owner/repo: a click also starts that repo's tailoring workflow at once
  workflow: tailor.yml           # [tailor.yml] that workflow's file name
  ref: main                      # [main] the branch it runs on

gaps:                            # false turns it off
  min_score: 55                  # [55] the gaps that keep coming up are read from open roles scored this much or more…
  max_score: 89                  # [89] …up to this much

todo:                            # false turns it off
  file: todo.yml                 # [todo.yml] your to-do list, on the dashboard's To-do tab (below), where you can also add items

insights:                        # the Insights tab (below); false turns it off
  themes:                        # [Axia's own list] the themes counted, each with the words that mark it
    - name: Public cloud
      words: [cloud*, aws, azure, gcp]
```

The GitHub variable `NOTIFY_MIN_SCORE` overrides `notify.min_score`, so you can change the message threshold without a commit.

Changing titles or locations applies to remembered roles on the next run: roles that no longer pass leave the dashboard.

## criteria.md

Plain prose that the model reads with your resume for every role. What helps most:

- **Hard stops**: functions or conditions that rule a role out whatever the title ("pre-sales", "needs visa sponsorship").
- **Soft gaps**: things that cost a few points but are not a reason to skip ("a specific tool I haven't used").
- **Level**: what counts as a step down for you, and what does not ("lead architect at a large bank is not below my level").
- **Title traps**: titles that match your words but mean something else ("Platform Architect when the platform is network infrastructure").

After editing it, run `axia calibrate` (below) before trusting the change.

An edit to `criteria.md` or your resume re-scores your open roles, up to `max_ai_scores_per_run` a run, new roles first. With hundreds of open roles that takes weeks of daily runs, so `scoring.rescore_on_edit` says how far an edit reaches:

- `all` (the default): every open role is scored again, and the second look asks again about every title your words rejected.
- `none`: nothing already scored is scored again, and title verdicts already given stand. Only roles scored from the next run on use the edit. Good for small edits, such as the weekly review's.
- a score such as `50`: open roles scoring that much or more, and those you marked Applied or Shortlist, are scored again. The rest keep their score, and title verdicts stand.

Ticking **Re-score** on the workflow (`--rescore`) still scores everything again, whatever this says.

## How a score adds up, and scoring.weights

The model doesn't give the 0–100 score itself. Asked for one number, a model keeps reusing a few favourite values, so many roles tie on the same score (before 1.33.0, most good matches came back as exactly 66). Instead it rates four parts of the fit, each a whole number from 0 to 10, and Axia adds them up:

| Part | What it rates | Default weight |
| --- | --- | --- |
| `level` | how well the role's seniority and scope suit you, by your criteria | 20 |
| `domain` | how close the industry and sub-domain are to yours | 25 |
| `core` | how close the main day-to-day work is to your core strengths | 35 |
| `musts` | how much of what the posting requires your resume shows | 20 |

A part at 8 out of 10 gives 80% of its weight, so 8, 9, 7 and 6 make 16 + 22.5 + 24.5 + 12 = 75. A **hard stop** (the core of the job is a function you exclude, it is mainly hands-on work well below your level, or you can't take it) caps the score at 50, whatever the parts. The role's page on the dashboard shows the four parts under the score.

`scoring.weights` changes how much each part counts. Give all four, as numbers adding up to 100. Each part is kept with its score, so a weights edit applies to every score on the next run without asking the model again.

The level part is not the **Step up / Same level / Step down** label (below): the label places the role on your ladder, and the part rates how well that suits you (a step up you want can rate 10).

After changing the weights, or after upgrading from a version before 1.33.0, check the good-match line with `axia calibrate`: it prints the line that agrees most with your calls. Scores from before 1.33.0 have no parts. The new way of scoring counts as an edit to your criteria, so `scoring.rescore_on_edit` (above) decides which of them are scored again.

## levels.md: step up, same level or step down

Each AI score also labels the role against your current level: **Step up**, **Same level** or **Step down**, with its equivalent on your own ladder ("≈ Executive Director at your bank"). It is a label beside the score, on the dashboard and in messages, and it doesn't move the score. The dashboard can filter by it.

Titles mislead across employers: a Vice President at one bank is a Director at another, and a payments company's Vice President leads a whole organisation. So the model reads the full posting, including the years asked, team size and who the role reports to, and your optional `levels.md`:

- **Where you are now**: your title, employer, team size and years.
- **The same level as you** at the companies you watch, with one step down and one step up. levels.fyi's level pages are a good place to look these up.
- **When the title doesn't settle it**: the scope signals that mean a step up or down for you.

See `examples/instance/levels.md`. Without the file the model goes by your resume alone. The level comes in the same request as the score, so it costs a few words of answer per role.

Editing `levels.md` doesn't re-score anything. Instead, each run catches up up to 40 roles whose label is missing or was given with an older `levels.md`, in short requests that ask for the level only. Only roles you would look at are caught up: those scored `report.show_from` or more, and those you marked Applied or Shortlist. Roles scored before 1.10.0 get their label the same way.

## Your calls on the dashboard

Open a role and mark it **Applied**, **Shortlist** or **Not for me**, with a one-line reason if you like. Applied and Shortlist count as "worth applying", Not for me as "skip". Roles you mark Applied or Shortlist move from the Roles list to the **Your roles** tab. Roles you mark Not for me leave the list; the **Not for me** chip brings them back.

**When you hear back.** An Applied role also gets an **Outcome** row: **In process**, **Rejected** (the company said no) or **Turned down** (you said no). Pick one and choose a reason from your list, and if you like the stage it happened at and a one-line note. A role you never marked Applied shows **Heard back already?** with Rejected and Turned down, which mark it Applied too. The **Your roles** tab groups Rejected and Turned down roles on their own and keeps a tally of the reasons, so the pattern shows as the outcomes build up.

**Your roles, group by group.** The tab has a group each for **Applied**, **Shortlist**, **Rejected**, **Turned down** and **Closed**. Shortlist holds only roles you can still apply to: once the employer takes a shortlisted posting down, the role moves to **Closed**. Applied, Rejected and Turned down roles stay in their own group even after their posting closes, with a Closed label. Tap a group's heading to fold it away, and again to open it; each browser remembers which groups you folded. Closed starts folded.

**Shortlist puts the best match first**, since it is the list of roles you mean to act on. Roles are sorted by score, highest first. At the same score, a **Long open** role (posted 45+ days ago, so it may already be filled) goes below the others, then the newer posting goes first. A role still waiting for an AI score goes at the bottom with its estimate (≈) until the next run scores it; shortlisting it puts it first in line for that run. Rows show the same **New** and **Long open** labels as the Roles list. The other groups keep the most recently marked role first.

Outcomes never change a score: a rejected role still counts as one you judged worth applying.

The reasons and stages come from `settings.yml`; Axia's defaults are below, and a list you set replaces that list only:

```yaml
outcomes:
  rejected: [No reason given, Not a match for the role, "Role closed, on hold or cancelled", Went with another candidate,
             Seen as overqualified, Seen as not senior enough, Missing skill or domain, Pay expectations,
             Location or notice period, No reply, Other]
  turned_down: [Pay below expectations, Level or title too low, Role differs from the posting,
                "Location, relocation or office days", Company or team concerns, Took another offer,
                Staying where I am, Process too long, Other]
  stages: [Before any call, After the recruiter call, After interviews, After the final round, After an offer]
```

Each entry is at most 80 characters. Renaming a reason later leaves the roles that already have it as they are. Most rejection emails give no reason, which is why **No reason given** comes first.

The buttons save to a Workers KV store in your Cloudflare account, behind the same login as the dashboard. Each run copies the calls into `data/feedback.json` with the posting text, so they last after the role closes. They count as judged roles for `axia calibrate` and the weekly review. If a call can't be saved (offline, or signed out), it waits on your device and is sent the next time the dashboard opens online.

**The weekly review** (`review.day`) runs when some of your calls disagree with the scores: a role you skipped that scored `report.good_match` or more, or one you wanted that scored below. The model reads your calls, reasons and postings with your resume and `criteria.md`, and proposes the smallest edit to `criteria.md` that would fix them. Axia then scores every judged role twice in the same run, with today's criteria and with the proposal. Only if the proposal agrees with your calls more often, and loses none of your `calibration/roles.yml` roles, does it open a pull request with the edit and the numbers, and message you. Nothing changes until you merge it; one proposal is open at a time. It needs at least 3 calls with their posting saved. A review uses about two AI scores per judged role.

## What the posting requires, and gaps that keep coming up

Each AI score also lists up to four things the posting itself requires, in the posting's own words, and whether your resume shows each (yes, partly, no). Axia keeps one only when its quote is really in the posting, so a requirement the model made up never reaches the dashboard. They explain the score; they don't change it.

Once a week, when they have changed, the gaps and unmet must-haves of your open roles scored `gaps.min_score` to `gaps.max_score` are grouped by the model into a few themes, each with the roles behind it, shown on the dashboard's Insights tab and as one line in the weekly message. For each theme, decide once: add the evidence to your resume if you have it, or accept the gap in `criteria.md`. Axia never edits either. It takes one small model request a week.

## Insights: what the roles ask for

The dashboard's **Insights** tab counts what the roles at your companies keep asking for. Every AI score already quotes up to four must-haves from the posting and says whether your resume shows each (yes, partly, no). Axia sorts those must-haves into themes by their words and shows, for each theme:

- how often it is asked: the share of roles whose must-haves name it (a role counts once per theme), and
- how often your resume shows it, a partly counting half.

Switch between the roles you scored `report.show_from` or more and all scored roles. Tap a theme to see the open roles that ask for it. Below that sit the cities where your best-fit roles are (cities with at least 10 scored roles) and how fast those roles close: the median days from Axia first seeing a role to the company taking it down. It covers the roles Axia remembers, the open ones and those closed in the last 45 days. The weekly "What keeps coming up" themes sit on this tab too.

It is all counted from your scores, with no AI request, and it never changes a score. Once a week a small snapshot of the theme shares is kept in `data/jobs.json` (`insights.weeks`, the last 26) for trends later on. `axia insights` prints the same counts in the terminal.

Axia has its own list of about 25 themes for technology and leadership roles in financial services. To count your own, list them under `insights.themes`; your list replaces Axia's. A word ending in `*` matches any word that starts with it (`migrat*`: migrate, migration); any other word or phrase matches as a whole word, with or without a plural s. Case, hyphens and spaces between words don't matter (`hands-on` matches "hands on").

```yaml
insights:
  themes:
    - name: Public cloud
      words: [cloud*, aws, azure, gcp, google cloud]
    - name: Payments
      words: [payment*, iso 20022, swift, card, clearing, settlement*]
```

## Deep dive, and deepdive.yml

A short file you keep by hand, next to `settings.yml`, with a study plan for each role you're preparing for. The dashboard shows each plan on a **Deep dive** tab as a numbered list, in the order you wrote it: audio files play right there (with a download link), study pages from your settings folder open inside the dashboard, and links to other sites open in a new tab. Axia doesn't read, score or send any of it, so it costs no AI requests. No file, no tab; `deepdive: false` in `settings.yml` turns it off, and `deepdive: { file: prep.yml }` reads another file.

```yaml
plans:
  - company: Contoso Pay
    title: Head of Payments
    location: Mumbai                    # optional
    note: From the recruiter's brief; not posted. First round next week.   # optional
    role: greenhouse-contoso-pay-4012   # optional: a role on the dashboard (see below)
    steps:                              # in the order to work through them
      - title: Interview briefing
        file: prep/contoso/briefing.mp3 # a file in your settings folder
        minutes: 22                     # optional
        note: Listen first.             # optional
      - title: Payments modernisation
        file: prep/contoso/modernisation.html   # a study page, served from the dashboard
        link: https://example.com/study/modernisation   # optional with a file: the original, as a fallback
        minutes: 15
      - title: Real-time payments
        link: https://example.com/study/real-time
```

Each step has a `title` and a `link` (a page, opened in a new tab), a `file`, or both. A file must be inside your settings folder: an audio file (`.mp3`, `.m4a`, `.aac`, `.ogg`, `.opus`, `.wav`) gets a player; an `.html` study page, an image or a `.txt` file opens over the dashboard, with a **← Back** button, and your phone's Back button closes it too, returning you to the same place in the list (the step you last opened is outlined); a `.pdf` opens in a new tab, since phones don't show PDFs inside a page. Each run publishes those files with the dashboard, behind the same login, up to 25 MB each (Cloudflare's limit). With both a file and a link, the file is the step and the link shows as **Original copy**, for when the page was first published somewhere else.

Study pages are served with a sandbox policy (`Content-Security-Policy: sandbox`, without `allow-same-origin`): their scripts, links and downloads work, but they run in an origin of their own, so they can't read the dashboard (which may show them in a frame, `frame-ancestors 'self'`; no other site can), the results it keeps on your device or your calls, or save anything through its buttons. A page that needs its own storage or sign-in won't work this way; link to it instead. Other kinds of file, such as scripts, are never published. A spoken briefing of about 20 minutes is around 10 MB as a 64 kbit/s MP3.

`role` ties a plan to a role Axia lists: give the role's id, or the dashboard's link to it (the part after `#` is the id). That role's details then show a **Deep dive** section with the number of steps and a button that opens the plan, and the plan has an **Open the role** button. Leave `role` out for a role Axia doesn't list, such as one a recruiter sent you that was never posted. A plan without a company, a title or a usable step, and a step without a title, a link or a usable file, is skipped with the reason in the run log. A file that isn't valid YAML only means no tab that run.

## Your to-do list, and todo.yml

The things you mean to do for your search, such as a resume rewrite, a certification or people to write to, have a **To-do** tab of their own, next to **Your roles**, with the number of open items on it. Items are grouped Now, Next and Later. Add quick ones on the dashboard, and keep longer ones, with details or a link, in a short `todo.yml` beside your settings.

```yaml
todo:
  - task: Rewrite the resume summary around payments platforms
    group: Resume                  # optional: shown under the task
    priority: now                  # now, next or later (next when left out)
    details: Lead with outcomes, then how. Tools last.   # optional, shown when you tap the item
    link: https://example.com/notes                     # optional
    id: summary                    # optional: keeps the tick if you reword the task later
  - task: Book a cloud architect certification
    group: Learning
  - task: Update the headline on my profile
    done: true                     # optional: already done before the list was in Axia
```

On the dashboard:

- **Add an item**: type a line at the top and press Enter or Add. It goes into Now unless you pick Next or Later under the box. Items added this way live in `data/todo.json` with their words, not in `todo.yml`.
- **Tick it** when it is done. It stays struck through where it was for a moment, then moves into a folded **Done** group (newest first). **Undo** on the message at the bottom takes the tick back.
- **Tap an item** to open it: its details and link (from `todo.yml`), a short note (up to 240 characters, such as "booked for 12 Nov"), **Move to** Now, Next or Later, and **Remove from the list**, which also has an Undo.

Moving or removing works on items from `todo.yml` too, and what you do on the dashboard wins over the file: a move over `priority:`, a removal over the item being there, a tick over `done:`. Moving an item back to the priority the file gives it clears the move, so a later change to `priority:` in the file shows again. Ticks, notes, moves and removals save to the same Cloudflare store as your calls on roles (they need `dashboard.feedback`), so they show on every device at once, and each run copies them into `data/todo.json` so they last. A tick is kept under the item's `id`, or under its task's words when it has none, so rewording a task without an `id` starts it unticked.

To change the list, edit `todo.yml`; the dashboard shows the change after the next run. A bad file is reported in the run's log and leaves the list off the page for that run; it never stops the run. With no file, the list starts empty, ready for items added on the dashboard (a public dashboard, which can't save, shows no list). `todo: false` turns it off; `todo.file` names another file. It costs no AI requests.

## Pay range per role, and pay.yml

Each AI score also gives the role's likely pay as a range, in the currency of its place. It comes from the same request as the score, so it costs a few dozen output tokens per role and no extra requests, and it never changes the score. Where a range comes from, most trusted first:

- **Stated on the posting.** The posting gives pay. Axia keeps the posting's own words and checks they are really in the posting; a figure it can't find there is shown as an estimate.
- **From your pay table.** `pay.yml` has figures for the employer, and the model picks the level that fits the role.
- **AI estimate.** The model's own rough estimate for this kind of role, employer and place, with a few words on what it rests on.

The dashboard shows the range under each role (`~` marks anything not stated on the posting) and where it came from in the role's details. Ranges are total yearly pay (base, bonus and stock) unless the posting says otherwise.

`pay.yml` is optional. Each role's request carries only its own employer's lines, so the table can grow without making runs heavier. Amounts are whole numbers in the table's currency, or free text:

```yaml
currency: INR                          # [INR] for every company that doesn't name its own
companies:
  Example Bank:
    source: Levels.fyi, India, median total pay, read 21 Oct 2026   # shown to the model; say where figures came from
    Software Engineering Manager: { L5: 8700000, L6: 5800000 }
    Solution Architect: about 50 to 70 lakh
  Example Tech:
    currency: USD
    Software Engineer: { L5: 185000, L6: 240000 }
estimate_floor: 1500000                # [none] AI estimates whose yearly top is below this show no pay
```

Fill it from what you can see yourself: offers, recruiters, colleagues, or salary sites you read (credit them in `source`; many, such as Levels.fyi, ask for attribution and don't allow bulk collection). Axia never fetches pay data from any site. `estimate_floor` catches a model's slip, such as ₹5 to 8 lakh for a VP role (a zero dropped). An AI estimate in the table's currency whose yearly top is below it shows no pay instead; so does an estimate the model marks "placeholder". Pay stated on a posting or taken from your table is never checked against it. Setting or changing the floor asks the model nothing: pay already saved is checked on the next run, and the floor's line doesn't count as a change to the table. Pay is filled on roles as they are scored. Roles scored before, and roles on the dashboard after you change `pay.yml`, get it from the same catch-up as the level (see levels.md above).

## Recent layoffs, and layoffs.yml

A short file you keep by hand that puts a **Layoffs** label on companies that have announced job cuts: on the company's row on the **Companies** tab (with where and when), on each of its roles under the score, and in a role's details with your note and a link to the report. The Companies tab also lists them all under **Recent layoffs**, cuts in your countries first. The label is a heads-up for you only. It never changes a score, never hides a role and is not in any message.

Axia does not add layoffs from the news. (The weekly hiring heat scan may flag layoff news on a company for you to check; only this file lowers its heat.) You add a line when you read a report, so the label costs nothing at run time and no AI request. Each run reads the file again, and a line drops off by itself `layoffs.months` (6) calendar months after the month it was announced: a line for October 2026 shows until the end of March 2027.

```yaml
layoffs:
  - company: Example Bank          # as named in companies.yml (any capitals)
    announced: 2026-10-22          # the date, or just the month: 2026-10
    where: global                  # global, or a place such as India, UK or US
    size: about 5,000 jobs (5%)    # optional, in your words
    note: mostly UK retail         # optional
    link: https://news.example.com/example-bank-cuts   # the report you read
  - company: Example Bank
    announced: 2026-08
    where: India
    size: about 200 roles at the Pune centre
```

A company can have several lines; the newest leads. When any line's `where` names one of your `locations.countries` (India unless you set them; whole words, so list `UAE` and `United Arab Emirates` if you write both), the label is filled in rather than outlined and names that place first, because cuts where you would work matter more than cuts elsewhere. A line for a company that isn't in `companies.yml`, without a usable date, or dated in the future is skipped with the reason in the run log, and a file that isn't valid YAML only means no labels that run.

## Hiring heat, and signals.yml

How hard each of your companies seems to be hiring right now, so you can see where an extra push (a note to a hiring manager or an ex-colleague, a cold email) is most likely to land. Axia only points; the outreach is yours. Heat never changes a score, never hides a role and never decides which roles are messaged.

Each company gets points, worked out every run from Axia's own memory at no AI cost:

| Signal | Points |
|---|---|
| New senior roles in your places in the last 14 days (roles found in a company's first week in Axia don't count) | +1 each, up to +10 |
| Open roles scoring `report.show_from` (50) or more | +3 each, up to +15 |
| All the postings on its site against about four weeks ago (once three weeks of history exist) | +5 when up a third, −5 when down a third |
| Hiring signals from the last `heat.days` (60) days | +5 each, up to +10 |
| Open roles posted 45 days ago or more | −1 each, down to −3 |
| Layoffs in your `layoffs.yml` | −5, or −8 when they name one of your `locations.countries` |

**Hot** is 20 points or more, **Warm** 10 to 19, **Cool** 1 to 9 and **Quiet** 0 or less. The **Companies** tab has a Heat column (the table is sorted by it) and a **Hiring heat** list of the hot and warm companies with what earned the points and the signals behind them. The **Roles** tab has **Where to put effort this week**: the five hottest, with your `rank` in `companies.yml` breaking near ties (up to 10 extra points for your favourite), each with a button to show its roles. The weekly message names them too.

Hiring signals come from three places:

- **News**, once a week (`heat.news`): a Google News search per company for hiring words (hiring, new office, GCC, expansion, funding, appoints, layoffs and so on) over the last seven days. Only headlines that name the company are kept, up to five each. The search is free and needs no key; `news:` in `companies.yml` sets the name searched for.
- **X**, once a week, with an `X_BEARER_TOKEN` secret (the action's `x-bearer-token`): posts from the recruiters in `heat.x_handles` that use hiring words, and posts naming your `heat.x_companies` (10) top-ranked companies with hiring words, since the last scan. X bills per post read, so `heat.x_max_posts` (40) is a cap on the cost, split between the two searches. A token that is refused or out of credits is named on the dashboard and the rest goes on.
- **Your own `signals.yml`**, read every run, for anything the others miss, such as a post you saw:

```yaml
signals:
  - company: Razorpay              # as named in companies.yml (any capitals)
    date: 2026-10-29
    note: a recruiter lists Razorpay as hiring
    link: https://x.com/…          # optional
    kind: hiring                   # optional: gcc, hiring, funding or leader (hiring when left out)
```

The news and posts go to the model in one small request a week, which keeps only real signals in your `locations.countries` (India unless you set them): a new GCC, tech centre or office; a hiring drive; funding; a senior technology leader joining; or job cuts. Product launches, partnerships, results and passing mentions are left out. Layoff news shows as a flag on the company for you to check and add to `layoffs.yml` if it is real; it doesn't change the heat by itself. When the request fails, the posts already read wait for the next run so they are not paid for twice.

`axia heat --dir <your folder>` (or **Axia preview** with `heat`) runs the weekly scan now and prints every company's heat with its signals. It writes nothing and sends nothing; with an X token it does read up to `heat.x_max_posts` posts.

## moonshots.json

An optional short list of stretch roles you track outside Axia: roles beyond your companies' boards, picked for career upside rather than fit, by hand or by another tool such as a daily research task. When the file is there, each run shows it on the dashboard's **Moonshots** tab. Axia does not read or score these roles and never messages about them; it shows what the file says, cleaned up. No file, no tab.

```json
{
  "updatedAt": "2026-10-18T15:25:00Z",
  "summary": "One or two sentences on today's search.",
  "picks": [
    { "label": "Best overall", "role": "bluesky-principal-architect", "note": "Why, in a line." }
  ],
  "roles": [
    {
      "id": "bluesky-principal-architect",
      "company": "Bluesky Cloud",
      "title": "Principal Architect, Financial Services",
      "location": "London, United Kingdom",
      "category": "Big Tech",
      "status": "active",
      "fit": "medium",
      "why": "Why it would be a step up.",
      "requirements": ["15+ years in architecture"],
      "gaps": ["No public-cloud certification"],
      "url": "https://careers.example.com/123",
      "firstSeen": "2026-10-14",
      "lastVerified": "2026-10-18",
      "closesOn": "2026-10-27",
      "note": "Anything else worth a line."
    }
  ],
  "notes": ["What the search could not check today."]
}
```

- Only `company` and `title` are required for a role; a role without them is left out, with the reason in the run log.
- Up to 150 roles are shown, in the file's order; any past that are left out, with a line in the run log saying how many. Closed roles count too, so a list that only grows will reach the limit in time.
- `status` is `new`, `active`, `closing` or `closed`, and `fit` is `high`, `medium` or `stretch` (words such as "🔥 ACTIVE" or "High/Medium" are understood). New, closing and open roles are listed in that order; closed ones fold away.
- `picks` point at a role by its `id`, or carry only a `note`.
- Dates are `YYYY-MM-DD`; links must start with `https://` or `http://`.
- If the file can't be read, the tab says why and the rest of the run carries on. If `updatedAt` is more than two days old, the tab says the report is stale.

Whatever writes the file commits it next to `settings.yml` (or where `moonshots.file` points); the next run publishes it.

## Tailored applications

Off unless you turn it on (`tailor: true`). Each role and each moonshot then gets a **Tailor for this role** button, with an optional note (what to stress, or a contact name). It saves to the same Cloudflare store as your calls.

Axia doesn't write resumes or cover letters. The button queues the role for a tool of your own: a script, or a scheduled AI task that reads your resume. Each run copies the requests into `data/tailor.json`, with what that tool needs:

- for a role: the posting text, and the score's summary, strengths, gaps and must-haves quoted from the posting;
- for a moonshot: its requirements, gaps, fit and closing date from `moonshots.json`.

When your tool finishes one, it records it in `tailored.json` next to `settings.yml`. Axia only reads that file, so the two never edit the same one:

```json
{ "greenhouse-acme-1": { "at": "2026-10-22T03:10:00Z", "folder": "Applications/Acme Bank/Solution Architect", "note": "cover letter names the hiring manager" } }
```

The next run marks the request done, and the role shows when it was made and where to find it. A request counts as done only when `at` is later than the click. **Tailor again** asks for a fresh version, and cancelling a fresh request goes back to the last version.

Tailored versions never feed back into scoring. Every score stays against your one resume, so nothing is re-scored.

### Start the tailoring at the click (optional)

Without more setup, a click waits for the next run. To start your tool at once, set `tailor.dispatch` to the repository that holds your tailoring workflow, and give the action a token that may start workflows there:

```yaml
# settings.yml
tailor: { enabled: true, dispatch: you/my-axia }
```

```yaml
# your workflow that runs Axia
- uses: khubli/axia@v1
  with:
    tailor-dispatch-token: ${{ secrets.AXIA_TAILOR_TOKEN }}   # fine-grained, Actions: read and write on that repository, nothing else
```

Deploy saves the token as a secret of your dashboard's Worker; it never reaches the page. It can start workflows but not change the repository's files. Each click (not a cancel) then starts `tailor.workflow` on `tailor.ref` (`workflow_dispatch`) with the string inputs `id`, `note` and `at`, so the workflow declares those three inputs. In that workflow, `npx axia tailor-request --dir <folder> --id <id> --note <note> --at <at> --out request.json` writes the one request as `data/tailor.json` would hold it, with the posting text (from what Axia saved, else one read of the role's board). Record the result in `tailored.json` as above. If the dispatch fails, the click is still saved and the next run queues it as usual.

## calibration/roles.yml

Roles you have judged yourself, so you can measure how often the model agrees with you. Your calls on the dashboard count too (above); this file is for roles you want to keep as fixed reference points, with a 1–5 score.

```yaml
- company: Example Bank
  title: Head of Platform Engineering
  location: London
  file: example-head-of-platform.md   # the job description, saved in calibration/
  your_score: 4                       # 1 to 5
  decision: Apply                     # Apply or Skip
```

`axia calibrate --dir <your folder>` scores each one and prints where the model's verdict (at `report.good_match`) differs from yours, the average distance from your scores, and whether every Apply ranks above every Skip. Each role shows its four parts and, for dashboard calls, the score it had before. At the end it names the good-match line that would agree with the most of your calls, and how spread out the scores are.

## Secrets and variables (in your private repository)

| Name | Kind | What for |
|---|---|---|
| `CLAUDE_CODE_OAUTH_TOKEN` | secret | AI scoring on your Claude subscription (`claude setup-token`) |
| `ANTHROPIC_API_KEY` | secret | AI scoring with the Claude API, billed per use |
| `OPENROUTER_API_KEY` | secret | AI scoring with any model on OpenRouter (`scoring.provider: openrouter`) |
| `LLM_API_KEY` | secret | AI scoring with another OpenAI-compatible API (`scoring.provider: openai-compatible`) |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | secrets | messages on Telegram |
| `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_TO` | secrets | messages by email |
| `IMAP_USER`, `IMAP_PASSWORD` | secrets | optional, with `job_alerts`: reads your job-alert emails, read-only (passed as the action's `imap-user` and `imap-password`; empty uses the `SMTP_` ones) |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | secrets | publishing the dashboard |
| `AXIA_TAILOR_TOKEN` | secret | optional, with `tailor.dispatch`: lets a Tailor click start your tailoring workflow at once (passed as the action's `tailor-dispatch-token`) |
| `X_BEARER_TOKEN` | secret | optional, for hiring heat: reads recruiters' hiring posts on X once a week (passed as the action's `x-bearer-token`) |
| `NOTIFY_MIN_SCORE` | variable | message threshold, overrides `notify.min_score` |

## Files Axia writes

| File | Committed | What it is |
|---|---|---|
| `data/jobs.json` | yes | every matching role, open or recently closed, with its score and when you were told about it; with `job_alerts`, the roles in your recent alert emails (title, employer, place, link and dates) |
| `data/feedback.json` | yes | your calls from the dashboard, with each posting's text and its latest score, and the date of the last weekly review |
| `data/lists/` | yes | with the optional `axia-lists.yml`: each board's roles as your own computer last read them, for the daily run to use when it can't read that board itself |
| `data/tailor.json` | yes | with `tailor` on: your Tailor requests, each with its posting or moonshot details, and whether your tool has done it |
| `dashboard/README.md` | yes | the plain list, readable on GitHub |
| `.axia/` | no | the built dashboard (with the files your `deepdive.yml` names) and its publish settings; `.axia/review/` holds what the last weekly review tried |
