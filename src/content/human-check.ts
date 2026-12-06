/**
 * The Human Capability Check (/human and /ja/human, Samuel, 30 Nov 2026: "action speaks louder than words, let's
 * enable it, technically now"). A worker picks a trade and the tasks they do, and sees at once which work machines
 * already do, which machines assist while a person leads, and which remains human; what to learn next; and where to
 * put it to work. Runs in the browser: nothing is stored or sent, no AI is called.
 *
 * Each status is our reading of technology deployed in 2026 (robots, AI control, monitoring software), not a forecast
 * for anyone's job; the page says so. Japan: no personal job-seeker data is collected (lib/config.ts), so the
 * Japanese paths lead to business registration only.
 */
export type Status = "machine" | "assisted" | "human";
export type Capability = "judgment" | "responsibility" | "repair" | "teaching" | "trust";
export type Task = { id: string; en: string; ja: string; status: Status; cap: Capability; noteEn: string; noteJa: string };
export type Trade = { id: string; en: string; ja: string; tasks: Task[]; nextUs: string[]; nextJp: string[] };

const t = (id: string, en: string, ja: string, status: Status, cap: Capability, noteEn: string, noteJa: string): Task => ({ id, en, ja, status, cap, noteEn, noteJa });

export const TRADES: Trade[] = [
  {
    id: "electrician",
    en: "Commercial and industrial electrician",
    ja: "電気工事士（業務用・産業用）",
    tasks: [
      t("layout", "Mark out the layout on site", "現場の墨出し", "assisted", "judgment", "Layout robots print the plan on the floor; a person checks it against the site.", "墨出しロボットが床に図面を描き、現場との照合は人が行います。"),
      t("install", "Run conduit and pull cable", "配管・配線の施工", "human", "judgment", "Every ceiling and riser is different: it takes hands and judgment.", "天井裏も配線ルートも現場ごとに違い、手と判断が要ります。"),
      t("terminate", "Terminate, test and sign off circuits", "結線・試験・竣工検査", "human", "responsibility", "The licence and the signature belong to a person.", "資格と責任は人が持ちます。"),
      t("fault", "Find a fault on a live system", "稼働中の設備の故障探し", "human", "judgment", "An unknown fault on a live system needs a person who reads it and decides.", "稼働中の未知の故障は、状況を読み、決める人が要ります。"),
      t("metering", "Read meters and watch loads", "計量・負荷の監視", "machine", "judgment", "Smart meters record use at least every hour; about 119 million in the US (EIA, 2022).", "スマートメーターが少なくとも1時間ごとに使用量を記録します（米国で約1.19億台、EIA 2022年）。"),
      t("thermal", "Thermal inspection of panels", "分電盤の熱画像点検", "assisted", "judgment", "Fixed cameras and inspection robots scan; a person judges and repairs.", "固定カメラや点検ロボットが撮影し、判断と修理は人が行います。"),
      t("commission", "Commission switchgear, UPS and generators", "受変電設備・UPS・発電機の試運転", "human", "responsibility", "A licensed person answers for energizing equipment.", "設備に電気を通す責任は、資格を持つ人が負います。"),
    ],
    nextUs: ["Data center commissioning: switchgear, UPS, generators", "NFPA 70E arc-flash safety", "Wiring and commissioning robot cells"],
    nextJp: ["第一種電気工事士", "高圧受変電設備の試運転・保守", "ロボットセルの配線・立上げ"],
  },
  {
    id: "hvac",
    en: "HVAC and refrigeration technician",
    ja: "空調・冷凍設備の技術者",
    tasks: [
      t("monitor", "Watch temperatures and alarms", "温度・警報の監視", "machine", "judgment", "In buildings with automation, software watches the sensors day and night.", "中央監視のある建物では、ソフトがセンサーを昼夜監視します。"),
      t("optimize", "Tune setpoints for energy", "省エネのための設定調整", "machine", "judgment", "AI control now tunes HVAC in over 14,000 buildings; most still rely on people.", "AI制御が1万4千棟以上で空調を調整しています。多くの建物では、まだ人が行います。"),
      t("diagnose", "Diagnose a failing compressor or chiller", "圧縮機・チラーの故障診断", "assisted", "judgment", "Analytics flag the fault; a technician confirms and decides.", "分析が異常を知らせ、確認と判断は技術者が行います。"),
      t("refrigerant", "Recover and charge refrigerant", "冷媒の回収・充塡", "human", "responsibility", "Certified people only: EPA 608 in the US; registered businesses under Japan's Fluorocarbons Act.", "米国ではEPA 608の資格者、日本ではフロン排出抑制法の登録業者が行います。"),
      t("install", "Install and rig new units", "機器の据付・搬入", "human", "judgment", "Each roof, plant room and crane lift is different.", "屋上も機械室も揚重も、現場ごとに違います。"),
      t("liquid", "Service liquid cooling (CDUs, manifolds)", "液冷設備（CDU・マニホールド）の保守", "human", "repair", "New with AI data centers: about one in five operators uses it (Uptime, 2024).", "AIデータセンターとともに広がる新しい設備で、利用する事業者は約5社に1社です（Uptime、2024年）。"),
      t("ducts", "Inspect and clean ducts", "ダクトの点検・清掃", "assisted", "repair", "Duct robots go inside; a person plans and checks.", "ダクトロボットが内部に入り、計画と確認は人が行います。"),
    ],
    nextUs: ["Liquid cooling: CDUs and direct-to-chip", "Building automation and controls", "EPA 608 Universal"],
    nextJp: ["液冷設備（CDU・直接液冷）", "中央監視・自動制御", "冷凍機械責任者"],
  },
  {
    id: "datacenter",
    en: "Data center critical facilities technician",
    ja: "データセンターのファシリティ技術者",
    tasks: [
      t("dcim", "Monitor power, cooling and space", "電源・冷却・スペースの監視", "machine", "judgment", "DCIM software watches power, cooling and connected equipment around the clock.", "DCIMが電源・冷却・接続機器を常時監視します。"),
      t("cooling", "Optimize cooling", "冷却の最適化", "assisted", "judgment", "AI controls cooling at some sites, under operators who can always take over.", "一部の施設ではAIが冷却を制御し、運用者が監督して、いつでも介入できます。"),
      t("swap", "Swap failed drives and parts", "故障したディスクや部品の交換", "assisted", "repair", "Some sites test robots for swaps; most still send a person.", "交換ロボットの試験も始まっていますが、多くの現場では人が行います。"),
      t("rack", "Rack, stack and cable new servers", "サーバーのラッキング・配線", "human", "repair", "Equipment and layouts vary too much for today's robots.", "機器も構成も多様で、人の手が要ります。"),
      t("emergency", "Respond to a power or cooling failure", "電源・冷却の障害対応", "human", "responsibility", "Under a method of procedure, a person decides and acts.", "手順書に基づき、判断して動くのは人です。"),
      t("mop", "Write and run maintenance procedures (MOP/SOP)", "保守手順書（MOP/SOP）の作成と実施", "human", "teaching", "These are the procedures machines will learn from.", "機械がこれから学ぶ手順そのものです。"),
      t("patrol", "Security and walk-through patrols", "巡回・警備", "assisted", "trust", "Patrol robots and cameras cover routes; people respond.", "巡回ロボットやカメラが見回り、対応は人が行います。"),
    ],
    nextUs: ["Liquid cooling service", "Switchgear and UPS maintenance", "Writing MOPs and SOPs"],
    nextJp: ["液冷設備の保守", "受変電設備・UPSの保守", "保守手順書（MOP/SOP）の作成"],
  },
  {
    id: "robotics",
    en: "Robotics and automation technician",
    ja: "ロボット・自動化設備の技術者",
    tasks: [
      t("predict", "Spot faults before they happen", "故障の予兆の検知", "assisted", "judgment", "Predictive maintenance software flags wear; a person decides.", "予知保全ソフトが摩耗を知らせ、判断は人が行います。"),
      t("mech", "Repair gearboxes, cables and grippers", "減速機・ケーブル・ハンドの修理", "human", "repair", "Hands-on repair inside the machine.", "機械の内部に手を入れる修理です。"),
      t("teach", "Teach or program a new task", "新しい作業の教示・プログラミング", "human", "teaching", "A person shows the robot what good work is; in Japan, teaching is defined work in the safety rules.", "良い仕事をロボットに示すのは人です。日本では、教示等は安全規則で定められた業務です。"),
      t("safety", "Assess and sign off safety", "安全の評価と確認", "human", "responsibility", "ISO 10218 sets the safety rules for each robot cell; in Japan, teaching robots requires special education under the Industrial Safety and Health rules.", "日本では、産業用ロボットの教示等に特別教育が必要です（労働安全衛生規則）。"),
      t("commission", "Commission a new robot cell", "ロボットセルの立上げ", "human", "judgment", "Every line and product is different.", "ラインも製品も、現場ごとに違います。"),
      t("fleet", "Supervise a fleet of mobile robots", "搬送ロボット群の運用監視", "assisted", "judgment", "Fleet software routes them; a person handles exceptions.", "運行ソフトが経路を決め、例外対応は人が行います。"),
    ],
    nextUs: ["Robot maker maintenance courses (FANUC, ABB, Yaskawa)", "Robot safety (ISO 10218, ANSI/RIA R15.06)", "PLC and vision systems"],
    nextJp: ["ロボットメーカーの保守講習", "産業用ロボットの教示等の特別教育", "PLC・画像処理"],
  },
  {
    id: "warehouse",
    en: "Warehouse and logistics worker",
    ja: "物流倉庫の作業者",
    tasks: [
      t("move", "Move shelves and totes", "棚・コンテナの搬送", "machine", "repair", "Mobile robots carry them; Amazon alone has deployed over a million robots of all kinds.", "搬送ロボットが運びます。Amazonだけで、各種ロボットを100万台以上導入しています。"),
      t("sort", "Sort parcels", "荷物の仕分け", "machine", "repair", "Automated sorters do most of it: about 63% of UPS US volume runs through automated hubs.", "自動仕分け機が多くを担います。UPSの米国の荷物の約63%は自動化された拠点を通ります。"),
      t("pick", "Pick items for orders", "ピッキング", "assisted", "judgment", "Picking robots handle more items each year; odd items still need hands.", "扱える品目は年々増えていますが、形の違う品物には人の手が要ります。"),
      t("trucks", "Load and unload trucks", "トラックの積み下ろし", "assisted", "judgment", "Unloading robots are arriving; heavy or odd-shaped loads stay with people.", "荷下ろしロボットが登場していますが、重い荷物や形の不揃いな荷物は人が扱います。"),
      t("exceptions", "Handle damaged or wrong items", "破損品・誤出荷の対応", "human", "judgment", "Exceptions are where machines stop and people decide.", "例外こそ、機械が止まり人が判断する場面です。"),
      t("keep", "Keep the robots running", "ロボットの稼働を保つ", "human", "repair", "The new job next to the robots: reset, clear jams, first-line repair.", "ロボットの隣に生まれる新しい仕事：復旧、詰まりの除去、一次修理。"),
    ],
    nextUs: ["Robot fleet operations", "First-line robot maintenance", "Basic electrical and controls"],
    nextJp: ["搬送ロボットの運用", "ロボットの一次保守", "電気・制御の基礎"],
  },
  {
    id: "facility",
    en: "Facility maintenance technician",
    ja: "設備管理・ビルメンテナンスの技術者",
    tasks: [
      t("orders", "Schedule work orders", "作業指示の割り当て", "machine", "trust", "Maintenance software schedules and assigns them.", "保全管理システムが割り当てます。"),
      t("floors", "Clean floors", "床の清掃", "assisted", "repair", "Cleaning robots run the routes; people do the rest.", "清掃ロボットが決まった範囲を回り、残りは人が行います。"),
      t("roof", "Inspect roofs and facades", "屋上・外壁の点検", "assisted", "judgment", "Drones capture images; a person judges what to fix.", "ドローンが撮影し、修繕の判断は人が行います。"),
      t("fix", "Fix leaks, doors and fixtures", "漏水・建具・設備の修理", "human", "repair", "Small, varied repairs: the hardest work to automate.", "小さく多様な修理は、最も自動化しにくい仕事です。"),
      t("tenants", "Answer tenants and occupants", "入居者への対応", "human", "trust", "People trust a person who shows up and answers.", "現場に来て応える人を、人は信頼します。"),
      t("licensed", "Licensed electrical and boiler work", "資格の要る電気・ボイラーの作業", "human", "responsibility", "The law asks for a licensed person.", "法律が資格を持つ人を求めています。"),
    ],
    nextUs: ["Building automation and controls", "A state electrical license", "Drone inspection (FAA Part 107)"],
    nextJp: ["中央監視・自動制御", "電気工事士・ボイラー技士", "無人航空機操縦者技能証明"],
  },
  {
    id: "marine",
    en: "Marine engineer",
    ja: "船舶機関士",
    tasks: [
      t("monitor", "Monitor engines and machinery", "機関・機器の監視", "machine", "judgment", "Alarm and monitoring systems allow unattended engine rooms at times.", "警報・監視装置により、機関室の無人運転（M0）も行われます。"),
      t("hull", "Inspect hulls and tanks", "船体・タンクの検査", "assisted", "judgment", "Underwater drones and crawlers inspect; a surveyor decides.", "水中ドローンやクローラーが点検し、判断は検査員が行います。"),
      t("overhaul", "Overhaul engines and pumps", "機関・ポンプの開放整備", "human", "repair", "Heavy, precise work inside the machine.", "機械の内部での、重く精密な仕事です。"),
      t("emergency", "Repair at sea in an emergency", "航海中の緊急修理", "human", "judgment", "Far from port, a person improvises and decides.", "港から遠く離れた場所で、工夫し判断するのは人です。"),
      t("watch", "Keep watch under your licence", "海技資格に基づく当直", "human", "responsibility", "Licences under STCW; in Japan, 海技士（機関）.", "日本では海技士（機関）の資格に基づきます。"),
      t("train", "Train new engineers", "後進の指導", "human", "teaching", "Experience passes from person to person.", "経験は、人から人へ受け継がれます。"),
    ],
    nextUs: ["Engine automation systems", "ROV operation", "Alternative fuels (LNG, ammonia)"],
    nextJp: ["機関の自動化システム", "水中ドローンの操作", "LNG・アンモニア燃料"],
  },
];

