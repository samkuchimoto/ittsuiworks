// The founder's directives (8 Dec 2026), enforced before every push (npm run check:directive).
// Loosening a rule here needs the founder's explicit authorization; adding a rule does not. See CLAUDE.md.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const failures = [];
const fail = (msg) => failures.push(msg);

// Public files: everything served or readable in this public repository.
const TEXT = /\.(ts|tsx|js|mjs|json|md|txt|css|html|xml|csv|svg|webmanifest|py|toml)$/i;
const SKIP = new Set(["node_modules", ".next", ".git", ".vercel", "media", "icons"]);
function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) yield* walk(p);
    else if (TEXT.test(name)) yield p;
  }
}
const files = [...walk(join(root, "src")), ...walk(join(root, "public")), ...walk(join(root, "scripts")), ...walk(join(root, "sdk")), join(root, "server.json"), join(root, "README.md"), join(root, "CLAUDE.md")];

// 1. No Hebrew, religious references or level labels in public material (8 Dec 2026, internal foundation and framework).
const HEBREW = /[֐-׿יִ-ﭏ]/;
const RELIGIOUS = /\b(torah|talmud|mishnah?|gemara|midrash|rabbi|rabbinical|alshich|abarbanel|ecclesiastes|kohelet|koheleth|psalms?|i kings 5|tanakh|bible|biblical|scripture)\b/i;
const LEVEL = /(?<![-\w])level[\s ⁠]?[1-5]\b|レベル[\s⁠]?[1-5５]|five[- ]level|technological hierarchy/i;
const SELF = join(root, "scripts", "check-directive.mjs");
for (const f of files) {
  if (f === SELF) continue;
  let text;
  try {
    text = readFileSync(f, "utf8");
  } catch {
    continue;
  }
  const rel = relative(root, f);
  text.split("\n").forEach((line, i) => {
    if (HEBREW.test(line)) fail(`${rel}:${i + 1} Hebrew text in a public file`);
    if (RELIGIOUS.test(line)) fail(`${rel}:${i + 1} religious reference in a public file: ${line.trim().slice(0, 80)}`);
    if (LEVEL.test(line)) fail(`${rel}:${i + 1} level label in a public file: ${line.trim().slice(0, 80)}`);
  });
}

// 2. The main menu and the header are the research's: services never lead them (8 Dec 2026: services in the footer).
const research = readFileSync(join(root, "src/content/research-site.ts"), "utf8");
for (const block of [...(research.match(/(?:nav|headerLinks): \[[\s\S]*?\]/g) ?? []), ...(research.match(/groups: \[[\s\S]*?\n  \] as NavGroup\[\]/g) ?? [])]) {
  if (block.includes(`"/services"`)) fail("research-site.ts: the services link is in the main menu or the header");
  for (const path of ["/request", "/jobs", "/join", "/post-project", "/consult", "/contractors", "/japan", "/deal", "/physical-ai", "/technicians"]) {
    if (block.includes(`"${path}"`)) fail(`research-site.ts: services link ${path} in the main menu`);
  }
}
if (!research.includes("Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention.")) {
  fail("research-site.ts: the founder's mission sentence is missing or changed");
}

// 3. Published results stay byte-exact: every exported file matches its published SHA-256.
for (const name of ["day0.json", "r1.json", "r2.json"]) {
  const data = JSON.parse(readFileSync(join(root, "src/lib/hdph", name), "utf8"));
  const items = [...Object.values(data.tests ?? {}).map((t) => t.csv), ...Object.values(data.media ?? {}), data.csv].filter(Boolean);
  for (const { path, sha256 } of items) {
    const bytes = readFileSync(join(root, "public", path));
    const got = createHash("sha256").update(bytes).digest("hex");
    if (got !== sha256) fail(`${path}: SHA-256 ${got.slice(0, 12)}… does not match the published ${sha256.slice(0, 12)}…`);
  }
}

