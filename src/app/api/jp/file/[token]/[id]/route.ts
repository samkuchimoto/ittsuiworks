import { connection } from "next/server";
import type { NextRequest } from "next/server";
import { hasDatabase, isToken, query } from "@/lib/db";
import { jpMatchingOn, jpSiteOn } from "@/lib/jp/flags";
import { byToken } from "@/lib/jp/platform";

/**
 * A file on the Japan platform, for the parties only: a party's own uploads, and a project's drawings for a business
 * that said it is interested in that project. Always a download, never shown inline.
 */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/jp/file/[token]/[id]">) {
  await connection();
  const { token, id } = await ctx.params;
  if (!jpSiteOn() || !hasDatabase() || !isToken(token) || !/^[a-z0-9]{6,12}$/.test(id)) return new Response("Not found", { status: 404 });
  const inq = await byToken(token);
  if (!inq) return new Response("Not found", { status: 404 });
  // A project's drawings reach a business only while it is Verified and the transaction workflows are on.
  const business = inq.kind === "jp_contractor" && inq.stage === "verified" && jpMatchingOn();
  const [file] = await query<{ name: string; data: Buffer; inquiry_id: string }>(
    `SELECT f.name, f.data, f.inquiry_id FROM inquiry_files f
     WHERE f.id = $1 AND (f.inquiry_id = $2 OR ($3 AND EXISTS (
       SELECT 1 FROM jp_offers o WHERE o.opportunity_id = f.inquiry_id AND o.contractor_id = $2 AND o.status IN ('interested', 'quoted', 'selected'))))`,
    [id, inq.id, business],
  );
  if (!file) return new Response("Not found", { status: 404 });
  const name = file.name.replace(/[^\w. -]/g, "_");
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
