import type { Metadata } from "next";
import QRCode from "qrcode";
import { JP } from "@/content/jp-platform";
import { UI_JA } from "@/content/home-ui";
import { Wordmark } from "@/components/Logo";
import { PrintButton } from "@/components/jp/PrintButton";
import { jpMeta, jpOnly } from "@/lib/jp/page";
import { EMAIL, SITE_URL } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/document">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return jpMeta("/document", `${UI_JA.document.title}｜一対ワークス`, "人が見つからない現場に、確認済みの協力会社を。発注企業・協力会社・紹介パートナーの皆さま向けのご紹介資料（A4・2枚）。印刷・PDFで保存できます。");
}

/** A QR code as inline SVG, made at build time: nothing is loaded from elsewhere when the page is opened or printed. */
const qr = (url: string) => QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0f2747", light: "#ffffff" } });

function Qr({ svg, label, url }: { svg: string; label: string; url: string }) {
  return (
    <figure className="flex items-center gap-4">
      <span className="block size-[96px] shrink-0 [&_svg]:size-full" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption>
        <span className="block text-[13px] font-bold text-navy">{label}</span>
        <span className="mt-1 block whitespace-nowrap text-[11px] text-mute">{url.replace("https://", "")}</span>
      </figcaption>
    </figure>
  );
}

/** One A4 sheet: on screen a white page with a shadow, in print exactly one page. */
function Sheet({ children }: { children: React.ReactNode }) {
  return (
    <section className="sheet mx-auto flex w-full max-w-[210mm] flex-col bg-white p-[12mm] shadow-[0_30px_60px_-30px_rgb(15_39_71/0.45)] ring-1 ring-navy/10 print:h-[297mm] print:max-w-none print:shadow-none print:ring-0">
      {children}
    </section>
  );
}

/**
 * The printable introduction (Samuel, 30 Nov 2026: to introduce the site in person to a Japanese businessman and his
 * network). Two A4 sheets: for clients (the problem, the answer, three steps, why it is safe) and for contractors and
 * referral partners (fees, how to join), each with QR codes, then the company as it is (a US LLC, no office in Japan).
 * Every line is a term the site already states.
 */
