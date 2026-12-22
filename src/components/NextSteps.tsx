import { hrefFor } from "@/lib/links";
import type { Locale } from "@/lib/site";

const LABELS = {
  en: { title: "Next", docs: "Read the docs", record: "See it in the record", build: "Build with it" },
  ja: { title: "次へ", docs: "ドキュメントを読む", record: "記録で見る", build: "これで組み立てる" },
};

/** Where each page leads (16 Dec 2026): its docs, its place in the record, and the SDK. */
const NEXT: Record<string, [docs: string, record: string]> = {
  "/test": ["/docs/api#contact", "/explore?o=v1"],
  "/dk": ["/docs/api#dk", "/explore?o=dk4"],
  "/lab": ["/docs/api#impact", "/explore?o=i-impact"],
  "/explore": ["/docs/api#record", "/docs/updates"],
  "/results": ["/docs/api#record", "/explore"],
};

export const hasNextSteps = (current?: string) => !!current && current in NEXT;

export function NextSteps({ lang, current }: { lang: Locale; current: string }) {
  const L = LABELS[lang];
  const [docs, record] = NEXT[current];
  const links: [string, string][] = [
    [L.docs, docs],
    [L.record, record],
    [L.build, "/developers"],
  ];
  return (
    <section aria-label={L.title} className="bg-[#121417] text-white">
      <div className="mx-auto grid max-w-[1280px] gap-px px-4 py-10 sm:grid-cols-3 sm:px-8">
        {links.map(([label, href]) => (
          <a key={href} href={hrefFor(lang, href)} className="group flex items-baseline justify-between gap-4 border-t border-white/15 py-5 sm:mr-8">
            <span className="font-display text-[24px] leading-tight">{label}</span>
            <span className="text-[20px] text-[#ff8a6b] transition group-hover:translate-x-1">→</span>
          </a>
        ))}
      </div>
    </section>
  );
}
