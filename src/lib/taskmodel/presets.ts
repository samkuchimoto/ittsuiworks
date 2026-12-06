/** One-click example jobs for the task model page, the home page and the example report. */
import { DEFAULT_CONDITIONS, type Conditions, type Job } from "./model.ts";

type Preset = { en: string; ja: string; job: Job };
const C = (c: Partial<Conditions>): Conditions => ({ ...DEFAULT_CONDITIONS, ...c });
export const PRESETS: Preset[] = [
  {
    en: "Data hall fit-out",
    ja: "データホールの設備工事",
    job: { lines: [{ task: "d-rack", qty: 20 }, { task: "d-pdu", qty: 20 }, { task: "d-cdu", qty: 4 }], crew: 4, experience: "some", conditions: C({ congestion: "some", inspection: true }) },
  },
  {
    en: "Rooftop HVAC change-out",
    ja: "屋上空調機の更新",
    job: { lines: [{ task: "h-rtu", qty: 2 }, { task: "h-refrigerant", qty: 2 }, { task: "e-term", qty: 4 }], crew: 4, experience: "some", conditions: C({ access: "lift", outdoor: true, inspection: true }) },
  },
  {
    en: "Switchgear commissioning",
    ja: "受変電設備の試運転",
    job: { lines: [{ task: "e-commission", qty: 2 }, { task: "e-term", qty: 24 }], crew: 3, experience: "some", conditions: C({ live: true }) },
  },
  {
    en: "Robot cell line",
    ja: "ロボットセルの立上げ",
    job: { lines: [{ task: "r-cell", qty: 2 }, { task: "r-teach", qty: 4 }], crew: 2, experience: "some", conditions: C({}) },
  },
  {
    en: "Ship repair",
    ja: "船舶の修理",
    job: { lines: [{ task: "m-fault", qty: 2 }, { task: "m-pump", qty: 1 }], crew: 2, experience: "expert", conditions: C({ access: "confined", week: 60 }) },
  },
];
