"use server";

/**
 * The /admin/japan buttons (28 Nov 2026). Each checks the admin session on the server first, like every admin action
 * (lib/admin-session.ts), and goes back to the page with a message.
 */
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-session";
import { query } from "@/lib/db";
import { assistInquiry, draftFollowUp, summariseThread, translate } from "@/lib/jp/ai";
import { jpMatchingOn } from "@/lib/jp/flags";
import { MATCHING_OFF, addArrangement, adminMarkFee, adminMessage, ensureReferralCode, issueFeeInvoice, offerTo, publishProject } from "@/lib/jp/platform";
import { recordCheck, setStage } from "@/lib/pipeline";

const read = (form: FormData, key: string, max = 60) => String(form.get(key) ?? "").trim().slice(0, max);
const ID = /^[a-z0-9]{6,12}$/;
const back = (msg: string, anchor = ""): never => redirect(`/admin/japan?msg=${encodeURIComponent(msg)}${anchor ? `#${anchor}` : ""}`);

async function guard() {
  if (!(await isAdmin())) redirect("/admin");
}

/** A stage move. Open publishes the project and offers it to the best eligible businesses; Active gives a partner its referral code. */
export async function jpStageAction(form: FormData) {
  await guard();
  const id = read(form, "id", 12);
  const stage = read(form, "stage", 20);
  const ticked = form.getAll("checks").map(String);
  const note = read(form, "note", 500);
  if (!ID.test(id)) back("Not found.");
  const [row] = await query<{ kind: string; stage: string }>(`SELECT kind, stage FROM inquiries WHERE id = $1`, [id]);
  if (!row) back("Not found.");
  // While the transaction workflows wait for the legal review, a project can be received, reviewed, held or closed only.
  if (row.kind === "jp_project" && ["open", "agreed", "completed"].includes(stage) && stage !== row.stage && !jpMatchingOn()) back(MATCHING_OFF, `jp-${id}`);
  if (row.kind === "jp_project" && stage === "open" && row.stage !== "open") {
    const r = await publishProject(id, ticked, note);
    back(r.error ?? `Opened. Offered to ${r.offered} eligible business(es).`, `jp-${id}`);
  }
  const error = await setStage(id, stage, ticked, note);
  if (!error && row.kind === "jp_agent" && stage === "active") await ensureReferralCode(id);
  back(error ?? "Saved.", `jp-${id}`);
}

/** One check recorded (or cleared) without a stage move, such as a licence seen on its public register. */
export async function jpCheckAction(form: FormData) {
  await guard();
  const id = read(form, "id", 12);
  const error = await recordCheck(id, read(form, "key", 40), read(form, "note", 500), read(form, "clear", 3) === "yes");
  back(error ?? "Check saved.", `jp-${id}`);
}

/** Offers a project to chosen businesses (each re-checked for eligibility on the server). */
export async function jpOfferAction(form: FormData) {
  await guard();
  const id = read(form, "id", 12);
  const ids = form.getAll("contractor").map(String).filter((v) => ID.test(v)).slice(0, 30);
  if (!ids.length) back("Choose at least one business.", `jp-${id}`);
  const r = await offerTo(id, ids, "admin");
  back(`Offered to ${r.offered}.${r.refused.length ? ` Refused: ${r.refused.join(" | ")}` : ""}`, `jp-${id}`);
}

/** A written fee arrangement (needs the signed document's reference and who approved it). */
export async function jpArrangementAction(form: FormData) {
  await guard();
  const rate = read(form, "rate_percent", 8);
  const fixed = read(form, "fixed_yen", 14).replace(/[,\s]/g, "");
  const error = await addArrangement({
    party: read(form, "party", 12),
    kind: read(form, "kind", 20),
    rateBp: rate ? Math.round(Number(rate) * 100) : null,
    fixedYen: fixed ? Number(fixed) : null,
    scope: read(form, "scope", 400),
    writtenRef: read(form, "written_ref", 120),
    signedOn: /^\d{4}-\d{2}-\d{2}$/.test(read(form, "signed_on", 10)) ? read(form, "signed_on", 10) : "",
    approvedBy: read(form, "approved_by", 80),
  });
  back(error ?? "Arrangement recorded.", "jp-money");
}

export async function jpArrangementEndAction(form: FormData) {
  await guard();
  await query(`UPDATE jp_arrangements SET active = false WHERE id = $1`, [read(form, "id", 12)]);
  back("Arrangement ended (records already made stay).", "jp-money");
}

export async function jpFeeInvoiceAction(form: FormData) {
  await guard();
  const error = await issueFeeInvoice(read(form, "record", 12));
  back(error ?? "Fee invoice issued.", "jp-money");
}

export async function jpFeeMarkAction(form: FormData) {
  await guard();
  const status = read(form, "status", 6) === "void" ? "void" : "paid";
  await adminMarkFee(read(form, "record", 12), status);
  back(`Marked ${status}.`, "jp-money");
}

export async function jpAdminMessageAction(form: FormData) {
  await guard();
  await adminMessage(read(form, "offer", 12), read(form, "text", 4000));
  back("Message posted on the thread.", `jp-${read(form, "id", 12)}`);
}

/** AI help, started by a click (billed per call): organise, follow-up draft, thread summary, translation. Stored as a draft. */
export async function jpAssistAction(form: FormData) {
  await guard();
  const id = read(form, "id", 12);
  const task = read(form, "task", 20);
  const [o] = await query<{ title: string; description: string; capabilities: string[]; prefecture: string; contract_form: string; missing: { question: string }[]; company: string }>(
    `SELECT o.*, i.company FROM jp_opportunities o JOIN inquiries i ON i.id = o.inquiry_id WHERE o.inquiry_id = $1`,
    [id],
  );
  if (!o) back("Not found.");
  let result: unknown = null;
  if (task === "organise") result = await assistInquiry(o);
  else if (task === "followup") result = await draftFollowUp({ title: o.title, description: o.description, client: o.company, questions: o.missing.map((m) => m.question) });
  else if (task === "translate") result = await translate(`${o.title}\n\n${o.description}`, "en");
  else if (task === "summary") {
    const offer = read(form, "offer", 12);
    const messages = await query<{ author: string; text: string; at: string }>(`SELECT author, text, at::text FROM jp_messages WHERE offer_id = $1 ORDER BY at`, [offer]);
    result = messages.length ? await summariseThread(o.title, messages) : null;
  }
  if (!result) back("The assistant returned nothing (AI off, refused, or no content).", `jp-${id}`);
  await query(`UPDATE jp_opportunities SET assist = assist || $2 WHERE inquiry_id = $1`, [id, JSON.stringify({ [task === "summary" ? `summary:${read(form, "offer", 12)}` : task]: { ...(result as object), at: new Date().toISOString() } })]);
  back("AI draft saved below (review before use).", `jp-${id}`);
}
