import type { Metadata } from "next";
import { getDictionary } from "@/content";
import { JP } from "@/content/jp-platform";
import { LastDashboard, SignInForm } from "@/components/jp/JpForms";
import { Card, PageHead, Shell } from "@/components/Shell";
import { jpMeta, jpOnly } from "@/lib/jp/page";

export async function generateMetadata({ params }: PageProps<"/[lang]/business">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return { ...jpMeta("/business", JP.meta.businessTitle, JP.signin.intro), robots: { index: false, follow: true } };
}

/** ログイン (28 Nov 2026): no password; the dashboard links registered to an email are sent to that email. */
export default async function Business({ params }: PageProps<"/[lang]/business">) {
  const { lang } = await params;
  jpOnly(lang);
  const t = getDictionary("ja");
  const s = JP.signin;
  return (
    <Shell lang="ja" t={t} current="/business">
      <PageHead lang="ja" t={t} path="/" label={s.label} title={s.title} intro={s.intro} />
      <section className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[2fr_1fr] lg:gap-14 lg:py-16">
        <Card>
          <SignInForm f={t.form} text={s} />
        </Card>
        <aside className="space-y-5">
          <LastDashboard label={s.last} />
          <p className="text-[14px] leading-relaxed text-mute">{s.install}</p>
        </aside>
      </section>
    </Shell>
  );
}
