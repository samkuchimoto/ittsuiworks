// Types for the Ittsui Works SDK 1.0.0 (ittsui.mjs). Docs: https://ittsuiworks.com/developers

export declare const VERSION: string;

export type Kind = "question" | "test" | "instrument" | "data" | "work";
export type Status = "met" | "partial" | "failed" | "next" | "notrun" | "open";
export type Relation = "tests" | "led" | "shown" | "data" | "builds" | "changed";

export interface RecordObject {
  id: string;
  kind: Kind;
  title: string;
  sub: string;
  status: Status | null;
  /** Frozen pass marks: how many met, of how many, and each one in order. */
  marks: { met: number; total: number; each: boolean[] } | null;
  text: string | null;
  props: Record<string, string>;
  /** A test's lock (frozen before the run) or a dataset's published SHA-256. */
  sha256: string | null;
  file: string | null;
  page: string | null;
}
export interface RecordLink {
  from: string;
  to: string;
  rel: Relation;
}
export interface RecordDetail {
  object: RecordObject;
  links: { relation: Relation; label: string; direction: "in" | "out"; object: { id: string; kind: Kind; title: string; status: Status | null } }[];
}
export interface Verification {
  id: string;
  file: string;
  published: string;
  computed: string;
  same: boolean;
}
export interface Impact {
  xc: number;
  v0: number;
  M: number;
}

export declare class IttsuiError extends Error {
  status: number;
  body: { error?: string; problems?: string[]; [k: string]: unknown };
}

export declare class Ittsui {
  constructor(options?: { key?: string; base?: string; lang?: "en" | "ja" });
  record: {
    list(filter?: { kind?: Kind; status?: Status; q?: string }): Promise<RecordObject[]>;
    links(filter?: { kind?: Kind; status?: Status; q?: string }): Promise<RecordLink[]>;
    get(id: string): Promise<RecordDetail & { ok: true }>;
    verify(id: string): Promise<Verification>;
  };
  contact: {
    schema(): Promise<Record<string, unknown>>;
    evaluate(scenario: Record<string, unknown> | Record<string, unknown>[], options?: { pass_on?: "nominal" | "band"; include_trace?: boolean; spot_tests?: Record<string, number>[] }): Promise<{ ok: true; results: Record<string, unknown>[]; [k: string]: unknown }>;
  };
  dk: {
    schema(): Promise<Record<string, unknown>>;
    analyze(body: { csv?: string; columns?: string[]; rows?: unknown[][]; config: Record<string, unknown>; marks?: Record<string, unknown>[]; lock?: Record<string, unknown> }): Promise<{ ok: true; pass: boolean | null; evidence_sha256: string; report: Record<string, unknown>; [k: string]: unknown }>;
  };
  impact: {
    schema(): Promise<Record<string, unknown>>;
    strike(impact: Impact | Impact[]): Promise<{ ok: true; results: { impact: Impact; peak: Record<string, number>; learned_vs_best_uniform: number }[] }>;
  };
}
export default Ittsui;
