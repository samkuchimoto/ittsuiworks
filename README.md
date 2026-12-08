# Ittsui Works

Ittsui Works pursues Level 5 to advance humanity's physical capabilities through fundamental scientific and technological invention. The founder's directive (8 December 2026) is in `CLAUDE.md`: read it before any strategic recommendation or significant change.

This README documents the services code, kept live but not the company's direction: technical recruiting and subcontractor sourcing for commercial HVAC, electrical, data center and marine work, in the United States and Japan (`/services`; the Japanese partner platform at `/ja/services`). English at `/`, Japanese at `/ja`.

## The offers (since 16 November 2026)

- **Direct-hire placement (US hires):** 25% of first-year base pay, owed only on a hire we introduced, 90-day replacement on the written terms. Employers send a role at `/request`; nothing is charged on the site. Contract and contract-to-hire are not offered until their terms are approved (`OFFERED_ENGAGEMENTS` in config.ts; the form and the server accept direct hire only).
- **Commercial project sourcing:** owners and GCs submit at `/post-project` at no charge; the licensed trade partner pays 8% to 12% on paid milestones under a written agreement.
- Every request and application lands in the pipeline (`src/lib/pipeline.ts`, admin page); a person confirms agreements, licenses and insurance before any introduction. The formal order and terms: `/deal`.
- The free job board and job alerts stay (they bring technicians).

## Retired models (kept in the code, switched off by `PRICING.approved = false` and `OUTREACH.paused`)

- **Jobs (Indeed model).** Companies post jobs free; the email link publishes them for 30 days. Technicians apply free; the application reaches the employer's inbox at once. Job alerts email new jobs in a trade and country once a day. Paid option: feature a job for 30 days. Distribution: JobPosting structured data (Google for Jobs), `/sitemap.xml` with every job, `/jobs.xml` feed for job sites, IndexNow pings, `/llms.txt`.
- **Projects (Thumbtack / Angi model).** Buyers post projects free. Only projects with power, an approved budget and a start date go out. Matching companies get them by email without the buyer's contact and pay per lead; three companies at most per lead.

## Switches (`src/lib/config.ts`)

- `PRICING.approved`: prices are shown and charged only when true **and** `STRIPE_SECRET_KEY` is set. Until then the site says "free to post" and shows no price.
- `JAPAN_SEEKER_DATA`: false until the 特定募集情報等提供事業 notification to MHLW is filed. Jobs in Japan send applicants to the employer's own link; no technician data is collected for Japan.
- Outreach (`src/lib/outreach.ts`, texts in `src/lib/outreach-texts.ts`): paused (`OUTREACH.paused`), and its texts still pitch the retired paid leads, so `LEGACY_LEAD_MODEL` in `outreach-texts.ts` blocks every send until approved texts for the current offers replace them. It finds companies (OpenStreetMap, PeeringDB, admin CSV), reads the business email each publishes on its own site, and sends only when `OUTREACH_LIVE=on` plus `OUTREACH_SMTP_URL`, `OUTREACH_FROM`, `OUTREACH_POSTAL_ADDRESS` are set (optional `OUTREACH_IMAP_URL` for reply detection and follow-ups, `OUTREACH_COUNTRIES`). Never through Resend (its policy forbids cold email).

## Environment (Vercel)

`DATABASE_URL` (Neon, tables created on first use), `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `CRON_SECRET`, `ADMIN_KEY` (typed once at `/admin`, which then keeps a signed 12-hour session cookie; the key is never in a URL; changing it signs every session out), and when payments go on: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (endpoint `/api/stripe-webhook`).

## The deal page (`/deal`)

English only, for US clients: the two deals, how payment works, and one **Place an Order** button that opens the official order form (`/deal#order` opens it directly). Orders post to `/api/deal-order`, land in the `deal_orders` table and in the admin pipeline (source `deal`), and email the client (reference, terms, next step) and the team. Free webmail, disposable addresses, an email domain that differs from the website, and a billing address outside the US set `needs_manual_review`. Copy and terms: `src/content/deal.ts` (each order keeps the terms version it confirmed).

