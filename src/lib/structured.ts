import { SITE_URL, pathFor, type Locale } from "@/lib/site";

/**
 * schema.org description of an instrument page (16 Dec 2026), so search engines and agents read what it is: a free web
 * application that runs in the browser, with its API. Facts only: no rating, review or offer beyond "free".
 */
export function appLd(lang: Locale, name: string, description: string, path: string, api?: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: `${SITE_URL}${pathFor(lang, path)}`,
    inLanguage: lang,
    applicationCategory: "EngineeringApplication",
    operatingSystem: "Any (runs in the browser)",
    isAccessibleForFree: true,
    ...(api ? { potentialAction: { "@type": "Action", name: "API", target: `${SITE_URL}${api}` } } : {}),
    provider: { "@type": "Organization", name: "Ittsui Works", url: SITE_URL },
  };
}
