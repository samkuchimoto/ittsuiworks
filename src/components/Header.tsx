import type { Dict } from "@/content";
import type { NavGroup } from "@/content/research-site";
import { searchIndex } from "@/content/search-index";
import { hrefFor } from "@/lib/links";
import { pathFor, type Locale } from "@/lib/site";
import { LangSwitch } from "./LangSwitch";
import { SearchPalette } from "./SearchPalette";
import { Wordmark } from "./Logo";

/** "#faq" lands on the home page section; "/jobs" is a page in the current language. */
export const linkFor = (lang: Locale, href: string, onHome: boolean) => (href.startsWith("#") ? (onHome ? href : `${pathFor(lang)}${href}`) : pathFor(lang, href));

/**
 * The top bar (8 Dec 2026, one palette for the whole site): the logo, two quiet links and one button, the data room.
 * Before: a navy "Request Technicians" button, then a second outlined button for the verified results, which the menu
 * already carries. `showDeal` is kept for the callers and no longer shows anything.
 */
export function TopBar({ lang, t, onHome = true }: { lang: Locale; t: Dict["header"]; onHome?: boolean; showDeal?: boolean }) {
  return (
    <header className="bg-[#FAFAF8]">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 sm:px-8 lg:py-4">
        <a href={pathFor(lang)} aria-label={t.home} className="inline-flex min-w-0">
          <Wordmark />
        </a>
        <div className="flex shrink-0 items-center gap-3 sm:gap-6">
          <nav className="hidden items-center gap-2 text-[14px] font-medium text-[#121417]/70 md:flex">
            {t.links.map((link, i) => (
              <span key={link.href} className="flex items-center gap-2">
                {i > 0 && <span className="text-[#121417]/25" aria-hidden="true">/</span>}
                <a href={linkFor(lang, link.href, onHome)} className="underline-offset-4 hover:text-[#121417] hover:underline">
                  {link.label}
                </a>
              </span>
            ))}
          </nav>
          <a
            href={pathFor(lang, t.ctaHref)}
            className="inline-flex items-center whitespace-nowrap rounded-md bg-[#121417] px-4 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-black sm:px-5 sm:text-[14px]"
          >
            {t.cta}
          </a>
        </div>
      </div>
    </header>
  );
}

