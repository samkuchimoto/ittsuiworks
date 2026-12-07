import { redirect } from "next/navigation";
import { pathFor, isLocale } from "@/lib/site";

/** One note so far: /notes (and /ja/notes) opens Technical Note 00. */
export default async function Notes({ params }: PageProps<"/[lang]/notes">) {
  const { lang } = await params;
  redirect(pathFor(isLocale(lang) ? lang : "en", "/notes/00-day0-audit"));
}
