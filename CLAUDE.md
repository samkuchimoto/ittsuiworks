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

## Imagery (the founder's words, 8 December 2026)

> Replace legacy construction and recruitment imagery with authentic, appropriately licensed scientific, technological
> and advanced engineering photography. [...] Prioritize institutional sophistication, visual restraint and
> originality. Never imply that third-party laboratories, equipment or prototypes belong to us. Preserve my original
> photographs in the archive.

- Photographs by others: public domain or an open licence only (CC0, CC BY, CC BY-SA), listed in
  `src/content/imagery.ts` with author, licence, source and changes, and always shown through `components/Plate`,
  whose caption credits them and says "Not our work." All of them are on `/credits`. Originals and their licence
  records stay outside this repository; `scripts/imagery.mjs` makes the web sizes.
- Our own images are renders of our simulations (the link preview, `public/media/og.jpg`, from the open engine), and
  say "simulation". No photograph of hardware we do not have.
- The founder's Tokyo photographs are kept on `/archive` (files unchanged in `public/media`). The Japanese partner
  platform (`/ja/services`), a building-trade service, still uses them.
- One palette for every page: graphite `#121417`, paper `#FAFAF8`, one orange `#c8461b`. The theme's old token
  names (navy, sky) now hold these values.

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
terms or level labels in public files, on a services link in the main menu, when an exported result no longer
matches its published hash, when a lab result export lacks `where`, `limitations`, `prior_art` or its SHA-256 lock,
when a private mechanism word appears in a lab export, when the Impact lab's open engine no longer reproduces the
private simulator's parity cases, when a photograph by others lacks its credit, licence or source, when a research
page shows construction or recruitment imagery, when the SDK, its npm and PyPI packages and the MCP Registry entry
disagree on a version, when a private key is in the repository, when a Japanese Test or DK text makes a certification,
guarantee or novelty claim outside a negated sentence or quotes a figure the engine no longer gives, and when a
published starter-pack file changes. Loosening a rule needs the founder's explicit authorization; adding one does not.

## Where things are

- `src/content/research-site.ts`: mission, menus, fields, demonstrations, verified results, services, EN and JA.
- `src/components/ResearchHome.tsx`: the home page in both languages.
- `src/app/[lang]/research`, `results`, `kernel`, `services`: research, results, the kernel, the services.
- `src/lib/hdph/*.json` and `public/hdph/*`: exported results; served byte-exact (`.gitattributes`), never edit by hand.
- `src/lib/lab/*.json` and `public/lab/*`: lab exports (L1-L3, the Impact lab's pads); written only by the private
  export scripts, never by hand. `/lab` runs the open engine (`src/lib/lab/impact-engine.ts`) on them.
- `/test` (Ittsui Test · Contact): `src/lib/contact/engine.ts` (shared by the page, `/api/v1/contact` and check:directive),
  `src/components/test/ContactTool.tsx`, `src/content/test-site.ts` (Japanese: `test-site-ja.ts`, same shape, /ja/test); early-access keys and feedback in `lib/test-access.ts`
  (tables test_access, test_feedback). No payment is taken; no email goes to users from it. check:directive refuses any
  certification, conformity, compliance or guarantee word outside a negation, and any example figure the engine no
  longer gives. Test V1 (measured collisions, Svarny et al. 2022): `src/lib/lab/v1.json` and `public/lab/v1-*.csv`,
  written by the private export script, shown by `components/test/Validation.tsx`; the V1 figures the engine quotes
  must match the export.
- `/dk` (DK: Discovering something new, Knowing when it is wrong): any model's predictions against what happened, in
  the browser and at `/api/v1/dk/analyze`. `src/lib/dk/engine.ts` (shared by the page, the API and check:directive; no
  imports), `src/lib/dk/examples.ts`, `src/components/dk/*`, `src/content/dk-site.ts` (Japanese: `dk-site-ja.ts`, /ja/dk); frozen predictions (locks) in
  `lib/dk-locks.ts` (table dk_locks: hash, first-seen time, text only if published). Validations DK1, DK2, DK3...:
  `src/lib/lab/dk*.json` and `public/lab/dk*-runs.csv`, written by the private export scripts. check:directive refuses
  claim or novelty words outside a negation, a failed self-check, a V1 figure DK no longer reproduces, and an engine
  version other than the one the latest DK validation tested: change the engine, then validate it under a new lock.
- Distribution (`/developers`, 16 Dec 2026): the SDK is `public/sdk/` (the only source); `sdk/` holds the npm and PyPI
  manifests and READMEs (MIT, for the client library only); `node scripts/sdk-packages.mjs` assembles both packages in
  `dist-sdk/`. `server.json` is the MCP Registry entry for `/api/mcp` (`com.ittsuiworks/record`, namespace proved by
  `public/.well-known/mcp-registry-auth`); `node scripts/publish-mcp-registry.mjs <key.pem>` publishes it. The private key
  stays outside this repository. A new version of the SDK or the endpoint is a new version in every manifest.
- `/docs` (16 Dec 2026): `src/content/docs-site.ts` holds the texts (EN, JA) and the dated platform releases (add one
  per release; test results come from the record by themselves). The API reference renders `src/lib/dev/openapi.ts`
  (the same object `/api/v1/openapi.json` serves) and the MCP page renders `src/lib/dev/mcp-tools.ts`, so a new
  endpoint or tool appears in both by itself. "What we keep" (`/docs/data`) must change with any new stored field.
  ⌘K search (`components/SearchPalette`, `content/search-index.ts`) indexes menu pages, docs, record objects,
  endpoints and tools. English-only pages (/kernel, /playground) are linked from Japanese menus with （英語） through
  `lib/links.ts`.
- Starter packs (`/docs/starter`, 16 Dec 2026): `public/starter/v1` (a DK build gate in Node and Python with its GitHub
  Actions workflow, a contact sweep, an MCP config). Workflows pin these files by SHA-256: `SHA256SUMS` lists every file
  and check:directive refuses a change. A new version is a new folder (v2), never an edit.
- Layout (16 Dec 2026; the site's paper and graphite colours kept, at the founder's word, 17 Dec): research pages share
  one sticky bar (`ResearchBar` in `components/Header.tsx`: the
  logo, the four groups marked "↳", search, language, one button: Run a test (22 Dec 2026; the data room, under NDA,
  is in the Results menu and the footer); a full menu on phones). The home page opens with
  the mission in large type over our own simulation film (`public/hdph/day0-side-by-side.mp4`, poster
  `public/media/sim-day0-poster.webp`, `components/HeroFilm`, captioned "simulation" with its robot model's credit),
  then the instruments as large rows, ambition and verified results apart, the fields as image tiles, two ways in
  (texts: `HOME_UX` and `MAP` in `content/map-site.ts`). /research shows how the parts fit (`components/SystemMap`).
  Footer links name their column (research, build, company, services) in `research-site.ts`. Any /docs page is a
  research page in `components/Shell`.
- `README.md` documents the services code (recruiting, sourcing, Japan platform), not the company's direction.
