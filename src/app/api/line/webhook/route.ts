import { hasDatabase } from "@/lib/db";
import { jpPlatformOn, lineOn } from "@/lib/jp/flags";
import { LINE_CODE, lineReply, validLineSignature } from "@/lib/jp/line";
import { linkLine, unlinkLine } from "@/lib/jp/platform";

type LineEvent = { type: string; replyToken?: string; source?: { type: string; userId?: string }; message?: { type: string; text?: string } };

/**
 * The LINE Official Account webhook (Messaging API). Signed by LINE (X-Line-Signature); anything unsigned is refused.
 * A business links its account by sending its code from the dashboard; unfollowing unlinks it. Replies are free.
 */
export async function POST(request: Request) {
  if (!jpPlatformOn() || !lineOn() || !hasDatabase()) return new Response("Not found", { status: 404 });
  const body = await request.text();
  if (!validLineSignature(body, request.headers.get("x-line-signature"))) return new Response("Bad signature", { status: 401 });
  let events: LineEvent[] = [];
  try {
    events = (JSON.parse(body) as { events?: LineEvent[] }).events ?? [];
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  for (const e of events.slice(0, 20)) {
    const userId = e.source?.type === "user" ? e.source.userId : undefined;
    if (!userId) continue;
    if (e.type === "unfollow") {
      await unlinkLine(userId);
      continue;
    }
    if (e.type === "follow" && e.replyToken) {
      await lineReply(e.replyToken, "一対ワークスの公式アカウントを追加いただき、ありがとうございます。案件のご案内などを受け取るには、ダッシュボードに表示されている連携コード（IW-から始まる9文字）を、このトークに送信してください。");
      continue;
    }
    if (e.type === "message" && e.message?.type === "text" && e.replyToken) {
      const text = (e.message.text ?? "").trim().toUpperCase();
      if (LINE_CODE.test(text)) {
        const company = await linkLine(text, userId);
        await lineReply(e.replyToken, company ? `${company} 様のアカウントと連携しました。案件のご案内やお見積の結果を、このトークでもお知らせします。連携の解除はダッシュボードから行えます。` : "連携コードが見つかりませんでした。ダッシュボードに表示されているコードをご確認ください。");
      } else {
        await lineReply(e.replyToken, "このアカウントは通知専用です。ご質問は contact@ittsuiworks.com までメールでお寄せください。");
      }
    }
  }
  return Response.json({ ok: true });
}
