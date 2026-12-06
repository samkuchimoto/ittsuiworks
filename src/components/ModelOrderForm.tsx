"use client";

import { useState } from "react";
import { TOOL } from "@/content/model-site";
import { EMAIL, type Locale } from "@/lib/site";
import { Done, Field, Honeypot, Select, useSubmit } from "./Forms";
import { ArrowIcon } from "./Icons";

const TEXT = {
  en: {
    offer: "What you need",
    scope: "The work, your records and your timing",
    scopeHint: "e.g. 40-rack data hall in Inzai, Chiba, from March; we have 2 years of timesheets.",
    company: "Company",
    name: "Your name",
    email: "Business email",
    country: "Country",
    consent: "I may order this for my company. Ittsui Works may contact me about it. Nothing is charged before a written price.",
    privacy: "Privacy policy",
    submit: "Send",
    sending: "Sending...",
    done: "Received. A person answers within 3 business days with a fixed price. Nothing is charged before you accept it.",
    reference: "Your reference",
    invalid: "Please check the highlighted fields.",
    bot: `Our automatic security check did not pass. Please reload the page and try again, or write to ${EMAIL}.`,
    busy: "Too many attempts from this connection. Please wait a few minutes.",
    failed: `Not sent. Please try again, or write to ${EMAIL}.`,
    received: "Received",
  },
  ja: {
    offer: "ご依頼の内容",
    scope: "作業の内容、お手元の記録、時期",
    scopeHint: "例：千葉県印西市の40ラックのデータホール、3月着工。過去2年分の作業日報があります。",
    company: "会社名",
    name: "お名前",
    email: "会社のメールアドレス",
    country: "国",
    consent: "会社として依頼します。一対ワークスからこの件で連絡を受けることに同意します。価格を書面でお伝えする前に費用は発生しません。",
    privacy: "プライバシーポリシー",
    submit: "送信する",
    sending: "送信中…",
    done: "受け付けました。担当者が3営業日以内に固定価格をご連絡します。ご承諾いただくまで費用は発生しません。",
    reference: "受付番号",
    invalid: "入力内容をご確認ください。",
    bot: `自動の安全確認を通過できませんでした。ページを再読み込みしてお試しいただくか、${EMAIL} までご連絡ください。`,
    busy: "送信回数が多すぎます。数分後にお試しください。",
    failed: `送信できませんでした。もう一度お試しいただくか、${EMAIL} までご連絡ください。`,
    received: "受付完了",
  },
};

/** Orders a model run + verification report, an API key, the protocol licence or a recording pilot. */
export function ModelOrderForm({ lang, countries }: { lang: Locale; countries: [string, string][] }) {
  const T = TEXT[lang === "ja" ? "ja" : "en"];
  const L = TOOL[lang];
  const { status, submit, bad, result } = useSubmit("/api/model-order");
  const [offer, setOffer] = useState("report");
  const ring = (on: true | undefined) => (on ? "rounded-xl ring-2 ring-orange/60" : "");
  if (status === "done") {
    return (
      <Done title={T.received} text={T.done}>
        {result.reference && (
          <p className="rounded-xl bg-sky px-5 py-4 text-[15px] text-navy ring-1 ring-navy/10">
            {T.reference} <b className="ml-1 font-mono tracking-wider">{result.reference}</b>
          </p>
        )}
      </Done>
    );
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Honeypot />
      <input type="hidden" name="lang" value={lang} />
      <fieldset className={`grid gap-2 sm:col-span-2 sm:grid-cols-2 ${ring(bad("offer"))}`}>
        <legend className="mb-1.5 text-[14px] font-semibold text-navy">{T.offer}</legend>
        {L.offers.map((o) => (
          <label key={o.id} className="flex cursor-pointer items-start gap-3 rounded-lg px-4 py-3 text-[15px] ring-1 ring-line transition hover:ring-navy/40 has-[:checked]:bg-sky has-[:checked]:ring-navy">
            <input type="radio" name="offer" value={o.id} checked={offer === o.id} onChange={() => setOffer(o.id)} className="mt-1 size-4 accent-navy" />
            <span>
              <span className="block font-semibold text-navy">{o.title}</span>
              <span className="mt-0.5 block text-[13.5px] leading-relaxed text-mute">{o.text}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <Field id="m-scope" label={T.scope} wide>
        <textarea id="m-scope" name="scope" rows={4} maxLength={3000} placeholder={T.scopeHint} className="field resize-y placeholder:text-mute/70" aria-invalid={bad("scope")} />
      </Field>
      <Field id="m-company" label={T.company}>
        <input id="m-company" name="company" maxLength={120} autoComplete="organization" className="field" aria-invalid={bad("company")} />
      </Field>
      <Field id="m-country" label={T.country}>
        <Select id="m-country" name="country" options={countries} defaultValue={lang === "ja" ? "JP" : "US"} bad={bad("country")} />
      </Field>
      <Field id="m-name" label={T.name}>
        <input id="m-name" name="name" maxLength={100} autoComplete="name" className="field" aria-invalid={bad("name")} />
      </Field>
      <Field id="m-email" label={T.email}>
        <input id="m-email" name="email" type="email" maxLength={120} autoComplete="email" className="field" aria-invalid={bad("email")} />
      </Field>
      <label className={`flex items-start gap-3 p-1 text-[14.5px] leading-relaxed text-ink sm:col-span-2 ${ring(bad("consent"))}`}>
        <input type="checkbox" name="consent" value="yes" className="mt-1 size-4 shrink-0 accent-navy" aria-invalid={bad("consent")} />
        <span>
          {T.consent}{" "}
          <a href={lang === "ja" ? "/ja/privacy" : "/privacy"} className="font-semibold text-navy underline underline-offset-2">
            {T.privacy}
          </a>
        </span>
      </label>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <button type="submit" disabled={status === "sending"} className="group inline-flex items-center justify-center gap-3 rounded-md bg-orange px-7 py-4 text-[16px] font-semibold text-white shadow-[0_10px_30px_-12px_rgb(200_70_27/0.7)] transition hover:bg-orange-deep disabled:opacity-70">
          {status === "sending" ? T.sending : T.submit}
          <ArrowIcon className="size-4 transition group-hover:translate-x-0.5" />
        </button>
        <p aria-live="polite" className="text-[14.5px] font-medium text-orange-deep">
          {status === "invalid" ? T.invalid : status === "busy" ? T.busy : status === "failed" ? (result.error === "bot" ? T.bot : T.failed) : ""}
        </p>
      </div>
    </form>
  );
}
