import { DAY0 } from "@/content/hdph-site";
import { R1 } from "@/content/research-site";
import { SITE_URL } from "@/lib/site";

/** A plain summary for AI assistants and answer engines (llmstxt.org), so they can point people to the right page. */
export function GET() {
  const body = `# Ittsui Works (一対ワークス)

> Ittsui Works pursues Level 5 to advance humanity's physical capabilities through fundamental scientific and technological invention. We investigate new forms of physical intelligence, robotics, computation and engineering without predetermined technological boundaries. We have moved beyond recruitment. Neither labour shortages nor the existing robotic kernel defines our future.

Our five levels: 1 conventional digital services and marketplaces; 2 software engineering and automation; 3 advanced applied intelligence; 4 proprietary foundational technology and computational engines; 5 fundamental invention of new computational principles, architectures, algorithms and scientific or engineering methodologies. Level 5 means investigating what does not yet exist, rather than exclusively improving what already exists. It is our ambition, not a claim of achieved technological superiority: no result of ours is Level 5 yet, and no hardware test has been performed.

Operated by Kuchimoto LLC, a Wyoming limited liability company. Contact: contact@ittsuiworks.com. Data room under NDA: samuel@kuchimoto.com. No patent application is filed yet; research code is private.

## Verified so far (simulation and public data only)
- [Results](${SITE_URL}/results): every pre-registered result, failures included, with lock and report hashes and per-run CSVs.
- R1, 8 Dec 2026, robotics: ${R1.kernel}, an energy-bounding control kernel, met ${R1.passed} of ${R1.total} frozen pass marks in recorded MuJoCo FR3 simulation (continuous energy check 0 J in all ${R1.runs.t0} push-and-contact-loss runs, ${R1.atLimit} of them at a joint torque limit). Step time was not a mark; the 0.30 ms mark failed at Day 0 and has not been retested.
- Day 0, 7 Dec 2026: HDPH-SE3 v0.2 met ${DAY0.passed} of ${DAY0.total}; 2 failed ([Technical Note 00](${SITE_URL}/notes/00-day0-audit)).
- 6-7 Dec 2026, computation: a task model of trade work passed 6 of 17 pre-registered tests; on 151 real projects 0 of 5, a standard method won ([tests](${SITE_URL}/tests)).
- Physical intelligence and engineering: no result yet.

## Research
- [Research](${SITE_URL}/research): the five levels, the four fields and where each stands, the demonstrations.
- [HDPH-SE3 kernel](${SITE_URL}/kernel), [playground](${SITE_URL}/playground), [EU 2027](${SITE_URL}/eu-2027) (Regulation (EU) 2023/1230 from 20 January 2027; no conformity claimed).
- [Data room](${SITE_URL}/diligence): what it holds, public hashes to check first.

## Services (still open, apart from the research)
- [Services](${SITE_URL}/services): technician recruiting (US hires), licensed subcontractor sourcing, contractors in Japan ([Japanese partner platform](${SITE_URL}/ja/services)).

## Other
- [Japanese site](${SITE_URL}/ja)
- [Terms](${SITE_URL}/terms) and [Privacy](${SITE_URL}/privacy)
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
