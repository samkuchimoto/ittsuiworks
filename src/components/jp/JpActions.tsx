"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

/** What a refused action means, in Japanese. */
const ERRORS: Record<string, string> = {
  not_found: "対象が見つかりません。ページを再読み込みしてください。",
  closed: "この案件は受付を終了しています。",
  already: "すでに処理されています。ページを再読み込みしてください。",
  not_interested: "先に「関心あり」を選んでください。",
  not_verified: "事業者の確認が完了するまで、見積は提出できません。",
  invalid: "入力内容をご確認ください（品名・数量・単価、日付など）。",
  expired: "この見積は有効期限が切れています。協力会社に再提出を依頼してください。",
  busy: "ほかの操作を処理しています。少し待ってからお試しください。",
  already_accepted: "この案件では、すでに別の見積が承諾されています。",
  no_remittance: "請求書を発行するには、下の「設定」で振込先を登録してください。",
  payment_due: "この協力会社は従業員のいない事業者のため、支払期日の入力が必要です。",
  not_active: "パートナーの確認と書面でのお取り決めが完了してから、案件を登録できます。",
  rate_limited: "操作が多すぎます。しばらくしてからお試しください。",
  ai_off: "AIによる下書きは、現在ご利用いただけません。",
};
const fallback = "処理できませんでした。時間をおいてお試しいただくか、contact@ittsuiworks.com までご連絡ください。";

type Tone = "orange" | "navy" | "white" | "danger";
const TONES: Record<Tone, string> = {
  orange: "bg-orange text-white hover:bg-orange-deep",
  navy: "bg-navy text-white hover:bg-navy-deep",
  white: "bg-white text-navy ring-1 ring-navy/30 hover:bg-sky",
  danger: "bg-white text-orange-deep ring-1 ring-orange/40 hover:bg-orange/5",
};

/**
 * One dashboard action: posts its fields with the dashboard token to /api/jp/action, then refreshes the page. The
 * server decides whether the action is allowed for this party; this only shows the answer.
 */
export function Action({
  token,
  action,
  hidden = {},
  label,
  tone = "navy",
  confirm,
  done,
  children,
  className = "",
  multipart,
}: {
  token: string;
  action: string;
  hidden?: Record<string, string>;
  label: string;
  tone?: Tone;
  confirm?: string;
  done?: string;
  children?: ReactNode;
  className?: string;
  multipart?: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState<{ busy: boolean; error: string; ok: string }>({ busy: false, error: "", ok: "" });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (confirm && !window.confirm(confirm)) return;
    const form = event.currentTarget;
    setState({ busy: true, error: "", ok: "" });
    try {
      const body = new FormData(form);
      body.set("token", token);
      body.set("action", action);
      for (const [k, v] of Object.entries(hidden)) body.set(k, v);
      const response = await fetch("/api/jp/action", { method: "POST", body });
      const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (result.ok) {
        setState({ busy: false, error: "", ok: done ?? "" });
        if (!done) form.reset();
        router.refresh();
      } else setState({ busy: false, error: ERRORS[result.error ?? ""] ?? fallback, ok: "" });
    } catch {
      setState({ busy: false, error: fallback, ok: "" });
    }
  }
  return (
    <form onSubmit={submit} noValidate encType={multipart ? "multipart/form-data" : undefined} className={className}>
      {children}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state.busy} className={`inline-flex items-center justify-center rounded-md px-5 py-2.5 text-[14.5px] font-semibold transition disabled:opacity-60 ${TONES[tone]}`}>
          {state.busy ? "処理中…" : label}
        </button>
        <p aria-live="polite" className={`text-[14px] font-medium ${state.error ? "text-orange-deep" : "text-navy"}`}>
          {state.error || state.ok}
        </p>
      </div>
    </form>
  );
}

type Row = { name: string; qty: string; unit: string; price: string };
const blank = (): Row => ({ name: "", qty: "1", unit: "式", price: "" });
const num = (v: string) => Number(v.replace(/[,\s円¥￥]/g, "").replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0)));

/**
 * Line items for a quote or an invoice. The totals shown here are a preview; the server computes the official ones
 * (integer yen, 10% tax rounded down once). With AI on, item names and units can be drafted, never prices.
 */
