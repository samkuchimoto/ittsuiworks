/**
 * /docs (16 Dec 2026): getting started, capabilities, the API reference (rendered from the served OpenAPI file), the MCP
 * tools (from the endpoint's own list), the SDK, dated updates read from the record, and what we keep. Plain words.
 */
import { CODE } from "./dev-site";
import { ontology, type Obj } from "./ontology";
import type { Locale } from "@/lib/site";

export const DOC_SLUGS = ["api", "mcp", "sdk", "starter", "updates", "data"] as const;
export type DocSlug = (typeof DOC_SLUGS)[number];
export const isDocSlug = (s: string): s is DocSlug => (DOC_SLUGS as readonly string[]).includes(s);

type Link = [label: string, href: string];

// Starter packs (16 Dec 2026): files in public/starter/v1, frozen by their SHA-256 (check:directive rule 12). The outputs
// below were run against the live API on 16 Dec 2026.
const STARTER_BASE = "https://ittsuiworks.com/starter/v1";
const GATE_RUN = `curl -O ${STARTER_BASE}/dk-gate.mjs -O ${STARTER_BASE}/dk-config.json -O ${STARTER_BASE}/marks.json
curl -o data.csv https://ittsuiworks.com/lab/v1-folds.csv
node dk-gate.mjs data.csv --config dk-config.json --marks marks.json
# Python: python dk_gate.py data.csv --config dk-config.json --marks marks.json`;
const GATE_OUT = `held   median_abs_error <= 0.4   actual 0.3782
FAILED beats_line >= 1   actual 0`;
const SWEEP_RUN = `curl -O ${STARTER_BASE}/contact-sweep.mjs
node contact-sweep.mjs --latencies 20,40 --at 120`;
const SWEEP_OUT = `reaction 20 ms: highest speed inside your limits 121 mm/s (98 mm/s at the band's adverse corner; the usual estimate says 208)
reaction 40 ms: highest speed inside your limits 86 mm/s (69 mm/s at the band's adverse corner; the usual estimate says 208)
120 mm/s is over your limit for at least one reaction time.`;
const MCP_RUN = `claude mcp add --transport http ittsui https://ittsuiworks.com/api/mcp
# or put ${STARTER_BASE}/mcp.json in your client's MCP settings`;