export const CHECK = {
  en: {
    metaTitle: "The Human Capability Check: what remains human in your work | Ittsui Works",
    metaDescription: "Pick your trade and the tasks you do. See at once which work machines already do, which they assist, and which remains human, what to learn next, and where to put it to work. Free, nothing stored.",
    label: "The Human Capability Check",
    title: "What remains human in your work?",
    intro: "Pick your trade and untick the tasks you do not do. You see at once which work machines already do, which they assist while a person leads, and which remains human; what to learn next; and where to put it to work. Free. Nothing is stored or sent.",
    step1: "1. Your trade",
    step2: "2. Where you work",
    step3: "3. The tasks you do",
    countries: { US: "United States", JP: "Japan" },
    status: { machine: "Machines do it now", assisted: "Machines assist, a person leads", human: "Remains human" },
    caps: { judgment: "Judgment", responsibility: "Responsibility", repair: "Repair", teaching: "Teaching", trust: "Trust" },
    resultLabel: "Your result",
    shareOf: "of the work you ticked stays led by people",
    none: "Tick at least one task to see your result.",
    strongest: "Your strongest human capability",
    next: "What to learn next",
    work: "Put it to work",
    share: "Copy the link to this result",
    copied: "Link copied",
    method: "Based on technology deployed in 2026 (robots, AI control, monitoring software), with a source under each task; 8 of 45 have no direct source and say so. Not a forecast for your job. A task is counted 1 when it remains human, ½ when machines assist, 0 when machines do it.",
    paths: {
      US: [
        { text: "Apply as a technician: work that needs a licensed person, no fee to apply", href: "/join" },
        { text: "Licensed? Get paid to teach the machines: the Field Data pilot", href: "/physical-ai#pilot" },
      ],
      JP: [
        { text: "A business in Japan? Register your trades and licences for free (日本語)", href: "/ja/contractors" },
        { text: "Ittsui Works does not collect personal job-seeker data in Japan; companies may contact us in Japanese", href: "/ja/consult" },
      ],
    },
    employers: { text: "Employers: need these people? Order on results", href: "/physical-ai#order" },
  },
  ja: {
    metaTitle: "人の力チェック：あなたの仕事で、人に残る力は｜一対ワークス",
    metaDescription: "職種と行っている作業を選ぶだけで、機械がすでに担う仕事、機械が補助し人が主導する仕事、人に残る仕事、次に身につける力、その力を活かす道がすぐに分かります。無料、入力内容は保存しません。",
    label: "人の力チェック",
    title: "あなたの仕事で、人に残る力は。",
    intro: "職種を選び、行っていない作業のチェックを外してください。機械がすでに担う仕事、機械が補助し人が主導する仕事、人に残る仕事と、次に身につける力、その力を活かす道がすぐに表示されます。無料です。入力内容は保存も送信もされません。",
    step1: "1. 職種",
    step2: "2. 働いている国",
    step3: "3. 行っている作業",
    countries: { US: "米国", JP: "日本" },
    status: { machine: "機械が担う", assisted: "機械が補助、人が主導", human: "人に残る" },
    caps: { judgment: "判断", responsibility: "責任", repair: "修理", teaching: "指導", trust: "信頼" },
    resultLabel: "結果",
    shareOf: "が、人が主導する仕事です（チェックした作業のうち）",
    none: "作業を1つ以上選ぶと、結果が表示されます。",
    strongest: "いちばん強い、人の力",
    next: "次に身につける力",
    work: "その力を活かす",
    share: "この結果のリンクをコピー",
    copied: "コピーしました",
    method: "2026年に実際に使われている技術（ロボット、AI制御、監視ソフト）に基づき、各作業に出典を示しています。45件のうち8件は直接の出典がなく、その旨を記載しています。個人の仕事の将来を予測するものではありません。人に残る作業を1、機械が補助する作業を0.5、機械が担う作業を0として計算しています。",
    paths: {
      US: [
        { text: "米国で働く技術者の方：資格を活かす仕事に応募（英語）", href: "/join" },
        { text: "資格をお持ちの方：機械に仕事を教えて報酬を得る（Field Data pilot、英語）", href: "/physical-ai#pilot" },
      ],
      JP: [
        { text: "日本の事業者の方：対応分野と許可を無料で登録", href: "/ja/contractors" },
        { text: "一対ワークスは、日本では個人の求職情報をお預かりしていません。企業としてのご相談はこちら", href: "/ja/consult" },
      ],
    },
    employers: { text: "企業の方：この力を持つ人と会社を、成果に応じた条件で", href: "/ja/consult" },
  },
} as const;
