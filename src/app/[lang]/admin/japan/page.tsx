import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { jpArrangementAction, jpArrangementEndAction, jpAssistAction, jpCheckAction, jpFeeInvoiceAction, jpFeeMarkAction, jpOfferAction, jpStageAction, jpAdminMessageAction } from "@/app/actions-jp";
import { Card, Shell } from "@/components/Shell";
import { getDictionary } from "@/content";
import { isAdmin } from "@/lib/admin-session";
import { hasDatabase } from "@/lib/db";
import { JP_REVIEW } from "@/lib/jp/copy";
import { CAPABILITIES, CONTRACT_FORMS, LICENCES, LICENCE_KEYS, SITE_TYPES, SIZE_BANDS, TIMINGS, capLabel, isCapability, prefName } from "@/lib/jp/data";
import { JP_AUTO_OFFERS, JP_REGULATED, feeInvoicing, jpAiDailyLimit, jpAiOn, jpMatchingOn, jpSiteOn, lineOn } from "@/lib/jp/flags";
import { aiCallsToday } from "@/lib/jp/ai";
import { adminOverview, matchesFor, orgAddress, placeOf, type Opportunity, type Org } from "@/lib/jp/platform";
import { isWebmail, licenceCheckKey, yen } from "@/lib/jp/rules";
import { mailConfigured } from "@/lib/mail";
import { CHECKS, JP_REFERRED_CHECK, STAGES, labelFor, type Inquiry } from "@/lib/pipeline";
import { privatePage } from "@/lib/seo";

export const metadata: Metadata = privatePage;

const box = "rounded-xl bg-mist px-4 py-3 text-[14px]";
const btn = "rounded-md bg-navy px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-navy-deep";
const btnLight = "rounded-md px-3 py-1.5 text-[13px] font-semibold text-navy ring-1 ring-navy/30 hover:bg-sky";
const day = (d: Date | string | null) => (d ? new Date(d).toISOString().slice(0, 10) : "");

/**
 * Samuel's view of the Japan platform (28 Nov 2026), at /admin/japan: switches, the texts awaiting legal review,
 * projects (review, open, match, offer), businesses and partners (checks, licences), quotes, agreements, invoices,
 * written arrangements and fee records. Same admin session as /admin.
 */