export const DOCS = {
  en: {
    paper: "Docs",
    title: "Start in three steps.",
    intro: "Read the record, check a file yourself, run an instrument on your own numbers. No key, no sign-up.",
    steps: [
      { t: "Read the record", code: CODE.failed.sh, note: "Every frozen test that failed. Failures are kept and returned like passes.", web: ["In the browser", "/results"] as Link },
      { t: "Check a file yourself", code: CODE.verify.sh, note: "The published SHA-256 and the one you compute must be the same.", web: ["In the browser", "/explore"] as Link },
      { t: "Run an instrument on your numbers", code: CODE.contact.sh, note: "Peak force and pressure against the limit. Simulation; no certification.", web: ["In the browser", "/test"] as Link },
    ],
    sdkLine: ["The same steps in JavaScript, TypeScript and Python, live", "/developers"] as Link,
    capTitle: "Capabilities",
    caps: [
      { name: "Record", text: "Questions, frozen tests, instruments, datasets and prior work, linked.", links: [["Explore", "/explore"], ["API", "/docs/api#record"], ["MCP", "/docs/mcp"]] as Link[] },
      { name: "Contact", text: "How hard a robot could press on a person, with its own braking in the loop.", links: [["Open", "/test"], ["API", "/docs/api#contact"]] as Link[] },
      { name: "DK", text: "Any model's predictions against what happened: how wrong, and whether it knows.", links: [["Open", "/dk"], ["API", "/docs/api#dk"]] as Link[] },
      { name: "Impact lab", text: "Strike pads that learned from their own impacts. Simulation.", links: [["Open", "/lab"], ["API", "/docs/api#impact"]] as Link[] },
      { name: "Agents (MCP)", text: "All of the above as tools for AI agents.", links: [["Tools", "/docs/mcp"]] as Link[] },
      { name: "SDK", text: "JavaScript, TypeScript and Python. No dependencies.", links: [["Reference", "/docs/sdk"], ["Run it", "/developers"]] as Link[] },
    ],
    refTitle: "Reference",
    refs: [
      ["API reference", "/docs/api", "Every endpoint, its limit and its errors"],
      ["MCP tools", "/docs/mcp", "Seven tools, their inputs"],
      ["SDK", "/docs/sdk", "Every method, JavaScript and Python"],
      ["Starter packs", "/docs/starter", "A build gate for CI, a speed sweep, an agent connection"],
      ["OpenAPI 3.1", "/api/v1/openapi.json", "For client generators"],
      ["Summary for language models", "/llms.txt", "llms.txt"],
    ] as [string, string, string][],
    updatesTitle: "Updates",
    updatesAll: "All updates",
    keepTitle: "What we keep",
    keepLine: "Nothing you send to an instrument.",
    keepMore: "Everything we keep, and why",
    pages: {
      api: {
        title: "API reference",
        intro: "Rendered from the OpenAPI file the API serves, so the two cannot differ. Base URL https://ittsuiworks.com.",
        limits: "Reading (GET) is not limited. Running an instrument (POST): 30 calls an hour per IP without a key, 1,000 with a free key.",
        key: ["Get a free key", "/test#access"] as Link,
        request: "Request body",
        params: "Parameters",
        responses: "Responses",
        file: ["The OpenAPI file", "/api/v1/openapi.json"] as Link,
      },
      mcp: {
        title: "MCP tools",
        intro: "Streamable HTTP, stateless, JSON-RPC 2.0. Reading tools are not limited; instrument tools are limited as the API they call.",
        listed: "Listed in the official MCP Registry as",
        inputs: "Inputs",
        free: "Any JSON object, as the API endpoint takes it.",
      },
      sdk: {
        title: "SDK",
        intro: "One file per language, no dependencies. JavaScript and TypeScript run in browsers, Node 20+, Deno and Bun; Python 3.8+.",
        get: "Get it",
        methods: "Methods",
        errors: "Errors raise IttsuiError with the HTTP status and the API's body (error, problems).",
        head: ["Method", "Returns"],
      },
      starter: {
        title: "Starter packs",
        intro: "Copy a file and run it. No dependencies, MIT licence. A published version never changes: its SHA-256 stays the same, and a change is a new version.",
        sums: ["SHA-256 of every file (v1)", "/starter/v1/SHA256SUMS"] as Link,
        files: "Files",
        run: "Run it now",
        packs: [
          {
            id: "gate",
            name: "DK build gate",
            text: "Fails a build when your model's pass marks stop holding. Freeze the marks first on /dk; the gate can refuse a lock the server did not register. Node, Python, or a GitHub Actions workflow that checks the gate's SHA-256 before running it.",
            files: ["dk-gate.mjs", "dk_gate.py", "dk-gate.yml", "dk-config.json", "marks.json"],
            code: GATE_RUN,
            note: "On our own collision data (test V1, 16 Dec 2026, DK 1.2.0) the example fails one mark: a straight line beats our engine. That is the published result, and the gate exits 1.",
            out: GATE_OUT,
          },
          {
            id: "sweep",
            name: "Contact sweep",
            text: "One robot application at several speeds and reaction times: where the force on the body crosses your limit, and the highest speed inside it. Simulation: no certification, and no replacement for measuring the real cell.",
            files: ["contact-sweep.mjs"],
            code: SWEEP_RUN,
            note: "Without a scenario file it runs example B (illustrative values). Here 120 mm/s goes over the limit, so it exits 1.",
            out: SWEEP_OUT,
          },
          {
            id: "mcp",
            name: "Agent connection (MCP)",
            text: "The record and the three instruments as tools for Claude, Cursor or any MCP client.",
            files: ["mcp.json"],
            code: MCP_RUN,
            note: "",
            out: "",
          },
        ],
      },
      updates: { title: "Updates", intro: "Dated. Failures included." },
      data: {
        title: "What we keep",
        intro: "Per action, everything stored, and nothing else.",
        head: ["When you", "We keep"],
        rows: [
          ["Read the record, a schema or a frozen prediction", "Nothing."],
          ["Run Contact, DK or the Impact lab by API, SDK or MCP", "Nothing you send. For the limit, a count of calls per IP for one hour, in the server's memory only."],
          ["Use /test, /dk or /lab in the browser", "Nothing: the numbers are computed in your browser."],
          ["Ask for a free key", "Your email, role, company and use case, and the consent you gave. The key only as its SHA-256 and a short hint. A count of calls and the last time it was used."],
          ["Send feedback on /test", "Your answers, your email if you give one, and the evidence SHA-256 of the result you rated."],
          ["Freeze a prediction (DK)", "Its SHA-256, the title if you give one, and the time we first saw it. Its text only if you send it to publish it."],
          ["Any request", "Our host (Vercel) logs requests, as any web host does."],
        ] as [string, string][],
      },
    },
  },
  ja: {
    paper: "ドキュメント",
    title: "3つの手順で始める。",
    intro: "記録を読む。ファイルを自分で確かめる。自分の数値で道具を動かす。キーも登録も不要。",
    steps: [
      { t: "記録を読む", code: CODE.failed.sh, note: "不合格になった固定試験のすべて。不合格も合格と同じく返します。", web: ["ブラウザで", "/results"] as Link },
      { t: "ファイルを自分で確かめる", code: CODE.verify.sh, note: "公開のSHA-256と、手元で計算したSHA-256が一致するはず。", web: ["ブラウザで", "/explore"] as Link },
      { t: "自分の数値で道具を動かす", code: CODE.contact.sh, note: "限度に対するピーク力と圧力。シミュレーション。認証ではありません。", web: ["ブラウザで", "/test"] as Link },
    ],
    sdkLine: ["同じ手順を JavaScript・TypeScript・Python で、その場で実行", "/developers"] as Link,
    capTitle: "できること",
    caps: [
      { name: "記録", text: "問い、固定試験、道具、データ、先行研究。そのつながり。", links: [["探索", "/explore"], ["API", "/docs/api#record"], ["MCP", "/docs/mcp"]] as Link[] },
      { name: "接触", text: "ロボットが人をどれだけ強く押しうるか。ロボット自身の制動を含めて。", links: [["開く", "/test"], ["API", "/docs/api#contact"]] as Link[] },
      { name: "DK", text: "どんなモデルの予測も、実際の結果と比べる。どれだけ外れ、外れを自覚しているか。", links: [["開く", "/dk"], ["API", "/docs/api#dk"]] as Link[] },
      { name: "インパクト・ラボ", text: "自らの衝撃から学んだパッドを打つ。シミュレーション。", links: [["開く", "/lab"], ["API", "/docs/api#impact"]] as Link[] },
      { name: "エージェント（MCP）", text: "上のすべてを、AIエージェントの道具として。", links: [["道具", "/docs/mcp"]] as Link[] },
      { name: "SDK", text: "JavaScript・TypeScript・Python。依存なし。", links: [["リファレンス", "/docs/sdk"], ["実行する", "/developers"]] as Link[] },
    ],
    refTitle: "リファレンス",
    refs: [
      ["APIリファレンス（英語）", "/docs/api", "すべてのエンドポイント、上限、エラー"],
      ["MCPの道具（英語）", "/docs/mcp", "7つの道具と入力"],
      ["SDK", "/docs/sdk", "すべてのメソッド。JavaScript と Python"],
      ["スターターパック", "/docs/starter", "CI用のビルドゲート、速度スイープ、エージェント接続"],
      ["OpenAPI 3.1", "/api/v1/openapi.json", "クライアント生成用"],
      ["言語モデル向けの要約", "/llms.txt", "llms.txt（英語）"],
    ] as [string, string, string][],
    updatesTitle: "更新",
    updatesAll: "すべての更新",
    keepTitle: "保存するもの",
    keepLine: "道具に送られたものは、何も保存しません。",
    keepMore: "保存するものすべてと、その理由",
    pages: {
      api: {
        title: "APIリファレンス",
        intro: "APIが配信するOpenAPIファイルから生成。両者は食い違いません。説明は英語です。ベースURL https://ittsuiworks.com。",
        limits: "読み取り（GET）は無制限。道具の実行（POST）は、キーなしでIPごとに1時間30回、無料キーで1,000回。",
        key: ["無料キーを受け取る", "/test#access"] as Link,
        request: "リクエスト本文",
        params: "パラメータ",
        responses: "レスポンス",
        file: ["OpenAPIファイル", "/api/v1/openapi.json"] as Link,
      },
      mcp: {
        title: "MCPの道具",
        intro: "Streamable HTTP、ステートレス、JSON-RPC 2.0。読み取りの道具は無制限、道具の実行は呼び出すAPIと同じ上限。説明は英語です。",
        listed: "公式MCPレジストリに掲載：",
        inputs: "入力",
        free: "APIのエンドポイントと同じJSONオブジェクト。",
      },
      sdk: {
        title: "SDK",
        intro: "言語ごとに1ファイル、依存なし。JavaScript と TypeScript はブラウザ、Node 20以上、Deno、Bun で動作。Python は3.8以上。",
        get: "入手",
        methods: "メソッド",
        errors: "エラーは IttsuiError（HTTPステータスと、APIの本文 error・problems）を返します。",
        head: ["メソッド", "返り値"],
      },
      starter: {
        title: "スターターパック",
        intro: "ファイルをコピーして実行。依存なし、MITライセンス。公開した版は変わりません。SHA-256は同じままで、変更は新しい版になります。",
        sums: ["全ファイルのSHA-256（v1）", "/starter/v1/SHA256SUMS"] as Link,
        files: "ファイル",
        run: "今すぐ実行",
        packs: [
          {
            id: "gate",
            name: "DKビルドゲート",
            text: "モデルの合格基準が成り立たなくなったら、ビルドを失敗させます。基準は先に /dk で固定。サーバーに登録されていないロックを拒むこともできます。Node、Python、またはゲートのSHA-256を確かめてから実行する GitHub Actions のワークフロー。",
            files: ["dk-gate.mjs", "dk_gate.py", "dk-gate.yml", "dk-config.json", "marks.json"],
            code: GATE_RUN,
            note: "当社の衝突データ（試験V1、2026年12月16日、DK 1.2.0）では、例は1つの基準で失敗します。直線が当社のエンジンに勝つためです。これは公開済みの結果で、ゲートは1で終了します。",
            out: GATE_OUT,
          },
          {
            id: "sweep",
            name: "接触スイープ",
            text: "1つのロボット用途を、複数の速度と反応時間で。身体への力がどこで限度を超えるか、限度内の最高速度。シミュレーションです。認証ではなく、実際のセルでの計測の代わりにもなりません。",
            files: ["contact-sweep.mjs"],
            code: SWEEP_RUN,
            note: "シナリオのファイルがなければ例B（説明用の値）を使います。ここでは 120 mm/s が限度を超えるので、1で終了します。",
            out: SWEEP_OUT,
          },
          {
            id: "mcp",
            name: "エージェント接続（MCP）",
            text: "記録と3つの道具を、Claude、Cursor、その他のMCPクライアントの道具として。",
            files: ["mcp.json"],
            code: MCP_RUN,
            note: "",
            out: "",
          },
        ],
      },
      updates: { title: "更新", intro: "日付つき。不合格も含めて。" },
      data: {
        title: "保存するもの",
        intro: "操作ごとに、保存するものすべて。それ以外は保存しません。",
        head: ["操作", "保存するもの"],
        rows: [
          ["記録、スキーマ、固定した予測を読む", "何も保存しません。"],
          ["API・SDK・MCPで接触、DK、インパクト・ラボを動かす", "送られた内容は保存しません。上限のため、IPごとの呼び出し回数を1時間だけ、サーバーのメモリにのみ保持します。"],
          ["/test、/dk、/lab をブラウザで使う", "何も保存しません。計算はブラウザの中で行われます。"],
          ["無料キーを申し込む", "メールアドレス、役割、会社、用途、同意の文言。キーはSHA-256と短いヒントのみ。呼び出し回数と最終利用時刻。"],
          ["/test でフィードバックを送る", "回答、任意のメールアドレス、評価した結果の証拠SHA-256。"],
          ["予測を固定する（DK）", "SHA-256、任意の題名、初めて受け取った時刻。本文は公開を選んで送った場合のみ。"],
          ["すべてのリクエスト", "ホスティング（Vercel）は、一般的なウェブホストと同じくリクエストを記録します。"],
        ] as [string, string][],
      },
    },
  },
};

