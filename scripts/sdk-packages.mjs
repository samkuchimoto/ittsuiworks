// Assembles the npm and PyPI packages of the SDK in dist-sdk/ (git-ignored) from the files the site serves.
//
//   node scripts/sdk-packages.mjs
//
// public/sdk/ is the only source of the library: the packages copy it byte for byte, next to the manifests and
// READMEs in sdk/. The script stops if the library's VERSION and the two manifests disagree.
import { copyFileSync, mkdirSync, readFileSync, rmSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

const versions = {
  "public/sdk/ittsui.mjs": read("public/sdk/ittsui.mjs").match(/export const VERSION = "([^"]+)"/)?.[1],
  "public/sdk/ittsui.py": read("public/sdk/ittsui.py").match(/^VERSION = "([^"]+)"/m)?.[1],
  "sdk/npm/package.json": JSON.parse(read("sdk/npm/package.json")).version,
  "sdk/python/pyproject.toml": read("sdk/python/pyproject.toml").match(/^version = "([^"]+)"/m)?.[1],
};
if (new Set(Object.values(versions)).size !== 1) {
  console.error("Versions disagree:", versions);
  process.exit(1);
}
const version = versions["sdk/npm/package.json"];

const out = new URL("dist-sdk/", root);
rmSync(out, { recursive: true, force: true });
const put = (from, to) => {
  const dest = new URL(to, out);
  mkdirSync(new URL("./", dest), { recursive: true });
  copyFileSync(new URL(from, root), dest);
};

for (const f of ["package.json", "README.md"]) put(`sdk/npm/${f}`, `npm/${f}`);
put("sdk/LICENSE", "npm/LICENSE");
put("public/sdk/ittsui.mjs", "npm/ittsui.mjs");
put("public/sdk/ittsui.d.ts", "npm/ittsui.d.ts");

for (const f of ["pyproject.toml", "README.md"]) put(`sdk/python/${f}`, `python/${f}`);
put("sdk/LICENSE", "python/LICENSE");
put("public/sdk/ittsui.py", "python/ittsui.py");

console.log(`ittsui ${version} assembled in dist-sdk/npm and dist-sdk/python.
Publish (each needs the account's own sign-in):
  npm publish dist-sdk/npm --access public
  python -m build dist-sdk/python && python -m twine upload dist-sdk/python/dist/*`);