export default async function AdminJapan({ params, searchParams }: PageProps<"/[lang]/admin/japan">) {
  const { lang } = await params;
  await connection();
  if (lang !== "en" || !hasDatabase()) notFound();
  if (!(await isAdmin())) redirect("/admin");
  const { msg } = await searchParams;
  const t = getDictionary("en");
  const d = await adminOverview();
  const fees = feeInvoicing();
  const contractors = d.orgs.filter((o) => o.kind === "jp_contractor");
  const agents = d.orgs.filter((o) => o.kind === "jp_agent");
  const aiToday = await aiCallsToday();
  const matches = Object.fromEntries(await Promise.all(d.projects.filter((p) => ["reviewing", "received", "open"].includes(p.stage)).map(async (p) => [p.id, await matchesFor(p.id)] as const)));

  return (
    <Shell lang="en" t={t}>
      <section className="mx-auto max-w-[1280px] space-y-8 px-4 py-12 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-[40px] text-navy">Japan platform admin</h1>
          <a href="/admin" className={btnLight}>
            Back to /admin
          </a>
        </div>
        {typeof msg === "string" && <p className={`${box} font-semibold text-navy`}>{msg.slice(0, 400)}</p>}

        <Card>
          <h2 className="text-[20px] font-bold text-navy">Switches</h2>
          <ul className="mt-4 grid gap-2 text-[14px] sm:grid-cols-2">
            <Flag on={jpSiteOn()} label="Public acquisition (on; JP_SITE=off to close): Japanese home, consult, business and partner forms (incl. overseas), dashboards" />
            <Flag on={jpMatchingOn()} label="Transactions (JP_MATCHING=on, after the legal review): offers, quotes, agreements, invoices, payment records, public board" />
            <Flag on={mailConfigured()} label="Email (Resend) configured" />
            <Flag on={jpAiOn()} label={`AI assistance (JP_AI=on + ANTHROPIC_API_KEY; billed per click): ${aiToday} of ${jpAiDailyLimit()} calls today (JP_AI_DAILY_LIMIT)`} />
            <Flag on={lineOn()} label="LINE notifications (LINE_CHANNEL_SECRET + LINE_CHANNEL_ACCESS_TOKEN)" />
            <Flag on={fees.on} label={`Kuchimoto fee invoicing${fees.on ? "" : ` (missing: ${fees.missing.join(", ")})`}`} />
            <Flag on={false} label={`Auto-offers on Open: up to ${JP_AUTO_OFFERS} eligible businesses (with transactions on)`} neutral />
            <Flag on={JP_REGULATED.employmentPlacement} label="Employment placement in Japan (code constant, off: no MHLW licence)" />
            <Flag on={JP_REGULATED.workerDispatch} label="Worker dispatch in Japan (code constant, off: no licence; construction dispatch prohibited)" />
            <Flag on={JP_REGULATED.recruitmentInformation} label="Japanese job-seeker data (JAPAN_SEEKER_DATA, off: MHLW notification not filed)" />
            <Flag on={JP_REGULATED.thirdPartyPaymentCollection} label="Collecting client money for contractors (never built)" />
          </ul>
        </Card>

        <Card>
          <h2 className="text-[20px] font-bold text-navy">Texts for professional review before activation</h2>
          <ul className="mt-3 space-y-1.5 text-[14px]">
            {JP_REVIEW.map((r) => (
              <li key={r.where}>
                <b className="text-navy">{r.where}</b>: {r.what}
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h2 className="text-[20px] font-bold text-navy">Projects ({d.projects.length})</h2>
          <div className="mt-4 space-y-6">
            {d.projects.map((p) => (
              <ProjectAdmin key={p.id} p={p} d={d} matches={matches[p.id] ?? []} />
            ))}
            {!d.projects.length && <p className={box}>None yet.</p>}
          </div>
        </Card>

        <Card>
          <h2 className="text-[20px] font-bold text-navy">Businesses ({contractors.length})</h2>
          <div className="mt-4 space-y-6">
            {contractors.map((c) => (
              <OrgAdmin key={c.id} o={c} />
            ))}
            {!contractors.length && <p className={box}>None yet.</p>}
          </div>
        </Card>

        <Card>
          <h2 className="text-[20px] font-bold text-navy">Referral and agency partners ({agents.length})</h2>
          <div className="mt-4 space-y-6">
            {agents.map((c) => (
              <OrgAdmin key={c.id} o={c} />
            ))}
            {!agents.length && <p className={box}>None yet.</p>}
          </div>
        </Card>

        <Card>
          <h2 id="jp-money" className="scroll-mt-24 text-[20px] font-bold text-navy">
            Written arrangements, fee records, invoices
          </h2>
          <p className="mt-2 text-[14px] text-mute">A fee record exists only where a written arrangement does. Fee invoices from Kuchimoto LLC stay off until JP_FEE_INVOICING, JP_KUCHIMOTO_REMITTANCE and JP_FEE_TAX_MODE are set.</p>
          <h3 className="mt-5 text-[16px] font-bold text-navy">Arrangements</h3>
          <ul className="mt-2 space-y-2 text-[14px]">
            {d.arrangements.map((a) => (
              <li key={a.id} className={box}>
                {a.company} · {a.kind} · {a.rate_bp !== null ? `${a.rate_bp / 100}%` : yen(a.fixed_yen)} · {a.scope} · {a.written_ref} signed {a.signed_on} · approved by {a.approved_by} · {a.active ? "active" : "ended"}
                {a.active && (
                  <form action={jpArrangementEndAction} className="mt-2">
                    <input type="hidden" name="id" value={a.id} />
                    <button className={btnLight}>End this arrangement</button>
                  </form>
                )}
              </li>
            ))}
            {!d.arrangements.length && <li className={box}>None. No fee is recorded for anyone.</li>}
          </ul>
          <form action={jpArrangementAction} className="mt-4 grid gap-3 rounded-xl bg-sky p-4 sm:grid-cols-3">
            <p className="text-[14px] font-semibold text-navy sm:col-span-3">Record a signed arrangement (Samuel&apos;s approval required)</p>
            <select name="party" required className="field" defaultValue="">
              <option value="" disabled>
                Party
              </option>
              {d.orgs.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.company} ({o.kind === "jp_agent" ? "partner" : "business"})
                </option>
              ))}
            </select>
            <select name="kind" required className="field" defaultValue="referral_share">
              <option value="referral_share">Referral share (Kuchimoto pays a partner)</option>
              <option value="platform_fee">Platform fee (a business pays Kuchimoto)</option>
            </select>
            <input name="rate_percent" placeholder="Rate % of agreed subtotal (or fixed below)" className="field" />
            <input name="fixed_yen" placeholder="Fixed yen per agreement" className="field" />
            <input name="written_ref" required placeholder="Signed document reference" className="field" />
            <input name="signed_on" type="date" required className="field" />
            <input name="approved_by" required placeholder="Approved by" className="field" />
            <input name="scope" required placeholder="Scope (regions, sectors, clients)" className="field sm:col-span-2" />
            <button className={btn}>Record arrangement</button>
          </form>
          <h3 className="mt-6 text-[16px] font-bold text-navy">Fee records</h3>
          <ul className="mt-2 space-y-2 text-[14px]">
            {d.fees.map((r) => (
              <li key={r.id} className={`${box} flex flex-wrap items-center gap-3`}>
                {r.company} · {r.kind} · {yen(r.amount)} on {yen(r.basis)} · {r.status}
                {r.kind === "platform_fee" && r.status === "accrued" && (
                  <form action={jpFeeInvoiceAction}>
                    <input type="hidden" name="record" value={r.id} />
                    <button className={btnLight}>Issue Kuchimoto fee invoice</button>
                  </form>
                )}
                {r.status !== "paid" && r.status !== "void" && (
                  <>
                    <form action={jpFeeMarkAction}>
                      <input type="hidden" name="record" value={r.id} />
                      <input type="hidden" name="status" value="paid" />
                      <button className={btnLight}>{r.kind === "referral_share" ? "Mark paid out" : "Mark received"}</button>
                    </form>
                    <form action={jpFeeMarkAction}>
                      <input type="hidden" name="record" value={r.id} />
                      <input type="hidden" name="status" value="void" />
                      <button className={btnLight}>Void</button>
                    </form>
                  </>
                )}
              </li>
            ))}
            {!d.fees.length && <li className={box}>None.</li>}
          </ul>
          <h3 className="mt-6 text-[16px] font-bold text-navy">Invoices ({d.invoices.length})</h3>
          <ul className="mt-2 space-y-1.5 text-[14px]">
            {d.invoices.map((v) => (
              <li key={v.id} className={box}>
                {v.number} · {v.kind} · {yen(v.total)} · due {v.due_date} · ref {v.payment_reference} · {v.status}
                {v.payer_notice_at ? ` · payer said paid ${day(v.payer_notice_at)}` : ""}
                {v.paid_at ? ` · received ${day(v.paid_at)} (${yen(v.paid_amount)}, ${v.confirmed_by})` : ""}
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </Shell>
  );
}

function Flag({ on, label, neutral }: { on: boolean; label: string; neutral?: boolean }) {
  return (
    <li className={box}>
      <b className={neutral ? "text-navy" : on ? "text-navy" : "text-orange-deep"}>{neutral ? "INFO" : on ? "ON" : "OFF"}</b> {label}
    </li>
  );
}

type Overview = Awaited<ReturnType<typeof adminOverview>>;

/** The stage form: a stage, the checks it needs, a note. */
function StageForm({ row, extra }: { row: Inquiry; extra?: ReactNode }) {
  const kind = row.kind;
  const checks = [...CHECKS[kind], ...(kind === "jp_project" ? [JP_REFERRED_CHECK] : [])];
  return (
    <form action={jpStageAction} className="mt-3 grid gap-2 rounded-xl bg-white p-3 ring-1 ring-line">
      <input type="hidden" name="id" value={row.id} />
      <div className="flex flex-wrap items-center gap-2">
        <select name="stage" defaultValue={row.stage} className="field max-w-[340px]">
          {STAGES[kind].map((s) => (
            <option key={s} value={s}>
              {labelFor(kind, s)}
            </option>
          ))}
        </select>
        <input name="note" placeholder="Note: who, what, when (kept with each check)" className="field flex-1" />
        <button className={btn}>Save stage</button>
      </div>
      <div className="grid gap-1 text-[13px]">
        {checks.map((c) => (
          <label key={c.key} className="flex items-start gap-2">
            <input type="checkbox" name="checks" value={c.key} defaultChecked={Boolean(row.checks[c.key])} className="mt-0.5 accent-navy" />
            <span>
              {c.label}
              {row.checks[c.key] ? <span className="text-mute"> (done: {row.checks[c.key]})</span> : null}
            </span>
          </label>
        ))}
      </div>
      {extra}
    </form>
  );
}

function ProjectAdmin({ p, d, matches }: { p: Overview["projects"][number]; d: Overview; matches: Awaited<ReturnType<typeof matchesFor>> }) {
  const o: Opportunity = p.opp;
  const offers = d.offers.filter((f) => f.opportunity_id === p.id);
  const assist = o.assist as Record<string, Record<string, unknown>>;
  return (
    <div id={`jp-${p.id}`} className="scroll-mt-24 rounded-2xl bg-mist p-5 ring-1 ring-line">
      <p className="flex flex-wrap justify-between gap-2">
        <b className="text-[16px] text-navy">
          {o.title} <span className="font-normal text-mute">({p.id.toUpperCase()})</span>
        </b>
        <span className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-orange">{labelFor("jp_project", p.stage)}</span>
      </p>
      <p className="mt-1 text-[13.5px] text-mute">
        {p.company} · {p.name} · {p.email} {isWebmail(p.email) ? "(webmail)" : ""} · {p.phone} · {placeOf(o)} · {o.capabilities.map(capLabel).join(", ")} · {CONTRACT_FORMS[o.contract_form as keyof typeof CONTRACT_FORMS]} · {TIMINGS[o.timing as keyof typeof TIMINGS]} · {SIZE_BANDS[o.size_band as keyof typeof SIZE_BANDS]} · {SITE_TYPES[o.site_type as keyof typeof SITE_TYPES]} · {o.budget_yen ? yen(o.budget_yen) : "no budget given"} · {o.public_listing ? "public board OK" : "not public"} · {p.source} · {day(p.created_at)}
      </p>
      <p className="mt-2 whitespace-pre-wrap text-[14px]">{o.description}</p>
      {o.flags.length > 0 && <p className="mt-2 text-[13.5px] font-semibold text-orange-deep">Flags: {o.flags.join(", ")} {o.flags.includes("labour_wording") ? "(wording suggests labour supply: confirm it is a contract for a result before Open)" : ""}</p>}
      {o.missing.length > 0 && (
        <details className="mt-2 text-[13.5px]">
          <summary className="cursor-pointer font-semibold text-navy">Questions to ask the client ({o.missing.length}, rules)</summary>
          <ul className="mt-1 list-disc pl-5">
            {o.missing.map((m) => (
              <li key={m.key}>{m.question}</li>
            ))}
          </ul>
        </details>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {(["organise", "followup", "translate"] as const).map((task) => (
          <form key={task} action={jpAssistAction}>
            <input type="hidden" name="id" value={p.id} />
            <input type="hidden" name="task" value={task} />
            <button className={btnLight} disabled={!jpAiOn()}>
              AI: {task === "organise" ? "organise + English summary" : task === "followup" ? "draft follow-up email" : "translate to English"}
            </button>
          </form>
        ))}
      </div>
      {Object.keys(assist).length > 0 && (
        <details className="mt-2 text-[13px]">
          <summary className="cursor-pointer font-semibold text-navy">AI drafts (review before any use; never sent by the site)</summary>
          <pre className="mt-1 whitespace-pre-wrap break-words rounded bg-white p-3">{JSON.stringify(assist, null, 2)}</pre>
        </details>
      )}
      <StageForm row={p} />

      {matches.length > 0 && (
        <form action={jpOfferAction} className="mt-3 rounded-xl bg-white p-3 ring-1 ring-line">
          <input type="hidden" name="id" value={p.id} />
          <p className="text-[14px] font-semibold text-navy">Matching (rules: Verified, coverage, capability, licences checked). Offer works only when the project is Open.</p>
          <ul className="mt-2 space-y-1 text-[13px]">
            {matches.map((m) => (
              <li key={m.id} className="flex items-start gap-2">
                <input type="checkbox" name="contractor" value={m.id} disabled={!m.fit.ok || m.offered} className="mt-0.5 accent-navy" />
                <span className={m.fit.ok ? "" : "text-mute"}>
                  <b>{m.company}</b> ({prefName(m.prefecture)}) · {m.offered ? "already offered · " : ""}
                  {m.fit.ok ? `eligible, score ${m.fit.score}: ${m.fit.reasons.join("; ")}` : `not eligible: ${m.fit.missing.join("; ")}`}
                </span>
              </li>
            ))}
          </ul>
          <button className={`${btn} mt-2`}>Offer to the ticked businesses</button>
        </form>
      )}

      {offers.length > 0 && (
        <div className="mt-3 space-y-2">
          {offers.map((f) => {
            const quotes = d.quotes.filter((q) => q.offer_id === f.id);
            const msgs = d.messages.filter((m) => m.offer_id === f.id);
            const a = d.agreements.find((x) => x.offer_id === f.id);
            return (
              <div key={f.id} className="rounded-xl bg-white p-3 text-[13.5px] ring-1 ring-line">
                <p>
                  <b>{f.company}</b> · {f.status} · offered {day(f.created_at)} by {f.offered_by}
                  {f.decline_reason ? ` · reason: ${f.decline_reason}` : ""}
                </p>
                {quotes.map((q) => (
                  <p key={q.id}>
                    Quote {q.number}: {yen(q.total)} · valid until {q.valid_until} · {q.status}
                  </p>
                ))}
                {a && (
                  <p>
                    Agreement {a.id.toUpperCase()}: {a.status} · {yen(a.terms.quote.total)} · accepted by {a.client_accepted_by}
                    {a.contractor_confirmed_by ? ` · confirmed by ${a.contractor_confirmed_by}` : ""}
                  </p>
                )}
                {msgs.length > 0 && (
                  <details>
                    <summary className="cursor-pointer text-navy">Messages ({msgs.length})</summary>
                    <ul className="mt-1 space-y-1">
                      {msgs.map((m) => (
                        <li key={m.id}>
                          <span className="text-mute">
                            {day(m.at)} {m.author}:
                          </span>{" "}
                          {m.text}
                        </li>
                      ))}
                    </ul>
                    <form action={jpAssistAction} className="mt-1 inline-block">
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="task" value="summary" />
                      <input type="hidden" name="offer" value={f.id} />
                      <button className={btnLight} disabled={!jpAiOn()}>
                        AI: summarise this thread
                      </button>
                    </form>
                  </details>
                )}
                <form action={jpAdminMessageAction} className="mt-2 flex gap-2">
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="offer" value={f.id} />
                  <input name="text" placeholder="Message from 一対ワークス on this thread (both sides see it)" className="field flex-1 !py-1.5" />
                  <button className={btnLight}>Post</button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function OrgAdmin({ o }: { o: Overview["orgs"][number] }) {
  const org: Org = o.org;
  const profile = org.profile as Record<string, string | string[]>;
  const licences = (profile.licences as string[] | undefined) ?? [];
  // Readiness (deterministic): what is still missing before this business can be Verified and matched.
  const missing = [
    !org.corporate_number && "no 法人番号 given (sole proprietor? check an official document)",
    !licences.length && org.capabilities.some((c) => isCapability(c) && CAPABILITIES[c].needs.length) && "no licence numbers given for capabilities that need them",
    !(o.files?.length) && "no documents uploaded",
    !String(profile.insurance ?? "") && o.kind === "jp_contractor" && "no insurance stated",
    isWebmail(o.email) && "webmail address: confirm via the published phone number",
  ].filter(Boolean) as string[];
  return (
    <div id={`jp-${o.id}`} className="scroll-mt-24 rounded-2xl bg-mist p-5 ring-1 ring-line">
      <p className="flex flex-wrap justify-between gap-2">
        <b className="text-[16px] text-navy">
          {org.company} <span className="font-normal text-mute">({o.id.toUpperCase()})</span>
        </b>
        <span className="text-[12.5px] font-bold uppercase tracking-[0.1em] text-orange">{labelFor(o.kind, o.stage)}</span>
      </p>
      <p className="mt-1 text-[13.5px] text-mute">
        {o.name} · {o.email} · {o.phone} · {orgAddress(org)} · 法人番号 {org.corporate_number || "none"}{" "}
        {org.corporate_number && (
          <a className="underline" href={`https://www.houjin-bangou.nta.go.jp/henkorireki-johoto.html?selHouzinNo=${org.corporate_number}`} target="_blank" rel="noreferrer">
            check at NTA
          </a>
        )}{" "}
        · {org.capabilities.map(capLabel).join(", ")} · coverage {org.coverage.includes("all") ? "nationwide" : org.coverage.map(prefName).join(", ")} · {org.referred_by ? `referred by ${org.referred_by.toUpperCase()}` : "direct"}
        {org.referral_code ? ` · referral code ${org.referral_code}` : ""} · {day(o.created_at)}
      </p>
      <dl className="mt-2 grid gap-x-4 gap-y-1 text-[13.5px] sm:grid-cols-2">
        {Object.entries(o.data)
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt className="inline font-semibold text-navy">{k}: </dt>
              <dd className="inline">{v}</dd>
            </div>
          ))}
      </dl>
      {(o.files ?? []).length > 0 && (
        <p className="mt-2 text-[13.5px]">
          Files:{" "}
          {(o.files ?? []).map((f) => (
            <a key={f.id} href={`/api/admin/file/${f.id}`} className="mr-3 underline">
              {f.name}
            </a>
          ))}
        </p>
      )}
      {missing.length > 0 && <p className="mt-2 text-[13.5px] text-orange-deep">Readiness: {missing.join(" · ")}</p>}
      {o.kind === "jp_contractor" && (
        <div className="mt-3 grid gap-2 rounded-xl bg-white p-3 ring-1 ring-line">
          <p className="text-[14px] font-semibold text-navy">
            Licence checks (each opens its capabilities to matching).{" "}
            <a href={LICENCES.construction.url} target="_blank" rel="noreferrer" className="font-normal underline">
              MLIT register
            </a>
          </p>
          {LICENCE_KEYS.map((k) => {
            const key = licenceCheckKey(k);
            const done = o.checks[key];
            return (
              <form key={k} action={jpCheckAction} className="flex flex-wrap items-center gap-2 text-[13px]">
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="key" value={key} />
                <span className="w-[300px]">
                  {LICENCES[k].label}: {done ? <b className="text-navy">checked ({done})</b> : <span className="text-mute">not checked</span>}
                </span>
                {done ? (
                  <>
                    <input type="hidden" name="clear" value="yes" />
                    <button className={btnLight}>Clear</button>
                  </>
                ) : (
                  <>
                    <input name="note" placeholder={`Register, number seen, date (${LICENCES[k].register})`} className="field flex-1 !py-1.5" />
                    <button className={btnLight}>Record check</button>
                  </>
                )}
              </form>
            );
          })}
        </div>
      )}
      <StageForm row={o} />
    </div>
  );
}
