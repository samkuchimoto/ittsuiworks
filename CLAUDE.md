# Ittsui Works (ittsuiworks.com)

## Founder-approved direction, 8 December 2026

This direction is permanent. It supersedes every earlier instruction that contradicts it, including code comments,
older briefs and notes that put recruitment, labour shortages, the partner platform or the HDPH-SE3 kernel first.

> Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention.
>
> Pursue Level 5 across physical intelligence, robotics, computation and engineering, without predetermined technological boundaries.
>
> Neither recruitment, labour shortages nor the existing robotic kernel defines our future.

## What it means for this site

- The home page states the mission in the founder's words. The four fields are where the research starts, not limits.
- Ambition and verified results are always shown apart and labelled. Ambition is written as ambition ("we pursue"),
  never as a result.
- Nothing is called Level 5 unless a verified result supports it. Today none does, and the site says so.
- A verified result names its data, its date, where it was tested (simulation, public data, hardware) and its pass
  marks, frozen before the run. Failures stay public. Simulation is called simulation.
- Never claim certification, conformity, or novelty over published prior art.
- Recruitment, sourcing and the Japanese partner platform stay live (/services, /ja/services, header and footer).
  They are preserved, but they do not set the home page, the main menu or the research direction.
- HDPH-SE3 stays as one research line in robotics (/kernel, /playground, /notes, /results). It is not the company's
  identity.
- Minimal text, plain words. Never remove images or videos when cutting text.

## Public repository

This repository is public. Publish outcomes only: pass or fail, numbers, hashes and per-run outcome CSVs exported
from the private research repository by its export scripts. No kernel source, no method detail, no pre-registered
prediction text.

## Where things are

- `src/content/research-site.ts`: the mission, menus, fields, verified results (R1) and services text, EN and JA.
- `src/components/ResearchHome.tsx`: the home page in both languages.
- `src/app/[lang]/research`, `results`, `kernel`, `services`: the research hub, the results, the kernel, the services.
- `src/lib/hdph/*.json` and `public/hdph/*`: exported results; served byte-exact (`.gitattributes`), never edit by hand.
