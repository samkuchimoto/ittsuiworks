/** Shared by the Japan platform pages: Japanese only, and only while the Japanese site is on (JP_SITE). */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JP } from "@/content/jp-platform";
import { jpMatchingOn, jpSiteOn } from "./flags";

/** The footer's Japan links; the public project board only once the transaction workflows are on. */
export const jpFooterLinks = () => JP.footer.extra.filter((l) => l.href !== "/projects" || jpMatchingOn());

/** 404 for /en/... and for everything while the platform is off. */
export function jpOnly(lang: string): void {
  if (lang !== "ja" || !jpSiteOn()) notFound();
}

/** A page that exists in Japanese only: canonical and hreflang point to itself (x-default too). */
export function jpMeta(path: string, title: string, description: string): Metadata {
  const url = `/ja${path}`;
  return {
    title,
    description,
    alternates: { canonical: url, languages: { ja: url, "x-default": url } },
    openGraph: { type: "website", locale: "ja_JP", title, description, url, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
    manifest: "/business.webmanifest",
  };
}
