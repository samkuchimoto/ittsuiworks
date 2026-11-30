import { after } from "next/server";
import { readAttribution } from "@/lib/attribution";
import { fail, readForm, refuse } from "@/lib/guard";
import { DECLARATION_PROJECT, DECLARATION_PROJECT_NOW } from "@/lib/jp/copy";
import { jpMatchingOn, jpSiteOn } from "@/lib/jp/flags";
import { readFiles } from "@/lib/jp/form";
import { organiseInBackground } from "@/lib/jp/background";
import { createProject } from "@/lib/jp/platform";
import { readProject } from "@/lib/jp/project-form";
import { isHuman } from "@/lib/jp/botid";

export const maxDuration = 120;

/**
 * Japan: a company asks about commercial work (28 Nov 2026). No account, no budget required. A request for people
 * (dispatch, on-site staffing) is recorded as a general inquiry on hold and never offered. 404 when JP_SITE=off.
 */
export async function POST(request: Request) {
  if (!jpSiteOn()) return fail("not_found", 404);
  const refused = refuse(request, "jp-inquiry", 8);
  if (refused) return refused;
  if (!(await isHuman("jp-inquiry"))) return fail("bot", 403);
  const form = await readForm(request);
  if (form === "bot") return Response.json({ ok: true });
  if (!form) return fail("bad_request", 400);
  const { invalid, input } = readProject(form);
  if (form.get("declaration") !== "yes") invalid.push("declaration");
  const files = await readFiles(form, "documents", 3);
  if (files === null) invalid.push("documents");
  if (invalid.length) return fail("invalid", 400, [...new Set(invalid)]);
  try {
    const { id, hold } = await createProject(
      { ...input, consentText: jpMatchingOn() ? DECLARATION_PROJECT : DECLARATION_PROJECT_NOW, attribution: readAttribution(form), referralCode: String(form.get("ref") ?? "").trim().toUpperCase().slice(0, 10) },
      files ?? [],
    );
    // The AI organises the request after the answer is sent (only while JP_AI is on): the client never waits for it.
    after(() => organiseInBackground(id).catch((error) => console.error("[jp-inquiry] background AI failed:", error instanceof Error ? error.message : "unknown")));
    return Response.json({ ok: true, hold });
  } catch (error) {
    console.error("[jp-inquiry] failed:", error instanceof Error ? error.message : "unknown");
    return fail("server", 500);
  }
}
