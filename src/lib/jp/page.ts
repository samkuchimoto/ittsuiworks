/** Shared by the Japan platform pages: Japanese only, and only while JP_PLATFORM=on. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { jpPlatformOn } from "./flags";

/** 404 for /en/... and for everything while the platform is off. */
export function jpOnly(lang: string): void {
  if (lang !== "ja" || !jpPlatformOn()) notFound();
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
