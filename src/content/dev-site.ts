/**
 * /developers (15 Dec 2026): the record and the instruments as one SDK, an API, an MCP endpoint and docs. Distribution
 * for engineers and their agents: self-serve, free in early access, no payment taken, nothing sent to anyone.
 */
import type { Locale } from "@/lib/site";

export type Recipe = "failed" | "verify" | "contact" | "impact";
export type Lang = "ts" | "py" | "sh";

export const CODE: Record<Recipe, Record<Lang, string>> = {
  failed: {
    ts: `import { Ittsui } from "./ittsui.mjs";

const it = new Ittsui();
const failed = await it.record.list({ kind: "test", status: "failed" });
console.log(failed.map((t) => t.title));`,
    py: `from ittsui import Ittsui

it = Ittsui()
failed = it.record.list(kind="test", status="failed")
print([t["title"] for t in failed])`,
    sh: `curl "https://ittsuiworks.com/api/v1/record?kind=test&status=failed"`,
  },
  verify: {
    ts: `import { Ittsui } from "./ittsui.mjs";

const it = new Ittsui();
const check = await it.record.verify("v1-folds");
console.log(check.same, check.computed);`,
    py: `from ittsui import Ittsui

it = Ittsui()
check = it.record.verify("v1-folds")
print(check["same"], check["computed"])`,
    sh: `curl -s https://ittsuiworks.com/api/v1/record/v1-folds   # published sha256
curl -s https://ittsuiworks.com/lab/v1-folds.csv | sha256sum`,
  },
  contact: {
    ts: `import { Ittsui } from "./ittsui.mjs";

const it = new Ittsui();
const { results } = await it.contact.evaluate({
  mode: "clamping", robot_mass_kg: 12, speed_mm_s: 100,
  latency_ms: 40, force_limit_N: 125,
});
console.log(results[0].pass, results[0].verdict);`,
    py: `from ittsui import Ittsui

it = Ittsui()
out = it.contact.evaluate({
    "mode": "clamping", "robot_mass_kg": 12, "speed_mm_s": 100,
    "latency_ms": 40, "force_limit_N": 125,
})
print(out["results"][0]["pass"], out["results"][0]["verdict"])`,
    sh: `curl -X POST https://ittsuiworks.com/api/v1/contact/evaluate \\
  -H "content-type: application/json" \\
  -d '{"scenario":{"mode":"clamping","robot_mass_kg":12,"speed_mm_s":100,"latency_ms":40,"force_limit_N":125}}'`,
  },
  impact: {
    ts: `import { Ittsui } from "./ittsui.mjs";

const it = new Ittsui();
const { results } = await it.impact.strike({ xc: 1.8, v0: 0.9, M: 14 });
console.log(results[0].peak, results[0].learned_vs_best_uniform);`,
    py: `from ittsui import Ittsui

it = Ittsui()
out = it.impact.strike({"xc": 1.8, "v0": 0.9, "M": 14})
print(out["results"][0]["peak"])`,
    sh: `curl -X POST https://ittsuiworks.com/api/v1/impact \\
  -H "content-type: application/json" -d '{"xc":1.8,"v0":0.9,"M":14}'`,
  },
};

export const MCP_CODE = {
  cli: "claude mcp add --transport http ittsui https://ittsuiworks.com/api/mcp",
  json: `{
  "mcpServers": {
    "ittsui": { "type": "http", "url": "https://ittsuiworks.com/api/mcp" }
  }
}`,
  /** The MCP Registry entry (server.json at the repository root, published by scripts/publish-mcp-registry.mjs). */
  name: "com.ittsuiworks/record",
  registry: "https://registry.modelcontextprotocol.io/v0.1/servers/com.ittsuiworks%2Frecord/versions/latest",
};

export const ENDPOINTS: { m: "GET" | "POST"; path: string; what: Record<Locale, string> }[] = [
  { m: "GET", path: "/api/v1/record", what: { en: "The record: objects and links. kind, status, q, lang.", ja: "記録：対象とつながり。kind・status・q・lang。" } },
  { m: "GET", path: "/api/v1/record/{id}", what: { en: "One object, every link in and out.", ja: "対象ひとつと、そのすべてのつながり。" } },
  { m: "POST", path: "/api/v1/contact/evaluate", what: { en: "How hard could a robot press on a person.", ja: "ロボットが人をどれだけ強く押しうるか。" } },
  { m: "POST", path: "/api/v1/dk/analyze", what: { en: "A model's predictions against what happened.", ja: "モデルの予測と実際の比較。" } },
  { m: "POST", path: "/api/v1/dk/lock", what: { en: "Freeze a prediction's SHA-256 before the test.", ja: "試験の前に予測のSHA-256を固定。" } },
  { m: "POST", path: "/api/v1/impact", what: { en: "Peak force of each simulated pad.", ja: "シミュレーションの各パッドの最大の力。" } },
  { m: "POST", path: "/api/mcp", what: { en: "All of the above as tools for AI agents (MCP).", ja: "上のすべてをAIエージェントの道具として（MCP）。" } },
];

