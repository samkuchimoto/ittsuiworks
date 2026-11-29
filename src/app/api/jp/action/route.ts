import { readAttribution } from "@/lib/attribution";
import { fail, readForm, refuse } from "@/lib/guard";
import { isToken } from "@/lib/db";
import { draftQuoteLines } from "@/lib/jp/ai";
import { DECLARATION_AGENT_PROJECT } from "@/lib/jp/copy";
import { jpAiOn, jpMatchingOn, jpSiteOn } from "@/lib/jp/flags";
import { jpReader, readFiles } from "@/lib/jp/form";
import {
  byToken,
  closeProject,
  confirmAgreement,
  confirmPaid,
  createProject,
  decideQuote,
  issueWorkInvoice,
  paymentNotice,
  postMessage,
  respond,
  rotateToken,
  submitQuote,
  unlinkLineFor,
  updateSettings,
  withdrawQuote,
} from "@/lib/jp/platform";
import { readProject } from "@/lib/jp/project-form";
import { isDay, jstToday, parseYen } from "@/lib/jp/rules";
import { query } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";

export const maxDuration = 30;

const ID = /^[a-z0-9]{6,12}$/;

/** The actions of the transaction workflows: refused while JP_MATCHING is off (lib/jp/flags.ts). */
const MATCHING_ACTIONS = new Set(["interest", "decline", "quote", "withdraw_quote", "confirm", "invoice", "paid", "ai_lines", "accept", "decline_quote", "pay_notice", "message"]);

/**
 * Every button on a dashboard (/ja/business/<token>). The token says who is acting; each action then checks that the
 * offer, quote, agreement or invoice belongs to that party, in lib/jp/platform.ts, before anything changes.
 */
