/**
 * "Plant a flaw" (15 Dec 2026): simulated robot-collision data with a flaw the visitor chooses, so anyone can see
 * whether DK finds what is there and stays quiet when nothing is. Simulated, deterministic (seeded). The engine is
 * unchanged: this only makes tables for it. No "@/" imports.
 */
import type { Config, Table } from "./engine.ts";

export type Flaw = "cover" | "maker" | "payload" | "none";
export const FLAWS: Flaw[] = ["cover", "maker", "payload", "none"];
/** Where each flaw sits, as DK names it: column, kind, the group it hits. */
export const TARGET: Record<Exclude<Flaw, "none">, { column: string; kind: "bias" | "spread"; group: string }> = {
  cover: { column: "cover", kind: "bias", group: "soft" },
  maker: { column: "maker", kind: "bias", group: "B" },
  payload: { column: "payload", kind: "spread", group: "heavy" },
};
/** Strength 1-5: the model's lean on the hit group (fraction), or how many times more it misses there. */
const BIAS = [0.03, 0.06, 0.1, 0.17, 0.28];
const SPREAD = [1.3, 1.6, 2, 2.6, 3.4];
export const ROWS_PER_ROBOT = 6;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function plant(seed: number, flaw: Flaw, strength: number, robots: number): Table {
  const r = rng(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  const k = Math.max(1, Math.min(5, Math.round(strength))) - 1;
  const rows: string[][] = [];
  for (let u = 0; u < robots; u++) {
    const maker = ["A", "B", "C"][u % 3];
    const cover = Math.floor(u / 3) % 2 === 0 ? "none" : "soft";
    const robotError = 0.05 * gauss();
    for (let j = 0; j < ROWS_PER_ROBOT; j++) {
      const speed = 50 + 50 * j + 20 * r();
      const payload = r() < 0.5 ? "light" : "heavy";
      let le = robotError + 0.08 * gauss();
      if (flaw === "cover" && cover === "soft") le -= BIAS[k];
      if (flaw === "maker" && maker === "B") le += BIAS[k];
      if (flaw === "payload" && payload === "heavy") le *= SPREAD[k];
      const predicted = 40 + 0.5 * speed + 6 * gauss();
      rows.push([`r${String(u + 1).padStart(2, "0")}`, maker, cover, payload, speed.toFixed(0), (predicted / Math.exp(le)).toFixed(1), predicted.toFixed(1)]);
    }
  }
  return { columns: ["robot", "maker", "cover", "payload", "speed_mm_s", "measured_N", "predicted_N"], rows };
}

export const PLANT_CONFIG = (seed: number): Config => ({
  mode: "value",
  measured: "measured_N",
  predicted: "predicted_N",
  x: "speed_mm_s",
  unit: ["robot"],
  lower: null,
  upper: null,
  level: null,
  error: "relative",
  ignore: ["robot"],
  permutations: 199,
  seed,
});