export const DEV = {
  en: {
    label: "Developers",
    title: "Build on the record in ten minutes.",
    intro: "Every result we published and every instrument we built, in one SDK. The first call needs no key and no install.",
    jump: [
      ["#sdk", "SDK"],
      ["#modular", "Modular"],
      ["#mcp", "Agents (MCP)"],
      ["#docs", "Docs"],
    ],
    recipes: { failed: "Every failed test", verify: "Check a dataset's hash", contact: "How hard would this robot press?", impact: "Strike the pads" } as Record<Recipe, string>,
    langs: { ts: "TypeScript", py: "Python", sh: "curl" } as Record<Lang, string>,
    run: "Run",
    running: "Running…",
    runNote: "Runs live from your browser, with the SDK below.",
    output: "Output",
    ms: (n: number) => `${n} ms`,
    copy: "Copy",
    copied: "Copied",
    pillars: [
      ["One object model", "Questions, frozen tests, instruments, datasets and prior work, linked. The same objects you click on Explore."],
      ["Modular", "Each instrument stands alone: JSON or CSV in, JSON out, a SHA-256 on every answer. Use one, or all."],
      ["Checkable", "Every test's lock and every dataset's hash comes with the object. verify() downloads the file and compares."],
    ] as [string, string][],
    exploreLink: "See the objects on Explore",
    ownTitle: "Bring your own data",
    own: [
      ["Your robot", "Its speed, reaction time and limits: how hard it could press, before it moves.", "/test#tool"],
      ["Your model", "A CSV of its predictions and what happened: where it is wrong, and whether it knows.", "/dk#own"],
      ["Your impacts", "Aim and strike in the browser, or send impacts by API.", "/lab"],
    ] as [string, string, string][],
    mcpTitle: "For AI agents",
    mcpText: "The same record and instruments as tools, over the Model Context Protocol. Claude Code:",
    mcpOther: "Any MCP client:",
    mcpListed: "Listed in the official MCP Registry as",
    docsTitle: "Docs",
    files: "Files",
    openapi: "OpenAPI 3.1 spec",
    limitsTitle: "Free in early access",
    limits: "Reading the record is not limited. Running an instrument: 30 calls an hour per IP without a key, 1,000 with a free key. No payment is taken.",
    fullDocs: "Full docs: getting started, API reference, MCP tools, SDK",
    key: "Get a free key",
    honest: "Simulation and computation, with their limits stated in every schema. No certification, conformity or novelty is claimed.",
    meta: "The Ittsui Works SDK, API and MCP endpoint: the research record and the instruments (Contact, DK, Impact lab), free in early access.",
  },
  ja: {
    label: "開発者",
    title: "記録の上に、10分で組み立てる。",
    intro: "公開したすべての結果と、作ったすべての道具を、ひとつのSDKで。最初の呼び出しにキーもインストールも要りません。",
    jump: [
      ["#sdk", "SDK"],
      ["#modular", "モジュール"],
      ["#mcp", "エージェント（MCP）"],
      ["#docs", "ドキュメント"],
    ],
    recipes: { failed: "不合格の試験をすべて", verify: "データのハッシュ値を確かめる", contact: "このロボットはどれだけ強く押すか", impact: "パッドを打つ" } as Record<Recipe, string>,
    langs: { ts: "TypeScript", py: "Python", sh: "curl" } as Record<Lang, string>,
    run: "実行",
    running: "実行中…",
    runNote: "下のSDKを使い、ブラウザから実際に実行します。",
    output: "出力",
    ms: (n: number) => `${n}ミリ秒`,
    copy: "コピー",
    copied: "コピーしました",
    pillars: [
      ["ひとつの対象モデル", "問い、固定した試験、道具、データ、先行研究をつなげて。探索ページでクリックできるものと同じ対象です。"],
      ["モジュール", "道具はそれぞれ単独で動きます。JSONかCSVを入れ、JSONで返し、すべての答えにSHA-256。ひとつでも、すべてでも。"],
      ["確かめられる", "試験のロックとデータのハッシュ値は対象と一緒に返ります。verify() がファイルを取得して比べます。"],
    ] as [string, string][],
    exploreLink: "探索ページで対象を見る",
    ownTitle: "自分のデータで",
    own: [
      ["あなたのロボット", "速度、反応時間、限界値から、動かす前にどれだけ強く押しうるかを。", "/test#tool"],
      ["あなたのモデル", "予測と実際のCSVから、どこで外れ、それを知っているかを。", "/dk#own"],
      ["あなたの衝撃", "ブラウザで狙って打つか、APIで衝撃を送る。", "/lab"],
    ] as [string, string, string][],
    mcpTitle: "AIエージェントのために",
    mcpText: "同じ記録と道具を、Model Context Protocolの道具として。Claude Codeでは：",
    mcpOther: "ほかのMCPクライアント：",
    mcpListed: "公式MCPレジストリに掲載：",
    docsTitle: "ドキュメント",
    files: "ファイル",
    openapi: "OpenAPI 3.1 仕様",
    limitsTitle: "早期アクセス中は無料",
    limits: "記録の読み取りは無制限。道具の実行は、キーなしでIPごとに1時間30回、無料のキーで1,000回。料金はいただきません。",
    fullDocs: "ドキュメント一式：始め方、APIリファレンス、MCPの道具、SDK",
    key: "無料のキーを受け取る",
    honest: "シミュレーションと計算です。限界は各スキーマに記載しています。認証・適合・新規性は主張しません。",
    meta: "一対ワークスのSDK・API・MCP：研究の記録と道具（接触、DK、インパクト・ラボ）。早期アクセス中は無料。",
  },
};
