/**
 * Impact lab, "Find where it fails" (15 Dec 2026): every strike a visitor makes is simulated again here, the learned pad
 * (L1) against the best uniform pad on the same impact, and kept. The record is public: how many strikes, how many
 * the learned pad lost, and the worst case found. Only the impact's numbers and the two peaks are stored.
 */
import "server-only";
import data from "@/lib/lab/l1-materials.json";
import { simulate, type Material, type Model } from "@/lib/lab/impact-engine";
import { query } from "./db";

type Range = { xc: number[]; v0: number[]; M: number[] };
const MODEL = data as unknown as Model & { materials: Record<string, Material>; heldout: Range };
export const RANGE = MODEL.heldout;

export interface Worst {
  xc: number;
  v0: number;
  M: number;
  learned: number;
  best_uniform: number;
  found_at: string;
}
export interface Record_ {
  strikes: number;
  worse: number;
  worst: Worst | null;
}

/** Inside the frozen test's range, finite, rounded to what the sliders give. */
export function parseImpact(raw: unknown): { xc: number; v0: number; M: number } | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const ok = (v: unknown, r: number[]) => typeof v === "number" && Number.isFinite(v) && v >= r[0] - 1e-9 && v <= r[1] + 1e-9;
  if (!ok(o.xc, RANGE.xc) || !ok(o.v0, RANGE.v0) || !ok(o.M, RANGE.M)) return null;
  const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
  return { xc: r4(o.xc as number), v0: r4(o.v0 as number), M: r4(o.M as number) };
}

export function judge(imp: { xc: number; v0: number; M: number }) {
  const learned = simulate(MODEL, MODEL.materials.learned_in_material, imp, 0).peak;
  const best_uniform = simulate(MODEL, MODEL.materials.best_uniform, imp, 0).peak;
  return { learned, best_uniform };
}

export async function recordStrike(imp: { xc: number; v0: number; M: number }) {
  const j = judge(imp);
  await query("INSERT INTO lab_strikes (xc, v0, m, learned, best_uniform) VALUES ($1, $2, $3, $4, $5)", [imp.xc, imp.v0, imp.M, j.learned, j.best_uniform]);
  return j;
}

export async function readRecord(): Promise<Record_> {
  const [c] = await query<{ strikes: number; worse: number }>("SELECT count(*)::int AS strikes, (count(*) FILTER (WHERE learned > best_uniform))::int AS worse FROM lab_strikes");
  const [w] = await query<{ xc: number; v0: number; m: number; learned: number; best_uniform: number; created_at: Date }>(
    "SELECT xc, v0, m, learned, best_uniform, created_at FROM lab_strikes WHERE learned > best_uniform ORDER BY learned / best_uniform DESC, created_at ASC LIMIT 1",
  );
  return {
    strikes: c?.strikes ?? 0,
    worse: c?.worse ?? 0,
    worst: w ? { xc: w.xc, v0: w.v0, M: w.m, learned: w.learned, best_uniform: w.best_uniform, found_at: new Date(w.created_at).toISOString() } : null,
  };
}