- Bots: Vercel BotID (`botid` package, Basic mode: free, no keys or env vars). `src/instrumentation-client.ts` lists the protected route; `/api/deal-order` refuses any request BotID marks as a bot (a script, curl, the form copied elsewhere). On a computer it always answers "human"; `BOTID_DEV_BYPASS=BAD-BOT` tries the refusal.
- `ORDER_ALERT_EMAIL`: the team address for new orders (falls back to `CONTACT_TO_EMAIL`); also copied on Mercury invoices.
- `MERCURY_API_TOKEN` (read-write; Mercury accepts it only from allowlisted IPs, so the server needs a fixed outbound IP), `MERCURY_DESTINATION_ACCOUNT_ID` (from `GET /accounts`), optional `MERCURY_API_URL` (sandbox) and `MERCURY_PAY_URL_TEMPLATE` (`...{slug}`, once confirmed from a real invoice). On a result, the admin page's **Create Mercury invoice** button computes the fee (25% Net 15 from the start date, or 8% to 12% Net 7 from the cleared milestone) and Mercury emails the client its hosted pay page with virtual account numbers (`useRealAccountNumber: false`). No bank account or routing number is ever in the code, the site or our emails.

## Distribution (22 November 2026)

- **Campaigns** (`CAMPAIGNS` in `src/lib/config.ts`): Miami electrical and Houston HVAC first, because we have technician supply there; this is a prospecting order, not a limit on where we work. Each campaign has a ready link on the admin page (`/request?trade=…&hub=…&utm_source=email&utm_medium=outbound&utm_campaign=…`), which opens the existing request form with the trade and place chosen. Add a row to open a new market or trade.
- **Attribution:** `utm_source`, `utm_medium`, `utm_campaign` and the referring site's host are kept for the tab's session (`src/lib/attribution.ts`, sessionStorage, no cookie) and saved with any request, project, application or order in `inquiries.attribution`. The admin shows it on each lead and counts buyers per campaign and stage.
- **Employer pipeline:** New Lead, Contacted, Qualified Vacancy, Terms Discussion, Signed Agreement, Authorized Candidate Introduction, Interview, Hire, Invoice. Qualified Vacancy needs the hiring manager's confirmation that the role is approved and funded (a job post is not proof of a budget); Signed Agreement the signed agreement; an introduction names its candidates one per line with how and when each agreed to meet this employer (admin-recorded, written on both records), and the server refuses any who is not Verified (consent plus license, identity and work history checks); Hire and Invoice a hire confirmed in writing; Repeat Customer the whole chain. The earlier stages (Provider Matching, In Progress, Completed) stay on records already there, but nothing new can move into them. Every employer lead shows its next action and warns when no follow-up is planned.
- **Vacancy emails** (`src/lib/employer-outreach.ts`): two short emails per lead once its posting is recorded (role and link). They ask whether the role is still open and never assume a budget. The site never sends them: a person sends from their own mailbox and logs it with who approved it. They stay drafts until Samuel approves the words and `EMPLOYER_TEMPLATES=approved` is set in Vercel.

## Daily run

`vercel.json` calls `/api/cron/daily` at 22:00 UTC: jobs end, alerts go out, leads are offered, missed payments are recovered, outreach runs, and one summary email reaches the inbox.

## Code

- Next.js 16 (App Router, `src/app/[lang]`), Tailwind 4. Copy: `src/content/en.ts` and `ja.ts` (same shape).
- Platform: `src/lib/market.ts`; database: `src/lib/db.ts`; email: `src/lib/mail.ts`.
- Photos: `npm run media -- "<folder with the source PNGs>"`. Live check: `npm run check:live`.

Operated by Kuchimoto LLC, a Wyoming limited liability company.

## Japan commercial platform (28 Nov 2026, `src/lib/jp`)

