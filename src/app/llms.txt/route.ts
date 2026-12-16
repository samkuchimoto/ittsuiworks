import { DAY0 } from "@/content/hdph-site";
import { L1, L2, L3, L4, R1 } from "@/content/research-site";
import { SITE_URL } from "@/lib/site";

/** A plain summary for AI assistants and answer engines (llmstxt.org), so they can point people to the right page. */
export function GET() {
  const body = `# Ittsui Works (一対ワークス)

> Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention. We investigate new forms of physical intelligence, robotics, computation and engineering without predetermined technological boundaries. We have moved beyond recruitment. Neither labour shortages nor the existing robotic kernel defines our future.

We investigate what does not yet exist, rather than exclusively improving what already exists. That is the ambition, not a result: no fundamental invention is claimed yet, and no hardware test has been performed.

Operated by Kuchimoto LLC, a Wyoming limited liability company. Contact: contact@ittsuiworks.com. Data room under NDA: samuel@kuchimoto.com. No patent application is filed yet; research code is private.

## Verified so far (simulation and public data only)
- [Results](${SITE_URL}/results): every pre-registered result, failures included, with lock and report hashes and per-run CSVs.
- Impact lab (/lab): strike a simulated protective pad in the browser and compare the L1 learned material with uniform pads on any impact; then move it to a new job (edge hits, one spot, heavier hits) and strike its recorded states after 0 to 50 impacts; open physics, 32-impact self-checks.
- L4, 9 Dec 2026: the L3 question in a different system, networks of nonlinear resistors learning by a published rule (coupled learning, Stern et al., PRX 2021): ${L4.held} of ${L4.total} frozen marks met. The error's lean toward the many-example average did not transfer (excess ${L4.ex(L4.arm.grid.rules.S1.excess)} grid, ${L4.ex(L4.arm.disordered.rules.S1.excess)} disordered; mark 0.03). Grid: the own signal still learned ${L4.pct(1 - L4.arm.grid.rules.S2.ratio)}% better than random error at the same angle; disordered: ${L4.pct(L4.arm.disordered.rules.S2.ratio - 1)}% worse. No novelty claimed. Simulation only.
- L3, 8 Dec 2026: the eight L1 pads, moved to three new jobs (edge hits, one spot, heavier hits), kept learning from 50 impacts each with no model: ${L3.met} of ${L3.total} frozen marks met. Edge hits: peak force ${L3.d(L3.job.edge.adapted, L3.job.edge.frozen)}% (exact-gradient adaptation, which needs a model: ${L3.d(L3.job.edge.exact_adapted, L3.job.edge.frozen)}%). Failed: heavier hits, ${L3.d(L3.job.heavier.adapted, L3.job.heavier.frozen)}% against a -5% mark. The error in the pad's own learning signal leans toward the many-impact average and learned ${Math.round((1 / L3.s2 - 1) * 100)}% better than random error at the same angle. Closest published work: Chen et al., arXiv 2510.06442 (2025); no novelty claimed. Simulation only.
- L2, 8 Dec 2026: L1's lower peak force than the exact-gradient reference did not replicate on fresh seeds (${L2.ratio.toFixed(2)}x, frozen mark 0.97x); none of four frozen explanations held. Learning from its own impacts matched the exact gradient and cut peak force ${L2.cut}% against the best uniform pad on harder unseen impacts. Simulation only.
- L1, 8 Dec 2026, physical intelligence: a simulated protective material that changes its own stiffness and damping from the impacts it receives met ${L1.passed} of ${L1.total} frozen pass marks. Peak force on unseen impacts ${L1.cut}% below the best uniform material. Failed: gradient agreement on moderate impacts (frozen mark 0.85). Closest published work: Li & Mao, arXiv 2609.05977 (2026); no novelty claimed. Simulation only.
- R1, 8 Dec 2026, robotics: ${R1.kernel}, an energy-bounding control kernel, met ${R1.passed} of ${R1.total} frozen pass marks in recorded MuJoCo FR3 simulation (continuous energy check 0 J in all ${R1.runs.t0} push-and-contact-loss runs, ${R1.atLimit} of them at a joint torque limit). Step time was not a mark; the 0.30 ms mark failed at Day 0 and has not been retested.
- Day 0, 7 Dec 2026: HDPH-SE3 v0.2 met ${DAY0.passed} of ${DAY0.total}; 2 failed ([Technical Note 00](${SITE_URL}/notes/00-day0-audit)).
- 6-7 Dec 2026, computation: a task model of trade work passed 6 of 17 pre-registered tests; on 151 real projects 0 of 5, a standard method won ([tests](${SITE_URL}/tests)).
- Engineering: no result yet.

## For developers and AI agents
- [Developers](${SITE_URL}/developers): one SDK for the record and the instruments (JavaScript/TypeScript ${SITE_URL}/sdk/ittsui.mjs, types ${SITE_URL}/sdk/ittsui.d.ts, Python ${SITE_URL}/sdk/ittsui.py). Free in early access; no key needed for the first call.
- Record API: ${SITE_URL}/api/v1/record (questions, frozen tests with lock SHA-256 and marks met, instruments, datasets with file SHA-256, prior work, and their links; filters kind, status, q, lang) and ${SITE_URL}/api/v1/record/{id}. The same objects as [Explore](${SITE_URL}/explore).
- MCP (Model Context Protocol, streamable HTTP, stateless): ${SITE_URL}/api/mcp, listed in the official MCP Registry as com.ittsuiworks/record. Tools: record_search, record_object, verify_dataset, instrument_schema, contact_evaluate, dk_analyze, impact_strike.
- OpenAPI 3.1: ${SITE_URL}/api/v1/openapi.json
- [Docs](${SITE_URL}/docs): getting started in three steps; [API reference](${SITE_URL}/docs/api) (each endpoint's limit: reading is not limited, running an instrument is 30 calls an hour per IP without a key, 1,000 with a free key); [MCP tools](${SITE_URL}/docs/mcp); [SDK](${SITE_URL}/docs/sdk); [Updates](${SITE_URL}/docs/updates) (dated, failures included); [What we keep](${SITE_URL}/docs/data).
- [Starter packs](${SITE_URL}/docs/starter): copy-and-run files, MIT, frozen by SHA-256 (${SITE_URL}/starter/v1/SHA256SUMS): a DK build gate for CI (Node, Python, GitHub Actions; exits 1 when a pass mark fails), a contact speed sweep, an MCP client config.

## Research
- [Research](${SITE_URL}/research): the four fields and where each stands, the demonstrations.
- [Ittsui Test · Contact](${SITE_URL}/test): robot-to-body contact evaluation for collaborative robot applications, with the robot's detection, latency and braking in the loop; highest speed inside your limits, uncertainty band, SHA-256 evidence; API at ${SITE_URL}/api/v1/contact. Simulation; no certification or conformity claimed. Free in early access. In Japanese: ${SITE_URL}/ja/test.
- [DK](${SITE_URL}/dk): Discovering something new, Knowing when it is wrong. Put any model's predictions next to what happened (CSV): how wrong it is, whether it beats a straight line or the base rate, whether its stated intervals or probabilities are honest, which patterns in its errors survive adjustment for every pattern tried and a held-out half; freeze a prediction by its SHA-256 before the test. Runs in the browser; API at ${SITE_URL}/api/v1/dk/analyze (schema ${SITE_URL}/api/v1/dk). Published methods combined, not a new statistical method. Free in early access. In Japanese: ${SITE_URL}/ja/dk.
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
