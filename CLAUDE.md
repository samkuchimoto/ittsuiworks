# Ittsui Works (ittsuiworks.com)

This repository is public. Its files, comments and history can be read by anyone.

## Read first

The founder's directives of 8 December 2026 are permanent and take precedence over historical business models,
existing products, experiments, older notes and external AI recommendations. Their full text, including the internal
framework and the internal foundation, is kept in internal files that are never published:

- `~/.claude/CLAUDE.md` (global, every session)
- the private research repository's `CLAUDE.md` (ittsui-hdph, local only)

Consult them before any strategic recommendation or significant change.

## Public mission (the founder's words)

> Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention.

We investigate new forms of physical intelligence, robotics, computation and engineering without predetermined
technological boundaries. We have moved beyond recruitment. Neither labour shortages nor the existing robotic kernel
defines our future.

## Public positioning (enforced)

- Professional, scientific, technological and internationally accessible.
- No religious references, Hebrew text or religious commentary on any public page, in any language, in
  metadata, llms.txt, code comments, this repository or any publication, unless the founder authorizes that
  publication.
- No level labels or hierarchy tables in public material: the ambition is shown through the work: what was built, how
  it was tested, the results (failures included) and what is investigated next.
- Ambition and verified results are always shown apart. A verified result names its data, its date, where it was
  tested (simulation, public data, hardware) and its pass marks, frozen before the run. Failures stay public.
- Never claim certification, conformity, or novelty over published prior art.
- Services (recruiting, sourcing, the Japanese partner platform at /ja/services) stay live but never lead the home page
  or the main menu.
- Minimal text, plain words. Never remove images or videos when cutting text.

## Execution

Choosing new investigations, computational architectures, physical intelligence systems and engineering
methodologies inside the mission is execution, not strategic redirection: proceed with invention, implementation and
experimentation without asking for individual approval. Changes to the mission, strategic redirection and any external
correspondence need the founder's explicit authorization.

Research code is private (ittsui-hdph and other private repositories). This repository receives outcomes only: pass or
fail, numbers, hashes and per-run outcome CSVs exported by the private repositories' export scripts. No method
detail, no pre-registered prediction text.

## Enforcement

`npm run check:directive` (scripts/check-directive.mjs) runs before every push. It fails on Hebrew text, religious
terms or level labels in public files, on a services link in the main menu, and when an exported result no longer
matches its published hash. Loosening a rule needs the founder's explicit authorization; adding one does not.

## Where things are

- `src/content/research-site.ts`: mission, menus, fields, demonstrations, verified results, services, EN and JA.
- `src/components/ResearchHome.tsx`: the home page in both languages.
- `src/app/[lang]/research`, `results`, `kernel`, `services`: research, results, the kernel, the services.
- `src/lib/hdph/*.json` and `public/hdph/*`: exported results; served byte-exact (`.gitattributes`), never edit by hand.
- `README.md` documents the services code (recruiting, sourcing, Japan platform), not the company's direction.
