import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  adminAddCandidateAction,
  adminAddLeadAction,
  adminCloseJobAction,
  adminDealInvoiceAction,
  adminLoginAction,
  adminLogoutAction,
  adminEventAction,
  adminEventDoneAction,
  adminListTechnicianAction,
  adminLoadPartnersAction,
  adminPartnerStatusAction,
  adminSaidYesAction,
  adminStageAction,
  adminTemplateSentAction,
  adminVacancyAction,
  importProspectsAction,
} from "@/app/actions";
import { isAdmin } from "@/lib/admin-session";
import { campaignLink } from "@/lib/attribution";
import { EMPLOYER_TEMPLATES, employerTemplatesApproved, renderEmployerEmail, vacancyUrl } from "@/lib/employer-outreach";
import { SignedEmail } from "./SignedEmail";
import { PARTNERS, confirmLink, headline, listPartners } from "@/lib/partners";
import { Card, Shell } from "@/components/Shell";
import { getDictionary } from "@/content";
import { clicksByEmployer } from "@/lib/clicks";
import { CAMPAIGNS, PRICING, SOURCING_TRADES, paymentsOn } from "@/lib/config";
import { hasDatabase, query } from "@/lib/db";
import { listJobs, marketStats } from "@/lib/market";
import { isOperator, outreachConfig, outreachStats, renderLeadOffer, renderOutreach, type Prospect } from "@/lib/outreach";
import { CHECKS, EVENT_KINDS, KIND_LABEL, RETIRED_STAGES, STAGES, eventsFor, labelFor, listInquiries, nextAction, openFollowups } from "@/lib/pipeline";
import { privatePage } from "@/lib/seo";
import { JAPAN_SHORTLIST, KIND_LABEL as DEAL_KIND_LABEL } from "@/content/deal";
import { COMMISSION, formatAddress, listDealOrders } from "@/lib/deal";
import { mercuryConfigured, payPageUrl } from "@/lib/mercury";

export const metadata: Metadata = privatePage;

/**
 * Samuel's view, at /admin (English only): numbers, switches, the pipeline, the outreach queue. Since 22 Nov 2026 it
 * asks for ADMIN_KEY once and keeps a signed 12-hour session (lib/admin-session.ts); the key is never in a URL.
 */