// 4. Lab investigations (src/lib/lab/*.json): exported files match their hashes; no private mechanism words.
// The private words are kept here only as truncated SHA-256 hashes of lower-case words and word pairs.
const PRIVATE = new Set(["ac203c9843b5bd8c","9fb01f36a0018f5d","ae94da4c1a6fabab","daf20fb354039a32","092c79e8f80e559e","6bba5d7bf67384b7","b1b0d3b8ad0b29d5","86bce22086347538","88884f55ac1e09ac","d4747f25703ba527","0fd917a6c4f2cc68","878753e1802cc00b","f1b4df655d4e30c3","3e62c070a98785de","9ad2e8933deb7605","a1b0909d3853094b","86024d576888b662","4859b3a287350cda"]);
const h16 = (w) => createHash("sha256").update(w).digest("hex").slice(0, 16);
const LAB_PRIVATE = {
  test(text) {
    const w = text.toLowerCase().split(/[^a-z]+/).filter(Boolean);
    return w.some((x, i) => PRIVATE.has(h16(x)) || (i + 1 < w.length && PRIVATE.has(h16(`${x} ${w[i + 1]}`))));
  },
};
// Kernel exports carry no private mechanism word either (rule added 22 Dec 2026).
for (const name of ["day0.json", "r1.json", "r2.json"]) if (LAB_PRIVATE.test(readFileSync(join(root, "src/lib/hdph", name), "utf8"))) fail(`src/lib/hdph/${name}: private mechanism word in a public export`);
const labDir = join(root, "src/lib/lab");
for (const name of existsSync(labDir) ? readdirSync(labDir).filter((f) => f.endsWith(".json")) : []) {
  const raw = readFileSync(join(labDir, name), "utf8");
  if (LAB_PRIVATE.test(raw)) fail(`src/lib/lab/${name}: private mechanism word in a public export`);
  const data = JSON.parse(raw);
  // 5. Every published result states where it was tested, its limitations, the prior art it credits and its lock.
  if (data.id) {
    if (typeof data.where !== "string" || !data.where) fail(`src/lib/lab/${name}: result export without "where"`);
    for (const key of ["limitations", "prior_art"]) {
      if (!Array.isArray(data[key]) || data[key].length === 0) fail(`src/lib/lab/${name}: result export without "${key}"`);
    }
    if (!/^[0-9a-f]{64}$/.test(data.lock_sha256 ?? "")) fail(`src/lib/lab/${name}: result export without a SHA-256 lock`);
  }
  for (const { path, sha256 } of Object.values(data.csv ?? {})) {
    const bytes = readFileSync(join(root, "public", path));
    if (LAB_PRIVATE.test(bytes.toString("utf8"))) fail(`${path}: private mechanism word in a public export`);
    const got = createHash("sha256").update(bytes).digest("hex");
    if (got !== sha256) fail(`${path}: SHA-256 ${got.slice(0, 12)}… does not match the published ${sha256.slice(0, 12)}…`);
  }
}

// 4b. The lab's public texts and instruments carry no private word either.
for (const rel of ["src/content/impact-lab.ts", "src/app/[lang]/lab/page.tsx", ...readdirSync(join(root, "src/components/lab")).map((f) => `src/components/lab/${f}`)]) {
  if (LAB_PRIVATE.test(readFileSync(join(root, rel), "utf8"))) fail(`${rel}: private mechanism word on the lab page`);
}

