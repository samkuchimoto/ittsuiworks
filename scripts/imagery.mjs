// The site's imagery (8 Dec 2026). Two kinds, never mixed:
//  1. Photographs by others, openly licensed, each credited where it appears (src/content/imagery.ts) and on /credits.
//     Originals and their licence records are kept outside this repository (sources.json beside them).
//  2. Renders of our own simulation, made here from the open engine (src/lib/lab/impact-engine.ts): the link preview.
// Usage: node scripts/imagery.mjs "<folder with the originals>"
import sharp from "sharp";
import path from "node:path";
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";

const source = process.argv[2] ?? "../../IttsuiWorks-imagery/third-party";
const out = "public/media";
await mkdir(out, { recursive: true });

// name: [original, crop (pixels of the original) or null for the full frame, widths]. Crops and resizing are the
// only changes made to these photographs.
const PHOTOS = {
  "img-nanolattice": ["nanolattice.png", null, [720, 1100, 1600]],
  "img-tensegrity": ["tensegrity.jpg", { left: 0, top: 32, width: 2814, height: 2110 }, [720, 1100]],
  "img-astrobee": ["astrobee.jpg", { left: 300, top: 0, width: 7339, height: 5504 }, [720, 1100, 1600]],
  "img-voxel": ["voxel.jpg", { left: 0, top: 60, width: 1920, height: 1440 }, [720, 1100, 1600]],
  "img-kibble": ["kibble.jpg", { left: 0, top: 960, width: 4832, height: 3624 }, [720, 1100]],
  "img-optics": ["optics.jpg", null, [720, 1100]],
};
for (const [name, [file, crop, widths]] of Object.entries(PHOTOS)) {
  for (const width of widths) {
    let img = sharp(path.join(source, file)).rotate();
    if (crop) img = img.extract(crop);
    const target = path.join(out, `${name}-${width}.webp`);
    const info = await img.resize({ width, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(target);
    console.log(target, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
  }
}

// Our own render: the pad that learned from its own impacts (L1), on its way to its deepest compression under the
// Impact lab's default impact. Same colours as /lab: darker bond = stiffer, thicker bond = more damping.
const eng = await import(pathToFileURL(path.resolve("src/lib/lab/impact-engine.ts")).href);
const data = JSON.parse(readFileSync("src/lib/lab/l1-materials.json", "utf8"));
const model = { cfg: data.cfg, nodes: data.nodes, bonds: data.bonds, cells: data.cells };
const mat = data.materials.learned_in_material;
const imp = { xc: 4.25, v0: 0.7, M: 9 };
const run = eng.simulate(model, mat, imp, 10);
let deepest = 0;
run.impactorY.forEach((y, i) => { if (y < run.impactorY[deepest]) deepest = i; });
const f = Math.round(deepest * 0.55); // on its way in: the pad has begun to yield, its bonds still readable
const pos = run.frames[f];

function padSvg({ W, H, box }) {
  const V = { x0: -0.6, x1: 9.1, y0: -0.75, y1: 7.6 };
  const s = Math.min(box.w / (V.x1 - V.x0), box.h / (V.y1 - V.y0));
  const X = (x) => box.x + (box.w - s * (V.x1 - V.x0)) / 2 + (x - V.x0) * s;
  const Y = (y) => box.y + box.h - (y - V.y0) * s;
  const mix = (t) => { const a = [222, 212, 190], b = [18, 20, 23]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`; };
  const at = (i) => [pos[2 * i], pos[2 * i + 1]];
  let g = `<rect x="${X(-0.5)}" y="${Y(-0.18)}" width="${s * 9.4}" height="${s * 0.5}" fill="#e7e5df"/>`;
  data.nodes.forEach(([x0, y0]) => { if (y0 < 1e-9) g += `<rect x="${X(x0 - 0.14)}" y="${Y(-0.02)}" width="${s * 0.28}" height="${s * 0.16}" fill="#b9b4a6"/>`; });
  data.bonds.forEach(([a, b], q) => {
    const tk = Math.min(1, Math.max(0, Math.log(mat.k[q] / 0.25) / Math.log(16)));
    const tc = Math.min(1, Math.max(0, Math.log(mat.c[q] / 0.01) / Math.log(500)));
    const [ax, ay] = at(a), [bx, by] = at(b);
    g += `<line x1="${X(ax)}" y1="${Y(ay)}" x2="${X(bx)}" y2="${Y(by)}" stroke="${mix(0.15 + 0.85 * tk)}" stroke-width="${Math.max(1, (0.6 + 3.4 * tc) * (s / 60))}" stroke-linecap="round"/>`;
  });
  data.nodes.forEach((_, i) => { const [x, y] = at(i); g += `<circle cx="${X(x)}" cy="${Y(y)}" r="${Math.max(1.5, s * 0.045)}" fill="#121417"/>`; });
  const yc = run.impactorY[f];
  g += `<circle cx="${X(imp.xc)}" cy="${Y(yc)}" r="${data.cfg.R * s}" fill="rgba(201,92,42,0.18)" stroke="#c95c2a" stroke-width="${Math.max(2, s / 30)}"/>`;
  return g;
}

// Link preview, 1200x630: our wordmark, the founder's mission word for word, and the render, labelled as a simulation.
const W = 1200, H = 630;
const mark = `<g transform="translate(72,70) scale(1.6)"><circle cx="16" cy="16" r="13.6" fill="none" stroke="#121417" stroke-width="2.3"/><line x1="10.2" y1="16" x2="21.8" y2="16" stroke="#121417" stroke-width="1.5"/><circle cx="10.2" cy="16" r="3.7" fill="#121417"/><circle cx="21.8" cy="16" r="3.7" fill="#c8461b"/></g>`;
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#FAFAF8"/>
${mark}
<text x="136" y="108" font-family="Georgia, serif" font-size="38" fill="#121417">Ittsui Works</text>
<text font-family="Georgia, serif" font-size="35" fill="#121417"><tspan x="72" y="226">Our mission is to advance</tspan><tspan x="72" y="272">humanity's physical capabilities</tspan><tspan x="72" y="318">through fundamental scientific</tspan><tspan x="72" y="364">and technological invention.</tspan></text>
<text x="72" y="560" font-family="Consolas, monospace" font-size="18" fill="#121417" fill-opacity="0.55">SIMULATION · A PAD THAT LEARNED FROM ITS OWN IMPACTS</text>
${padSvg({ W, H, box: { x: 650, y: 120, w: 500, h: 400 } })}
</svg>`;
await sharp(Buffer.from(og)).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(out, "og.jpg"));
console.log("public/media/og.jpg", `frame ${f}`);
