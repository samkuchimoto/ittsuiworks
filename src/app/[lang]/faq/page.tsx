import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/content";
import { JP } from "@/content/jp-platform";
import { UI_EN, UI_JA } from "@/content/home-ui";
import { PlusIcon } from "@/components/Icons";
import { PageHead, Shell } from "@/components/Shell";
import { Label, Title } from "@/components/Typo";
import { jpMatchingOn, jpSiteOn } from "@/lib/jp/flags";
import { alternates } from "@/lib/seo";
import { EMAIL, isLocale, pathFor } from "@/lib/site";

/**
 * Questions and company (1 Dec 2026): the FAQ and the full company table, moved here from the two home pages when
 * Samuel asked for a seventh of the English text and a fifth of the Japanese. Nothing was deleted: every answer and
 * every company row is one click from the home page.
 */
const copy = {
  en: { label: "FAQ", title: UI_EN.home.faq, metaTitle: "Questions and company | Ittsui Works", description: "Answers about fees, hiring, projects and privacy, and the company behind Ittsui Works." },
  ja: { label: "よくあるご質問", title: UI_JA.home.faq, metaTitle: "よくあるご質問・会社概要｜一対ワークス", description: "料金、ご紹介の流れ、協力会社の確認、契約とお支払いについてのご質問と、運営会社の情報です。" },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/faq">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang) || (lang === "ja" && !jpSiteOn())) return {};
  const c = copy[lang];
  return { title: c.metaTitle, description: c.description, alternates: alternates(lang, "/faq") };
}

export default async function Faq({ params }: PageProps<"/[lang]/faq">) {
  const { lang } = await params;
  if (!isLocale(lang) || (lang === "ja" && !jpSiteOn())) notFound();
  const t = getDictionary(lang);
  const c = copy[lang];
  const jp = lang === "ja";
  // While introductions are made by a person, some Japanese answers differ, and two questions are added (jp-platform.ts).
  const items = jp ? [...JP.faq.items.map((i) => (!jpMatchingOn() && JP.faqNow[i.q] ? { ...i, a: JP.faqNow[i.q] } : i)), ...JP.faqMore] : t.faq.items;
  const company = jp ? JP.company : t.company;
  const contact = jp ? JP.contact : t.contact;
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };

  return (
    <Shell lang={lang} t={t} current="/faq">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHead lang={lang} t={t} path="/faq" label={c.label} title={c.title} />

      <section id="faq" aria-label={c.label} className="scroll-mt-16 py-14 lg:py-20">
        <div className="mx-auto max-w-[1100px] px-4 sm:px-8">
          <div className="divide-y divide-line border-y border-line">
            {items.map((item) => (
              <details key={item.q} className="group">
                <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-[16.5px] font-semibold text-navy">
                  <span className="flex gap-4">
                    <span aria-hidden="true" className="font-display text-[20px] leading-none text-orange">
                      Q
                    </span>
                    {item.q}
                  </span>
                  <span className="faq-plus grid size-9 shrink-0 place-items-center rounded-full ring-1 ring-line transition group-hover:ring-navy">
                    <PlusIcon />
                  </span>
                </summary>
                <p className="flex gap-4 pb-7 pr-12 text-[15.5px] leading-relaxed text-ink/80">
                  <span aria-hidden="true" className="font-display text-[20px] leading-none text-navy">
                    A
                  </span>
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="company" aria-labelledby="company-title" className="scroll-mt-16 bg-mist py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1100px] gap-12 px-4 sm:px-8 lg:grid-cols-[2fr_1fr] lg:gap-14">
          <div>
            <Label>{company.label}</Label>
            <Title id="company-title">{company.title}</Title>
            <dl className="mt-8 overflow-hidden rounded-2xl bg-white ring-1 ring-line">
              {company.rows.map(([key, value]) => (
                <div key={key} className="grid border-b border-line last:border-b-0 sm:grid-cols-[200px_1fr]">
                  <dt className="bg-sky px-6 pb-1 pt-4 text-[14.5px] font-bold text-navy sm:py-5">{key}</dt>
                  <dd className="px-6 pb-4 pt-1 text-[15px] leading-relaxed sm:py-5">
                    {value === EMAIL ? (
                      <a href={`mailto:${EMAIL}`} className="font-semibold text-navy underline underline-offset-4">
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {jp && (
              <a href={pathFor("ja", "/disclosures")} className="mt-5 inline-flex text-[15px] font-semibold text-navy underline underline-offset-4">
                {JP.company.disclosures} →
              </a>
            )}
          </div>
          <div id="contact" className="scroll-mt-24 lg:pt-[92px]">
            <div className="rounded-2xl bg-navy p-8 text-white">
              <Label light>{contact.label}</Label>
              <p className="font-display mt-4 text-[26px] leading-tight">{contact.title}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-white/80">
                {contact.text.split(EMAIL)[0]}
                <a href={`mailto:${EMAIL}`} className="break-all font-semibold text-amber underline underline-offset-4">
                  {EMAIL}
                </a>
                {contact.text.split(EMAIL)[1] ?? ""}
              </p>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
