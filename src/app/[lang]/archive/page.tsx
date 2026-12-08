import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { Paper } from "@/components/hdph/Paper";
import { getDictionary } from "@/content";
import { IMAGERY } from "@/content/imagery";
import { alternates } from "@/lib/seo";
import { isLocale } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/archive">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const A = IMAGERY[lang].archivePage;
  return { title: A.metaTitle, description: A.metaDescription, alternates: alternates(lang, "/archive") };
}

/**
 * The founder's own photographs, kept (Samuel, 8 Dec 2026: "Preserve my original photographs in the archive"). They led
 * the site until the imagery changed to photographs of the fields we work in. The files are unchanged in public/media,
 * with the old link preview in public/media/archive.
 */
export default async function Archive({ params }: PageProps<"/[lang]/archive">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const A = IMAGERY[lang].archivePage;
  return (
    <Shell lang={lang} t={getDictionary(lang)} current="/archive">
      <Paper lang={lang} path="/archive" label={A.label} title={A.title} intro={A.intro}>
        <ul className="grid gap-6">
          {A.photos.map((p) => (
            <li key={p.name}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/media/${p.name}-1100.webp`}
                  srcSet={[720, 1100, 1672].map((w) => `/media/${p.name}-${w}.webp ${w}w`).join(", ")}
                  sizes="(min-width: 1280px) 1216px, 100vw"
                  alt={p.alt}
                  width={1672}
                  height={941}
                  loading="lazy"
                  decoding="async"
                  className="w-full rounded-2xl"
                />
                <figcaption className="mt-2 text-[13px] text-[#121417]/60">
                  <span className="font-mono">{p.date}</span> · {p.alt}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Paper>
    </Shell>
  );
}