// 6. The Impact lab's open engine reproduces the private simulator on every exported parity case (relative 1e-6).
const base = join(labDir, "l1-materials.json");
if (existsSync(base)) {
  const { simulate } = await import(pathToFileURL(join(root, "src/lib/lab/impact-engine.ts")).href);
  const model = JSON.parse(readFileSync(base, "utf8"));
  const cases = model.parity.map((c) => ({ file: "l1-materials.json", mat: model.materials[c.material], c }));
  const dep = join(labDir, "l3-deploy.json");
  if (existsSync(dep)) {
    const d = JSON.parse(readFileSync(dep, "utf8"));
    for (const c of d.parity ?? []) cases.push({ file: "l3-deploy.json", mat: d.uses[c.job].states[String(d.steps.at(-1))], c });
    if (!(d.parity ?? []).length) fail("src/lib/lab/l3-deploy.json: no parity cases");
  }
  for (const { file, mat, c } of cases) {
    const got = simulate(model, mat, { xc: c.xc, v0: c.v0, M: c.M }, 0).peak;
    if (!(Math.abs(got - c.peak) <= 1e-6 * Math.abs(c.peak))) fail(`src/lib/lab/${file}: the browser engine gives ${got} where the simulator gave ${c.peak}`);
  }
}

// 7. Imagery (Samuel, 8 Dec 2026): photographs by others are licensed, credited and marked not ours; the research
// pages carry no construction or recruitment imagery (the founder's Tokyo photos stay on /archive).
{
  const { PLATES, IMAGERY } = await import(pathToFileURL(join(root, "src/content/imagery.ts")).href);
  const LICENSES = new Set(["Public domain", "CC0", "CC BY 4.0", "CC BY-SA 4.0"]);
  for (const [key, p] of Object.entries(PLATES)) {
    if (!p.credit || !/^https:\/\//.test(p.source ?? "")) fail(`imagery.ts: ${key} has no credit or source`);
    if (!LICENSES.has(p.license)) fail(`imagery.ts: ${key} licence "${p.license}" is not an open licence we accept`);
    if (p.license.startsWith("CC") && !/^https:\/\/creativecommons\.org\//.test(p.licenseUrl ?? "")) fail(`imagery.ts: ${key} has no licence link`);
    if (!p.changes?.en || !p.changes?.ja || !p.what?.en || !p.what?.ja) fail(`imagery.ts: ${key} needs what it shows and the changes made, in both languages`);
    for (const w of p.widths) if (!existsSync(join(root, `public/media/${p.name}-${w}.webp`))) fail(`imagery.ts: public/media/${p.name}-${w}.webp is missing`);
  }
  if (!IMAGERY.en.notOurs || !IMAGERY.ja.notOurs) fail("imagery.ts: the \"not our work\" line is missing");
  const plate = readFileSync(join(root, "src/components/Plate.tsx"), "utf8");
  if (!plate.includes("<figcaption") || !plate.includes("notOurs")) fail("components/Plate.tsx: a photograph by others must show its credit and \"not our work\"");
  const IDENTITY = ["src/components/ResearchHome.tsx", "src/components/hdph/KernelHome.tsx", "src/app/[lang]/research/page.tsx", "src/app/[lang]/results/page.tsx", "src/app/[lang]/lab/page.tsx", "src/app/[lang]/page.tsx"];
  for (const rel of IDENTITY) {
    const src = readFileSync(join(root, rel), "utf8");
    if (/hero\.images|hero-tokyo|hero-us-|hero-jp-|crew-|hvac-|<Photo\b/.test(src)) fail(`${rel}: construction or recruitment imagery on a research page`);
  }
  if (!existsSync(join(root, "src/app/[lang]/archive/page.tsx"))) fail("the archive of the founder's photographs (/archive) is missing");
}

// 8. Ittsui Test (Samuel, 9 Dec 2026): no certification, conformity, compliance, guarantee or approval claim, and no
// claim to replace measurement or safety testing, anywhere in the product; each such word must sit in a negation.
// The engine must still match the closed form, and the figures quoted on the page must be what the engine gives.
const TEST_FILES = ["src/content/test-site.ts", "src/content/test-site-ja.ts", "src/lib/contact/engine.ts", "src/app/[lang]/test/page.tsx", "src/app/api/v1/contact/route.ts", "src/app/api/v1/contact/evaluate/route.ts", "src/app/api/test-access/route.ts", "src/app/api/test-feedback/route.ts"];
if (existsSync(join(root, "src/components/test"))) for (const f of readdirSync(join(root, "src/components/test"))) TEST_FILES.push(`src/components/test/${f}`);
const CLAIM = /\b(certif\w*|compliant|compliance|guarantee\w*|conformity|approved|accredited|safe to (use|deploy|operate)|replaces? (the )?(measurement|testing))\b/i;
const NEGATION = /\b(no|not|never|nor|without)\b/i;
// The same rule in Japanese (16 Dec 2026, /ja/test and /ja/dk): certification, conformity, guarantee or approval words
// must sit in a negated sentence.
const JA_CLAIM = /(認証|認定|適合|保証|準拠|承認|安全に(使|導入|運用)できる|計測の代わりにな(る|り))/;
const JA_NEGATION = /(ない|ません|なし|なく|せず|しない)/;
// A Japanese line often holds several sentences: each sentence that names a claim word must itself be negated.
const jaClaim = (line, re) => line.split(/[。！？]/).some((sentence) => re.test(sentence) && !JA_NEGATION.test(sentence));
for (const rel of TEST_FILES) {
  if (!existsSync(join(root, rel))) {
    fail(`${rel}: missing (Ittsui Test)`);
    continue;
  }
  readFileSync(join(root, rel), "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (CLAIM.test(line) && !NEGATION.test(line)) fail(`${rel}:${i + 1} a certification, conformity, compliance or guarantee word outside a negation: ${line.trim().slice(0, 90)}`);
      if (jaClaim(line, JA_CLAIM)) fail(`${rel}:${i + 1} a Japanese certification, conformity or guarantee word outside a negation: ${line.trim().slice(0, 90)}`);
    });
}
{
  const eng = await import(pathToFileURL(join(root, "src/lib/contact/engine.ts")).href);
  const sc = eng.selfCheck();
  if (!sc.ok) fail(`src/lib/contact/engine.ts: self-check against the closed form failed (${sc.max_rel_error})`);
  const { TEST } = await import(pathToFileURL(join(root, "src/content/test-site.ts")).href);
  const e = eng.evaluate(eng.EXAMPLES[1]).evaluation;
  const quoted = [`${(e.nominal.peak_force_N / e.closed_form.peak_force_N).toFixed(1)} times`, `${Math.round(e.max_speed.nominal_mm_s)} mm/s`, `${Math.round(e.max_speed.closed_form_mm_s)} mm/s`, `${Math.round(e.inputs.latency_ms)} ms latency`, `clamped at ${Math.round(e.nominal.final_force_N)} N`];
  for (const q of quoted) if (!TEST.problem.example.includes(q)) fail(`src/content/test-site.ts: the example quotes figures the engine no longer gives (expected "${q}")`);
  // Test V1's figures quoted by the engine (limitations, cover warning) must be the exported ones.
  const v1 = JSON.parse(readFileSync(join(root, "src/lib/lab/v1.json"), "utf8"));
  const lim = eng.LIMITATIONS.join(" ");
  const v1q = [
    [lim, `${v1.data.trials.toLocaleString("en-US")} measured collisions`],
    [lim, `within ${Math.round(v1.held_out.no_cover.engine_factor * 100)} %`],
    [lim, `off by ${Math.round(v1.held_out.cover.engine_factor * 100)} %`],
    [lim, `did best (${(v1.held_out.all.linear * 100).toFixed(1)} %)`],
    [eng.COVER_WARNING, `a median ${v1.a_priori_measured_over_model.cover.median.toFixed(2)} times`],
    [eng.COVER_WARNING, `up to ${v1.a_priori_measured_over_model.cover.max.toFixed(1)} times`],
  ];
  for (const [text, q] of v1q) if (!text.includes(q)) fail(`src/lib/contact/engine.ts: a test V1 figure differs from src/lib/lab/v1.json (expected "${q}")`);
  // The Japanese page quotes the same figures (16 Dec 2026).
  const { TEST_JA } = await import(pathToFileURL(join(root, "src/content/test-site-ja.ts")).href);
  const jaQ = [
    [TEST_JA.problem.example, `${(e.nominal.peak_force_N / e.closed_form.peak_force_N).toFixed(1)}倍`],
    [TEST_JA.problem.example, `${Math.round(e.max_speed.nominal_mm_s)} mm/s`],
    [TEST_JA.problem.example, `${Math.round(e.max_speed.closed_form_mm_s)} mm/s`],
    [TEST_JA.problem.example, `${Math.round(e.inputs.latency_ms)} ms の遅れ`],
    [TEST_JA.problem.example, `${Math.round(e.nominal.final_force_N)} N で挟まれた`],
    [TEST_JA.engine.limitations.join(" "), `${v1.data.trials.toLocaleString("en-US")} 件の計測された衝突`],
    [TEST_JA.engine.limitations.join(" "), `${Math.round(v1.held_out.no_cover.engine_factor * 100)} % 以内`],
    [TEST_JA.engine.limitations.join(" "), `${Math.round(v1.held_out.cover.engine_factor * 100)} % ずれ`],
    [TEST_JA.engine.limitations.join(" "), `（${(v1.held_out.all.linear * 100).toFixed(1)} %）`],
    [TEST_JA.engine.warnings.cover, `中央値 ${v1.a_priori_measured_over_model.cover.median.toFixed(2)} 倍`],
    [TEST_JA.engine.warnings.cover, `最大 ${v1.a_priori_measured_over_model.cover.max.toFixed(1)} 倍`],
  ];
  for (const [text, q] of jaQ) if (!text.includes(q)) fail(`src/content/test-site-ja.ts: a figure differs from the engine or src/lib/lab/v1.json (expected "${q}")`);
  if (TEST_JA.engine.limitations.length !== eng.LIMITATIONS.length) fail("src/content/test-site-ja.ts: the Japanese limitations no longer match the engine's, one for one");
  const best = Math.min(v1.held_out.all.engine_factor, v1.held_out.all.energy_push);
  if (v1.held_out.all.linear > best) fail("src/lib/contact/engine.ts: the limitations say the line did best in V1; the export says otherwise");
}

// 9. DK (10 Dec 2026): no certification, guarantee or novelty claim outside a negation; the engine passes its
// self-check, reproduces test V1's published figures, and is the version its latest validation tested.
{
  const DK_FILES = ["src/content/dk-site.ts", "src/content/dk-site-ja.ts", "src/lib/dk/engine.ts", "src/lib/dk/examples.ts", "src/lib/dk-locks.ts", "src/app/[lang]/dk/page.tsx"];
  for (const d of ["src/components/dk", "src/app/api/v1/dk"]) {
    const walk = (dir) => {
      for (const f of readdirSync(join(root, dir))) {
        const rel = `${dir}/${f}`;
        if (statSync(join(root, rel)).isDirectory()) walk(rel);
        else DK_FILES.push(rel);
      }
    };
    if (existsSync(join(root, d))) walk(d);
  }
  const JA_NOVEL = /(新規性|新しい(統計)?手法|世界初|画期的|革新的|前例のない|発明)/;
  const NOVEL = /\b(novel\w*|first[- ]ever|world'?s first|first of its kind|invent\w*|breakthrough|unprecedented|revolutionary)\b/i;
  for (const rel of DK_FILES) {
    if (!existsSync(join(root, rel))) {
      fail(`${rel}: missing (DK)`);
      continue;
    }
    readFileSync(join(root, rel), "utf8")
      .split("\n")
      .forEach((line, i) => {
        if (CLAIM.test(line) && !NEGATION.test(line)) fail(`${rel}:${i + 1} a certification, conformity or guarantee word outside a negation: ${line.trim().slice(0, 90)}`);
        if (NOVEL.test(line) && !NEGATION.test(line)) fail(`${rel}:${i + 1} a novelty claim outside a negation (DK combines published methods): ${line.trim().slice(0, 90)}`);
        if (jaClaim(line, JA_CLAIM)) fail(`${rel}:${i + 1} a Japanese certification, conformity or guarantee word outside a negation: ${line.trim().slice(0, 90)}`);
        if (jaClaim(line, JA_NOVEL)) fail(`${rel}:${i + 1} a Japanese novelty claim outside a negation (DK combines published methods): ${line.trim().slice(0, 90)}`);
      });
  }
  const dk = await import(pathToFileURL(join(root, "src/lib/dk/engine.ts")).href);
  const { V1_EXAMPLE } = await import(pathToFileURL(join(root, "src/lib/dk/examples.ts")).href);
  const sc = dk.selfCheck();
  if (!sc.ok) fail(`src/lib/dk/engine.ts: self-check failed (${sc.failed.join(", ")})`);
  const v1 = JSON.parse(readFileSync(join(root, "src/lib/lab/v1.json"), "utf8"));
  const parsed = dk.parseCSV(readFileSync(join(root, "public", V1_EXAMPLE.csv), "utf8"));
  const cfg = parsed.ok ? dk.parseConfig(V1_EXAMPLE.config, parsed.table) : { ok: false };
  if (!cfg.ok) fail("src/lib/dk/examples.ts: the V1 example no longer parses");
  else {
    const line = dk.analyze(parsed.table, cfg.config).baselines.find((b) => b.name === "straight line");
    if (!line || Math.abs(line.model - v1.held_out.all.engine_factor) > 5e-5 || Math.abs(line.baseline - v1.held_out.all.linear) > 5e-5)
      fail(`src/lib/dk/engine.ts: DK no longer reproduces test V1 (model ${line?.model}, line ${line?.baseline}; published ${v1.held_out.all.engine_factor}, ${v1.held_out.all.linear})`);
  }
  // The shipped engine must be the version the latest validation tested (dk1, dk2, dk3, ...: the highest number).
  const runs = readdirSync(labDir).filter((f) => /^dk\d+\.json$/.test(f)).sort((a, b) => parseInt(a.slice(2)) - parseInt(b.slice(2)));
  if (!runs.length) fail("src/lib/lab/dk*.json: no DK validation exported");
  else {
    const last = JSON.parse(readFileSync(join(labDir, runs.at(-1)), "utf8"));
    if (last.engine?.version !== dk.DK.version) fail(`src/lib/dk/engine.ts: version ${dk.DK.version} is not the one ${last.id} tested (${last.engine?.version}); validate it under a new lock first`);
  }
}

// 10. Surpassing ourselves, never a claim to be above others (the founder, 15 Dec 2026: "superiority" reads as
// arrogant when it means beating everybody else; it is right only as surpassing ourselves). Public files never say it.
{
  const ABOVE = /\bsuperiorit(y|ies)\b|\bsuperior to\b|優位|優越/i;
  for (const f of files) {
    if (f === SELF) continue;
    let text;
    try {
      text = readFileSync(f, "utf8");
    } catch {
      continue;
    }
    text.split("\n").forEach((line, i) => {
      if (ABOVE.test(line)) fail(`${relative(root, f)}:${i + 1} "superiority" in a public file: say what we surpassed in our own record instead: ${line.trim().slice(0, 80)}`);
    });
  }
}

// 11. Distribution (16 Dec 2026): the SDK the site serves, its npm and PyPI packages and the MCP Registry entry give one
// version; the registry entry describes this endpoint within the registry's limits; no private key is in this repository.
{
  const readRoot = (p) => readFileSync(join(root, p), "utf8");
  const versions = {
    "public/sdk/ittsui.mjs": readRoot("public/sdk/ittsui.mjs").match(/export const VERSION = "([^"]+)"/)?.[1],
    "public/sdk/ittsui.py": readRoot("public/sdk/ittsui.py").match(/^VERSION = "([^"]+)"/m)?.[1],
    "sdk/npm/package.json": JSON.parse(readRoot("sdk/npm/package.json")).version,
    "sdk/python/pyproject.toml": readRoot("sdk/python/pyproject.toml").match(/^version = "([^"]+)"/m)?.[1],
  };
  if (new Set(Object.values(versions)).size !== 1) fail(`SDK versions disagree: ${JSON.stringify(versions)}`);
  const server = JSON.parse(readRoot("server.json"));
  const mcpVersion = readRoot("src/app/api/mcp/route.ts").match(/^const VERSION = "([^"]+)"/m)?.[1];
  if (server.version !== mcpVersion) fail(`server.json: version ${server.version} is not the MCP endpoint's ${mcpVersion}`);
  if (!(server.description?.length <= 100)) fail("server.json: the registry takes a description of 100 characters at most");
  if (server.remotes?.[0]?.url !== "https://ittsuiworks.com/api/mcp") fail("server.json: the remote must be https://ittsuiworks.com/api/mcp");
  if (!/^v=MCPv1; k=ed25519; p=[A-Za-z0-9+/]{43}=\r?\n?$/.test(readRoot("public/.well-known/mcp-registry-auth"))) fail("public/.well-known/mcp-registry-auth: not one MCPv1 Ed25519 public key record");
  for (const f of files) {
    let text;
    try {
      text = readFileSync(f, "utf8");
    } catch {
      continue;
    }
    if (f !== SELF && /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text)) fail(`${relative(root, f)}: a private key; keep it outside this repository`);
  }
}

