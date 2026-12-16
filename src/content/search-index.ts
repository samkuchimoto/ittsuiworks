/**
 * What ⌘K finds (16 Dec 2026): every menu page, every docs page, every object of the record, every API endpoint and
 * every MCP tool. Built on the server from the same sources the pages use, so search cannot point at something gone.
 */
import { DOC_SLUGS, DOCS } from "./docs-site";
import { ontology } from "./ontology";
import { RESEARCH } from "./research-site";
import { TOOLS } from "@/lib/dev/mcp-tools";
import { SPEC } from "@/lib/dev/openapi";
import { hrefFor } from "@/lib/links";
import type { Locale } from "@/lib/site";

export type SearchItem = { label: string; sub: string; href: string; kind: string };

const KINDS = {
  en: { page: "Page", docs: "Docs", api: "API", mcp: "MCP tool", question: "Question", test: "Test", instrument: "Instrument", data: "Dataset", work: "Prior work" },
  ja: { page: "ページ", docs: "ドキュメント", api: "API", mcp: "MCPの道具", question: "問い", test: "試験", instrument: "道具", data: "データ", work: "先行研究" },
};

const cache = new Map<Locale, SearchItem[]>();

export function searchIndex(lang: Locale): SearchItem[] {
  const hit = cache.get(lang);
  if (hit) return hit;
  const K = KINDS[lang];
  const D = DOCS[lang];
  const items: SearchItem[] = [];
  const seen = new Set<string>();
  const add = (i: SearchItem) => {
    const href = hrefFor(lang, i.href);
    if (seen.has(href)) return;
    seen.add(href);
    items.push({ ...i, href });
  };
  for (const g of RESEARCH[lang].groups) for (const i of g.items) add({ label: i.label, sub: i.note, href: i.href, kind: K.page });
  add({ label: D.paper, sub: D.title, href: "/docs", kind: K.docs });
  for (const s of DOC_SLUGS) add({ label: D.pages[s].title, sub: D.pages[s].intro, href: `/docs/${s}`, kind: K.docs });
  for (const o of ontology(lang).objs) add({ label: o.title, sub: o.kind === "test" ? (o.props[2]?.[1] ?? o.sub) : o.sub, href: `/explore?o=${o.id}`, kind: K[o.kind] });
  for (const [path, methods] of Object.entries(SPEC.paths as Record<string, Record<string, { operationId: string; summary: string }>>))
    for (const [m, op] of Object.entries(methods)) add({ label: `${m.toUpperCase()} ${path}`, sub: op.summary, href: `/docs/api#${op.operationId}`, kind: K.api });
  for (const t of TOOLS) add({ label: t.name, sub: t.title, href: `/docs/mcp#${t.name}`, kind: K.mcp });
  cache.set(lang, items);
  return items;
}
