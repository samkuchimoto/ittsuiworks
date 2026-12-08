import type { Dict } from "@/content";
import { Footer } from "@/components/Footer";
import { NavBar, TopBar } from "@/components/Header";
import { ArrowIcon } from "@/components/Icons";
import { LangSwitch } from "@/components/LangSwitch";
import { Photo } from "@/components/Photo";
import { ReplayConsole } from "@/components/hdph/ReplayConsole";
import { KERNEL, PLAYGROUND, SIM } from "@/content/hdph-site";
import { SITE_MODEL } from "@/content/model-site";
import { BRAND, EMAIL, SITE_URL, pathFor } from "@/lib/site";

/**
 * The English home page as the 7 Dec 2026 blueprint's kernel landing (7 Dec 2026): paper for the prose, graphite for the
 * recorded runs, only Day-0 numbers, labelled as simulation. Samuel's kicker, his mission and his Tokyo photos stay.
 */
const STATUS: Record<string, string> = {
  passed: "bg-[#e6f4ea] text-[#1e6b3a]",
  tested: "bg-[#fff4e0] text-[#8a5a00]",
  "not run": "bg-[#f1f1ee] text-[#55585e]",
  "not built": "bg-[#f1f1ee] text-[#55585e]",
};

export function KernelHome({ t }: { t: Dict }) {
  const lang = "en" as const;
  const S = SITE_MODEL.en;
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
    description: KERNEL.meta.description,
    parentOrganization: { "@type": "Organization", name: "Kuchimoto LLC" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <TopBar lang={lang} t={t.header} />
      <NavBar lang={lang} items={t.nav} />
      <main id="top" className="bg-[#FAFAF8]">
        <section aria-labelledby="hero-title" className="relative">
          <div className="relative overflow-hidden lg:flex lg:min-h-[clamp(520px,calc(100svh-250px),660px)] lg:flex-col">
            <div className="relative aspect-[16/9] overflow-hidden sm:aspect-[16/8] lg:absolute lg:inset-0 lg:aspect-auto">
              <Photo name={heroA.name} alt={heroA.alt} priority sizes="100vw" className="hero-a absolute inset-0 size-full object-cover object-[72%_center]" />
              <Photo name={heroB.name} alt="" sizes="100vw" className="hero-b absolute inset-0 size-full object-cover object-[72%_center]" />
              <div aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(90deg,#FAFAF8_0%,rgba(250,250,248,0.95)_32%,rgba(250,250,248,0.6)_50%,rgba(250,250,248,0)_68%)] lg:block" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FAFAF8] to-transparent lg:hidden" />
            </div>
            <LangSwitch lang={lang} label={t.hero.language} className="absolute right-4 top-4 z-10 sm:right-8 lg:top-7" />
            <div className="relative mx-auto max-w-[1280px] px-4 pb-10 sm:px-8 lg:flex lg:w-full lg:flex-1 lg:items-center lg:pb-36 lg:pt-12">
              <div className="max-w-[720px]">
                <p className="text-[13.5px] font-bold uppercase tracking-[0.16em] text-orange">{S.hero.kicker}</p>
                <h1 id="hero-title" className="font-display mt-4 text-[36px] leading-[1.06] tracking-[-0.015em] text-[#121417] sm:text-[50px] lg:text-[58px]">
                  {KERNEL.title.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h1>
                <p className="mt-6 max-w-[540px] text-[17px] leading-[1.7] text-[#121417]/80 lg:text-[18px]">{KERNEL.lead}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a href={at("/playground")} className="group flex items-center justify-between gap-6 rounded-lg bg-[#121417] px-6 py-[18px] text-[17px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-black">
                    {KERNEL.primary}
                    <span className="grid size-8 place-items-center rounded-full bg-white/15">
                      <ArrowIcon />
                    </span>
                  </a>
                  <a href={at("/notes/00-day0-audit")} className="group flex items-center justify-between gap-6 rounded-lg bg-white px-6 py-[18px] text-[17px] font-semibold text-[#121417] ring-1 ring-[#121417]/20 transition hover:-translate-y-0.5">
                    {KERNEL.secondary}
                    <span className="grid size-8 place-items-center rounded-full bg-[#121417]/5">
                      <ArrowIcon />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-8 lg:-mt-28">
          <p className="mb-2 text-[12.5px] font-semibold uppercase tracking-[0.16em] text-[#121417]/55">{KERNEL.consoleLabel}</p>
          <ReplayConsole t={PLAYGROUND} compact />
        </div>

        <section aria-labelledby="day0" className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-8 lg:pt-20">
          <p id="day0" className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#121417]/55">{KERNEL.figuresLabel}</p>
          <dl className="mt-4 grid gap-px overflow-hidden rounded-2xl bg-[#121417]/10 ring-1 ring-[#121417]/10 sm:grid-cols-2 lg:grid-cols-4">
            {KERNEL.figures.map((f) => (
              <div key={f.label} className="bg-white p-5 sm:p-6">
                <dt className="sr-only">{f.label}</dt>
                <dd className="font-display text-[40px] leading-none text-[#121417]">{f.value}</dd>
                <dd className="mt-2 text-[15px] leading-snug text-[#121417]/85">{f.label}</dd>
                <dd className="mt-1 text-[13px] text-[#121417]/55">{f.note}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[13.5px] text-[#121417]/60">
            {SIM} {KERNEL.scope}{" "}
            <a href={at("/notes/00-day0-audit")} className="font-semibold text-[#121417] underline underline-offset-2">
              {KERNEL.secondary}
            </a>
          </p>
        </section>

        <section aria-labelledby="challenges" className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-8 lg:pt-20">
          <h2 id="challenges" className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#121417]/55">{KERNEL.challengesLabel}</h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KERNEL.challenges.map((c, n) => (
              <li key={c.title} className="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-[#121417]/10">
                <span className="font-mono text-[12px] text-[#121417]/45">0{n + 1}</span>
                <span className="font-display mt-2 text-[21px] leading-tight text-[#121417]">{c.title}</span>
                <span className={`mt-3 self-start rounded-full px-2.5 py-1 text-[12px] font-semibold ${STATUS[c.status]}`}>{c.status}</span>
                <span className="mt-3 text-[14.5px] leading-relaxed text-[#121417]/75">{c.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="Pages" className="mx-auto max-w-[1280px] px-4 py-14 sm:px-8 lg:py-20">
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KERNEL.doors.map((d) => (
              <li key={d.href}>
                <a href={at(d.href)} className="group flex h-full flex-col rounded-2xl bg-[#121417] p-6 text-white transition hover:-translate-y-0.5 hover:bg-black">
                  <span className="font-display text-[24px] leading-tight">{d.title}</span>
                  <span className="mt-2 flex-1 text-[15px] leading-relaxed text-white/70">{d.text}</span>
                  <ArrowIcon className="mt-4 size-4 text-[#ff7a45] transition group-hover:translate-x-1" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-[15.5px] font-semibold text-orange-deep">{t.hero.mission}</p>
          <p className="mt-3 text-[16px] font-semibold text-[#121417]">
            <a href={at(KERNEL.people.href)} className="underline underline-offset-2 hover:text-black">
              {KERNEL.people.label} →
            </a>
          </p>
          <p className="mt-2 text-[15px] text-[#121417]/60">
            <a href={at("/model")} className="underline underline-offset-2 hover:text-[#121417]">
              {KERNEL.earlier} →
            </a>
          </p>
        </section>
      </main>
      <Footer lang={lang} t={t.footer} nav={t.nav} extra={S.footerSourcing} />
    </>
  );
}
