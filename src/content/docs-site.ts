/**
 * /docs (16 Dec 2026): getting started, capabilities, the API reference (rendered from the served OpenAPI file), the MCP
 * tools (from the endpoint's own list), the SDK, dated updates read from the record, and what we keep. Plain words.
 */
import { CODE } from "./dev-site";
import { ontology, type Obj } from "./ontology";
import type { Locale } from "@/lib/site";

export const DOC_SLUGS = ["api", "mcp", "sdk", "updates", "data"] as const;
export type DocSlug = (typeof DOC_SLUGS)[number];
export const isDocSlug = (s: string): s is DocSlug => (DOC_SLUGS as readonly string[]).includes(s);

type Link = [label: string, href: string];

export const DOCS = {
  en: {
    paper: "Docs",
    title: "Start in three steps.",
    intro: "Read the record, check a file yourself, run an instrument on your own numbers. No key, no sign-up.",
    steps: [
      { t: "Read the record", code: CODE.failed.sh, note: "Every frozen test that failed. Failures are kept and returned like passes." },
      { t: "Check a file yourself", code: CODE.verify.sh, note: "The published SHA-256 and the one you compute must be the same." },
      { t: "Run an instrument on your numbers", code: CODE.contact.sh, note: "Peak force and pressure against the limit. Simulation; no certification." },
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
      { t: "記録を読む", code: CODE.failed.sh, note: "不合格になった固定試験のすべて。不合格も合格と同じく返します。" },
      { t: "ファイルを自分で確かめる", code: CODE.verify.sh, note: "公開のSHA-256と、手元で計算したSHA-256が一致するはず。" },
      { t: "自分の数値で道具を動かす", code: CODE.contact.sh, note: "限度に対するピーク力と圧力。シミュレーション。認証ではありません。" },
    ],
    sdkLine: ["同じ手順を JavaScript・TypeScript・Python で、その場で実行", "/developers"] as Link,
    capTitle: "できること",
    caps: [
      { name: "記録", text: "問い、固定試験、道具、データ、先行研究。そのつながり。", links: [["探索", "/explore"], ["API", "/docs/api#record"], ["MCP", "/docs/mcp"]] as Link[] },
      { name: "接触", text: "ロボットが人をどれだけ強く押しうるか。ロボット自身の制動を含めて。", links: [["開く（英語）", "/test"], ["API", "/docs/api#contact"]] as Link[] },
      { name: "DK", text: "どんなモデルの予測も、実際の結果と比べる。どれだけ外れ、外れを自覚しているか。", links: [["開く（英語）", "/dk"], ["API", "/docs/api#dk"]] as Link[] },
      { name: "インパクト・ラボ", text: "自らの衝撃から学んだパッドを打つ。シミュレーション。", links: [["開く", "/lab"], ["API", "/docs/api#impact"]] as Link[] },
      { name: "エージェント（MCP）", text: "上のすべてを、AIエージェントの道具として。", links: [["道具", "/docs/mcp"]] as Link[] },
      { name: "SDK", text: "JavaScript・TypeScript・Python。依存なし。", links: [["リファレンス", "/docs/sdk"], ["実行する", "/developers"]] as Link[] },
    ],
    refTitle: "リファレンス",
    refs: [
      ["APIリファレンス（英語）", "/docs/api", "すべてのエンドポイント、上限、エラー"],
      ["MCPの道具（英語）", "/docs/mcp", "7つの道具と入力"],
      ["SDK", "/docs/sdk", "すべてのメソッド。JavaScript と Python"],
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
        key: ["無料キーを受け取る（英語）", "/test#access"] as Link,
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
