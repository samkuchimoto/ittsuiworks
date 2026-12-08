import type { Dict } from "@/content";
import { Footer } from "@/components/Footer";
import { NavBar, TopBar } from "@/components/Header";
import { ArrowIcon } from "@/components/Icons";
import { LangSwitch } from "@/components/LangSwitch";
import { ModelQuick } from "@/components/ModelQuick";
import { Photo } from "@/components/Photo";
import { SITE_MODEL } from "@/content/model-site";
import { jpSiteOn } from "@/lib/jp/flags";
import { jpFooterLinks } from "@/lib/jp/page";
import { BRAND, EMAIL, SITE_URL, pathFor, type Locale } from "@/lib/site";

/**
 * The home page of Ittsui Works as a computational modelling company for physical trade work (Samuel, 6 Dec 2026:
 * "stick 100% to grok recommendation"; 7 Dec: fundamental invention, Manakael's standard, industrial identity kept).
 * First second: the title, and the model answering one tap away. Then the evidence (from results.json via the
 * content), the four doors, his mission word for word, and the sourcing service one line down.
 * His Tokyo photos stay in the hero (3 and 6 Dec 2026).
 */
export function ModelHome({ t, lang }: { t: Dict; lang: Locale }) {
  const S = SITE_MODEL[lang];
  const [heroA, heroB] = t.hero.images;
  const at = (path: string) => pathFor(lang, path);
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND,
    alternateName: "一対ワークス",
    url: SITE_URL,
    logo: `${SITE_URL}/apple-icon.png`,
    email: EMAIL,
    description: S.meta.description,
    parentOrganization: { "@type": "Organization", name: "Kuchimoto LLC" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <TopBar lang={lang} t={t.header} />
      <NavBar lang={lang} items={t.nav} />
      <main id="top">
        <section aria-labelledby="hero-title" className="relative bg-white">
          <div className="relative overflow-hidden lg:flex lg:min-h-[clamp(540px,calc(100svh-250px),700px)] lg:flex-col">
            <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[16/8] lg:absolute lg:inset-0 lg:aspect-auto">
              <Photo name={heroA.name} alt={heroA.alt} priority sizes="100vw" className="hero-a absolute inset-0 size-full object-cover object-[72%_center]" />
              <Photo name={heroB.name} alt="" sizes="100vw" className="hero-b absolute inset-0 size-full object-cover object-[72%_center]" />
              <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,#ffffff_0%,rgba(255,255,255,0.94)_30%,rgba(255,255,255,0.62)_48%,rgba(255,255,255,0)_66%)] lg:block" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white to-transparent lg:hidden" />
            </div>
            <LangSwitch lang={lang} label={t.hero.language} className="absolute right-4 top-4 z-10 sm:right-8 lg:top-7" />
            <div className="relative mx-auto max-w-[1280px] px-4 pb-10 sm:px-8 lg:flex lg:w-full lg:flex-1 lg:items-center lg:pb-32 lg:pt-12 lg:short:pb-28 lg:short:pt-6">
              <div className="max-w-[760px]">
                <p className="text-[13.5px] font-bold uppercase tracking-[0.16em] text-orange">{S.hero.kicker}</p>
                <h1 id="hero-title" className={`font-display mt-4 ${lang === "ja" ? "text-[clamp(24px,8vw,36px)]" : "text-[36px]"} leading-[1.06] tracking-[-0.015em] text-navy [word-break:auto-phrase] sm:text-[50px] lg:text-[60px] lg:short:text-[50px]`}>
                  {S.hero.title.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h1>
                <p className="mt-6 max-w-[540px] text-[17px] leading-[1.7] text-ink/85 [word-break:auto-phrase] lg:text-[18px] lg:short:mt-4">{S.hero.lead}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:short:mt-6">
                  <a
                    href={at("/model")}
                    className="group flex items-center justify-between gap-6 rounded-lg bg-orange px-6 py-[18px] text-[17px] font-semibold text-white shadow-[0_16px_36px_-14px_rgb(200_70_27/0.85)] transition hover:-translate-y-0.5 hover:bg-orange-deep"
                  >
                    {S.hero.primary}
                    <span className="grid size-8 place-items-center rounded-full bg-white/20 transition group-hover:bg-white/30">
                      <ArrowIcon />
                    </span>
                  </a>
                  <a href={at("/tests")} className="group flex items-center justify-between gap-6 rounded-lg bg-navy px-6 py-[18px] text-[17px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-navy-deep">
                    {S.hero.secondary}
                    <span className="grid size-8 place-items-center rounded-full bg-white/15">
                      <ArrowIcon />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-8 lg:-mt-24">
          <div className="rounded-2xl bg-white px-5 py-6 shadow-[0_40px_80px_-40px_rgb(15_39_71/0.55)] ring-1 ring-navy/10 sm:px-8 sm:py-8">
            <ModelQuick lang={lang} />
          </div>
        </div>

        <section aria-labelledby="evidence" className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-8 lg:pt-20">
          <p id="evidence" className="text-[13px] font-bold uppercase tracking-[0.16em] text-mute">{S.figuresLabel}</p>
          <dl className="mt-4 grid gap-px overflow-hidden rounded-2xl bg-line ring-1 ring-line sm:grid-cols-2 lg:grid-cols-4">
            {S.figures.map((f) => (
              <div key={f.label} className="bg-white p-5 sm:p-6">
                <dt className="sr-only">{f.label}</dt>
                <dd className="font-display text-[40px] leading-none text-navy">{f.value}</dd>
                <dd className="mt-2 text-[15px] leading-snug text-ink/85 [word-break:auto-phrase]">{f.label}</dd>
                <dd className="mt-1 text-[13px] text-mute">{f.note}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[13.5px] text-mute">
            {S.figuresNote}{" "}
            <a href={at("/tests")} className="font-semibold text-navy underline underline-offset-2">
              {S.hero.secondary}
            </a>
          </p>
        </section>

        <section aria-label={S.hero.title.join(" ")} className="mx-auto max-w-[1280px] px-4 py-14 sm:px-8 lg:py-20">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {S.doors.map((d) => (
              <li key={d.href}>
                <a href={at(d.href)} className="group flex h-full flex-col rounded-2xl bg-sky p-6 ring-1 ring-navy/10 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_30px_60px_-40px_rgb(15_39_71/0.6)]">
                  <span className="font-display text-[24px] leading-tight text-navy">{d.title}</span>
                  <span className="mt-2 flex-1 text-[15px] leading-relaxed text-ink/80 [word-break:auto-phrase]">{d.text}</span>
                  <ArrowIcon className="mt-4 size-4 text-orange transition group-hover:translate-x-1" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-[15.5px] font-semibold text-orange-deep [word-break:auto-phrase]">{t.hero.mission}</p>
          <p className="mt-3 text-[15px] text-mute">
            {S.sourcing}{" "}
            <a href={at(S.sourcingHref)} className="font-semibold text-navy underline underline-offset-2">
              →
            </a>
          </p>
        </section>
      </main>
      <Footer lang={lang} t={t.footer} nav={t.nav} extra={[...S.footerSourcing, ...(lang === "ja" && jpSiteOn() ? jpFooterLinks() : [])]} />
    </>
  );
}
