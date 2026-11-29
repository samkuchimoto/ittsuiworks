/** Field readers for the Japan forms (server), on top of lib/guard.ts. */
import "server-only";
import { UPLOAD } from "../config";
import type { Upload } from "../pipeline";
import { CAPABILITY_KEYS, NATIONWIDE, PREF_CODES, type Capability } from "./data";
import { halfWidth, jpPhone, parseQty, parseYen, postalCode, validCorporateNumber, validInvoiceNumber, type LineItem } from "./rules";

const UPLOAD_EXT = /\.(pdf|jpe?g|png|heic|docx?)$/i;

/**
 * The file really is what its name says (security review, 29 Nov 2026): the first bytes of a PDF, JPEG, PNG, HEIC,
 * Word 2007+ (zip) or Word 97 (OLE) file. A program renamed to .pdf, or sent with a forged type, is refused.
 */
function contentMatches(name: string, b: Buffer): boolean {
  const ext = name.toLowerCase().match(UPLOAD_EXT)?.[1];
  const starts = (...bytes: number[]) => bytes.every((x, i) => b[i] === x);
  switch (ext) {
    case "pdf":
      return b.subarray(0, 1024).includes("%PDF-");
    case "jpg":
    case "jpeg":
      return starts(0xff, 0xd8, 0xff);
    case "png":
      return starts(0x89, 0x50, 0x4e, 0x47);
    case "heic":
      return b.subarray(4, 8).toString("latin1") === "ftyp";
    case "docx":
      return starts(0x50, 0x4b, 0x03, 0x04);
    case "doc":
      return starts(0xd0, 0xcf, 0x11, 0xe0);
    default:
      return false;
  }
}

/** PDF, image or Word (by name and by content), UPLOAD.maxBytes in total, `max` files; null when one is refused. */
export async function readFiles(form: FormData, name: string, max: number): Promise<Upload[] | null> {
  const files = form.getAll(name).filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > max) return null;
  const total = files.reduce((sum, f) => sum + f.size, 0);
  if (total > UPLOAD.maxBytes || files.some((f) => !UPLOAD_EXT.test(f.name))) return null;
  const read = await Promise.all(files.map(async (f) => ({ name: f.name, type: f.type || "application/octet-stream", bytes: Buffer.from(await f.arrayBuffer()) })));
  return read.every((f) => contentMatches(f.name, f.bytes)) ? read : null;
}

export function jpReader(form: FormData) {
  const text = (name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
  const list = (name: string) => form.getAll(name).map(String);
  return {
    text,
    oneOf: <T extends string>(name: string, options: readonly T[], fallback?: T): T | null => {
      const v = text(name, 40);
      return (options as readonly string[]).includes(v) ? (v as T) : (fallback ?? null);
    },
    many: <T extends string>(name: string, options: readonly T[]): T[] => [...new Set(list(name).filter((v): v is T => (options as readonly string[]).includes(v)))],
    capabilities: (name = "capabilities"): Capability[] => [...new Set(list(name).filter((v): v is Capability => (CAPABILITY_KEYS as string[]).includes(v)))],
    /** Prefecture codes, or ["all"] when 全国 is ticked. */
    coverage: (name = "coverage"): string[] => {
      const v = list(name);
      return v.includes(NATIONWIDE) ? [NATIONWIDE] : [...new Set(v.filter((c) => (PREF_CODES as string[]).includes(c)))];
    },
    prefecture: (name = "prefecture") => {
      const v = text(name, 2);
      return (PREF_CODES as string[]).includes(v) ? v : null;
    },
    phone: (name = "phone") => jpPhone(text(name, 30)),
    /** "" when empty; null when typed but not valid. */
    corporateNumber: (name = "corporate_number") => {
      const v = halfWidth(text(name, 20)).replace(/[\s-]/g, "");
      return v === "" ? "" : validCorporateNumber(v) ? v : null;
    },
    invoiceNumber: (name = "invoice_reg_no") => {
      const v = halfWidth(text(name, 20)).replace(/[\s-]/g, "").toUpperCase();
      return v === "" ? "" : validInvoiceNumber(v) ? v : null;
    },
    postal: (name = "postal_code") => {
      const v = text(name, 10);
      return v === "" ? "" : postalCode(v);
    },
    yen: (name: string) => {
      const v = text(name, 20);
      return v === "" ? "" : parseYen(v);
    },
    yes: (name: string) => form.get(name) === "yes",
    /** Line items: parallel item_name / item_qty / item_unit / item_price fields, empty rows skipped. Null when a row is invalid. */
    items: (): LineItem[] | null => {
      const names = list("item_name");
      const qtys = list("item_qty");
      const units = list("item_unit");
      const prices = list("item_price");
      const out: LineItem[] = [];
      for (let i = 0; i < Math.min(names.length, 40); i++) {
        const name = names[i].trim().slice(0, 120);
        if (!name && !(qtys[i] ?? "").trim() && !(prices[i] ?? "").trim()) continue;
        const qty = parseQty(qtys[i] ?? "");
        const price = parseYen(prices[i] ?? "");
        if (!name || qty === null || price === null) return null;
        out.push({ name, qty, unit: (units[i] ?? "").trim().slice(0, 12) || "式", price });
      }
      return out.length ? out : null;
    },
  };
}
