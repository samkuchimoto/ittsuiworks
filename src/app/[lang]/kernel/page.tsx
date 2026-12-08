import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getDictionary } from "@/content";
import { KernelHome } from "@/components/hdph/KernelHome";
import { KERNEL } from "@/content/hdph-site";
import { SITE_URL, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/kernel">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "en") return {};
  return {
    title: KERNEL.meta.title,
    description: KERNEL.meta.description,
    alternates: { canonical: `${SITE_URL}/kernel` },
    openGraph: { type: "website", siteName: "Ittsui Works", url: `${SITE_URL}/kernel`, title: KERNEL.meta.title, description: KERNEL.meta.description, images: [{ url: "/media/og.jpg", width: 1200, height: 630 }] },
  };
}

/** HDPH-SE3, one research line in robotics (8 Dec 2026: off the home page, kept whole). English only. */
export default async function Kernel({ params }: PageProps<"/[lang]/kernel">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  if (lang !== "en") redirect("/kernel");
  return <KernelHome t={getDictionary("en")} />;
}