/** Platform releases, dated from the repository history; test results come from the record itself. */
const RELEASES: { date: string; en: string; ja: string; href: string }[] = [
  { date: "2026-12-22", en: "DK 1.3.0: studentized pattern tests over 25 splits; honest probabilities read as level, spread and curve; a band for a new set-up", ja: "DK 1.3.0：25回の分割によるスチューデント化したパターン検定。確率の正直さを水準・広がり・曲線で。新しい設定のための幅", href: "/dk" },
  { date: "2026-12-16", en: "Ittsui Test · Contact and DK in Japanese, the same tools", ja: "Ittsui Test・接触とDKを日本語で。同じ道具", href: "/dk" },
  { date: "2026-12-16", en: "Starter packs: a DK build gate for CI, a contact speed sweep, an agent connection", ja: "スターターパック：CI用のDKビルドゲート、接触スイープ、エージェント接続", href: "/docs/starter" },
  { date: "2026-12-16", en: "Docs: getting started, API reference, MCP tools, SDK, updates, what we keep", ja: "ドキュメント：始め方、APIリファレンス、MCPの道具、SDK、更新、保存するもの", href: "/docs" },
  { date: "2026-12-16", en: "MCP endpoint listed in the official MCP Registry as com.ittsuiworks/record", ja: "MCPエンドポイントを公式MCPレジストリに掲載（com.ittsuiworks/record）", href: "/docs/mcp" },
  { date: "2026-12-16", en: "SDK 1.0.0, the record API, the MCP endpoint and the OpenAPI file", ja: "SDK 1.0.0、記録API、MCPエンドポイント、OpenAPIファイル", href: "/developers" },
  { date: "2026-12-16", en: "Explore: the record as linked objects, each file's hash checked in the browser", ja: "探索：つながった記録。各ファイルのハッシュをブラウザで確認", href: "/explore" },
  { date: "2026-12-10", en: "DK opened: any model's predictions against what happened, in the browser and by API", ja: "DKを公開：どんなモデルの予測も実際の結果と比べる。ブラウザとAPIで", href: "/dk" },
  { date: "2026-12-09", en: "Ittsui Test · Contact opened, self-serve, with an API", ja: "Ittsui Test・接触を公開。セルフサービス、API付き", href: "/test" },
  { date: "2026-12-08", en: "Impact lab opened: strike a simulated material that learned from its own impacts", ja: "インパクト・ラボを公開：自らの衝撃から学んだ素材を打つ（シミュレーション）", href: "/lab" },
  { date: "2026-12-07", en: "Technical Note 00 and the playground", ja: "技術ノート00とプレイグラウンド", href: "/notes/00-day0-audit" },
];

