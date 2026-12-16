/**
 * How the parts fit (16 Dec 2026), on the home page and /research: the questions, the instruments, one record, the
 * interfaces; then two ways in, without code or with it. Plain words, facts only: every link is a page that exists.
 */
type Link = [label: string, href: string];
type Step = { name: string; text: string; links: Link[] };

export const MAP = {
  en: {
    label: "How it fits",
    steps: [
      { name: "Questions", text: "Four fields, each with an open question.", links: [["Research", "/research"]] },
      { name: "Instruments", text: "Run on your own data, in the browser.", links: [["Contact", "/test"], ["DK", "/dk"], ["Impact lab", "/lab"]] },
      { name: "Record", text: "Tests frozen before they run. Failures kept. Files hashed.", links: [["Results", "/results"], ["Explore", "/explore"]] },
      { name: "Interfaces", text: "The same engines and record for code and agents.", links: [["API", "/docs/api"], ["SDK", "/docs/sdk"], ["MCP", "/docs/mcp"]] },
    ] as Step[],
    tracks: [
      { name: "In the browser", who: "For engineers, safety and research leads. No code, no sign-up.", links: [["Contact forces", "/test"], ["Model errors (DK)", "/dk"], ["Impact lab", "/lab"]] as Link[] },
      { name: "In your code", who: "For developers and AI agents. API, SDK and MCP; a free key for more calls.", links: [["Docs", "/docs"], ["Starter packs", "/docs/starter"], ["MCP", "/docs/mcp"]] as Link[] },
    ],
  },
  ja: {
    label: "全体のつながり",
    steps: [
      { name: "問い", text: "4つの領域。それぞれに開いた問い。", links: [["研究", "/research"]] },
      { name: "道具", text: "自分のデータで、ブラウザで動かす。", links: [["接触", "/test"], ["DK", "/dk"], ["インパクト・ラボ", "/lab"]] },
      { name: "記録", text: "試験は実行前に固定。不合格も残す。ファイルはハッシュつき。", links: [["結果", "/results"], ["探索", "/explore"]] },
      { name: "接続", text: "同じエンジンと記録を、コードとエージェントへ。", links: [["API", "/docs/api"], ["SDK", "/docs/sdk"], ["MCP", "/docs/mcp"]] },
    ] as Step[],
    tracks: [
      { name: "ブラウザで", who: "技術者、安全・研究の責任者向け。コード不要、登録不要。", links: [["接触力", "/test"], ["モデルの誤差（DK）", "/dk"], ["インパクト・ラボ", "/lab"]] as Link[] },
      { name: "コードで", who: "開発者とAIエージェント向け。API、SDK、MCP。無料キーで呼び出しを増やせます。", links: [["ドキュメント", "/docs"], ["スターターパック", "/docs/starter"], ["MCP", "/docs/mcp"]] as Link[] },
    ],
  },
};

/**
 * The home page's dark opening and instrument rows (16 Dec 2026): the mission over our own simulation film, then each
 * instrument as one large row. The one-line notes are the menu's own; nothing here claims more than the pages do.
 */
type Row = { name: string; line: string; tag: string; href: string };
export const HOME_UX = {
  en: {
    scroll: "Scroll",
    film: {
      label: "Pause the film",
      play: "Play the film",
      caption: "Simulation, our render. Day 0, T0 episode 1, same seed: a fixed-gain controller (left), HDPH-SE3 v0.2 (right). Robot model: MuJoCo Menagerie FR3 (Google DeepMind, Apache-2.0). Not tested on hardware.",
      more: "Technical Note 00",
    },
    rowsLabel: "Instruments",
    rowsTitle: "Run them on your own data.",
    open: "Open",
    rows: [
      { name: "Contact", line: "How hard could a robot press?", tag: "In the browser · API", href: "/test" },
      { name: "DK", line: "Where is a model wrong?", tag: "In the browser · API", href: "/dk" },
      { name: "Impact lab", line: "Strike a pad that learned.", tag: "In the browser", href: "/lab" },
      { name: "Record", line: "Every frozen test, failures kept.", tag: "Explore · MCP", href: "/explore" },
      { name: "Developers", line: "API, SDK and MCP. First call, no key.", tag: "Docs · Starter packs", href: "/developers" },
    ] as Row[],
    waysLabel: "Two ways in",
    more: "Learn more",
  },
  ja: {
    scroll: "スクロール",
    film: {
      label: "映像を止める",
      play: "映像を再生",
      caption: "シミュレーション（当社のレンダリング）。Day 0、T0の第1エピソード、同じシード値：固定ゲイン制御（左）、HDPH-SE3 v0.2（右）。ロボットモデル：MuJoCo MenagerieのFR3（Google DeepMind、Apache-2.0）。実機では未試験です。",
      more: "技術ノート00",
    },
    rowsLabel: "道具",
    rowsTitle: "自分のデータで動かす。",
    open: "開く",
    rows: [
      { name: "接触", line: "ロボットはどれだけ強く押しうるか。", tag: "ブラウザ · API", href: "/test" },
      { name: "DK", line: "モデルはどこで外れるか。", tag: "ブラウザ · API", href: "/dk" },
      { name: "インパクト・ラボ", line: "学んだパッドを打つ。", tag: "ブラウザ", href: "/lab" },
      { name: "記録", line: "固定した試験すべて。不合格も。", tag: "探索 · MCP", href: "/explore" },
      { name: "開発者", line: "API、SDK、MCP。最初の呼び出しはキー不要。", tag: "ドキュメント · スターターパック", href: "/developers" },
    ] as Row[],
    waysLabel: "二つの入り口",
    more: "詳しく",
  },
};