export default async function Document({ params }: PageProps<"/[lang]/document">) {
  const { lang } = await params;
  jpOnly(lang);
  const D = UI_JA.document;
  const urls = { consult: `${SITE_URL}/ja/consult`, contractors: `${SITE_URL}/ja/contractors`, partner: `${SITE_URL}/ja/partner-program` };
  const [qConsult, qContractors, qPartner] = await Promise.all([qr(urls.consult), qr(urls.contractors), qr(urls.partner)]);
  const head = (subtitle: string) => (
    <header className="flex items-end justify-between border-b-2 border-navy pb-3">
      <Wordmark />
      <p className="text-right text-[12px] leading-snug text-mute">
        {D.title}・{subtitle}
        <br />
        {D.edition}
      </p>
    </header>
  );
  return (
    <main className="min-h-screen bg-mist py-8 print:bg-white print:py-0">
      <style>{"@page { size: A4; margin: 0; } @media print { .sheet { break-after: page; } .sheet:last-child { break-after: auto; } }"}</style>
      <div className="mx-auto mb-6 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <a href="/ja" className="text-[15px] font-semibold text-navy underline underline-offset-4 hover:text-orange">
          ← {D.back}
        </a>
        <PrintButton label={D.print} />
      </div>
      <div className="space-y-8 px-2 print:space-y-0 print:px-0">
        <Sheet>
          {head(D.client)}
          <p className="mt-6 inline-block self-start bg-navy px-3 py-1.5 text-[12.5px] font-bold tracking-[0.1em] text-white">{UI_JA.hero.badge}</p>
          <h1 className="font-display mt-3 text-[30px] leading-[1.3] text-navy">
            {UI_JA.hero.title.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </h1>
          <p className="mt-3 text-[13.5px] leading-[1.8] text-ink/85">{UI_JA.hero.lead}</p>

          <h2 className="mt-6 text-[14px] font-bold text-navy">{UI_JA.problem.title}</h2>
          <div className="mt-2 grid grid-cols-3 gap-3">
            {UI_JA.problem.items.map((p) => (
              <div key={p.label} className="rounded-lg bg-sky p-3">
                <p className="text-[11.5px] font-bold leading-snug text-navy">{p.label}</p>
                <p className="font-display mt-1 text-navy">
                  <span className="text-[28px] leading-none">{p.value}</span>
                  <span className="text-[14px]">{p.unit}</span>
                </p>
                <p className="mt-1 text-[11px] leading-snug text-ink/80">{p.text}</p>
                <p className="mt-1 text-[9.5px] leading-snug text-mute">{p.source}</p>
              </div>
            ))}
          </div>
          <p className="font-display mt-3 text-[15px] text-navy">{UI_JA.problem.answer}</p>

          <h2 className="mt-5 text-[14px] font-bold text-navy">{UI_JA.steps.title}</h2>
          <ol className="mt-2 grid grid-cols-3 gap-3">
            {UI_JA.steps.items.map((s, i) => (
              <li key={s.title} className="rounded-lg p-3 ring-1 ring-line">
                <p className="flex items-center gap-2 text-[13.5px] font-bold text-navy">
                  <span className="grid size-6 place-items-center rounded-full bg-navy text-[12px] text-white">{i + 1}</span>
                  {s.title}
                  <span className="ml-auto text-[11px] font-bold text-orange">{s.tag}</span>
                </p>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink/85">{s.text}</p>
              </li>
            ))}
          </ol>

          <h2 className="mt-5 text-[14px] font-bold text-navy">{UI_JA.trust.title}</h2>
          <ul className="mt-2 grid grid-cols-3 gap-3">
            {UI_JA.trust.items.map((x) => (
              <li key={x.title} className="rounded-lg bg-mist p-3">
                <p className="text-[13px] font-bold text-navy">{x.title}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-ink/85">{x.text}</p>
              </li>
            ))}
          </ul>

          <div className="mt-auto flex items-end justify-between gap-6 border-t border-line pt-4">
            <Qr svg={qConsult} label={D.consultQr} url={urls.consult} />
            <p className="max-w-[60%] text-right text-[11px] leading-relaxed text-mute">
              {UI_JA.steps.contract}
              <br />
              {EMAIL}
            </p>
          </div>
        </Sheet>

        <Sheet>
          {head(D.business)}
          <h2 className="font-display mt-6 text-[24px] leading-snug text-navy">{UI_JA.feeFlow.title}</h2>
          <p className="mt-2 text-[13px] leading-[1.8] text-ink/85">{UI_JA.feeFlow.intro}</p>

          <div className="mt-5 grid grid-cols-2 gap-4">
            {[
              { block: D.contractor, svg: qContractors, label: D.contractorQr, url: urls.contractors },
              { block: D.partner, svg: qPartner, label: D.partnerQr, url: urls.partner },
            ].map(({ block, svg, label, url }) => (
              <div key={block.title} className="flex flex-col rounded-lg p-4 ring-1 ring-line">
                <p className="text-[15px] font-bold text-navy">{block.title}</p>
                <ul className="mt-2 space-y-1.5">
                  {block.points.map((pt) => (
                    <li key={pt} className="flex gap-2 text-[12px] leading-relaxed text-ink/85">
                      <span aria-hidden="true" className="text-orange">●</span>
                      {pt}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-4">
                  <Qr svg={svg} label={label} url={url} />
                </div>
              </div>
            ))}
          </div>

          <ul className="mt-4 space-y-1 text-[11.5px] leading-relaxed text-ink/85">
            {JP.facts.map((f) => (
              <li key={f}>・{f}</li>
            ))}
          </ul>

          <h2 className="mt-5 text-[14px] font-bold text-navy">{D.company}</h2>
          <dl className="mt-2 overflow-hidden rounded-lg ring-1 ring-line">
            {JP.company.rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_1fr] border-b border-line text-[11px] last:border-b-0">
                <dt className="bg-sky px-3 py-1.5 font-bold text-navy">{k}</dt>
                <dd className="px-3 py-1.5 leading-snug text-ink/85">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-auto pt-3 text-right text-[10.5px] text-mute">{SITE_URL.replace("https://", "")}/ja</p>
        </Sheet>
      </div>
    </main>
  );
}
