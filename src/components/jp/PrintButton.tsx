"use client";

/** Opens the browser's print dialog, where the visitor can print or save the sheets as a PDF. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-md bg-navy px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-navy-deep">
      {label}
    </button>
  );
}