export async function POST(request: Request) {
  if (!jpSiteOn()) return fail("not_found", 404);
  const refused = refuse(request, "jp-action", 60);
  if (refused) return refused;
  const form = await readForm(request);
  if (!form || form === "bot") return fail("bad_request", 400);
  const j = jpReader(form);
  const token = j.text("token", 40);
  if (!isToken(token)) return fail("not_found", 404);
  const inq = await byToken(token);
  if (!inq) return fail("not_found", 404);
  const action = j.text("action", 30);
  if (MATCHING_ACTIONS.has(action) && !jpMatchingOn()) return fail("matching_off", 403);
  const id = (name: string) => {
    const v = j.text(name, 12);
    return ID.test(v) ? v : "";
  };
  const contractor = inq.kind === "jp_contractor";
  const client = inq.kind === "jp_project";
  const agent = inq.kind === "jp_agent";
  const done = (r: { ok: true; info?: string } | { ok: false; error: string }) => (r.ok ? Response.json({ ok: true, info: r.info }) : fail(r.error, 400));

  try {
    // ------------------------------------------------------------ the business
    if (contractor && (action === "interest" || action === "decline")) return done(await respond(inq, id("offer"), action === "interest" ? "interested" : "declined", j.text("reason", 300)));
    if (contractor && action === "quote") {
      const items = j.items();
      const validUntil = j.text("valid_until", 10);
      if (!items || !isDay(validUntil)) return fail("invalid", 400, [!items ? "items" : "valid_until"]);
      return done(await submitQuote(inq, id("offer"), { items, validUntil, paymentTerms: j.text("payment_terms", 300), schedule: j.text("schedule", 300), notes: j.text("notes", 1000) }));
    }
    if (contractor && action === "withdraw_quote") return done(await withdrawQuote(inq, id("quote")));
    if (contractor && action === "confirm") {
      const by = j.text("by", 80);
      if (by.length < 2 || form.get("authority") !== "yes") return fail("invalid", 400, ["by"]);
      return done(await confirmAgreement(inq, id("agreement"), by));
    }
    if (contractor && action === "invoice") {
      const items = j.items();
      const due = j.text("due_date", 10);
      if (!items || !isDay(due)) return fail("invalid", 400, [!items ? "items" : "due_date"]);
      return done(await issueWorkInvoice(inq, id("agreement"), { items, dueDate: due, notes: j.text("notes", 600) }));
    }
    if (contractor && action === "paid") {
      const day = j.text("paid_on", 10);
      const amount = parseYen(j.text("amount", 20));
      const by = j.text("by", 80);
      if (!isDay(day) || amount === null || amount <= 0 || by.length < 2) return fail("invalid", 400, ["paid_on"]);
      return done(await confirmPaid(inq, id("invoice"), day, amount, by));
    }
    if (contractor && action === "ai_lines") {
      if (!jpAiOn()) return fail("ai_off", 400);
      if (!rateLimit(`jp-ai-lines:${inq.id}`, 5, 24 * 3600_000)) return fail("rate_limited", 429);
      const [opp] = await query<{ title: string; description: string }>(
        `SELECT o.title, o.description FROM jp_offers f JOIN jp_opportunities o ON o.inquiry_id = f.opportunity_id WHERE f.id = $1 AND f.contractor_id = $2 AND f.status IN ('interested', 'quoted')`,
        [id("offer"), inq.id],
      );
      if (!opp) return fail("not_found", 404);
      const draft = await draftQuoteLines(opp);
      return Response.json({ ok: true, draft: draft?.data ?? null });
    }
    if ((contractor || agent) && action === "settings") {
      const reg = j.invoiceNumber();
      if (reg === null) return fail("invalid", 400, ["invoice_reg_no"]);
      const coverage = j.coverage();
      const capabilities = j.capabilities();
      return done(
        await updateSettings(inq, {
          accepting: contractor ? form.get("accepting") === "yes" : undefined,
          notifyEmail: form.get("notify_email") === "yes",
          remittance: contractor ? j.text("remittance", 400) : undefined,
          invoiceRegNo: contractor ? reg : undefined,
          coverage: contractor && coverage.length ? coverage : undefined,
          capabilities: contractor && capabilities.length ? capabilities : undefined,
        }),
      );
    }
    if ((contractor || agent) && action === "line_unlink") return done(await unlinkLineFor(inq));

    // ------------------------------------------------------------ the client
    if (client && action === "accept") {
      const by = `${j.text("by", 60)}${j.text("by_title", 60) ? `（${j.text("by_title", 60)}）` : ""}`;
      if (j.text("by", 60).length < 2 || form.get("authority") !== "yes") return fail("invalid", 400, ["by"]);
      const due = j.text("payment_due", 10);
      if (due && (!isDay(due) || due < jstToday())) return fail("invalid", 400, ["payment_due"]);
      return done(await decideQuote(inq, id("quote"), "accept", by, due));
    }
    if (client && action === "decline_quote") return done(await decideQuote(inq, id("quote"), "decline", j.text("by", 60) || inq.name));
    if (client && action === "pay_notice") return done(await paymentNotice(inq, id("invoice")));
    if (client && action === "close") return done(await closeProject(inq));
    if ((client || contractor) && action === "message") return done(await postMessage(inq, id("offer"), j.text("text", 4000)));

    // ------------------------------------------------------------ the partner
    if (agent && action === "register_project") {
      if (inq.stage !== "active") return fail("not_active", 400);
      const { invalid, input } = readProject(form);
      if (form.get("client_ok") !== "yes") invalid.push("client_ok");
      const files = await readFiles(form, "documents", 3);
      if (files === null) invalid.push("documents");
      if (invalid.length) return fail("invalid", 400, [...new Set(invalid)]);
      await createProject({ ...input, consentText: DECLARATION_AGENT_PROJECT, attribution: readAttribution(form), referralCode: "", agentId: inq.id }, files ?? []);
      return Response.json({ ok: true });
    }

    // ------------------------------------------------------------ everyone
    if (action === "rotate") return done(await rotateToken(inq));
    return fail("bad_request", 400);
  } catch (error) {
    console.error("[jp-action] failed:", action, error instanceof Error ? error.message : "unknown");
    return fail("server", 500);
  }
}
