/**
 * The record as linked objects, for the API, the SDK and the MCP endpoint (15 Dec 2026). The same objects as /explore,
 * read from the same exports; files get absolute URLs so a client can fetch them and check their SHA-256.
 */
import { ontology, type Kind, type Obj, type Status } from "@/content/ontology";
import { SITE_URL, type Locale } from "@/lib/site";

const KINDS: Kind[] = ["question", "test", "instrument", "data", "work"];
const STATUSES: Status[] = ["met", "partial", "failed", "next", "notrun", "open"];

const abs = (o: Obj) => ({
  id: o.id,
  kind: o.kind,
  title: o.title,
  sub: o.sub,
  status: o.status ?? null,
  marks: o.dots ? { met: o.dots.filter(Boolean).length, total: o.dots.length, each: o.dots } : null,
  text: o.text ?? null,
  props: Object.fromEntries(o.props),
  sha256: o.hash ?? null,
  file: o.file ? `${SITE_URL}${o.file}` : null,
  page: o.href ? `${SITE_URL}${o.href}` : null,
});
export type RecordObject = ReturnType<typeof abs>;

export function langOf(v: string | null): Locale {
  return v === "ja" ? "ja" : "en";
}

/** Filters: kind, status, q (text in title, sub or text). Unknown values are refused, not ignored. */
export function listRecord(lang: Locale, f: { kind?: string | null; status?: string | null; q?: string | null }) {
  const problems: string[] = [];
  if (f.kind && !KINDS.includes(f.kind as Kind)) problems.push(`kind: one of ${KINDS.join(", ")}`);
  if (f.status && !STATUSES.includes(f.status as Status)) problems.push(`status: one of ${STATUSES.join(", ")}`);
  if (problems.length) return { ok: false as const, problems };
  const { objs, links, ui } = ontology(lang);
  const q = (f.q ?? "").trim().toLowerCase().slice(0, 100);
  const objects = objs
    .filter((o) => (!f.kind || o.kind === f.kind) && (!f.status || o.status === f.status))
    .filter((o) => !q || `${o.title} ${o.sub} ${o.text ?? ""}`.toLowerCase().includes(q))
    .map(abs);
  const ids = new Set(objects.map((o) => o.id));
  return {
    ok: true as const,
    objects,
    links: links.filter((l) => ids.has(l.from) || ids.has(l.to)),
    vocabulary: { kinds: ui.kinds, relations: ui.rels, relations_in: ui.relsIn, status: ui.status },
  };
}

export function getRecord(lang: Locale, id: string) {
  const { objs, links, ui } = ontology(lang);
  const o = objs.find((x) => x.id === id);
  if (!o) return null;
  const brief = (x: Obj) => ({ id: x.id, kind: x.kind, title: x.title, status: x.status ?? null });
  const by = new Map(objs.map((x) => [x.id, x]));
  return {
    object: abs(o),
    links: [
      ...links.filter((l) => l.from === id).map((l) => ({ relation: l.rel, label: ui.rels[l.rel], direction: "out" as const, object: brief(by.get(l.to)!) })),
      ...links.filter((l) => l.to === id).map((l) => ({ relation: l.rel, label: ui.relsIn[l.rel], direction: "in" as const, object: brief(by.get(l.from)!) })),
    ],
  };
}
