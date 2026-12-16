import type { MetadataRoute } from "next";
import { allLiveJobs } from "@/lib/market";
import { SITE_URL } from "@/lib/site";
import { jpMatchingOn, jpSiteOn } from "@/lib/jp/flags";

/** Every public page in both languages, then every live job (once, in the language it was written in). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Built at request time, so a job is in the sitemap the moment it goes live.
  const both = (path: string, priority: number): MetadataRoute.Sitemap => {
    const en = `${SITE_URL}${path === "/" ? "" : path}`;
    const ja = `${SITE_URL}/ja${path === "/" ? "" : path}`;
    const alternates = { languages: { en, ja } };
    return [
      { url: en, priority, alternates },
      { url: ja, priority: Math.max(0.1, priority - 0.1), alternates },
    ];
  };
  const pages = [
    ...both("/", 1),
    // The research and invention company (8 Dec 2026): research, verified results, services.
    ...both("/research", 0.95),
    ...both("/results", 0.95),
    ...both("/explore", 0.9),
    ...both("/developers", 0.9),
    ...both("/docs", 0.9),
    ...["api", "mcp", "sdk", "updates", "data"].flatMap((s) => both(`/docs/${s}`, 0.7)),
    ...both("/lab", 0.95),
    ...both("/services", 0.7),
    // Image credits and the archive of the founder's earlier photographs (8 Dec 2026).
    ...both("/credits", 0.3),
    ...both("/archive", 0.3),
    // HDPH-SE3 (7 Dec 2026), English only; the kernel page since 8 Dec 2026.
    { url: `${SITE_URL}/kernel`, priority: 0.85 },
    { url: `${SITE_URL}/playground`, priority: 0.85 },
    // Ittsui Test · Contact (9 Dec 2026), English only.
    { url: `${SITE_URL}/test`, priority: 0.95 },
    // DK (10 Dec 2026), English only.
    { url: `${SITE_URL}/dk`, priority: 0.95 },
    ...both("/notes/00-day0-audit", 0.95),
    { url: `${SITE_URL}/eu-2027`, priority: 0.8 },
    { url: `${SITE_URL}/diligence`, priority: 0.8 },
    // The model company (6-7 Dec 2026): the task model, its tests, the recording protocol, an example report.
    ...both("/model", 1),
    ...both("/tests", 0.95),
    ...both("/protocol", 0.9),
    ...both("/model/report", 0.8),
    // The sourcing service stays live (footer).
    ...both("/request", 0.7),
    ...both("/post-project", 0.6),
    ...both("/join", 0.6),
    ...both("/jobs", 0.6),
    // The Human Capability Check (30 Nov 2026), English and Japanese.
    ...both("/human", 1),
    ...both("/post-job", 0.6),
    ...both("/terms", 0.2),
    ...both("/privacy", 0.2),
    // English only: technician placement is for US hires (17 Nov 2026).
    { url: `${SITE_URL}/technicians`, priority: 0.85 },
    // English only: the deal and order page for US clients (22 Nov 2026).
    { url: `${SITE_URL}/deal`, priority: 0.9 },
    // English only: Japanese contractors for companies outside Japan (30 Nov 2026).
    { url: `${SITE_URL}/japan`, priority: 0.9 },
    // English only: the human force of physical AI (30 Nov 2026).
    { url: `${SITE_URL}/physical-ai`, priority: 1 },
    // Questions and company (1 Dec 2026), moved off the home pages.
    { url: `${SITE_URL}/faq`, priority: 0.6 },
    // Japanese only: the Japan commercial platform (28 Nov 2026); the project board only once matching is on.
    ...(jpSiteOn() ? ["/process", "/consult", "/contractors", "/partner-program", "/document", "/faq", ...(jpMatchingOn() ? ["/projects"] : []), "/disclosures", "/business-terms"].map((p) => ({ url: `${SITE_URL}/ja${p}`, priority: p === "/disclosures" || p === "/business-terms" ? 0.3 : 0.9 })) : []),
  ];
  const jobs = await allLiveJobs().catch(() => []);
  return [
    ...pages,
    ...jobs.map((job) => ({
      url: `${SITE_URL}${job.lang === "ja" ? "/ja" : ""}/jobs/${job.id}`,
      lastModified: job.published_at ?? undefined,
      priority: 0.7,
      alternates: { languages: { en: `${SITE_URL}/jobs/${job.id}`, ja: `${SITE_URL}/ja/jobs/${job.id}` } },
    })),
  ];
}
