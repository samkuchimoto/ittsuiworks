"use client";

import { useState } from "react";
import { PHYSICAL_AI } from "@/content/physical-ai";
import { EMAIL } from "@/lib/site";
import { Done, Field, Honeypot, Select, useSubmit } from "./Forms";
import { ArrowIcon } from "./Icons";

const MESSAGE: Record<string, string> = {
  invalid: "Please check the highlighted fields.",
  bot: `Our automatic security check did not pass. Please reload the page and try again, or write to ${EMAIL}.`,
  rate_limited: "Too many attempts from this connection. Please wait a few minutes and try again.",
};

/** The one form on /physical-ai: a company asks for the force, or a US technician joins the Field Data pilot. */
export function PhysicalAiForm({ countries }: { countries: [string, string][] }) {
  const F = PHYSICAL_AI.form;
  const { status, submit, bad, result } = useSubmit("/api/physical-ai");
  const [side, setSide] = useState<"company" | "technician">("company");
  const ring = (on: true | undefined) => (on ? "rounded-xl ring-2 ring-orange/60" : "");

  if (status === "done") {
    return (
      <Done title="Received" text={F.done}>
        {result.reference && (
          <p className="rounded-xl bg-sky px-5 py-4 text-[15px] text-navy ring-1 ring-navy/10">
            Your reference <b className="ml-1 font-mono tracking-wider">{result.reference}</b>
          </p>
        )}
      </Done>
    );
  }
  const company = side === "company";
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <Honeypot />
      <fieldset className={`grid gap-2 sm:col-span-2 sm:grid-cols-2 ${ring(bad("side"))}`}>
        <legend className="mb-1.5 text-[14px] font-semibold text-navy">{F.sideLabel}</legend>
        {(Object.entries(F.sides) as ["company" | "technician", string][]).map(([value, label]) => (
          <label key={value} className="flex cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-[15px] ring-1 ring-line transition hover:ring-navy/40 has-[:checked]:bg-sky has-[:checked]:ring-navy">
            <input type="radio" name="side" value={value} checked={side === value} onChange={() => setSide(value)} className="size-4 accent-navy" />
            {label}
          </label>
        ))}
      </fieldset>
      {company && (
        <>
          <Field id="p-need" label="What you need" wide>
            <Select id="p-need" name="need" options={Object.entries(F.needs)} placeholder="Choose one" bad={bad("need")} />
          </Field>
          <Field id="p-scope" label="The work: what, where, when, how big" wide>
            <textarea id="p-scope" name="scope" rows={4} maxLength={3000} placeholder="e.g. Commission 12 palletizing robots in a new warehouse in Dallas from March; then a maintenance contract." className="field resize-y placeholder:text-mute/70" aria-invalid={bad("scope")} />
          </Field>
          <Field id="p-company" label="Company">
            <input id="p-company" name="company" maxLength={120} autoComplete="organization" className="field" aria-invalid={bad("company")} />
          </Field>
          <Field id="p-website" label="Company website">
            <input id="p-website" name="website" maxLength={200} inputMode="url" autoComplete="url" placeholder="yourcompany.com" className="field placeholder:text-mute/70" aria-invalid={bad("website")} />
          </Field>
        </>
      )}
      {!company && (
        <>
          <Field id="p-trade" label="Your trade" wide>
            <input id="p-trade" name="trade" maxLength={120} placeholder="e.g. Commercial electrician, data center critical facilities" className="field placeholder:text-mute/70" aria-invalid={bad("trade")} />
          </Field>
          <Field id="p-licenses" label="Licenses and certifications (optional)" wide>
            <input id="p-licenses" name="licenses" maxLength={400} placeholder="e.g. Texas Journeyman Electrician, EPA 608 Universal" className="field placeholder:text-mute/70" />
          </Field>
        </>
      )}
      <Field id="p-name" label="Your name">
        <input id="p-name" name="name" maxLength={100} autoComplete="name" className="field" aria-invalid={bad("name")} />
      </Field>
      <Field id="p-email" label={company ? "Business email" : "Email"}>
        <input id="p-email" name="email" type="email" maxLength={120} autoComplete="email" className="field" aria-invalid={bad("email")} />
      </Field>
      <Field id="p-phone" label="Phone / WhatsApp (optional)">
        <input id="p-phone" name="phone" type="tel" maxLength={40} autoComplete="tel" className="field" />
      </Field>
      <Field id="p-country" label="Country">
        <Select id="p-country" name="country" options={company ? countries : [["US", "United States"]]} defaultValue="US" bad={bad("country")} />
      </Field>
      <Field id="p-place" label={company ? "City and state or prefecture of the work" : "City and state"} wide>
        <input id="p-place" name="place" maxLength={120} placeholder={company ? "e.g. Dallas, TX or Inzai, Chiba" : "e.g. Phoenix, AZ"} className="field placeholder:text-mute/70" aria-invalid={bad("place")} />
      </Field>
      <label className={`flex items-start gap-3 p-1 text-[14.5px] leading-relaxed text-ink sm:col-span-2 ${ring(bad("consent"))}`}>
        <input type="checkbox" name="consent" value="yes" className="mt-1 size-4 shrink-0 accent-navy" aria-invalid={bad("consent")} />
        <span>
          {company ? F.consentCompany : F.consentTechnician}{" "}
          <a href="/privacy" className="font-semibold text-navy underline underline-offset-2">
            Privacy policy
          </a>
        </span>
      </label>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <button type="submit" disabled={status === "sending"} className="group inline-flex items-center justify-center gap-3 rounded-md bg-orange px-7 py-4 text-[16px] font-semibold text-white shadow-[0_10px_30px_-12px_rgb(200_70_27/0.7)] transition hover:bg-orange-deep disabled:opacity-70">
          {status === "sending" ? "Sending..." : F.submit}
          <ArrowIcon className="size-4 transition group-hover:translate-x-0.5" />
        </button>
        <p aria-live="polite" className="text-[14.5px] font-medium text-orange-deep">
          {status === "invalid" ? MESSAGE.invalid : status === "busy" ? MESSAGE.rate_limited : status === "failed" ? (MESSAGE[result.error ?? ""] ?? `Not sent. Please try again, or write to ${EMAIL}.`) : ""}
        </p>
      </div>
    </form>
  );
}