export function LineItems({ initial, token, offer, ai }: { initial?: Row[]; token: string; offer?: string; ai?: boolean }) {
  const [rows, setRows] = useState<Row[]>(initial?.length ? initial : [blank(), blank()]);
  const [note, setNote] = useState("");
  const set = (i: number, key: keyof Row, value: string) => setRows((r) => r.map((row, n) => (n === i ? { ...row, [key]: value } : row)));
  const subtotal = rows.reduce((s, r) => {
    const q = num(r.qty);
    const p = num(r.price);
    return Number.isFinite(q) && Number.isFinite(p) ? s + Math.round(q * p) : s;
  }, 0);
  const tax = Math.floor(subtotal * 0.1);
  async function draft() {
    setNote("下書きを作成しています…");
    const body = new FormData();
    body.set("token", token);
    body.set("action", "ai_lines");
    body.set("offer", offer ?? "");
    const r = (await (await fetch("/api/jp/action", { method: "POST", body })).json().catch(() => ({}))) as { ok?: boolean; error?: string; draft?: { lines: { name: string; unit: string }[]; assumptions_ja: string[] } | null };
    if (!r.ok || !r.draft) return setNote(ERRORS[r.error ?? ""] ?? "下書きを作成できませんでした。");
    setRows(r.draft.lines.slice(0, 20).map((l) => ({ name: l.name, unit: l.unit || "式", qty: "1", price: "" })));
    setNote(`AIによる項目の下書きです（金額は入っていません）。確認事項：${r.draft.assumptions_ja.join(" / ") || "なし"}`);
  }
  return (
    <div className="sm:col-span-2">
      <div className="overflow-x-auto rounded-xl ring-1 ring-line">
        <table className="w-full min-w-[560px] text-[14px]">
          <thead className="bg-sky text-left text-[12.5px] text-navy">
            <tr>
              <th className="px-3 py-2 font-semibold">品名・内容</th>
              <th className="w-20 px-2 py-2 font-semibold">数量</th>
              <th className="w-20 px-2 py-2 font-semibold">単位</th>
              <th className="w-36 px-2 py-2 font-semibold">単価（円・税抜）</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-line">
                <td className="px-2 py-1.5">
                  <input name="item_name" value={r.name} onChange={(e) => set(i, "name", e.target.value)} maxLength={120} aria-label="品名" className="field !py-2" />
                </td>
                <td className="px-2 py-1.5">
                  <input name="item_qty" value={r.qty} onChange={(e) => set(i, "qty", e.target.value)} inputMode="decimal" aria-label="数量" className="field !py-2" />
                </td>
                <td className="px-2 py-1.5">
                  <input name="item_unit" value={r.unit} onChange={(e) => set(i, "unit", e.target.value)} maxLength={12} aria-label="単位" className="field !py-2" />
                </td>
                <td className="px-2 py-1.5">
                  <input name="item_price" value={r.price} onChange={(e) => set(i, "price", e.target.value)} inputMode="numeric" aria-label="単価" className="field !py-2 text-right" />
                </td>
                <td className="px-1 text-center">
                  {rows.length > 1 && (
                    <button type="button" onClick={() => setRows((x) => x.filter((_, n) => n !== i))} aria-label="この行を削除" className="text-[18px] text-mute hover:text-orange-deep">
                      ×
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setRows((r) => [...r, blank()])} className="rounded-md px-3 py-1.5 text-[13.5px] font-semibold text-navy ring-1 ring-navy/25 hover:bg-sky">
            ＋ 行を追加
          </button>
          {ai && offer && (
            <button type="button" onClick={draft} className="rounded-md px-3 py-1.5 text-[13.5px] font-semibold text-navy ring-1 ring-navy/25 hover:bg-sky">
              AIで項目を下書き
            </button>
          )}
        </div>
        <p className="text-[14px] text-navy">
          小計 {subtotal.toLocaleString("ja-JP")}円 ／ 消費税（10%）{tax.toLocaleString("ja-JP")}円 ／ <b>合計 {(subtotal + tax).toLocaleString("ja-JP")}円</b>
        </p>
      </div>
      {note && <p className="mt-2 text-[13px] text-mute">{note}</p>}
    </div>
  );
}

/** Remembers this dashboard on this device, so the sign-in page (and an installed home-screen icon) can reopen it. */
export function RememberDashboard({ path }: { path: string }) {
  useEffect(() => {
    try {
      window.localStorage.setItem("iw_dashboard", path);
    } catch {
      // storage blocked
    }
  }, [path]);
  return null;
}

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-md bg-navy px-5 py-2.5 text-[14.5px] font-semibold text-white hover:bg-navy-deep print:hidden">
      印刷・PDFで保存
    </button>
  );
}
