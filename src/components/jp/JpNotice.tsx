import { JP } from "@/content/jp-platform";
import { jpMatchingOn, jpSiteOn } from "@/lib/jp/flags";

const NOTICES = {
  request: {
    text: "このページは、米国での採用（米国の法令に基づく直接雇用）に限った技術者の人材紹介です。日本国内での職業紹介は行っていません。日本国内の工事・設備のご相談は、こちらからどうぞ。",
    link: "/ja/consult",
    cta: "日本国内の案件を相談する",
  },
  postProject: {
    text: "このページは、米国の案件（州の許可を持つ施工会社のご紹介）向けです。日本国内の工事・設備の案件は、こちらからご相談ください。",
    link: "/ja/consult",
    cta: "日本国内の案件を相談する",
  },
  join: {
    text: "このページは、米国での技術者・施工会社の登録です。日本国内で事業を営む会社さまは、協力会社登録をご利用ください。",
    link: "/ja/contractors",
    cta: "日本の協力会社として登録する",
  },
} as const;

/**
 * What is open today and what waits for the legal review (29 Nov 2026), while JP_MATCHING is off: shown on the home
 * page, the consult and business pages and every dashboard, so no one expects an offer, quote or invoice yet.
 */
export function PhaseNotice({ className = "", link = true, row = false, short }: { className?: string; link?: boolean; row?: boolean; short?: string }) {
  if (jpMatchingOn()) return null;
  // On the home page: one quiet row, label on the left and the link on the right (toyota.jp, 重要なお知らせ; 30 Nov 2026).
  if (row)
    return (
      <div role="note" className={`bg-mist ${className}`}>
        <div className="mx-auto grid max-w-[1280px] gap-x-10 gap-y-2 px-4 py-6 text-[14.5px] leading-relaxed sm:px-8 lg:grid-cols-[170px_1fr_auto] lg:items-start">
          <p className="font-bold text-navy">{JP.phase.label}</p>
          {/* The home page shows one line (1 Dec 2026); the full notice stays on /ja/process and the forms. */}
          {short ? (
            <p className="text-ink/85">{short}</p>
          ) : (
            <div className="text-ink/85">
              <p>
                <b className="text-navy">受付中：</b>
                {JP.phase.now}
              </p>
              <p className="mt-1">
                <b className="text-navy">準備中：</b>
                {JP.phase.later}
              </p>
            </div>
          )}
          {link && (
            <a href="/ja/process" className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-navy hover:underline">
              {JP.phase.link}
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-3.5">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </a>
          )}
        </div>
      </div>
    );
  return (
    <div role="note" className={`rounded-xl bg-white px-5 py-4 text-[14.5px] leading-relaxed text-ink/85 ring-1 ring-orange/40 ${className}`}>
      <p className="font-bold text-orange">{JP.phase.label}</p>
      <p className="mt-1.5">
        <b className="text-navy">受付中：</b>
        {JP.phase.now}
      </p>
      <p className="mt-1">
        <b className="text-navy">準備中：</b>
        {JP.phase.later}
      </p>
      {link && (
        <a href="/ja/process" className="mt-2 inline-block font-semibold text-navy underline underline-offset-4">
          {JP.phase.link}
        </a>
      )}
    </div>
  );
}

/**
 * On the Japanese versions of the US pages (28 Nov 2026, while the Japanese site is on): says the page is for the US and
 * points Japanese businesses to the Japan platform. Nothing changes on the English pages.
 */
export function JpNotice({ lang, page }: { lang: string; page: keyof typeof NOTICES }) {
  if (lang !== "ja" || !jpSiteOn()) return null;
  const n = NOTICES[page];
  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-8">
      <p role="note" className="rounded-xl bg-sky px-5 py-4 text-[15px] leading-relaxed text-navy ring-1 ring-navy/15">
        {n.text}{" "}
        <a href={n.link} className="font-semibold underline underline-offset-4">
          {n.cta}
        </a>
      </p>
    </div>
  );
}
