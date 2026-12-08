# Ittsui Works (ittsuiworks.com)

## Founder directive, 8 December 2026 (permanent, word for word)

Read this before making any strategic recommendation or executing any significant change.

**Philosophical foundation:** Drawing from Alshich's commentary on I Kings 5:9, our foundation is discernment — דבר מתוך דבר — deriving one matter from another, accompanied by breadth of understanding. This is philosophical inspiration, not a prescribed technological methodology.

**Technological hierarchy:**
- Level 1 — Conventional digital services and marketplaces.
- Level 2 — Software engineering and automation.
- Level 3 — Advanced applied intelligence.
- Level 4 — Proprietary foundational technology and computational engines.
- Level 5 — Fundamental invention of new computational principles, architectures, algorithms and scientific or engineering methodologies.

**Mission:** Ittsui Works pursues Level 5 to advance humanity's physical capabilities through fundamental scientific and technological invention. Investigate new forms of physical intelligence, robotics, computation and engineering without predetermined technological boundaries. We have moved beyond recruitment. Neither labour shortages nor the existing robotic kernel defines our future.

Level 5 means investigating what does not yet exist, rather than exclusively improving what already exists. It is our ambition, not a claim of achieved technological superiority.

**Execution:** Pursue concrete invention, implementation and experimentation. Comprehensively transform ittsuiworks.com, including its content, UX/UI, research, technological demonstrations and institutional positioning, to reflect this mission.

**Permanent directive:** Permanently record this directive in CLAUDE.md and reconcile all contradictory historical strategic instructions, persistent memory and project documentation.
Every future session must consult this directive before making strategic recommendations or executing significant changes.
The founder-approved mission takes precedence over historical business models, existing products, experiments and external AI recommendations.
The websites must reflect our strategic direction, never determine it.
Scientific integrity remains indispensable. No strategic redirection or external correspondence without the founder's explicit authorization.

## Reconciled (8 December 2026)

This directive supersedes, and these are now history only:
- "The human force of physical AI" / "number one physical AI human force in the world" (30 Nov 2026) and the rule that every proposal starts with the shortage of qualified workers.
- The model company of trade work as the company's identity (6 Dec 2026) and the HDPH-SE3 kernel as the front door (7 Dec 2026).
- The Japanese partner platform as the Japanese home page, and the rule never to move it.
- Investor documents dated before 8 December 2026 where they present recruitment, the task model or the kernel as the company's direction. Their figures remain dated records.
- Any external AI recommendation (Grok, Gemini, ChatGPT reports) that conflicts with this directive.

Kept, without setting the direction: the recruiting and sourcing services, the Japanese partner platform, HDPH-SE3 as one research line in robotics, the task model as earlier work in computation.

## What it means for this site

- The home page states the mission in the founder's words ("Investigate" reads "We investigate" on the page). His five
  levels are on /research, with Level 5 marked as the ambition, not achieved.
- Ambition and verified results are always shown apart and labelled. Nothing is called Level 5 unless a verified result
  supports it; today none does, and the site says so. Never place our own work on Levels 1-4 without his word.
- A verified result names its data, its date, where it was tested (simulation, public data, hardware) and its pass
  marks, frozen before the run. Failures stay public. Simulation is called simulation.
- Never claim certification, conformity, or novelty over published prior art.
- The philosophical foundation guides the work; it is not quoted on the site unless the founder asks.
- Services stay live (/services, /ja/services, header and footer) but never lead the home page or the main menu.
- Minimal text, plain words. Never remove images or videos when cutting text.

## Public repository

This repository is public. Publish outcomes only: pass or fail, numbers, hashes and per-run outcome CSVs exported
from the private research repository by its export scripts. No kernel source, no method detail, no pre-registered
prediction text.

## Where things are

- `src/content/research-site.ts`: mission, levels, menus, fields, demonstrations, verified results (R1), services, EN and JA.
- `src/components/ResearchHome.tsx`: the home page in both languages.
- `src/app/[lang]/research`, `results`, `kernel`, `services`: research, results, the kernel, the services.
- `src/lib/hdph/*.json` and `public/hdph/*`: exported results; served byte-exact (`.gitattributes`), never edit by hand.
- `README.md` documents the services code (recruiting, sourcing, Japan platform), not the company's direction.
