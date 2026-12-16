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
