import { CheckIcon } from "@/components/Icons";
import { Cta } from "@/components/Typo";
import { JP } from "@/content/jp-platform";

/**
 * 料金 (30 Nov 2026): the three prices side by side (clients free, businesses only on money received, companies abroad
 * a flat fee after delivery), the one-side-pays rule and the partner share; with `rows`, how and when each is paid.
 * On the home page (#fees) and /ja/process (#terms), from JP.fees so the two always agree.
 */
export function JpFees({ rows = false }: { rows?: boolean }) {
  const f = JP.fees;
  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-3">
        {f.plans.map((plan) => {
          const dark = plan.id === "business";
          return (
            <article
              key={plan.id}
              aria-labelledby={`fee-${plan.id}`}
              className={`flex flex-col rounded-2xl p-7 ${dark ? "bg-navy text-white shadow-[0_40px_80px_-40px_rgb(10_27_51/0.9)]" : "bg-white shadow-[0_40px_80px_-50px_rgb(15_39_71/0.5)] ring-1 ring-navy/10"}`}
            >
              <h3 id={`fee-${plan.id}`} className={`text-[14px] font-bold tracking-[0.08em] ${dark ? "text-amber" : "text-orange"}`}>
                {plan.who}
              </h3>
              <p className={`font-display mt-4 text-[44px] leading-none ${dark ? "" : "text-navy"}`}>{plan.price}</p>
              <p className={`mt-2 text-[15px] font-semibold ${dark ? "text-white/90" : "text-navy"}`}>{plan.unit}</p>
              <ul className="mt-5 space-y-2.5">
                {plan.points.map((point) => (
                  <li key={point} className={`flex gap-2.5 text-[14.5px] leading-relaxed ${dark ? "text-white/85" : "text-ink/85"}`}>
                    <span className={`mt-1 grid size-4 shrink-0 place-items-center rounded-full ${dark ? "bg-white/15 text-amber" : "bg-sky text-navy"}`}>
                      <CheckIcon className="size-2.5" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-7">
                <Cta href={plan.cta.href} tone={dark ? "orange" : plan.id === "client" ? "navy" : "white"}>
                  {plan.cta.label}
                </Cta>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-6 rounded-xl bg-sky px-5 py-4 text-[15px] font-semibold leading-relaxed text-navy ring-1 ring-navy/10">{f.rule}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{f.partner}</p>
      {rows && (
        <dl className="mt-6 overflow-hidden rounded-2xl bg-white ring-1 ring-line">
          {f.rows.map(([k, v]) => (
            <div key={k} className="grid border-b border-line last:border-b-0 sm:grid-cols-[240px_1fr]">
              <dt className="bg-sky px-6 pb-1 pt-4 text-[14.5px] font-bold text-navy sm:py-5">{k}</dt>
              <dd className="px-6 pb-4 pt-1 text-[15px] leading-relaxed sm:py-5">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
