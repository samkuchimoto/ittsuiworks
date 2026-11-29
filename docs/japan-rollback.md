# Japan platform: rollback (29 Nov 2026)

The Japan release adds code and **new tables only** (`JP_SCHEMA` in `src/lib/db.ts`: `jp_orgs`, `jp_opportunities`, `jp_offers`, `jp_quotes`, `jp_messages`, `jp_agreements`, `jp_invoices`, `jp_arrangements`, `jp_fee_records`). No existing table, column, index or row is changed. Japan submissions are ordinary rows in `inquiries` with the kinds `jp_contractor`, `jp_project` and `jp_agent`.

The code before this release ignores all of it: its pipeline lists only the US kinds (`listInquiries` keeps a row only when `isKind(row.kind)`), and nothing in it reads a `jp_*` table. A rollback therefore needs no database step.

## 1. Close the Japanese pages, keep the release (fastest)

Set `JP_SITE=off` for Production in Vercel, then redeploy. The Japanese site becomes exactly the one before 29 Nov 2026; every Japan page and route answers 404; the US site is untouched; Japan data stays in the database for later.

## 2. Roll the code back

Vercel → Deployments → the last production deployment before the merge → Promote (Instant Rollback), or `git revert -m 1 <merge commit>` on main and push. The database stays as it is and the old code runs on it unchanged.

## 3. Remove the Japan data (only on Samuel's written decision)

Not needed for a rollback. Irreversible: export first (`/admin/japan` lists every record). On the production database, in one transaction:

```sql
BEGIN;
DROP TABLE IF EXISTS jp_fee_records, jp_arrangements, jp_invoices, jp_agreements, jp_messages, jp_quotes, jp_offers, jp_opportunities, jp_orgs;
DELETE FROM inquiries WHERE kind IN ('jp_contractor', 'jp_project', 'jp_agent');
COMMIT;
```

`inquiry_files` and `inquiry_events` of those rows go with them (`ON DELETE CASCADE`). The next request of the Japan code recreates empty tables, so run this only together with step 1 or 2.

## Why previews cannot touch production

`DATABASE_URL` is set for Production and Preview in Vercel (Neon integration). `src/lib/db.ts` ignores it on a preview (`VERCEL_ENV=preview`) and uses `PREVIEW_DATABASE_URL` only; without it a preview has no database, and its forms answer with an error.
