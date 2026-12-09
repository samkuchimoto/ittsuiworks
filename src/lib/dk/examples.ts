/**
 * DK's two examples, shared by the page (server render), the tool and check:directive. No "@/" imports: Node runs
 * this file directly in check:directive.
 */
import { forecastExample, type Table } from "./engine.ts";

export interface ExampleConfig {
  mode: "value" | "probability";
  measured: string;
  predicted: string;
  x: string | null;
  unit: string[];
  ignore: string[];
}

/** Test V1: Ittsui Test · Contact against 2,020 peak forces measured by Svarny et al. (2022). Real measurements. */
export const V1_EXAMPLE = {
  id: "v1",
  csv: "/lab/v1-folds.csv",
  config: {
    mode: "value",
    measured: "measured_N",
    predicted: "engine_calibrated_N",
    x: "speed_mm_s",
    unit: ["file", "group"],
    // Columns written from the measured force or from other models: not inputs of the case.
    ignore: ["linear_N", "push_N", "constant_N", "err_engine", "err_linear", "err_push", "err_constant", "force_factor", "push_mu_kg", "push_Fe_N", "position"],
  } satisfies ExampleConfig,
} as const;

/** A simulated forecaster, too sure of itself and 0.12 too high in the south. */
export const FORECAST_EXAMPLE = {
  id: "forecasts",
  table: (): Table => forecastExample(),
  config: { mode: "probability", measured: "outcome", predicted: "probability", x: null, unit: [], ignore: ["forecast"] } satisfies ExampleConfig,
} as const;
