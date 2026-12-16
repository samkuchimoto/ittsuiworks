import { pathFor, type Locale } from "./site";

/** Pages that exist in English only: a Japanese link goes straight to them, labelled （英語）. */
export const EN_ONLY = ["/test", "/dk", "/kernel", "/playground"];

/** A site link in a language: files, the API, llms.txt and English-only pages keep their one address. */
export function hrefFor(lang: Locale, href: string): string {
  if (/^https?:\/\//.test(href) || href.startsWith("#")) return href;
  const path = href.split(/[?#]/)[0];
  if (path.startsWith("/api/") || path.startsWith("/sdk/") || path === "/llms.txt" || EN_ONLY.includes(path)) return href;
  return pathFor(lang, href);
}
