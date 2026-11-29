import type { Metadata } from "next";
import { getDictionary } from "@/content";
import { JP } from "@/content/jp-platform";
import { JpFees } from "@/components/jp/JpFees";
import { PhaseNotice } from "@/components/jp/JpNotice";
import { Card, PageHead, Shell } from "@/components/Shell";
import { Cta, Label } from "@/components/Typo";
import { jpMeta, jpOnly } from "@/lib/jp/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/process">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return jpMeta("/process", JP.process.metaTitle, JP.process.metaDescription);
}

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
      {rows.map(([k, v]) => (
        <div key={k} className="grid border-b border-line last:border-b-0 sm:grid-cols-[240px_1fr]">
          <dt className="bg-sky px-6 pb-1 pt-4 text-[14.5px] font-bold text-navy sm:py-5">{k}</dt>
          <dd className="px-6 pb-4 pt-1 text-[15px] leading-relaxed sm:py-5">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * 取引の流れ・お取引の条件 (Samuel, 29 Nov 2026): the page sent to Japanese companies before any deal. Every step says
 * who acts, how long it takes, and which document it produces, as Japanese manufacturers' supplier pages do, plus what
 * theirs leave out: reply times, NDA and payment terms. Describes the deal as it happens today (introductions by a
 * person, contracts directly between the companies); revise the flows when JP_MATCHING opens the online tools.
 */
export default async function Process({ params }: PageProps<"/[lang]/process">) {
  const { lang } = await params;
  jpOnly(lang);
  const t = getDictionary("ja");
  const p = JP.process;
  return (
    <Shell lang="ja" t={t} current="/process">
      {/* English readers of a Japan-only page land on the English Japan offer (30 Nov 2026). */}
      <PageHead lang="ja" t={t} path="/japan" label={p.label} title={p.title} intro={p.intro}>
        <nav aria-label="このページの内容" className="mt-7 flex flex-wrap gap-2">
          {p.jump.map((j) => (
            <a key={j.href} href={j.href} className="rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-navy ring-1 ring-navy/15 hover:ring-navy">
              {j.label}
            </a>
          ))}
        </nav>
      </PageHead>

      <div className="mx-auto max-w-[1100px] space-y-16 px-4 py-12 sm:px-8 lg:py-16">
        <PhaseNotice link={false} />

        <section aria-labelledby="policy-title">
          <Label>{p.policy.label}</Label>
          <h2 id="policy-title" className="font-display mt-4 text-[30px] text-navy sm:text-[36px]">
            {p.policy.title}
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.policy.items.map((item) => (
              <li key={item.title} className="rounded-2xl bg-white p-6 ring-1 ring-line">
                <p className="text-[16px] font-bold text-navy">{item.title}</p>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink/80">{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {p.flows.map((flow) => (
          <section key={flow.id} id={flow.id} aria-labelledby={`${flow.id}-title`} className="scroll-mt-24">
            <Label>{flow.tag}</Label>
            <h2 id={`${flow.id}-title`} className="font-display mt-4 text-[30px] text-navy sm:text-[36px]">
              {flow.title}
            </h2>
            <ol className="mt-6 space-y-3">
              {flow.steps.map((s, i) => (
                <li key={s.title} className="grid gap-4 rounded-2xl bg-white p-5 ring-1 ring-line sm:grid-cols-[52px_1fr] sm:p-6">
                  <span className="font-display grid size-11 place-items-center rounded-full bg-navy text-[19px] text-white">{i + 1}</span>
                  <div>
                    <p className="text-[17px] font-bold text-navy">{s.title}</p>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-ink/85">{s.text}</p>
                    <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-[13.5px] sm:grid-cols-3">
                      {(
                        [
                          [p.columns.who, s.who],
                          [p.columns.when, s.when],
                          [p.columns.doc, s.doc],
                        ] as const
                      ).map(([k, v]) => (
                        <div key={k} className="flex gap-2">
                          <dt className="shrink-0 rounded bg-sky px-1.5 font-semibold text-navy">{k}</dt>
                          <dd className="text-ink/80">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6">
              <Cta href={`/ja${flow.cta.href}`} tone={flow.id === "client" ? "orange" : "navy"}>
                {flow.cta.label}
              </Cta>
            </div>
          </section>
        ))}

        <section id="terms" aria-labelledby="terms-title" className="scroll-mt-24">
          <Label>{p.terms.label}</Label>
          <h2 id="terms-title" className="font-display mt-4 text-[30px] text-navy sm:text-[36px]">
            {JP.fees.title}
          </h2>
          <p className="mt-4 max-w-[860px] text-[15.5px] leading-relaxed text-ink/80">{JP.fees.intro}</p>
          <div className="mt-6">
            <JpFees rows />
          </div>
          <div className="mt-6">
            <Rows rows={p.terms.rows} />
          </div>
        </section>

        <section id="documents" aria-labelledby="documents-title" className="scroll-mt-24">
          <Label>{p.documents.label}</Label>
          <h2 id="documents-title" className="sr-only">
            {p.documents.label}
          </h2>
          <div className="mt-5">
            <Rows rows={p.documents.rows} />
          </div>
        </section>

        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24">
          <Label>{p.contact.label}</Label>
          <h2 id="contact-title" className="sr-only">
            {p.contact.label}
          </h2>
          <div className="mt-5">
            <Rows rows={p.contact.rows} />
          </div>
          <p className="mt-4 text-[14px] text-mute">{p.note}</p>
        </section>

        <Card className="text-center">
          <p className="font-display text-[26px] text-navy sm:text-[30px]">{p.ctaTitle}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {p.flows.map((flow) => (
              <Cta key={flow.id} href={`/ja${flow.cta.href}`} tone={flow.id === "client" ? "orange" : flow.id === "business" ? "navy" : "white"}>
                {flow.cta.label}
              </Cta>
            ))}
          </div>
        </Card>
      </div>
    </Shell>
  );
}
