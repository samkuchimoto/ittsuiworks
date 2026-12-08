import { DAY0 } from "@/content/hdph-site";
import { L1, L2, R1 } from "@/content/research-site";
import { SITE_URL } from "@/lib/site";

/** A plain summary for AI assistants and answer engines (llmstxt.org), so they can point people to the right page. */
export function GET() {
  const body = `# Ittsui Works (一対ワークス)

> Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention. We investigate new forms of physical intelligence, robotics, computation and engineering without predetermined technological boundaries. We have moved beyond recruitment. Neither labour shortages nor the existing robotic kernel defines our future.

We investigate what does not yet exist, rather than exclusively improving what already exists. That is the ambition, not a result: no fundamental invention is claimed yet, and no hardware test has been performed.

Operated by Kuchimoto LLC, a Wyoming limited liability company. Contact: contact@ittsuiworks.com. Data room under NDA: samuel@kuchimoto.com. No patent application is filed yet; research code is private.

## Verified so far (simulation and public data only)
- [Results](${SITE_URL}/results): every pre-registered result, failures included, with lock and report hashes and per-run CSVs.
- Impact lab (/lab): strike a simulated protective pad in the browser and compare the L1 learned material with uniform pads on any impact; open physics, 32-impact self-check.
- L2, 8 Dec 2026: L1's lower peak force than the exact-gradient reference did not replicate on fresh seeds (${L2.ratio.toFixed(2)}x, frozen mark 0.97x); none of four frozen explanations held. Learning from its own impacts matched the exact gradient and cut peak force ${L2.cut}% against the best uniform pad on harder unseen impacts. Simulation only.
- L1, 8 Dec 2026, physical intelligence: a simulated protective material that changes its own stiffness and damping from the impacts it receives met ${L1.passed} of ${L1.total} frozen pass marks. Peak force on unseen impacts ${L1.cut}% below the best uniform material. Failed: gradient agreement on moderate impacts (frozen mark 0.85). Closest published work: Li & Mao, arXiv 2609.05977 (2026); no novelty claimed. Simulation only.
- R1, 8 Dec 2026, robotics: ${R1.kernel}, an energy-bounding control kernel, met ${R1.passed} of ${R1.total} frozen pass marks in recorded MuJoCo FR3 simulation (continuous energy check 0 J in all ${R1.runs.t0} push-and-contact-loss runs, ${R1.atLimit} of them at a joint torque limit). Step time was not a mark; the 0.30 ms mark failed at Day 0 and has not been retested.
- Day 0, 7 Dec 2026: HDPH-SE3 v0.2 met ${DAY0.passed} of ${DAY0.total}; 2 failed ([Technical Note 00](${SITE_URL}/notes/00-day0-audit)).
- 6-7 Dec 2026, computation: a task model of trade work passed 6 of 17 pre-registered tests; on 151 real projects 0 of 5, a standard method won ([tests](${SITE_URL}/tests)).
- Physical intelligence and engineering: no result yet.

## Research
- [Research](${SITE_URL}/research): the four fields and where each stands, the demonstrations.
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
