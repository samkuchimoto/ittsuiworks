// Ittsui Works SDK 1.0.0 (JavaScript and TypeScript; types in ittsui.d.ts). No dependencies.
// Runs in browsers, Node 18+, Deno and Bun. Docs: https://ittsuiworks.com/developers
//
//   import { Ittsui } from "./ittsui.mjs";
//   const it = new Ittsui();                       // no key: 30 calls an hour per IP
//   const failed = await it.record.list({ status: "failed" });
//
// A free early-access key (https://ittsuiworks.com/test#access) lifts the limit: new Ittsui({ key: "itk_..." }).

export const VERSION = "1.0.0";

export class IttsuiError extends Error {
  constructor(status, body) {
    super(`${status} ${body && body.error ? body.error : "error"}${body && body.problems ? `: ${body.problems.join("; ")}` : ""}`);
    this.name = "IttsuiError";
    this.status = status;
    this.body = body;
  }
}

async function sha256Hex(bytes) {
  const d = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}

export class Ittsui {
  constructor(options = {}) {
    this.base = (options.base || "https://ittsuiworks.com").replace(/\/$/, "");
    this.key = options.key || null;
    this.lang = options.lang === "ja" ? "ja" : "en";
    const call = this.#call.bind(this);
    const lang = this.lang;

    /** The record: questions, frozen tests, instruments, datasets, prior work, and their links. */
    this.record = {
      /** @param {{kind?: string, status?: string, q?: string}} [filter] */
      list: async (filter = {}) => {
        const p = new URLSearchParams({ lang, ...Object.fromEntries(Object.entries(filter).filter(([, v]) => v != null)) });
        return (await call("GET", `/api/v1/record?${p}`)).objects;
      },
      links: async (filter = {}) => {
        const p = new URLSearchParams({ lang, ...Object.fromEntries(Object.entries(filter).filter(([, v]) => v != null)) });
        return (await call("GET", `/api/v1/record?${p}`)).links;
      },
      get: async (id) => call("GET", `/api/v1/record/${encodeURIComponent(id)}?lang=${lang}`),
      /** Downloads a dataset and compares its SHA-256 with the published one. */
      verify: async (id) => {
        const { object } = await call("GET", `/api/v1/record/${encodeURIComponent(id)}`);
        if (!object.file || !object.sha256) throw new IttsuiError(400, { error: "not_a_dataset", problems: [`${id} has no file; use a record object of kind "data"`] });
        const res = await fetch(object.file);
        if (!res.ok) throw new IttsuiError(res.status, { error: "fetch_failed" });
        const computed = await sha256Hex(await res.arrayBuffer());
        return { id, file: object.file, published: object.sha256, computed, same: computed === object.sha256 };
      },
    };

    /** Ittsui Test · Contact: how hard could a robot press on a person. Simulation; no certification claimed. */
    this.contact = {
      schema: () => call("GET", "/api/v1/contact"),
      /** @param {object|object[]} scenario one scenario or a list (4 a call without a key, 20 with one) */
      evaluate: (scenario, options = {}) => call("POST", "/api/v1/contact/evaluate", { ...(Array.isArray(scenario) ? { scenarios: scenario } : { scenario }), ...options }),
    };

    /** DK: a model's predictions against what happened. */
    this.dk = {
      schema: () => call("GET", "/api/v1/dk"),
      /** @param {{csv?: string, columns?: string[], rows?: unknown[][], config: object, marks?: object[], lock?: object}} body */
      analyze: (body) => call("POST", "/api/v1/dk/analyze", body),
    };

    /** The Impact lab's simulated pads. Model units, simulation only. */
    this.impact = {
      schema: () => call("GET", "/api/v1/impact"),
      /** @param {{xc: number, v0: number, M: number}|{xc: number, v0: number, M: number}[]} impact */
      strike: (impact) => call("POST", "/api/v1/impact", Array.isArray(impact) ? { impacts: impact } : impact),
    };
  }

  async #call(method, path, body) {
    const headers = { accept: "application/json" };
    if (body !== undefined) headers["content-type"] = "application/json";
    if (this.key) headers.authorization = `Bearer ${this.key}`;
    const res = await fetch(this.base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const out = await res.json().catch(() => ({ error: "not_json" }));
    if (!res.ok || out.ok === false) throw new IttsuiError(res.status, out);
    return out;
  }
}

export default Ittsui;
