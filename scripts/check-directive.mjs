// The founder's directives (8 Dec 2026), enforced before every push (npm run check:directive).
// Loosening a rule here needs the founder's explicit authorization; adding a rule does not. See CLAUDE.md.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const failures = [];
const fail = (msg) => failures.push(msg);

// Public files: everything served or readable in this public repository.
const TEXT = /\.(ts|tsx|js|mjs|json|md|txt|css|html|xml|csv|svg|webmanifest)$/i;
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
const files = [...walk(join(root, "src")), ...walk(join(root, "public")), ...walk(join(root, "scripts")), join(root, "README.md"), join(root, "CLAUDE.md")];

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

// 2. The main menu is the research menu: services never lead it.
const research = readFileSync(join(root, "src/content/research-site.ts"), "utf8");
for (const block of research.match(/nav: \[[\s\S]*?\]/g) ?? []) {
  for (const path of ["/request", "/jobs", "/join", "/post-project", "/consult", "/contractors", "/japan", "/deal", "/physical-ai", "/technicians"]) {
    if (block.includes(`"${path}"`)) fail(`research-site.ts: services link ${path} in the main menu`);
  }
}
if (!research.includes("Our mission is to advance humanity's physical capabilities through fundamental scientific and technological invention.")) {
  fail("research-site.ts: the founder's mission sentence is missing or changed");
}

// 3. Published results stay byte-exact: every exported file matches its published SHA-256.
for (const name of ["day0.json", "r1.json"]) {
  const data = JSON.parse(readFileSync(join(root, "src/lib/hdph", name), "utf8"));
  const items = [...Object.values(data.tests ?? {}).map((t) => t.csv), ...Object.values(data.media ?? {})].filter(Boolean);
  for (const { path, sha256 } of items) {
    const bytes = readFileSync(join(root, "public", path));
    const got = createHash("sha256").update(bytes).digest("hex");
    if (got !== sha256) fail(`${path}: SHA-256 ${got.slice(0, 12)}… does not match the published ${sha256.slice(0, 12)}…`);
  }
}

// 4. Lab investigations (src/lib/lab/*.json): exported files match their hashes; no private mechanism words.
const LAB_PRIVATE = /replay|echo|nudg|virtual[- ]mass|time[- ]revers/i;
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

if (failures.length) {
  console.error(`check:directive failed (${failures.length}):\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log(`check:directive passed (${files.length} public files, menu, published hashes).`);
