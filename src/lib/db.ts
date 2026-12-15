/**
 * The Ittsui Works database (Neon Postgres, connected on Vercel as DATABASE_URL). Never print or log it.
 * Tables are created on first use, so a new database needs no manual step.
 */
import "server-only";
import { randomBytes } from "node:crypto";
import { Pool } from "pg";

declare global {
  var ittsuiPool: Pool | undefined;
  var ittsuiSchema: Promise<void> | undefined;
}

/**
 * Previews never touch production data (Samuel, 29 Nov 2026). On Vercel, DATABASE_URL is shared by Production and
 * Preview, so a preview deployment reads only PREVIEW_DATABASE_URL (a separate database, e.g. a Neon branch) and has no
 * database at all when that is not set: its forms answer with an error and nothing is written anywhere.
 */
function databaseUrl(): string | undefined {
  if (process.env.VERCEL_ENV === "preview") return process.env.PREVIEW_DATABASE_URL || undefined;
  return process.env.DATABASE_URL;
}
export const hasDatabase = () => Boolean(databaseUrl());

function pool(): Pool {
  const url = databaseUrl();
  if (!url) throw new Error(process.env.VERCEL_ENV === "preview" ? "No database on a preview (PREVIEW_DATABASE_URL is not set)" : "DATABASE_URL is not set");
  globalThis.ittsuiPool ??= new Pool({ connectionString: url, max: Number(process.env.DB_POOL_MAX ?? 3), idleTimeoutMillis: 10_000 });
  return globalThis.ittsuiPool;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS companies (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  contact_name text NOT NULL DEFAULT '',
  email text NOT NULL UNIQUE,
  website text NOT NULL DEFAULT '',
  country text NOT NULL,
  trades text[] NOT NULL DEFAULT '{}',
  abroad boolean NOT NULL DEFAULT false,
  lang text NOT NULL DEFAULT 'en',
  token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'unverified',
  leads boolean NOT NULL DEFAULT false,
  verified_at timestamptz,
  terms_at timestamptz NOT NULL DEFAULT now(),
  last_offer_at timestamptz
);
CREATE TABLE IF NOT EXISTS jobs (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  company_id text NOT NULL REFERENCES companies(id),
  title text NOT NULL,
  trade text NOT NULL,
  employment text NOT NULL,
  country text NOT NULL,
  city text NOT NULL,
  pay_min numeric,
  pay_max numeric,
  pay_currency text NOT NULL DEFAULT 'USD',
  pay_unit text NOT NULL DEFAULT 'hour',
  description text NOT NULL,
  certifications text NOT NULL DEFAULT '',
  apply_url text NOT NULL DEFAULT '',
  lang text NOT NULL DEFAULT 'en',
  status text NOT NULL DEFAULT 'pending',
  published_at timestamptz,
  expires_at timestamptz,
  sponsored_until timestamptz,
  alerted boolean NOT NULL DEFAULT false,
  applications integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS jobs_live ON jobs (status, published_at DESC);
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS source text;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS source_id text;
CREATE UNIQUE INDEX IF NOT EXISTS jobs_source ON jobs (source, source_id);
CREATE TABLE IF NOT EXISTS applications (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  job_id text NOT NULL REFERENCES jobs(id),
  name text NOT NULL,
  email text NOT NULL,
  country text NOT NULL,
  years text NOT NULL DEFAULT '',
  certifications text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  lang text NOT NULL DEFAULT 'en',
  UNIQUE (job_id, email)
);
CREATE TABLE IF NOT EXISTS alerts (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  email text NOT NULL,
  trade text NOT NULL,
  country text NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'unverified',
  last_sent_at timestamptz,
  UNIQUE (email, trade, country)
);
CREATE TABLE IF NOT EXISTS projects (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  trade text NOT NULL,
  title text NOT NULL,
  scope text NOT NULL,
  country text NOT NULL,
  city text NOT NULL,
  budget text NOT NULL,
  start text NOT NULL,
  power text NOT NULL,
  budget_approved boolean NOT NULL,
  start_set boolean NOT NULL,
  buyer jsonb NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'unverified',
  verified_at timestamptz,
  sold integer NOT NULL DEFAULT 0,
  alerted_at timestamptz
);
CREATE TABLE IF NOT EXISTS leads (
  token text PRIMARY KEY,
  project_id text NOT NULL REFERENCES projects(id),
  company_id text NOT NULL REFERENCES companies(id),
  offered_at timestamptz NOT NULL DEFAULT now(),
  stripe_session text,
  paid_at timestamptz,
  amount integer,
  currency text,
  refunded boolean NOT NULL DEFAULT false,
  UNIQUE (project_id, company_id)
);
CREATE TABLE IF NOT EXISTS sponsorships (
  stripe_session text PRIMARY KEY,
  job_id text NOT NULL REFERENCES jobs(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  amount integer,
  currency text
);
CREATE TABLE IF NOT EXISTS prospects (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  source text NOT NULL,
  company text NOT NULL DEFAULT '',
  website text NOT NULL DEFAULT '',
  domain text NOT NULL UNIQUE,
  email text,
  country text NOT NULL,
  trade text NOT NULL,
  lang text NOT NULL DEFAULT 'en',
  status text NOT NULL DEFAULT 'new',
  step integer NOT NULL DEFAULT 0,
  next_at timestamptz,
  last_sent_at timestamptz,
  note text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS prospects_due ON prospects (status, next_at);
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS lead_offered_at timestamptz;
CREATE TABLE IF NOT EXISTS suppression (
  email text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  reason text NOT NULL
);
CREATE TABLE IF NOT EXISTS state (
  key text PRIMARY KEY,
  value jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS apply_clicks (
  job_id text NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS apply_clicks_at ON apply_clicks (at);
-- The sourcing pipeline (16 Nov 2026): talent requests, commercial projects, technician and trade partner applications.
-- New tables only; nothing above is changed. Stages: lib/pipeline.ts.
CREATE TABLE IF NOT EXISTS inquiries (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL,
  source text NOT NULL DEFAULT 'site',
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  country text NOT NULL,
  place text NOT NULL DEFAULT '',
  trades text[] NOT NULL DEFAULT '{}',
  data jsonb NOT NULL DEFAULT '{}',
  consent_at timestamptz,
  consent_text text NOT NULL DEFAULT '',
  stage text NOT NULL DEFAULT 'received',
  stage_at timestamptz NOT NULL DEFAULT now(),
  checks jsonb NOT NULL DEFAULT '{}',
  notes text NOT NULL DEFAULT '',
  lang text NOT NULL DEFAULT 'en'
);
CREATE INDEX IF NOT EXISTS inquiries_kind ON inquiries (kind, stage, created_at DESC);
CREATE TABLE IF NOT EXISTS inquiry_files (
  id text PRIMARY KEY,
  inquiry_id text NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  type text NOT NULL,
  size integer NOT NULL,
  data bytea NOT NULL
);
-- Commercial launch (16 Nov 2026), additive only: a private link per request, and the sales activity log.
ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS token text;
CREATE UNIQUE INDEX IF NOT EXISTS inquiries_token ON inquiries (token);
CREATE TABLE IF NOT EXISTS inquiry_events (
  id text PRIMARY KEY,
  inquiry_id text NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL,
  text text NOT NULL DEFAULT '',
  due date,
  owner text NOT NULL DEFAULT '',
  amount numeric,
  done boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS inquiry_events_inquiry ON inquiry_events (inquiry_id, at DESC);
CREATE INDEX IF NOT EXISTS inquiry_events_open ON inquiry_events (kind, done, due);
-- Distribution (22 Nov 2026), additive only: which outreach link brought a lead (utm source, medium, campaign, and the
-- referring website's host). Never personal data. Rows saved before keep '{}'.
ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS attribution jsonb NOT NULL DEFAULT '{}';
-- Technician profiles (17 Nov 2026): anonymous cards only. An invited row holds no name or contact detail; those
-- arrive in the technician's own pipeline entry (inquiry_id) when they confirm. Only 'active' rows are public.
CREATE TABLE IF NOT EXISTS partners (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'invited',
  token text UNIQUE,
  trade text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  certs text NOT NULL DEFAULT '',
  source text NOT NULL DEFAULT 'indeed-resume',
  inquiry_id text REFERENCES inquiries(id) ON DELETE SET NULL,
  confirmed_at timestamptz
);
CREATE INDEX IF NOT EXISTS partners_status ON partners (status, confirmed_at DESC);
-- Deal orders from /deal (22 Nov 2026), additive only: the client's official billing details, the exact terms they
-- confirmed, where the order came from (IP, browser) and why it needs a person's review. Mercury invoices are listed
-- here once sent (lib/mercury.ts). Never holds a bank account or routing number.
CREATE TABLE IF NOT EXISTS deal_orders (
  reference text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL,
  scope jsonb NOT NULL,
  company text NOT NULL,
  signer_name text NOT NULL,
  signer_title text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address jsonb NOT NULL,
  website text NOT NULL,
  ein text NOT NULL DEFAULT '',
  po_number text NOT NULL DEFAULT '',
  terms_version text NOT NULL,
  terms_text text NOT NULL,
  binding_text text NOT NULL,
  ip text NOT NULL,
  user_agent text NOT NULL DEFAULT '',
  needs_manual_review boolean NOT NULL,
  review_reasons text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'received',
  inquiry_id text REFERENCES inquiries(id) ON DELETE SET NULL,
  client_emailed boolean NOT NULL DEFAULT false,
  mercury_customer_id text,
  mercury_invoices jsonb NOT NULL DEFAULT '[]'
);
CREATE INDEX IF NOT EXISTS deal_orders_created ON deal_orders (created_at DESC);
`;

/**
 * The Japan platform's tables (28 Nov 2026): new tables only, nothing in SCHEMA changes, so the code before it runs
 * unchanged on a database that has them (rollback: docs/japan-rollback.md). Applied after SCHEMA as its own
 * transaction; if it ever fails, the US site keeps working and only the Japan features report the error.
 */
const JP_SCHEMA = `
-- Japan commercial platform (28 Nov 2026), additive only. Each business, project and partner is also an inquiry
-- (kinds jp_contractor, jp_project, jp_agent) so the pipeline, checks, events and files work as for every other lead.
-- Amounts are integer yen. Nothing here holds a bank account of Kuchimoto LLC; a contractor's own remittance text is
-- printed on that contractor's own invoices only.
CREATE TABLE IF NOT EXISTS jp_orgs (
  inquiry_id text PRIMARY KEY REFERENCES inquiries(id) ON DELETE CASCADE,
  role text NOT NULL,
  company text NOT NULL,
  company_kana text NOT NULL DEFAULT '',
  corporate_number text NOT NULL DEFAULT '',
  postal_code text NOT NULL DEFAULT '',
  prefecture text NOT NULL DEFAULT '',
  municipality text NOT NULL DEFAULT '',
  address_line text NOT NULL DEFAULT '',
  coverage text[] NOT NULL DEFAULT '{}',
  capabilities text[] NOT NULL DEFAULT '{}',
  profile jsonb NOT NULL DEFAULT '{}',
  accepting boolean NOT NULL DEFAULT true,
  notify_email boolean NOT NULL DEFAULT true,
  line_user_id text,
  line_code text UNIQUE,
  referral_code text UNIQUE,
  referred_by text,
  remittance text NOT NULL DEFAULT '',
  invoice_reg_no text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS jp_orgs_role ON jp_orgs (role);
CREATE TABLE IF NOT EXISTS jp_opportunities (
  inquiry_id text PRIMARY KEY REFERENCES inquiries(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  capabilities text[] NOT NULL DEFAULT '{}',
  prefecture text NOT NULL,
  municipality text NOT NULL DEFAULT '',
  site_type text NOT NULL DEFAULT '',
  contract_form text NOT NULL,
  timing text NOT NULL DEFAULT 'undecided',
  size_band text NOT NULL DEFAULT 'unknown',
  budget_yen bigint,
  refrigerant text NOT NULL DEFAULT 'unknown',
  flags text[] NOT NULL DEFAULT '{}',
  missing jsonb NOT NULL DEFAULT '[]',
  assist jsonb NOT NULL DEFAULT '{}',
  referred_by text,
  public_listing boolean NOT NULL DEFAULT false,
  opened_at timestamptz
);
CREATE TABLE IF NOT EXISTS jp_offers (
  id text PRIMARY KEY,
  opportunity_id text NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  contractor_id text NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  offered_by text NOT NULL DEFAULT 'auto',
  fit jsonb NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'offered',
  responded_at timestamptz,
  decline_reason text NOT NULL DEFAULT '',
  last_notice jsonb NOT NULL DEFAULT '{}',
  UNIQUE (opportunity_id, contractor_id)
);
CREATE INDEX IF NOT EXISTS jp_offers_contractor ON jp_offers (contractor_id, created_at DESC);
CREATE TABLE IF NOT EXISTS jp_quotes (
  id text PRIMARY KEY,
  offer_id text NOT NULL REFERENCES jp_offers(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  number text NOT NULL UNIQUE,
  items jsonb NOT NULL,
  subtotal bigint NOT NULL,
  tax bigint NOT NULL,
  total bigint NOT NULL,
  tax_rate integer NOT NULL,
  valid_until date NOT NULL,
  payment_terms text NOT NULL DEFAULT '',
  schedule text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'submitted',
  decided_at timestamptz,
  decided_by text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS jp_messages (
  id text PRIMARY KEY,
  offer_id text NOT NULL REFERENCES jp_offers(id) ON DELETE CASCADE,
  at timestamptz NOT NULL DEFAULT now(),
  author text NOT NULL,
  text text NOT NULL
);
CREATE INDEX IF NOT EXISTS jp_messages_offer ON jp_messages (offer_id, at);
CREATE TABLE IF NOT EXISTS jp_agreements (
  id text PRIMARY KEY,
  offer_id text NOT NULL UNIQUE REFERENCES jp_offers(id) ON DELETE CASCADE,
  quote_id text NOT NULL REFERENCES jp_quotes(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  terms jsonb NOT NULL,
  client_accepted_at timestamptz NOT NULL,
  client_accepted_by text NOT NULL,
  contractor_confirmed_at timestamptz,
  contractor_confirmed_by text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending_contractor'
);
CREATE TABLE IF NOT EXISTS jp_invoices (
  id text PRIMARY KEY,
  number text NOT NULL UNIQUE,
  kind text NOT NULL,
  agreement_id text REFERENCES jp_agreements(id) ON DELETE CASCADE,
  issuer text NOT NULL,
  recipient text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  issue_date date NOT NULL,
  due_date date NOT NULL,
  items jsonb NOT NULL,
  subtotal bigint NOT NULL,
  tax bigint NOT NULL,
  total bigint NOT NULL,
  tax_rate integer NOT NULL,
  tax_note text NOT NULL DEFAULT '',
  remittance text NOT NULL DEFAULT '',
  invoice_reg_no text NOT NULL DEFAULT '',
  payment_reference text NOT NULL UNIQUE,
  notes text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'issued',
  payer_notice_at timestamptz,
  paid_at timestamptz,
  paid_amount bigint,
  confirmed_by text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS jp_arrangements (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  party text NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  kind text NOT NULL,
  rate_bp integer,
  fixed_yen bigint,
  scope text NOT NULL,
  written_ref text NOT NULL,
  signed_on date NOT NULL,
  approved_by text NOT NULL,
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS jp_fee_records (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL,
  party text NOT NULL,
  agreement_id text NOT NULL REFERENCES jp_agreements(id) ON DELETE CASCADE,
  arrangement_id text NOT NULL REFERENCES jp_arrangements(id),
  basis bigint NOT NULL,
  amount bigint NOT NULL,
  status text NOT NULL DEFAULT 'accrued',
  invoice_id text,
  UNIQUE (agreement_id, arrangement_id)
);
`;

/**
 * Ittsui Test (9 Dec 2026): early-access API keys (stored as SHA-256 only; the key is shown once) and product
 * feedback. New tables only, applied after the others as their own step; a failure leaves the rest of the site working.
 */
const TEST_SCHEMA = `
CREATE TABLE IF NOT EXISTS test_access (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  email text NOT NULL,
  role text NOT NULL DEFAULT '',
  company text NOT NULL DEFAULT '',
  use_case text NOT NULL DEFAULT '',
  key_hash text NOT NULL UNIQUE,
  key_hint text NOT NULL,
  consent_text text NOT NULL,
  revoked boolean NOT NULL DEFAULT false,
  calls bigint NOT NULL DEFAULT 0,
  last_used_at timestamptz
);
CREATE INDEX IF NOT EXISTS test_access_email ON test_access (lower(email));
CREATE TABLE IF NOT EXISTS test_feedback (
  id text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  useful text NOT NULL,
  task text NOT NULL DEFAULT '',
  missing text NOT NULL DEFAULT '',
  pay text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  evidence_sha256 text NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS dk_locks (
  sha256 text PRIMARY KEY,
  registered_at timestamptz NOT NULL DEFAULT now(),
  title text NOT NULL DEFAULT '',
  doc jsonb,
  source text NOT NULL DEFAULT 'page'
);-- Impact lab, "Find where it fails" (15 Dec 2026): visitors' strikes, re-simulated on the server. Only the impact's
-- three numbers and the two peak forces are kept: no address, no person.
CREATE TABLE IF NOT EXISTS lab_strikes (
  id bigserial PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  xc double precision NOT NULL,
  v0 double precision NOT NULL,
  m double precision NOT NULL,
  learned double precision NOT NULL,
  best_uniform double precision NOT NULL
);
`;

function ensureSchema(): Promise<void> {
  globalThis.ittsuiSchema ??= pool()
    .query(SCHEMA)
    .then(() =>
      pool()
        .query(JP_SCHEMA)
        .then(
          () => undefined,
          (error) => console.error("[db] Japan tables not applied:", error instanceof Error ? error.message : "unknown"),
        ),
    )
    .then(() =>
      pool()
        .query(TEST_SCHEMA)
        .then(
          () => undefined,
          (error) => console.error("[db] Ittsui Test tables not applied:", error instanceof Error ? error.message : "unknown"),
        ),
    )
    .catch((error) => {
      globalThis.ittsuiSchema = undefined;
      throw error;
    });
  return globalThis.ittsuiSchema;
}

/** One parameterised query ($1, $2...). Never build SQL from user text. */
export async function query<T extends Record<string, unknown> = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  await ensureSchema();
  return (await pool().query(text, params)).rows as T[];
}

export const newToken = (bytes = 18) => randomBytes(bytes).toString("base64url");
export const newId = () => randomBytes(6).toString("base64url").replace(/[-_]/g, "x").toLowerCase();
export const isToken = (value: string) => /^[\w-]{20,40}$/.test(value);

/** A small key/value store for the daily run (outreach start date, source cursors). */
export async function getState<T>(key: string): Promise<T | null> {
  const [row] = await query<{ value: T }>(`SELECT value FROM state WHERE key = $1`, [key]);
  return row?.value ?? null;
}
export async function setState(key: string, value: unknown): Promise<void> {
  await query(`INSERT INTO state (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = $2`, [key, JSON.stringify(value)]);
}

/**
 * A lock shared by every server instance, for work that must never run twice at once (two runs of the same cron,
 * such as a click on Run during a scheduled run). False while another holder's lock has not expired.
 */
export async function takeLock(key: string, ms: number): Promise<boolean> {
  const rows = await query(
    `INSERT INTO state (key, value) VALUES ($1, to_jsonb($2::text))
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value WHERE (state.value #>> '{}')::timestamptz < now()
     RETURNING key`,
    [key, new Date(Date.now() + ms).toISOString()],
  );
  return rows.length > 0;
}
export async function releaseLock(key: string): Promise<void> {
  await query(`DELETE FROM state WHERE key = $1`, [key]);
}
