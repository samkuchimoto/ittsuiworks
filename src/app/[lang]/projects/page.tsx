import type { Metadata } from "next";
import { connection } from "next/server";
import { getDictionary } from "@/content";
import { Card, PageHead, Shell } from "@/components/Shell";
import { Cta } from "@/components/Typo";
import { hasDatabase } from "@/lib/db";
import { SITE_TYPES, SIZE_BANDS, TIMINGS, capLabel, prefName } from "@/lib/jp/data";
import { notFound } from "next/navigation";
import { jpMatchingOn } from "@/lib/jp/flags";
import { jpMeta, jpOnly } from "@/lib/jp/page";
import { publicProjects } from "@/lib/jp/platform";
import { jpDate } from "@/lib/jp/rules";

const TITLE = "公開案件一覧｜一対ワークス";
const DESCRIPTION = "一対ワークスで協力会社を募集している法人の案件です。担当者が発注企業に確認した案件のうち、掲載の了承を得たものだけを掲載しています。";

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ja") return {};
  return jpMeta("/projects", TITLE, DESCRIPTION);
}

const label = <T extends Record<string, string>>(map: T, key: string) => map[key as keyof T] ?? key;

/**
 * 公開案件一覧 (28 Nov 2026, after the Masouken / Tsukulink numbered cards): real projects only, reviewed by a person,
 * whose client agreed to the listing. No client name, municipality, budget or description. Empty means empty.
 */
export default async function Projects({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  jpOnly(lang);
  if (!jpMatchingOn()) notFound();
  await connection();
  const t = getDictionary("ja");
  const projects = hasDatabase() ? await publicProjects().catch(() => []) : [];
  return (
    <Shell lang="ja" t={t}>
      <PageHead lang="ja" t={t} path="/" label="公開案件一覧" title="協力会社を募集している案件" intro={DESCRIPTION} />
      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
        {projects.length ? (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li key={p.id} className="flex flex-col rounded-2xl bg-white p-6 shadow-[0_30px_60px_-46px_rgb(15_39_71/0.6)] ring-1 ring-navy/10">
                <p className="text-[12.5px] font-bold tracking-[0.1em] text-orange">案件番号 {p.id.toUpperCase()}</p>
                <p className="font-display mt-2 text-[20px] leading-snug text-navy">{p.title}</p>
                <dl className="mt-4 space-y-1 text-[14px]">
                  <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-navy">エリア</dt><dd>{prefName(p.prefecture)}</dd></div>
                  <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-navy">分野</dt><dd>{p.capabilities.map(capLabel).join("、")}</dd></div>
                  <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-navy">施設</dt><dd>{label(SITE_TYPES, p.site_type)}</dd></div>
                  <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-navy">時期</dt><dd>{label(TIMINGS, p.timing)}</dd></div>
                  <div className="flex gap-2"><dt className="w-20 shrink-0 font-semibold text-navy">規模</dt><dd>{label(SIZE_BANDS, p.size_band)}</dd></div>
                </dl>
                <p className="mt-4 flex flex-wrap gap-2 text-[12px] font-bold">
                  <span className="rounded-full bg-navy px-2.5 py-0.5 text-white">内容確認済み</span>
                  <span className="rounded-full bg-sky px-2.5 py-0.5 text-navy ring-1 ring-navy/15">請負・業務委託</span>
                </p>
                <p className="mt-auto pt-5 text-[12.5px] text-mute">{jpDate(p.opened_at)} 掲載</p>
              </li>
            ))}
          </ul>
        ) : (
          <Card>
            <p className="text-[15.5px] leading-relaxed text-ink/85">現在、公開中の案件はありません。案件は、担当者が発注企業に確認し、掲載の了承を得たものだけを掲載します。</p>
          </Card>
        )}
        <div className="mt-10 rounded-2xl bg-sky p-7 ring-1 ring-navy/10">
          <p className="font-display text-[22px] text-navy">案件のご案内を受け取るには</p>
          <p className="mt-2 max-w-[48rem] text-[15px] leading-relaxed text-ink/80">掲載の有無にかかわらず、案件は、分野・地域・許可の条件に合う確認済みの協力会社にご案内します。ご登録のうえ、確認をお待ちください。</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Cta href="/ja/contractors">協力会社として登録する</Cta>
            <Cta href="/ja/business" tone="white">
              登録済みの方（ダッシュボード）
            </Cta>
          </div>
        </div>
      </section>
    </Shell>
  );
}