/** The menu of the service pages: plain text tabs on paper, sticky while scrolling, the current page underlined. */
export function NavBar({ lang, items, onHome = true, current }: { lang: Locale; items: Dict["nav"]; onHome?: boolean; current?: string }) {
  return (
    <nav aria-label="Main" className="sticky top-0 z-40 border-y border-[#121417]/10 bg-[#FAFAF8]/95 backdrop-blur supports-[backdrop-filter]:bg-[#FAFAF8]/85">
      <ul className="no-scrollbar mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-2 sm:gap-2 sm:px-6">
        {items.map((item) => (
          <li key={item.href} className="shrink-0">
            <a
              href={linkFor(lang, item.href, onHome)}
              aria-current={current === item.href ? "page" : undefined}
              className="flex h-[50px] items-center whitespace-nowrap px-2.5 text-[14px] font-medium text-[#121417]/65 transition hover:text-[#121417] aria-[current=page]:text-[#121417] aria-[current=page]:shadow-[inset_0_-2px_0_#121417] sm:px-3 sm:text-[15px]"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const bare = (href: string) => href.split("#")[0];
const MENU = { en: { menu: "Menu", close: "Close" }, ja: { menu: "メニュー", close: "閉じる" } };

/**
 * The research site's one bar (16 Dec 2026; paper, as the rest of the site, since 17 Dec): sticky, the logo, the four groups marked "↳", search, the
 * language and the data room. Wide screens open each group's pages on hover or keyboard focus; phones get one full
 * menu (a details element, so it works without JavaScript). Under the bar, the current group's pages, except on home.
 */
export function ResearchBar({ lang, t, groups, current, path }: { lang: Locale; t: Dict["header"]; groups: NavGroup[]; current?: string; path?: string }) {
  const active = current === "/" ? null : groups.find((g) => g.href === current || g.items.some((i) => bare(i.href) === current)) ?? (current?.startsWith("/docs") ? groups.find((g) => g.href === "/developers") : null) ?? null;
  const sub = active && active.items.length > 1 && current !== "/" ? active : null;
  const M = MENU[lang];
  const lab = lang === "ja" ? "言語" : "Language";
  return (
    <header className="sticky top-0 z-40 border-b border-[#121417]/10 bg-[#FAFAF8] text-[#121417]">
      <div className="mx-auto flex h-[64px] max-w-[1440px] items-center gap-3 px-4 sm:px-8">
        <a href={pathFor(lang)} aria-label={t.home} className="inline-flex min-w-0 shrink-0">
          <Wordmark />
        </a>
        <nav aria-label="Main" className="ml-4 hidden h-full lg:block xl:ml-10">
          <ul className="flex h-full items-stretch">
            {groups.map((g) => (
              <li key={g.href} className="group relative flex">
                <a
                  href={pathFor(lang, g.href)}
                  aria-current={active === g ? "true" : undefined}
                  className="flex items-center gap-1.5 whitespace-nowrap px-3 text-[14.5px] font-medium text-[#121417]/65 transition hover:text-[#121417] aria-[current=true]:text-[#121417] aria-[current=true]:shadow-[inset_0_-2px_0_#121417]"
                >
                  <span aria-hidden className="text-[#121417]/30">↳</span>
                  {g.label}
                </a>
                <div className="invisible absolute left-0 top-full z-50 w-[320px] opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <ul className="rounded-xl bg-white p-2 shadow-[0_24px_60px_-20px_rgb(18_20_23/0.35)] ring-1 ring-[#121417]/10">
                    {g.items.map((i) => (
                      <li key={i.href}>
                        <a href={hrefFor(lang, i.href)} className="block rounded-lg px-3 py-2.5 hover:bg-[#121417]/[0.04]">
                          <span className="block text-[14.5px] font-semibold text-[#121417]">{i.label}</span>
                          <span className="block text-[13px] text-[#121417]/55">{i.note}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-3 sm:gap-5">
          <SearchPalette items={searchIndex(lang)} lang={lang} />
          {path && <LangSwitch lang={lang} path={path} label={lab} tone="bar" className="hidden md:inline-flex" />}
          {t.links.map((link) => (
            <a key={link.href} href={linkFor(lang, link.href, false)} className="hidden text-[13.5px] font-medium text-[#121417]/70 hover:text-[#121417] xl:inline">
              {link.label}
            </a>
          ))}
          <a href={pathFor(lang, t.ctaHref)} className="hidden whitespace-nowrap rounded-md bg-[#121417] px-4 py-2 text-[13.5px] font-semibold text-white transition hover:bg-black sm:inline-flex">
            {t.cta}
          </a>
          <details className="group/menu lg:hidden">
            <summary className="flex h-[34px] cursor-pointer list-none items-center gap-2 text-[13.5px] font-semibold text-[#121417] [&::-webkit-details-marker]:hidden">
              <span className="group-open/menu:hidden">{M.menu}</span>
              <span className="hidden group-open/menu:inline">{M.close}</span>
              <svg aria-hidden viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path className="group-open/menu:hidden" d="M3 6h14M3 10h14M3 14h14" />
                <path className="hidden group-open/menu:block" d="M5 5l10 10M15 5L5 15" />
              </svg>
            </summary>
            <div className="fixed inset-x-0 bottom-0 top-[64px] overflow-y-auto border-t border-[#121417]/10 bg-[#FAFAF8] px-4 pb-12 pt-2 sm:px-8">
              <ul>
                {groups.map((g) => (
                  <li key={g.href} className="border-b border-[#121417]/10 py-5">
                    <a href={pathFor(lang, g.href)} className="font-display flex items-center gap-2 text-[28px] leading-none">
                      <span aria-hidden className="text-[#c8461b]">↳</span>
                      {g.label}
                    </a>
                    <ul className="mt-3 grid gap-x-4 sm:grid-cols-2">
                      {g.items.map((i) => (
                        <li key={i.href}>
                          <a href={hrefFor(lang, i.href)} className="block py-2">
                            <span className="block text-[15px] font-semibold">{i.label}</span>
                            <span className="block text-[13px] text-[#121417]/55">{i.note}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                {path && <LangSwitch lang={lang} path={path} label={lab} tone="bar" />}
                {t.links.map((link) => (
                  <a key={link.href} href={linkFor(lang, link.href, false)} className="text-[14px] font-medium text-[#121417]/75 underline underline-offset-4">
                    {link.label}
                  </a>
                ))}
                <a href={pathFor(lang, t.ctaHref)} className="rounded-md bg-[#121417] px-4 py-2.5 text-[14px] font-semibold text-white">
                  {t.cta}
                </a>
              </div>
            </div>
          </details>
        </div>
      </div>
      {sub && (
        <nav aria-label={sub.label} className="border-t border-[#121417]/[0.06]">
          <ul className="no-scrollbar mx-auto flex max-w-[1440px] gap-1 overflow-x-auto px-2 sm:px-6">
            {sub.items.map((i) => (
              <li key={i.href} className="shrink-0">
                <a
                  href={hrefFor(lang, i.href)}
                  aria-current={bare(i.href) === current && !i.href.includes("#") ? "page" : undefined}
                  className="flex h-[38px] items-center whitespace-nowrap px-2.5 text-[13px] text-[#121417]/55 transition hover:text-[#121417] aria-[current=page]:font-semibold aria-[current=page]:text-[#c8461b] sm:px-3"
                >
                  {i.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