const MONTHS: Record<string, string> = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
/** "8 Dec 2026" or "6-7 Dec 2026" (the last day) to 2026-12-08. */
const isoOf = (d: string) => {
  const m = d.match(/(\d{1,2})\s+([A-Z][a-z]{2})\s+(\d{4})$/);
  return m ? `${m[3]}-${MONTHS[m[2]]}-${m[1].padStart(2, "0")}` : null;
};

export type Update = { date: string; title: string; result?: string; status?: string; href: string };

/** Every release and every test with a date, newest first. A test's line carries its marks met, failures included. */
export function updates(lang: Locale): Update[] {
  const en = ontology("en").objs;
  const local = new Map(ontology(lang).objs.map((o) => [o.id, o]));
  const prop = (o: Obj, i: number) => o.props[i]?.[1] ?? "";
  const tests: Update[] = en.flatMap((o) => {
    if (o.kind !== "test") return [];
    const date = isoOf(prop(o, 0));
    if (!date) return [];
    const loc = local.get(o.id) ?? o;
    const result = lang === "ja" ? `達成した基準 ${prop(loc, 2)}（${prop(loc, 1)}）` : `${prop(loc, 2)} pass marks met (${prop(loc, 1)})`;
    return [{ date, title: loc.title, result, status: o.status, href: `/explore?o=${o.id}` }];
  });
  const releases: Update[] = RELEASES.map((r) => ({ date: r.date, title: lang === "ja" ? r.ja : r.en, href: r.href }));
  return [...releases, ...tests].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
