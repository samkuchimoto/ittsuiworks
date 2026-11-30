/**
 * The AI in the background (Samuel, 30 Nov 2026: "a technology solution at scale for all Japan, that uses AI to the
 * fullest in the background"). Runs after a project inquiry is saved, without anyone clicking, only while the AI is on
 * (JP_AI=on and ANTHROPIC_API_KEY, flags.ts) and within the daily ceiling (ai.ts): it organises the request, fills in
 * the needed fields when the client ticked none, drafts the follow-up questions, and tells the operator how many
 * registered businesses across Japan fit, so a person can introduce one within the promised 10 business days.
 *
 * It decides nothing and sends nothing to a client or a business: everything is stored as a draft labelled AI for the
 * person who reviews the request (ai.ts rules). Eligibility stays with rules.ts (matchesFor).
 */
import "server-only";
import { query } from "../db";
import { trySendMail } from "../mail";
import { assistInquiry, draftFollowUp } from "./ai";
import { CAPABILITY_KEYS, capLabel, prefName, type Capability } from "./data";
import { jpAiOn } from "./flags";
import { matchesFor } from "./platform";

type Row = { title: string; description: string; capabilities: string[]; prefecture: string; contract_form: string; missing: { question: string }[]; company: string; flags: string[] };

export async function organiseInBackground(id: string): Promise<void> {
  if (!jpAiOn()) return;
  const [o] = await query<Row>(`SELECT o.*, i.company FROM jp_opportunities o JOIN inquiries i ON i.id = o.inquiry_id WHERE o.inquiry_id = $1`, [id]);
  if (!o) return;
  const organised = await assistInquiry(o);
  const assist: Record<string, unknown> = {};
  if (organised) {
    assist.organise = { ...organised, at: new Date().toISOString(), background: true };
    const ai = organised.data;
    // Only keys from the list, and only when the client ticked none: the client's own choice always wins.
    const caps = ai.capabilities.filter((c): c is Capability => (CAPABILITY_KEYS as string[]).includes(c));
    if (!o.capabilities.length && caps.length) await query(`UPDATE jp_opportunities SET capabilities = $2 WHERE inquiry_id = $1`, [id, caps]);
    // A request that reads as supplying people is flagged for the person (dispatch and placement stay off in Japan).
    if (ai.labour_supply_concern && !o.flags.includes("ai_labour")) await query(`UPDATE jp_opportunities SET flags = array_append(flags, 'ai_labour') WHERE inquiry_id = $1`, [id]);
  }
  const questions = organised?.data.questions_ja.length ? organised.data.questions_ja : o.missing.map((m) => m.question);
  if (questions.length) {
    const followup = await draftFollowUp({ title: o.title, description: o.description, client: o.company, questions });
    if (followup) assist.followup = { ...followup, at: new Date().toISOString(), background: true };
  }
  if (Object.keys(assist).length) await query(`UPDATE jp_opportunities SET assist = assist || $2 WHERE inquiry_id = $1`, [id, JSON.stringify(assist)]);

  // How many registered businesses across Japan fit right now (rules, not AI), so the operator knows where to start.
  const ranked = await matchesFor(id).catch(() => []);
  const fit = ranked.filter((c) => c.fit.ok);
  const ai = organised?.data;
  await trySendMail({
    subject: `JAPAN: AI organised ${id.toUpperCase()} (${prefName(o.prefecture)}), ${fit.length} business(es) fit`.slice(0, 180),
    lines: [
      `Request ${id.toUpperCase()}: ${o.title} (${prefName(o.prefecture)}), ${o.company}.`,
      ai ? `AI summary: ${ai.summary_en}` : "AI summary: none (refused, daily limit reached, or no answer).",
      ai ? `Trades (AI): ${ai.capabilities.map(capLabel).join(", ") || "none"}` : "",
      ai?.labour_supply_concern ? `CHECK: reads as supplying people. ${ai.concern_reason_en}` : "",
      `Businesses that fit now (rules): ${fit.length}${fit.length ? `: ${fit.slice(0, 5).map((c) => c.company).join(", ")}` : ". Promise: introduce one or say there is none within 10 business days."}`,
      assist.followup ? "A follow-up email draft (Japanese) is saved on the request in /admin/japan: review it before sending." : "",
      "Everything above is a draft for a person to check; nothing was sent to the client or to any business.",
    ].filter(Boolean),
  });
}
