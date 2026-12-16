import type { Dict } from "@/content";
import type { NavGroup } from "@/content/research-site";
import { searchIndex } from "@/content/search-index";
import { hrefFor } from "@/lib/links";
import { pathFor, type Locale } from "@/lib/site";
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

/** The menu: plain text tabs on paper, sticky while scrolling, the current page underlined. Scrolls sideways on narrow phones. */
export function NavBar({ lang, items, onHome = true, current, groups }: { lang: Locale; items: Dict["nav"]; onHome?: boolean; current?: string; groups?: NavGroup[] }) {
  if (groups) return <GroupNav lang={lang} groups={groups} current={current} />;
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

/**
 * The research menu in four groups (15 Dec 2026): a short top row; under it, the current group's pages; on wide screens a
 * panel of each group's pages on hover or keyboard focus. Plain links; search everything with ⌘K (16 Dec 2026).
 */
function GroupNav({ lang, groups, current }: { lang: Locale; groups: NavGroup[]; current?: string }) {
  const active = groups.find((g) => g.href === current || g.items.some((i) => bare(i.href) === current)) ?? (current?.startsWith("/docs") ? groups.find((g) => g.href === "/developers") : null) ?? null;
  return (
    <nav aria-label="Main" className="sticky top-0 z-40 border-y border-[#121417]/10 bg-[#FAFAF8]/95 backdrop-blur supports-[backdrop-filter]:bg-[#FAFAF8]/85">
      <ul className="mx-auto flex max-w-[1280px] gap-1 px-2 sm:gap-2 sm:px-6">
        {groups.map((g) => (
          <li key={g.href} className="group relative shrink-0">
            <a
              href={pathFor(lang, g.href)}
              aria-current={active === g ? "true" : undefined}
              className="flex h-[50px] items-center whitespace-nowrap px-2.5 text-[14.5px] font-medium text-[#121417]/65 transition hover:text-[#121417] aria-[current=true]:text-[#121417] aria-[current=true]:shadow-[inset_0_-2px_0_#121417] sm:px-3 sm:text-[15px]"
            >
              {g.label}
            </a>
            <div className="invisible absolute left-0 top-full z-50 hidden w-[300px] pt-1 opacity-0 transition lg:block lg:group-focus-within:visible lg:group-focus-within:opacity-100 lg:group-hover:visible lg:group-hover:opacity-100">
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
        <li className="ml-auto flex items-center pl-1">
          <SearchPalette items={searchIndex(lang)} lang={lang} />
        </li>
      </ul>
      {active && active.items.length > 1 && (
        <ul className="no-scrollbar mx-auto flex max-w-[1280px] gap-1 overflow-x-auto border-t border-[#121417]/[0.06] px-2 sm:px-6">
          {active.items.map((i) => (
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
      )}
    </nav>
  );
}
