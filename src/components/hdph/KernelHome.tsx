import type { Dict } from "@/content";
import { Footer } from "@/components/Footer";
import { NavBar, TopBar } from "@/components/Header";
import { ArrowIcon } from "@/components/Icons";
import { LangSwitch } from "@/components/LangSwitch";
import { Plate } from "@/components/Plate";
import { ReplayConsole } from "@/components/hdph/ReplayConsole";
import { KERNEL, PLAYGROUND, SIM } from "@/content/hdph-site";
import { RESEARCH } from "@/content/research-site";
import { pathFor } from "@/lib/site";

/**
 * /kernel: HDPH-SE3, one research line in robotics (the English home from 7 to 8 Dec 2026; moved when the home became
 * the research mission). Paper for the prose, graphite for the recorded runs, R1 numbers, labelled as simulation,
 * failures included. Its photograph is someone else's robot, credited and marked not ours (components/Plate).
 */
const STATUS: Record<string, string> = {
  passed: "bg-[#e6f4ea] text-[#1e6b3a]",
  tested: "bg-[#fff4e0] text-[#8a5a00]",
  "not run": "bg-[#f1f1ee] text-[#55585e]",
  "not built": "bg-[#f1f1ee] text-[#55585e]",
  failed: "bg-[#fde8e4] text-[#9b2c17]",
};

export function KernelHome({ t }: { t: Dict }) {
  const lang = "en" as const;
  const at = (path: string) => pathFor(lang, path);
  return (
    <>
      <TopBar lang={lang} t={t.header} onHome={false} />
      <NavBar lang={lang} items={t.nav} onHome={false} current="/research" />
      <main id="top" className="bg-[#FAFAF8]">
        <section aria-labelledby="hero-title" className="relative">
          <div className="mx-auto max-w-[1280px] px-4 pb-12 pt-6 sm:px-8 lg:pb-14 lg:pt-8">
            <div className="flex justify-end">
              <LangSwitch lang={lang} label={t.hero.language} />
            </div>
            <div className="mt-4 grid gap-10 lg:mt-2 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-16">
              <div className="max-w-[720px]">
                <p className="text-[13.5px] font-bold uppercase tracking-[0.16em] text-orange">{KERNEL.kicker}</p>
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
              <Plate id="astrobee" lang={lang} priority sizes="(min-width: 1024px) 34vw, 100vw" imgClassName="aspect-[4/3] w-full rounded-2xl object-cover" />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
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
            <a href={at("/results#r1")} className="font-semibold text-[#121417] underline underline-offset-2">
              {KERNEL.doors[0].title}
            </a>
          </p>
        </section>

        <section aria-labelledby="challenges" className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-8 lg:pt-20">
          <h2 id="challenges" className="text-[13px] font-bold uppercase tracking-[0.16em] text-[#121417]/55">{KERNEL.challengesLabel}</h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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
          <p className="mt-10 text-[16px] font-semibold text-[#121417]">
            <a href={at("/research")} className="underline underline-offset-2 hover:text-black">
              ← {KERNEL.back}
            </a>
          </p>
        </section>
      </main>
      <Footer lang={lang} t={t.footer} nav={t.nav} extra={RESEARCH.en.footerLinks} />
    </>
  );
}