// 12. Starter packs (16 Dec 2026): workflows pin these files by SHA-256, so a published version never changes. Every
// file of public/starter/vN is listed in its SHA256SUMS and matches it, and the workflow pins the gate's real hash. A
// change is a new folder (v2), never an edit.
{
  const base = join(root, "public/starter");
  if (existsSync(base))
    for (const v of readdirSync(base)) {
      const dir = join(base, v);
      const sums = join(dir, "SHA256SUMS");
      if (!existsSync(sums)) {
        fail(`public/starter/${v}: no SHA256SUMS`);
        continue;
      }
      const listed = new Map(
        readFileSync(sums, "utf8")
          .split(/\r?\n/)
          .filter(Boolean)
          .map((l) => l.split(/\s+\*?/))
          .map(([h, f]) => [f, h]),
      );
      for (const f of readdirSync(dir)) {
        if (f === "SHA256SUMS") continue;
        const h = createHash("sha256").update(readFileSync(join(dir, f))).digest("hex");
        if (!listed.has(f)) fail(`public/starter/${v}/${f}: not in SHA256SUMS (a published starter version never changes: add a new version)`);
        else if (listed.get(f) !== h) fail(`public/starter/${v}/${f}: changed after it was published (SHA-256 differs from SHA256SUMS); put the change in a new version folder`);
      }
      for (const f of listed.keys()) if (!existsSync(join(dir, f))) fail(`public/starter/${v}/${f}: listed in SHA256SUMS but missing`);
      const yml = join(dir, "dk-gate.yml");
      if (existsSync(yml) && listed.has("dk-gate.mjs") && !readFileSync(yml, "utf8").includes(`${listed.get("dk-gate.mjs")}  dk-gate.mjs`)) fail(`public/starter/${v}/dk-gate.yml: the pinned SHA-256 is not dk-gate.mjs's`);
    }
}

if (failures.length) {
  console.error(`check:directive failed (${failures.length}):\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log(`check:directive passed (${files.length} public files, menu, published hashes, lab engine parity, imagery credits, Ittsui Test claims and figures, DK claims, self-check and V1 parity).`);
