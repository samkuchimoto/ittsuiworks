import { fail, readForm, reader, refuse } from "@/lib/guard";
import { jpPlatformOn } from "@/lib/jp/flags";
import { sendSignInLinks } from "@/lib/jp/platform";
import { rateLimit } from "@/lib/rate-limit";
import { isHuman } from "@/lib/jp/botid";

/**
 * "ログインリンクを送る": the dashboards registered to an email go to that email. The answer is the same whether or not
 * the address is known, so the page cannot be used to learn who is registered.
 */
export async function POST(request: Request) {
  if (!jpPlatformOn()) return fail("not_found", 404);
  const refused = refuse(request, "jp-signin", 5);
  if (refused) return refused;
  if (!(await isHuman("jp-signin"))) return fail("bot", 403);
  const form = await readForm(request);
  if (form === "bot") return Response.json({ ok: true });
  if (!form) return fail("bad_request", 400);
  const email = reader(form).email("email");
  if (!email) return fail("invalid", 400, ["email"]);
  if (rateLimit(`jp-signin-email:${email}`, 3, 60 * 60_000)) await sendSignInLinks(email).catch((e) => console.error("[jp-signin]", e instanceof Error ? e.message : "unknown"));
  return Response.json({ ok: true });
}
