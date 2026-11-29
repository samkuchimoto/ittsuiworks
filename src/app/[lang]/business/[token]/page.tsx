import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getDictionary } from "@/content";
import { JP } from "@/content/jp-platform";
import { AgentView, ContractorView, ProjectView } from "@/components/jp/Dashboard";
import { RememberDashboard } from "@/components/jp/JpActions";
import { PhaseNotice } from "@/components/jp/JpNotice";
import { PageHead, Shell } from "@/components/Shell";
import { hasDatabase, isToken } from "@/lib/db";
import { jpAiOn, lineOn } from "@/lib/jp/flags";
import { jpOnly } from "@/lib/jp/page";
import { agentDashboard, byToken, contractorDashboard, projectDashboard } from "@/lib/jp/platform";
import { jpDate } from "@/lib/jp/rules";
import { privatePage } from "@/lib/seo";

export const metadata: Metadata = { ...privatePage, title: JP.meta.businessTitle, manifest: "/business.webmanifest" };

/**
 * The private dashboard of a business, a client's project or a partner (28 Nov 2026), opened by the link in their
 * emails. No password: the link is the key (144 random bits), never indexed, never sent as a Referer, and renewable
 * from the page itself. Everything shown is limited to what this party may see (lib/jp/platform.ts).
 */
export default async function Dashboard({ params }: PageProps<"/[lang]/business/[token]">) {
  const { lang, token } = await params;
  jpOnly(lang);
  await connection();
  if (!isToken(token) || !hasDatabase()) notFound();
  const inq = await byToken(token);
  if (!inq) notFound();
  const t = getDictionary("ja");
  const line = { on: lineOn(), friendUrl: process.env.LINE_ADD_FRIEND_URL ?? "" };
  const ref = `受付番号 ${inq.id.toUpperCase()}`;
  const since = `${jpDate(inq.created_at)} 登録`;

  let title = inq.company;
  let intro = "";
  let body: React.ReactNode = null;
  if (inq.kind === "jp_contractor") {
    const d = await contractorDashboard(inq);
    if (!d.org) notFound();
    intro = `協力会社のダッシュボード（${inq.name} 様・${since}）`;
    body = <ContractorView inq={inq} org={d.org} offers={d.offers} feeInvoices={d.feeInvoices} token={token} ai={jpAiOn()} line={line} />;
  } else if (inq.kind === "jp_project") {
    const d = await projectDashboard(inq);
    if (!d.opportunity) notFound();
    title = d.opportunity.title;
    intro = `${inq.company} ${inq.name} 様のご相談（${jpDate(inq.created_at)} 受付）`;
    body = <ProjectView inq={inq} opportunity={d.opportunity} interested={d.interested} offered={d.offered} token={token} />;
  } else {
    const d = await agentDashboard(inq);
    if (!d.org) notFound();
    intro = `紹介・代理店パートナーのダッシュボード（${inq.name} 様・${since}）`;
    body = <AgentView inq={inq} org={d.org} projects={d.projects} businesses={d.businesses} arrangements={d.arrangements} fees={d.fees} token={token} line={line} />;
  }
  return (
    <Shell lang="ja" t={t}>
      <RememberDashboard path={`/ja/business/${token}`} />
      <PageHead lang="ja" t={t} path="/" label={ref} title={title} intro={intro} />
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-8 lg:py-16">
        <PhaseNotice className="mb-8" />
        {body}
      </div>
    </Shell>
  );
}