export default async function Admin({ params, searchParams }: PageProps<"/[lang]/admin">) {
  const { lang } = await params;
  await connection();
  if (lang !== "en" || !hasDatabase()) notFound();
  const t = getDictionary("en");
  const { imported, msg: rawMsg, deal: rawDeal, login } = await searchParams;
  if (!(await isAdmin())) return <SignIn failed={login === "failed"} />;
  const msg = typeof rawMsg === "string" ? rawMsg.slice(0, 200) : "";
  const dealMsg = typeof rawDeal === "string" ? rawDeal.slice(0, 300) : "";
  const dealOrders = await listDealOrders().catch(() => []);
  const [pipeline, followups, stats, prospects, { jobs }, sample, operator, firstContractor, employers] = await Promise.all([
    listInquiries(),
    openFollowups(),
    marketStats(),
    outreachStats(),
    listJobs({ perPage: 30 }),
    query<Prospect>(`SELECT * FROM prospects WHERE email IS NOT NULL ORDER BY status = 'ready' DESC, created_at DESC LIMIT 15`),
    query<Prospect>(
      `SELECT * FROM prospects WHERE email IS NOT NULL AND status = 'ready' AND (source = 'peeringdb' OR (source = 'osm' AND trade = 'datacenter')) ORDER BY created_at LIMIT 1`,
    ),
    query<Prospect>(
      `SELECT * FROM prospects WHERE email IS NOT NULL AND status = 'ready' AND NOT (source = 'peeringdb' OR (source = 'osm' AND trade = 'datacenter')) ORDER BY created_at LIMIT 1`,
    ),
    clicksByEmployer(30, 30),
  ]);
  const events = await eventsFor(Object.values(pipeline).flat().map((r) => r.id));
  const partners = await listPartners().catch(() => []);
  const partnerByInquiry = new Map(partners.filter((p) => p.inquiry_id).map((p) => [p.inquiry_id as string, p.id]));
  const today = new Date().toISOString().slice(0, 10);
  const cfg = outreachConfig();
  // The next contractor in line (the newest rows are often operators).
  const contractor = firstContractor[0] ?? sample.find((p) => !isOperator(p));
  const preview = contractor ? renderOutreach(contractor, 0) : null;
  // The two emails waiting for Samuel's approval, exactly as they would go out (the lead one with an example project).
  const waiting = [
    {
      label: `LEGACY lead model, locked: lead in hand (${cfg.leadOffers ? "on" : "off"}), example project, as it would have gone to ${contractor?.company}`,
      mail: contractor
        ? renderLeadOffer(contractor, {
            title: "Chiller replacement for a 4 MW data hall (example)",
            place: "Dallas, TX, United States",
            budget: "250,000 to 1 million USD",
            start: "As soon as possible",
            price: "$49",
            link: "https://ittsuiworks.com/lead/...",
          })
        : null,
    },
    { label: `LEGACY lead model, locked: operator first email (${cfg.operators ? "on" : "off"}), as it would have gone to ${operator[0]?.company}`, mail: operator[0] ? renderOutreach(operator[0], 0) : null },
  ];
  const box = "rounded-xl bg-mist px-4 py-3 text-[14.5px]";
  // Buyers by outbound campaign (22 Nov 2026): configured campaigns first, then any other campaign seen, then none.
  const buyers = [...pipeline.talent_request, ...pipeline.project];
  const seen = [...new Set(buyers.map((r) => r.attribution?.campaign).filter((c): c is string => Boolean(c)))];
  const campaignRows = [...CAMPAIGNS.map((c) => ({ id: c.id, label: c.label, link: campaignLink(c) })), ...seen.filter((id) => !CAMPAIGNS.some((c) => c.id === id)).map((id) => ({ id, label: "Not in lib/config.ts CAMPAIGNS", link: "" }))];
  const funnel = (rows: typeof buyers) => FUNNEL.map((f) => [f.label, rows.filter((r) => f.stages.includes(r.stage)).length] as const);

  return (
    <Shell lang="en" t={t}>
      <section className="mx-auto max-w-[1280px] space-y-8 px-4 py-12 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-[40px] text-navy">Ittsui Works admin</h1>
          {/* Japan commercial platform (28 Nov 2026): its own page, same session. */}
          <a href="/admin/japan" className="rounded-md px-4 py-2 text-[14px] font-semibold text-navy ring-1 ring-navy/30">
            Japan platform
          </a>
          <form action={adminLogoutAction}>
            <button className="rounded-md px-4 py-2 text-[14px] font-semibold text-navy ring-1 ring-navy/30">Sign out</button>
          </form>
        </div>
        {imported && <p className={box}>Imported: {imported} new companies.</p>}
        <Card>
          <h2 className="text-[20px] font-bold text-navy">Numbers</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Object.entries(stats).map(([k, v]) => (
              <p key={k} className={box}>
                <span className="block text-[12px] uppercase tracking-[0.12em] text-mute">{k}</span>
                <span className="text-[22px] font-bold text-navy">{v}</span>
              </p>
            ))}
          </div>
          <p className="mt-4 text-[14.5px] text-mute">
            Payments: {paymentsOn() ? "on" : `off (prices approved: ${PRICING.approved ? "yes" : "no"}, Stripe: ${process.env.STRIPE_SECRET_KEY ? "yes" : "no"})`}. Outreach sending:{" "}
            {cfg.sending ? "on" : cfg.paused ? "PAUSED in config.ts (Samuel, 16 Nov 2026: no more lead pitches)" : cfg.legacyTexts ? "LOCKED: the texts still pitch paid leads (outreach-texts.ts LEGACY_LEAD_MODEL)" : `off (OUTREACH_LIVE ${cfg.live ? "on" : "off"}, SMTP ${cfg.smtp ? "set" : "missing"}, postal address ${cfg.address ? "set" : "missing"})`}. Replies read: {cfg.imap ? "yes" : "no (no follow-ups)"}. Legacy lead-model texts: {cfg.legacyTexts ? "locked, never sent" : "unlocked"}.
            Lead in hand: {cfg.leadOffers ? "on" : "off (waits for Samuel's OK, then OUTREACH_LEAD_OFFERS=on)"}. Operators:{" "}
            {cfg.operators ? "on" : "no email until Samuel approves their text (then OUTREACH_OPERATORS=on)"}. Countries: {cfg.countries.join(", ")}.
          </p>
        </Card>

        <Card>
          <div id="deal-orders" className="scroll-mt-24" />
          <h2 className="text-[20px] font-bold text-navy">Deal orders (/deal)</h2>
          <p className="mt-2 text-[14.5px] text-mute">
            Official orders from the deal page; each is also in the pipeline below. Check the company (state registry, website, signer) before sending the 1-page agreement and the W-9. On a
            result, create the Mercury invoice here: Mercury emails the client its pay page with virtual account numbers. Mercury:{" "}
            {mercuryConfigured() ? "connected" : "not connected (MERCURY_API_TOKEN, MERCURY_DESTINATION_ACCOUNT_ID)"}. Bot check: Vercel BotID, automatic on Vercel.
          </p>
          {dealMsg && <p className={`mt-4 ${box}`}>{dealMsg}</p>}
          {dealOrders.length === 0 ? (
            <p className="mt-4 text-[14px] text-mute">No order yet.</p>
          ) : (
            <ul className="mt-6 space-y-4">
              {dealOrders.map((o) => {
                const hire = o.kind === "hire";
                const japan = o.kind === "japan";
                return (
                  <li key={o.reference} className="rounded-xl p-4 text-[14px] ring-1 ring-line">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <b className="font-mono text-[15px] text-navy">{o.reference}</b>
                      <span className="text-mute">{new Date(o.created_at).toISOString().slice(0, 16).replace("T", " ")} UTC</span>
                      <span className="font-semibold text-navy">{DEAL_KIND_LABEL[o.kind]}</span>
                      <span className="rounded bg-sky px-2 py-0.5 text-[12.5px] font-semibold text-navy">{o.status}</span>
                      {o.needs_manual_review ? (
                        <span className="rounded bg-orange/10 px-2 py-0.5 text-[12.5px] font-bold text-orange-deep">REVIEW: {o.review_reasons.join("; ")}</span>
                      ) : (
                        <span className="text-[12.5px] text-mute">no flag</span>
                      )}
                    </p>
                    <p className="mt-2">
                      <b>{o.company}</b> · {o.signer_name}, {o.signer_title} · <a href={`mailto:${o.email}`} className="underline">{o.email}</a> · {o.phone} ·{" "}
                      <a href={o.website} target="_blank" rel="noopener noreferrer" className="underline">
                        {o.website}
                      </a>
                    </p>
                    <p className="mt-1 text-mute">
                      {formatAddress(o.address)} · EIN {o.ein || "not given"} · PO {o.po_number || "not given"} · {o.scope.role}, {o.scope.place}, start {o.scope.start} · IP {o.ip} · terms{" "}
                      {o.terms_version} · client email {o.client_emailed ? "sent" : "NOT sent"}
                    </p>
                    {o.mercury_invoices.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {o.mercury_invoices.map((inv) => {
                          const url = payPageUrl(inv.slug);
                          return (
                            <li key={inv.id}>
                              Invoice <b>{inv.number}</b>: ${Number(inv.amount).toFixed(2)}, {inv.status} at creation, due {inv.dueDate} ({inv.basis})
                              {url && (
                                <>
                                  {" "}
                                  ·{" "}
                                  <a href={url} target="_blank" rel="noopener noreferrer" className="underline">
                                    pay page
                                  </a>
                                </>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {o.kind === "project_owner" ? (
                      <p className="mt-2 text-mute">Facility owner or GC: never invoiced. Invoice the trade partner&apos;s order.</p>
                    ) : japan && o.mercury_invoices.some((inv) => inv.status !== "Cancelled") ? (
                      <p className="mt-2 text-mute">Shortlist invoiced: one flat fee per order, no second invoice.</p>
                    ) : (
                      <form action={adminDealInvoiceAction} className="mt-3 flex flex-wrap items-end gap-3 border-t border-line pt-3">
                        <input type="hidden" name="reference" value={o.reference} />
                        {japan ? (
                          // The Japan shortlist is one flat fee: only the delivery date is entered.
                          <input type="hidden" name="base" value="0" />
                        ) : (
                          <label className="font-semibold text-navy">
                            {hire ? "First-year base pay (USD)" : "Paid milestone (USD)"}
                            <input name="base" required inputMode="decimal" placeholder={hire ? "85000" : "120000"} className="field mt-1 block w-40 py-2" />
                          </label>
                        )}
                        {!hire && !japan && (
                          <label className="font-semibold text-navy">
                            Rate (%)
                            <input name="rate" type="number" required min={COMMISSION.min} max={COMMISSION.max} step="0.5" defaultValue={10} className="field mt-1 block w-24 py-2" />
                          </label>
                        )}
                        <label className="font-semibold text-navy">
                          {japan ? `Shortlist of ${JAPAN_SHORTLIST.companies} delivered on` : hire ? "Hire start date" : "Milestone cleared on"}
                          <input name="date" type="date" required defaultValue={today} className="field mt-1 block py-2" />
                        </label>
                        <label className="flex items-center gap-2 pb-2.5">
                          <input type="checkbox" name="send" value="yes" defaultChecked className="size-4 accent-navy" />
                          Mercury emails it now
                        </label>
                        {!japan && o.mercury_invoices.length > 0 && (
                          <label className="flex items-center gap-2 pb-2.5">
                            <input type="checkbox" name="again" value="yes" className="size-4 accent-navy" />
                            Second hire or milestone (same date and amount)
                          </label>
                        )}
                        <button className="rounded-md bg-navy px-4 py-2.5 font-semibold text-white hover:bg-navy-deep">
                          Create Mercury invoice ({japan ? `US$${JAPAN_SHORTLIST.usd}, Net ${JAPAN_SHORTLIST.netDays}` : hire ? "25%, Net 15" : "rate, Net 7"})
                        </button>
                        {japan && <p className="basis-full text-mute">Only once {JAPAN_SHORTLIST.companies} companies have confirmed in writing and the English report is sent. Fewer: no invoice.</p>}
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card>
          <div id="campaigns" className="scroll-mt-24" />
          <h2 className="text-[20px] font-bold text-navy">Outbound campaigns</h2>
          <p className="mt-2 text-[14.5px] text-mute">
            Where to prospect first, not a limit on where we work: every trade, the US and Japan stay open on the site. Each link opens the request form with the trade and place chosen and records the campaign on the lead. Use
            utm_source to say where you posted it (email, linkedin, phone, referral). Buyers you add by hand count here when you pick their campaign. New market or trade: add a row to CAMPAIGNS in lib/config.ts.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-[14px]">
              <thead className="text-[12px] uppercase tracking-[0.1em] text-mute">
                <tr>
                  <th className="py-2 pr-3">Campaign</th>
                  {FUNNEL.map((f) => (
                    <th key={f.label} className="px-2 py-2 text-right">
                      {f.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {[...campaignRows, { id: "", label: "No campaign (direct, search, before 22 Nov)", link: "" }].map((c) => (
                  <tr key={c.id || "none"}>
                    <td className="py-2 pr-3 align-top">
                      <b className="font-mono text-navy">{c.id || "(none)"}</b> <span className="text-mute">{c.label}</span>
                      {c.link && <input readOnly value={c.link} aria-label={`Link for ${c.id}`} className="field mt-1 block w-full py-1.5 font-mono text-[12px]" />}
                    </td>
                    {funnel(buyers.filter((r) => (r.attribution?.campaign ?? "") === c.id)).map(([label, n]) => (
                      <td key={label} className="px-2 py-2 text-right align-top font-semibold text-navy">
                        {n}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <div id="pipeline" className="scroll-mt-24" />
          <h2 className="text-[20px] font-bold text-navy">Sales and sourcing pipeline</h2>
          <p className="mt-2 text-[14.5px] text-mute">
            Every request, project and application from the site, plus buyers you found yourself and Indeed candidates, both added below. Employers move New Lead, Contacted, Qualified Vacancy, Terms Discussion, Signed Agreement, Authorized Candidate Introduction, Interview, Hire, Invoice: Signed Agreement and later need the signed agreement ticked, an introduction needs each candidate&apos;s own yes, and Hire and Invoice need the hire confirmed in writing. Projects move New Lead, Contacted, Qualified, Proposal, Provider Matching, Agreement, In Progress, Completed, Repeat Customer; Agreement and later need the signed agreement and the partner&apos;s license and insurance. Applicants move Application Received, Qualification Pending, Verification In Progress, Verified, Available for Matching; Verified and Available need the checks ticked. Nobody is introduced and nothing is charged from here.
          </p>
          {msg && <p className={`mt-4 ${box}`}>{msg}</p>}

          <div className="mt-6 rounded-xl bg-sky p-4">
            <h3 className="text-[15px] font-bold text-navy">Follow-ups due ({followups.length})</h3>
            {followups.length === 0 ? (
              <p className="mt-2 text-[14px] text-mute">None open. Add one with &quot;Log activity&quot; and the kind Follow-up.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line text-[14px]">
                {followups.map((e) => (
                  <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                    <span>
                      <b className={e.due && e.due <= today ? "text-orange-deep" : "text-navy"}>{e.due ?? "no date"}</b> · <a href={`#lead-${e.inquiry_id}`} className="font-semibold underline">{e.who}</a> · {e.text}
                      {e.owner ? ` · ${e.owner}` : ""}
                    </span>
                    <form action={adminEventDoneAction}>
                      <input type="hidden" name="event" value={e.id} />
                      <button className="rounded-md px-3 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-navy/30">Mark done</button>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {(["talent_request", "project", "technician", "partner"] as const).map((kind) => {
            const rows = pipeline[kind];
            return (
              <div key={kind} className="mt-8">
                <h3 className="text-[16px] font-bold text-navy">
                  {KIND_LABEL[kind]}: {rows.length}
                  <span className="ml-2 text-[13px] font-normal text-mute">
                    {STAGES[kind]
                      .map((s) => [labelFor(kind, s), rows.filter((r) => r.stage === s).length] as const)
                      .filter(([, n]) => n > 0)
                      .map(([label, n]) => `${label} ${n}`)
                      .join(" · ")}
                  </span>
                </h3>
                {rows.length === 0 ? (
                  <p className={`mt-3 ${box}`}>None yet.</p>
                ) : (
                  <ul className="mt-3 space-y-4">
                    {rows.map((r) => (
                      <li key={r.id} id={`lead-${r.id}`} className="scroll-mt-24 rounded-xl bg-mist p-4 text-[14px]">
                        <p className="flex flex-wrap justify-between gap-2">
                          <b className="text-navy">
                            {r.company ? `${r.company} · ` : ""}
                            {r.name} <span className="font-normal text-mute">({r.id.toUpperCase()})</span>
                          </b>
                          <span className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-orange">{labelFor(kind, r.stage)}</span>
                        </p>
                        <p className="mt-1 text-mute">
                          {r.email ? (
                            <a href={`mailto:${r.email}`} className="underline">
                              {r.email}
                            </a>
                          ) : (
                            "no email"
                          )}
                          {r.phone ? ` · ${r.phone}` : ""} · {r.place}, {r.country} · {r.trades.join(", ")} · {r.source} · {new Date(r.created_at).toISOString().slice(0, 10)}
                        </p>
                        {(r.attribution?.campaign || r.attribution?.source || r.attribution?.referrer) && (
                          <p className="mt-1 text-[13px] text-navy">
                            Campaign <b className="font-mono">{r.attribution.campaign ?? "none"}</b>
                            {r.attribution.source ? ` · via ${[r.attribution.source, r.attribution.medium].filter(Boolean).join(" / ")}` : ""}
                            {r.attribution.referrer ? ` · came from ${r.attribution.referrer}` : ""}
                          </p>
                        )}
                        <NextStep next={nextAction(r, events[r.id] ?? [], today)} />
                        <dl className="mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-[220px_1fr]">
                          {Object.entries(r.data).map(([k, v]) => (
                            <div key={k} className="contents">
                              <dt className="text-mute">{k}</dt>
                              <dd className="whitespace-pre-wrap">{v || "-"}</dd>
                            </div>
                          ))}
                        </dl>
                        {r.consent_at && (
                          <p className="mt-2 text-[13px] text-mute">
                            Consent {new Date(r.consent_at).toISOString().slice(0, 10)}: {r.consent_text}
                          </p>
                        )}
                        {(r.files ?? []).map((file) => (
                          <a key={file.id} href={`/api/admin/file/${file.id}`} className="mr-4 mt-2 inline-block font-semibold text-navy underline">
                            Download {file.name} ({Math.round(file.size / 1024)} KB)
                          </a>
                        ))}
                        {Object.keys(r.checks).length > 0 && <p className="mt-2 text-[13px] text-navy">Checked: {Object.entries(r.checks).map(([k, v]) => `${k} (${v})`).join(" · ")}</p>}
                        {r.notes && <p className="mt-2 whitespace-pre-wrap text-[13px] text-mute">{r.notes}</p>}

                        {(events[r.id] ?? []).length > 0 && (
                          <ul className="mt-3 space-y-1 border-l-2 border-navy/20 pl-3 text-[13px]">
                            {(events[r.id] ?? []).map((e) => (
                              <li key={e.id} className={e.kind === "followup" && e.done ? "text-mute line-through" : ""}>
                                <span className="text-mute">{new Date(e.at).toISOString().slice(0, 16).replace("T", " ")}</span> <b className="uppercase">{e.kind}</b>
                                {e.amount ? ` · ${e.amount}` : ""}
                                {e.due ? ` · due ${e.due}` : ""}
                                {e.owner ? ` · ${e.owner}` : ""} · {e.text}
                              </li>
                            ))}
                          </ul>
                        )}

                        <form action={adminStageAction} className="mt-3 flex flex-wrap items-end gap-3 border-t border-line pt-3">
                          <input type="hidden" name="id" value={r.id} />
                          <select name="stage" defaultValue={r.stage} className="field w-auto py-2 text-[14px]">
                            {STAGES[kind]
                              .filter((s) => s === r.stage || !(RETIRED_STAGES[kind] ?? []).includes(s))
                              .map((s) => (
                              <option key={s} value={s}>
                                {labelFor(kind, s)}
                              </option>
                            ))}
                          </select>
                          {CHECKS[kind].map((c) => (
                            <label key={c.key} className="flex max-w-[22rem] items-start gap-2 text-[13px]">
                              <input type="checkbox" name="checks" value={c.key} defaultChecked={Boolean(r.checks[c.key])} className="mt-0.5 accent-navy" />
                              {c.label}
                            </label>
                          ))}
                          {kind === "talent_request" && (
                            <textarea
                              name="candidates"
                              rows={2}
                              maxLength={3000}
                              placeholder={"Candidates introduced, one per line: ID | how and when they said yes to this employer\ne.g. AB12CD34 | phone call 22 Nov, 14:05, with Pat"}
                              className="field min-w-[22rem] py-2 text-[14px]"
                            />
                          )}
                          <input name="note" maxLength={500} placeholder="Note (lookup URL, who confirmed...)" className="field min-w-[14rem] flex-1 py-2 text-[14px]" />
                          <button className="rounded-md bg-navy px-4 py-2 text-[14px] font-semibold text-white">Save stage</button>
                        </form>

                        <form action={adminEventAction} className="mt-2 flex flex-wrap items-end gap-2">
                          <input type="hidden" name="id" value={r.id} />
                          <select name="kind" defaultValue="call" className="field w-auto py-2 text-[14px]" aria-label="Activity">
                            {EVENT_KINDS.map((k) => (
                              <option key={k} value={k}>
                                {{ call: "Call", email: "Email", meeting: "Meeting", note: "Note", followup: "Follow-up", proposal: "Proposal" }[k]}
                              </option>
                            ))}
                          </select>
                          <input name="text" required maxLength={2000} placeholder="What was said, decided or sent" className="field min-w-[16rem] flex-1 py-2 text-[14px]" />
                          <input name="due" type="date" className="field w-auto py-2 text-[14px]" aria-label="Due date (follow-up)" />
                          <input name="owner" maxLength={60} placeholder="Owner" className="field w-[8rem] py-2 text-[14px]" />
                          <input name="amount" inputMode="decimal" maxLength={14} placeholder="Amount (USD)" className="field w-[9rem] py-2 text-[14px]" />
                          <button className="rounded-md px-4 py-2 text-[14px] font-semibold text-navy ring-1 ring-navy/30">Log activity</button>
                        </form>
                        {kind === "talent_request" && r.stage !== "lost" && <EmployerEmails r={r} />}
                        {kind === "technician" && !r.consent_at && r.source === "indeed-resume" && (
                          <form action={adminSaidYesAction} className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-orange/10 p-2">
                            <input type="hidden" name="id" value={r.id} />
                            <span className="text-[13px] text-navy">Replied YES in Indeed on</span>
                            <input name="day" type="date" defaultValue={today} className="field w-auto py-1.5 text-[13px]" aria-label="Day they said yes" />
                            <button className="rounded-md bg-orange px-4 py-2 text-[13px] font-semibold text-white">Said YES: list them</button>
                          </form>
                        )}
                        {kind === "technician" &&
                          r.consent_at &&
                          (partnerByInquiry.has(r.id) ? (
                            <p className="mt-2 text-[13px] text-navy">
                              Technician profile: <a href="#technicians" className="font-semibold underline">{partnerByInquiry.get(r.id)}</a>
                            </p>
                          ) : (
                            <form action={adminListTechnicianAction} className="mt-2">
                              <input type="hidden" name="id" value={r.id} />
                              <button className="rounded-md px-4 py-2 text-[13px] font-semibold text-navy ring-1 ring-navy/30">List anonymously in the technician directory</button>
                            </form>
                          ))}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}

          <form action={adminAddLeadAction} className="mt-10 grid gap-3 rounded-xl bg-mist p-5 sm:grid-cols-2">
            <p className="text-[15px] font-bold text-navy sm:col-span-2">Add a buyer you found yourself: a call, an email reply, an event (lands at New Lead; nobody is emailed)</p>
            <select name="kind" required defaultValue="talent_request" className="field" aria-label="Kind">
              <option value="talent_request">Technician request (US hires only)</option>
              <option value="project">Commercial project (US or Japan)</option>
            </select>
            <select name="trade" required defaultValue="" className="field" aria-label="Trade">
              <option value="" disabled>
                Trade
              </option>
              {SOURCING_TRADES.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <select name="campaign" defaultValue="" className="field sm:col-span-2" aria-label="Campaign">
              <option value="">No campaign</option>
              {CAMPAIGNS.map((c) => (
                <option key={c.id} value={c.id}>
                  Campaign: {c.label}
                </option>
              ))}
            </select>
            <input name="company" required maxLength={120} placeholder="Company" className="field" />
            <input name="name" required maxLength={100} placeholder="Contact name" className="field" />
            <input name="role" maxLength={100} placeholder="Their role (e.g. Facilities manager)" className="field" />
            <input name="email" type="email" maxLength={120} placeholder="Business email (if given)" className="field" />
            <input name="phone" maxLength={40} placeholder="Business phone" className="field" />
            <input name="place" maxLength={120} placeholder="Site city, state (e.g. Houston, TX)" className="field" />
            <select name="country" defaultValue="US" className="field" aria-label="Country">
              <option value="US">United States</option>
              <option value="JP">Japan (projects only)</option>
            </select>
            <input name="found" maxLength={300} placeholder="Found via (e.g. careers page: 6 technician roles in Houston)" className="field" />
            <input name="need" maxLength={600} placeholder="What they told us they need" className="field sm:col-span-2" />
            <label className="flex items-center gap-2 text-[14px]">
              First follow-up <input name="followup" type="date" className="field w-auto py-2" />
            </label>
            <input name="next" maxLength={300} placeholder="Follow-up: what to do" className="field" />
            <input name="owner" maxLength={60} placeholder="Owner" className="field" />
            <button className="rounded-md bg-navy px-5 py-3 text-[15px] font-semibold text-white sm:col-span-2 sm:justify-self-start">Add at New Lead</button>
          </form>

          <form action={adminAddCandidateAction} className="mt-10 grid gap-3 rounded-xl bg-sky p-5 sm:grid-cols-2">
            <p className="text-[15px] font-bold text-navy sm:col-span-2">Add an Indeed candidate who said yes to question 3 (lands at Qualification Pending; no email is sent to them)</p>
            <input name="name" required placeholder="Full name" className="field" />
            <input name="email" type="email" required placeholder="Email they gave" className="field" />
            <input name="phone" placeholder="Phone they gave" className="field" />
            <input name="place" placeholder="City, state (e.g. Miami, FL)" className="field" />
            <select name="trade" required defaultValue="" className="field">
              <option value="" disabled>
                Trade
              </option>
              {SOURCING_TRADES.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <input name="post" placeholder="Indeed post (e.g. Miami HVAC)" className="field" />
            <input name="licenses" placeholder="Q1: licenses and certifications" className="field sm:col-span-2" />
            <input name="license_no" placeholder="License number for verification" className="field" />
            <input name="years" placeholder="Q1: years commercial / residential" className="field" />
            <input name="rate" placeholder="Q2: target rate" className="field" />
            <input name="available" placeholder="Q2: earliest availability" className="field" />
            <label className="flex items-center gap-2 text-[14px]">
              Day they said yes <input name="consent_day" type="date" required className="field w-auto py-2" />
            </label>
            <label className="flex items-start gap-2 text-[14px]">
              <input type="checkbox" name="consent_yes" value="yes" required className="mt-1 accent-navy" />
              They replied yes to question 3 (consent to be presented) in Indeed messages.
            </label>
            <button className="rounded-md bg-navy px-5 py-3 text-[15px] font-semibold text-white sm:col-span-2 sm:justify-self-start">Add at Qualification Pending</button>
          </form>
        </Card>

        <Card>
          <div id="technicians" className="scroll-mt-24" />
          <h2 className="text-[20px] font-bold text-navy">Technician profiles (public directory)</h2>
          <p className="mt-2 text-[14.5px] text-mute">
            Anonymous cards at <a href="/technicians" className="underline">/technicians</a>. An invited profile holds no name or contact and is not public: send its owner the
            confirm link by hand (Indeed Messages). It becomes active only when they confirm with their own details, which land in the pipeline as a technician
            application with consent. Active {partners.filter((p) => p.status === "active").length} · invited {partners.filter((p) => p.status === "invited").length} · hidden{" "}
            {partners.filter((p) => p.status === "hidden").length} · requests {partners.reduce((n, p) => n + p.requests, 0)}.
          </p>
          {msg && <p className={`mt-4 ${box}`}>{msg}</p>}
          <div className="mt-4 rounded-xl bg-sky p-4 text-[13.5px]">
            <p className="font-bold text-navy">Email to a technician when a client asks for them: {PARTNERS.notify ? "ON" : "OFF until Samuel approves these words"}</p>
            <p className="mt-2 font-semibold">Subject: {PARTNERS.mail.subject}</p>
            <pre className="mt-1 whitespace-pre-wrap font-sans">{PARTNERS.mail.lines.join("\n")}</pre>
          </div>
          {partners.length === 0 ? (
            <p className={`mt-4 ${box}`}>No profiles yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-[13.5px]">
                <thead className="text-mute">
                  <tr>
                    <th className="py-2 pr-3">ID</th>
                    <th className="py-2 pr-3">Profile</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Requests</th>
                    <th className="py-2 pr-3">Confirm link / pipeline</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {partners.map((p) => (
                    <tr key={p.id} className="align-top">
                      <td className="py-2 pr-3 font-mono font-semibold">{p.id}</td>
                      <td className="py-2 pr-3">
                        {headline(p)}
                        {p.certs ? <span className="block text-mute">{p.certs}</span> : null}
                      </td>
                      <td className="py-2 pr-3 font-semibold uppercase">{p.status}</td>
                      <td className="py-2 pr-3">{p.requests}</td>
                      <td className="py-2 pr-3">
                        {p.status === "invited" && p.token ? (
                          <input readOnly value={confirmLink(p.token)} aria-label={`Confirm link for ${p.id}`} className="field w-[22rem] py-1.5 font-mono text-[12px]" />
                        ) : p.inquiry_id ? (
                          <a href={`#lead-${p.inquiry_id}`} className="underline">
                            {p.inquiry_id.toUpperCase()}
                          </a>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="py-2">
                        {p.status !== "invited" && (
                          <form action={adminPartnerStatusAction}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="status" value={p.status === "active" ? "hidden" : "active"} />
                            <button className="rounded-md px-3 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-navy/30">{p.status === "active" ? "Hide" : "List again"}</button>
                          </form>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <form action={adminLoadPartnersAction} className="mt-6 grid gap-3">
            <label htmlFor="partners-csv" className="text-[14px] font-semibold text-navy">
              Load invited profiles: paste partners-public-preview.csv (Partner ID, Headline, Trade, City, State, Certifications). Other columns are ignored, so no name or
              contact is stored.
            </label>
            <textarea id="partners-csv" name="csv" rows={4} className="field font-mono text-[12px]" />
            <button className="justify-self-start rounded-md bg-navy px-5 py-2.5 text-[14px] font-semibold text-white">Load invited profiles</button>
          </form>
        </Card>

        <Card>
          <h2 className="text-[20px] font-bold text-navy">Outreach queue</h2>
          <p className="mt-2 text-[14.5px] text-mute">{Object.entries(prospects).map(([k, v]) => `${k}: ${v}`).join(" · ") || "Empty: the daily run fills it."}</p>
          {preview && (
            <div className="mt-5">
              <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-orange">LEGACY lead model, locked: first email, as it would have gone to {contractor?.company}</p>
              <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-sky p-4 text-[14px] leading-relaxed">{`Subject: ${preview.subject}\n\n${preview.text}`}</pre>
            </div>
          )}
          {waiting.map(
            (w) =>
              w.mail && (
                <div key={w.label} className="mt-5">
                  <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-orange">{w.label}</p>
                  <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-sky p-4 text-[14px] leading-relaxed">{`Subject: ${w.mail.subject}\n\n${w.mail.text}`}</pre>
                </div>
              ),
          )}
          <ul className="mt-5 divide-y divide-line text-[14px]">
            {sample.map((p) => (
              <li key={p.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span>
                  <b>{p.company}</b> · {p.email} · {p.country} · {p.trade}
                </span>
                <span className="text-mute">
                  {p.status} (step {p.step}) · {p.source}
                </span>
              </li>
            ))}
          </ul>
          <form action={importProspectsAction} className="mt-6 space-y-3">
            <label className="block text-[14px] font-semibold text-navy" htmlFor="csv">
              Import companies (one per line: company, email, website, country, trade). Only business addresses the company publishes itself.
            </label>
            <textarea id="csv" name="csv" rows={5} className="field font-mono text-[13px]" placeholder="Acme Mechanical, info@acmemech.com, acmemech.com, US, hvac" />
            <button className="rounded-md bg-navy px-5 py-3 text-[15px] font-semibold text-white">Import</button>
          </form>
        </Card>

        <Card>
          <h2 className="text-[20px] font-bold text-navy">Apply clicks by employer (30 days)</h2>
          <p className="mt-2 text-[14.5px] text-mute">
            Technicians sent to the employer&apos;s own page, tagged with Ittsui Works as the source (utm_source=ittsuiworks; on Lever boards the application is marked &quot;Ittsui Works&quot;). Crawlers and link checkers are not counted.
          </p>
          {employers.length ? (
            <ul className="mt-4 divide-y divide-line text-[14.5px]">
              {employers.map((e) => (
                <li key={e.company} className="flex justify-between gap-3 py-2">
                  <b>{e.company}</b>
                  <span className="text-mute">
                    {`${e.clicks} ${e.clicks === 1 ? "click" : "clicks"} · ${e.jobs} ${e.jobs === 1 ? "job" : "jobs"}`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={`mt-4 ${box}`}>None yet.</p>
          )}
        </Card>

        <Card>
          <h2 className="text-[20px] font-bold text-navy">Live jobs</h2>
          <ul className="mt-4 divide-y divide-line text-[14.5px]">
            {jobs.map((job) => (
              <li key={job.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <a href={`/jobs/${job.id}`} className="font-semibold text-navy underline underline-offset-4">
                  {job.title}
                </a>
                <span className="text-mute">
                  {job.company_name} · {job.city}, {job.country} · {job.applications} applications
                </span>
                <form action={adminCloseJobAction}>
                  <input type="hidden" name="job" value={job.id} />
                  <button className="rounded-md px-3 py-1.5 text-[13.5px] font-semibold text-orange-deep ring-1 ring-orange/40">Remove</button>
                </form>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </Shell>
  );
}

/** The campaign table's columns: buyer stages grouped into the steps that matter (employers and projects). */
const FUNNEL = [
  { label: "New / contacted", stages: ["received", "contacted", "review"] },
  { label: "Qualified / terms", stages: ["qualifying", "proposal", "matching"] },
  { label: "Signed", stages: ["agreement", "introduced", "interview", "in_progress", "engaged"] },
  { label: "Hired / done", stages: ["hired", "invoiced", "completed", "repeat"] },
  { label: "Lost", stages: ["lost", "closed"] },
];

/** The next action on an employer lead, and what needs attention (lib/pipeline.ts nextAction). */
function NextStep({ next }: { next: { text: string; warn: string } | null }) {
  if (!next) return null;
  return (
    <div className="mt-2 rounded-lg bg-white px-3 py-2 ring-1 ring-navy/15">
      <p className="text-[13.5px] text-navy">
        <b>Next:</b> {next.text}
      </p>
      {next.warn && <p className="mt-1 text-[13px] font-semibold text-orange-deep">{next.warn}</p>}
    </div>
  );
}

type EmployerRow = Awaited<ReturnType<typeof listInquiries>>["talent_request"][number];

/**
 * Vacancy check and the three employer emails (lib/employer-outreach.ts). Nothing is sent from here: the person signs
 * it with their own name, sends it from their own mailbox, then logs it with who approved it. Until Samuel approves
 * the words they are drafts only.
 */
function EmployerEmails({ r }: { r: EmployerRow }) {
  const approved = employerTemplatesApproved();
  const url = vacancyUrl(r.checks);
  const vacancyForm = (
    <form action={adminVacancyAction} className="mt-2 flex flex-wrap items-end gap-2">
      <input type="hidden" name="id" value={r.id} />
      <input name="role" required maxLength={80} defaultValue={r.data.Role ?? ""} placeholder="Role title as posted" className="field w-[16rem] py-2 text-[14px]" />
      <input name="url" required type="url" maxLength={300} placeholder="Link to the vacancy (careers page or job post)" className="field min-w-[16rem] flex-1 py-2 text-[14px]" />
      <input name="owner" maxLength={60} placeholder="Who checked" className="field w-[8rem] py-2 text-[14px]" />
      <button className="rounded-md px-4 py-2 text-[14px] font-semibold text-navy ring-1 ring-navy/30">Record posting</button>
    </form>
  );
  return (
    <div className="mt-3 rounded-lg border border-line bg-white p-3 text-[13.5px]">
      <p className="font-bold text-navy">Employer emails (sent by hand only)</p>
      {url ? (
        <>
          <p className="mt-1 text-mute">
            Vacancy posting seen {r.checks.vacancy?.slice(0, 10)} (shows the role exists, not its budget):{" "}
            <a href={url} target="_blank" rel="noopener noreferrer" className="underline">
              {url}
            </a>
          </p>
          <details className="mt-1">
            <summary className="cursor-pointer text-mute">Change the posting</summary>
            {vacancyForm}
          </details>
        </>
      ) : (
        <>
          <p className="mt-1 text-mute">
            Before any email: find the role on the employer&apos;s careers page or a job post and paste its link. A posting shows the role exists, not that it has an approved
            budget: confirm that with the hiring manager before Qualified Vacancy.
          </p>
          {vacancyForm}
        </>
      )}
      {url &&
        (Object.keys(EMPLOYER_TEMPLATES) as (keyof typeof EMPLOYER_TEMPLATES)[]).map((id) => {
          const mail = renderEmployerEmail(id, r);
          return (
            <details key={id} className="mt-3 rounded-md bg-mist p-3">
              <summary className="cursor-pointer font-semibold text-navy">
                {EMPLOYER_TEMPLATES[id].label}
                {!approved && <span className="ml-2 rounded bg-orange/10 px-2 py-0.5 text-[12px] font-bold text-orange-deep">DRAFT: waits for Samuel&apos;s approval</span>}
              </summary>
              {"missing" in mail ? (
                <p className="mt-2 font-semibold text-orange-deep">{mail.missing}</p>
              ) : (
                <>
                  <p className="mt-2 text-mute">{EMPLOYER_TEMPLATES[id].note}</p>
                  <SignedEmail to={r.email} subject={mail.subject} text={mail.text} canSend={approved}>
                      <form action={adminTemplateSentAction} className="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="template" value={id} />
                        <input name="approver" required maxLength={60} placeholder="Approved by" className="field w-[9rem] py-2 text-[14px]" />
                        <input name="owner" maxLength={60} placeholder="Sent by" className="field w-[8rem] py-2 text-[14px]" />
                        <label className="flex items-center gap-2 pb-2">
                          <input type="checkbox" name="sent" value="yes" required className="accent-navy" />I read it and sent it myself
                        </label>
                        <button className="rounded-md px-4 py-2 font-semibold text-navy ring-1 ring-navy/30">Log as sent</button>
                      </form>
                  </SignedEmail>
                  {!approved && <p className="mt-2 text-mute">Not for sending yet. Once Samuel approves these words, EMPLOYER_TEMPLATES=approved in Vercel opens the mail button and the log.</p>}
                </>
              )}
            </details>
          );
        })}
    </div>
  );
}

/** The sign-in form: the key is typed here once, posted to a server action, and never put in a URL. */
function SignIn({ failed }: { failed: boolean }) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-[420px] flex-col justify-center px-4 py-16">
      <h1 className="font-display text-[32px] text-navy">Ittsui Works admin</h1>
      <form action={adminLoginAction} className="mt-6 space-y-3">
        <label htmlFor="admin-password" className="block text-[14px] font-semibold text-navy">
          Admin key
        </label>
        <input id="admin-password" name="password" type="password" required autoComplete="current-password" className="field" />
        {failed && <p className="text-[14px] font-semibold text-orange-deep">Not signed in. Check the key, or wait 10 minutes after 5 tries.</p>}
        <button className="rounded-md bg-navy px-5 py-3 text-[15px] font-semibold text-white">Sign in</button>
      </form>
    </main>
  );
}