Business to business only: Japanese companies send project inquiries (`/ja/consult`, no budget required), independent Japanese businesses register (`/ja/contractors`), referral and agency partners apply (`/ja/partner-program`). Each one is a pipeline inquiry (kinds `jp_project`, `jp_contractor`, `jp_agent`) with a private dashboard at `/ja/business/<token>`. A person checks the company (法人番号), the contact, insurance, the 反社 declaration and each licence on its public register (`/admin/japan`) before anything reaches a business; matching (`lib/jp/rules.ts`) offers a project only to Verified businesses that cover its prefecture and whose licences for that work were checked (建設業許可 from 5 million yen, 電気工事業の登録, 第一種フロン類充塡回収業者 for refrigerant). Businesses say they are interested, message, quote in yen (10% tax computed on the server); the client accepts, the business confirms, and the agreed terms are frozen (`jp_agreements`). The business invoices the client itself by bank transfer (振込番号), the client says it has paid, the business confirms receipt. The platform never holds money. Fee records exist only where a written arrangement is recorded (`jp_arrangements`). Printable 見積書, 請求書 and 合意記録 at `/ja/business/<token>/doc/<id>`. Public board of opted-in, reviewed projects: `/ja/projects`. Disclosures and the 反社 policy: `/ja/disclosures`; business terms and privacy: `/ja/business-terms`.

- **Public acquisition is on** (29 Nov 2026): the Japanese home page, menu, `/ja/consult`, `/ja/contractors`, `/ja/partner-program` (overseas companies too: partner type 海外の企業), the dashboards, `/ja/disclosures`, `/ja/business-terms`. `JP_SITE=off` closes all of it (the Japanese site is then the one before 29 Nov 2026). Pages are prerendered: change a switch in Vercel, then redeploy.

- **Fees** (30 Nov 2026, `JP_FEES` in `src/content/jp-platform.ts`): clients pay nothing; a business pays 5% of what it receives from a client we introduced (contracts within 12 months of the introduction), invoiced on its report, 30 days to pay; partners get 20% of the fees we receive; one side pays, never both. The business agrees at registration (`DECLARATION_CONTRACTOR`, version stored). Companies outside Japan order the Japan Contractor Shortlist on `/japan` (English): US$1,500 flat, invoiced through Mercury only when 3 checked companies are delivered (`JAPAN_SHORTLIST` in `src/content/deal.ts`, order kind `japan`). Change a number in one place and every page, email and term follows.
- **Transactions are off** until the legal review: `JP_MATCHING=on` opens offers to businesses, interest, messages, quotes, agreement records, the businesses' invoices and payment records, and `/ja/projects`. Until then projects can be received, reviewed, held or closed, never opened; every transaction action answers 403; the pages say what is open and what waits.
- **Previews have no database** unless `PREVIEW_DATABASE_URL` is set (`lib/db.ts`): Vercel shares `DATABASE_URL` with Preview, so a preview can never write production data. The Japan tables are new tables only (`JP_SCHEMA`), applied after the core schema in their own transaction; rollback in `docs/japan-rollback.md`.
- **AI ceiling:** `JP_AI_DAILY_LIMIT` (default 40 calls a day, all users together; 0 stops AI).
- **Never switchable by env** (`JP_REGULATED` in `lib/jp/flags.ts`): employment placement in Japan (no MHLW licence), worker dispatch (no licence; dispatch into construction is prohibited), Japanese job-seeker data (`JAPAN_SEEKER_DATA`), collecting client money. A request for people is recorded as a general inquiry on hold and cannot be opened.
- **Optional:** `JP_AI=on` + `ANTHROPIC_API_KEY` (AI drafts for the admin and quote line names; every call is a click, billed per token); `LINE_CHANNEL_SECRET` + `LINE_CHANNEL_ACCESS_TOKEN` (+ `LINE_ADD_FRIEND_URL`, webhook `/api/line/webhook`); `JP_FEE_INVOICING=approved` + `JP_KUCHIMOTO_REMITTANCE` + `JP_FEE_TAX_MODE` (Kuchimoto LLC's own fee invoices); `JP_KUCHIMOTO_INVOICE_REG`, `JP_PHONE` (printed only when set); `JP_REPRESENTATIVE` overrides the representative shown (Samuel Louissaint, as kuchimoto.com states it).
- Texts marked REVIEW (`JP_REVIEW` in `lib/jp/copy.ts`, listed on `/admin/japan`) go to a Japanese lawyer or 行政書士 before `JP_MATCHING=on`.
