/**
 * Japan commercial platform (Samuel, 28 Nov 2026): the reference data, safe for the browser and the server.
 *
 * Business-to-business only: Japanese companies send commercial project inquiries, independent Japanese businesses
 * register their capabilities and quote, local partners refer opportunities. No employment placement, worker dispatch
 * or job-seeker data for Japan (lib/jp/flags.ts). Every legal statement below is marked REVIEW: it is a working
 * summary written for the code, to be confirmed by a Japanese lawyer or 行政書士 before activation.
 */

/** The 47 prefectures, JIS X 0401 order and codes. */
export const PREFECTURES = [
  ["01", "北海道"], ["02", "青森県"], ["03", "岩手県"], ["04", "宮城県"], ["05", "秋田県"], ["06", "山形県"], ["07", "福島県"],
  ["08", "茨城県"], ["09", "栃木県"], ["10", "群馬県"], ["11", "埼玉県"], ["12", "千葉県"], ["13", "東京都"], ["14", "神奈川県"],
  ["15", "新潟県"], ["16", "富山県"], ["17", "石川県"], ["18", "福井県"], ["19", "山梨県"], ["20", "長野県"], ["21", "岐阜県"],
  ["22", "静岡県"], ["23", "愛知県"], ["24", "三重県"], ["25", "滋賀県"], ["26", "京都府"], ["27", "大阪府"], ["28", "兵庫県"],
  ["29", "奈良県"], ["30", "和歌山県"], ["31", "鳥取県"], ["32", "島根県"], ["33", "岡山県"], ["34", "広島県"], ["35", "山口県"],
  ["36", "徳島県"], ["37", "香川県"], ["38", "愛媛県"], ["39", "高知県"], ["40", "福岡県"], ["41", "佐賀県"], ["42", "長崎県"],
  ["43", "熊本県"], ["44", "大分県"], ["45", "宮崎県"], ["46", "鹿児島県"], ["47", "沖縄県"],
] as const satisfies readonly (readonly [string, string])[];
export const PREF_CODES = PREFECTURES.map(([code]) => code);
export const isPrefecture = (code: string) => (PREF_CODES as string[]).includes(code);
export const prefName = (code: string) => PREFECTURES.find(([c]) => c === code)?.[1] ?? "";
/** A coverage list may say "全国" (nationwide) instead of naming prefectures. */
export const NATIONWIDE = "all";

/** Regions, to read coverage quickly ("関東一円"). */
export const REGIONS: { name: string; codes: string[] }[] = [
  { name: "北海道", codes: ["01"] },
  { name: "東北", codes: ["02", "03", "04", "05", "06", "07"] },
  { name: "関東", codes: ["08", "09", "10", "11", "12", "13", "14"] },
  { name: "中部", codes: ["15", "16", "17", "18", "19", "20", "21", "22", "23"] },
  { name: "近畿", codes: ["24", "25", "26", "27", "28", "29", "30"] },
  { name: "中国", codes: ["31", "32", "33", "34", "35"] },
  { name: "四国", codes: ["36", "37", "38", "39"] },
  { name: "九州・沖縄", codes: ["40", "41", "42", "43", "44", "45", "46", "47"] },
];
export const regionOf = (code: string) => REGIONS.find((r) => r.codes.includes(code))?.name ?? "";

/** Licences the platform knows how to check (a person checks them on the public register before matching). */
export const LICENCES = {
  construction: {
    label: "建設業許可",
    hint: "例：東京都知事許可（般-5）第123456号",
    register: "国土交通省 建設業者・宅建業者等企業情報検索システム",
    url: "https://etsuran2.mlit.go.jp/TAKKEN/",
  },
  electrical_business: {
    label: "電気工事業の登録・届出（登録電気工事業者等）",
    hint: "例：東京都知事登録 第12345号",
    register: "都道府県または経済産業局の登録簿",
    url: "",
  },
  fluorocarbon: {
    label: "第一種フロン類充塡回収業者の登録",
    hint: "例：神奈川県 第14-0123号",
    register: "都道府県の登録簿",
    url: "",
  },
} as const;
export type LicenceKey = keyof typeof LICENCES;
export const LICENCE_KEYS = Object.keys(LICENCES) as LicenceKey[];

/**
 * The capabilities a business can offer and an inquiry can ask for. `needs` lists the licences matching requires for
 * that capability; "construction" applies only when the work may reach 5 million yen (tax included), the 建設業法
 * threshold for 軽微な建設工事 (REVIEW: 建築一式工事 has its own thresholds; confirm current figures).
 */
export const CAPABILITIES = {
  electrical: { label: "電気設備工事（受変電・動力・幹線・照明）", short: "電気設備", needs: ["electrical_business", "construction"] },
  hvac: { label: "空調・冷凍設備（チラー・パッケージ・冷却）", short: "空調・冷凍", needs: ["construction"] },
  plumbing: { label: "給排水・衛生・配管工事", short: "配管・衛生", needs: ["construction"] },
  datacenter: { label: "データセンター設備（電源・UPS・冷却・ラック）", short: "データセンター", needs: ["construction"] },
  telecom: { label: "通信・ネットワーク設備", short: "通信設備", needs: ["construction"] },
  plant: { label: "産業・プラント設備（機械器具の据付・保全）", short: "産業・プラント", needs: ["construction"] },
  // Physical AI (30 Nov 2026): robots and automation; 機械器具設置工事業 from 5 million yen, as for plant work.
  robotics: { label: "ロボット・自動化設備（産業用ロボット・搬送・AI機器の据付・立上げ・保守）", short: "ロボット・自動化", needs: ["construction"] },
  marine: { label: "船舶・舶用機関・舶用電気", short: "船舶・舶用", needs: [] },
  building: { label: "建築・改修・内装", short: "建築・改修", needs: ["construction"] },
  maintenance: { label: "保守・点検・メンテナンス（工事を伴わないもの）", short: "保守・点検", needs: [] },
  engineering: { label: "設計・エンジニアリング・施工管理支援", short: "設計・エンジニアリング", needs: [] },
  other: { label: "その他の技術分野", short: "その他", needs: [] },
} as const satisfies Record<string, { label: string; short: string; needs: readonly LicenceKey[] }>;
export type Capability = keyof typeof CAPABILITIES;
export const CAPABILITY_KEYS = Object.keys(CAPABILITIES) as Capability[];
export const isCapability = (v: string): v is Capability => v in CAPABILITIES;
export const capLabel = (v: string) => (isCapability(v) ? CAPABILITIES[v].short : v);

/** How the work is to be contracted. "staffing" is never matched: Japan dispatch and placement stay off (flags.ts). */
export const CONTRACT_FORMS = {
  ukeoi: "工事・作業の請負（協力会社が完成まで責任を持つ）",
  itaku: "保守・点検・技術支援の業務委託（準委任）",
  estimate: "まずは見積・技術的なご相談のみ",
  staffing: "人員の派遣・常駐・人手の補充を希望",
} as const;
export type ContractForm = keyof typeof CONTRACT_FORMS;
export const CONTRACT_FORM_KEYS = Object.keys(CONTRACT_FORMS) as ContractForm[];

/** Approximate contract value, tax included. Optional: "未定" is always accepted. */
export const SIZE_BANDS = {
  under5m: "500万円未満",
  "5m30m": "500万〜3,000万円",
  "30m100m": "3,000万〜1億円",
  over100m: "1億円以上",
  unknown: "未定・ご相談",
} as const;
export type SizeBand = keyof typeof SIZE_BANDS;
export const SIZE_KEYS = Object.keys(SIZE_BANDS) as SizeBand[];

export const TIMINGS = {
  asap: "できるだけ早く",
  m1: "1か月以内",
  m3: "3か月以内",
  m6: "半年以内",
  later: "半年以上先",
  undecided: "未定",
} as const;
export type Timing = keyof typeof TIMINGS;
export const TIMING_KEYS = Object.keys(TIMINGS) as Timing[];

export const SITE_TYPES = {
  datacenter: "データセンター",
  factory: "工場・プラント",
  office: "オフィス・商業ビル",
  logistics: "物流倉庫",
  hospital: "病院・公共施設",
  ship: "船舶・港湾",
  infra: "電力・エネルギー・インフラ",
  other: "その他",
} as const;
export type SiteType = keyof typeof SITE_TYPES;
export const SITE_KEYS = Object.keys(SITE_TYPES) as SiteType[];

/**
 * Employees. "solo" (no employees) matters: a client that commissions such a business has duties under the
 * フリーランス・事業者間取引適正化等法 (written terms, a payment date within 60 days), so the platform asks for that date.
 */
export const EMPLOYEES = { solo: "個人事業主・従業員なし", "1-4": "1〜4名", "5-19": "5〜19名", "20-49": "20〜49名", "50-99": "50〜99名", "100+": "100名以上" } as const;
export const EMPLOYEE_KEYS = Object.keys(EMPLOYEES) as (keyof typeof EMPLOYEES)[];

export const AVAILABILITY = { now: "すぐに対応可能", month: "1か月以内に対応可能", busy: "当面は新規受付を控えている" } as const;
export type Availability = keyof typeof AVAILABILITY;

/** What a business is open to. */
export const INTERESTS = {
  prime: "元請・発注者からの直接の案件",
  sub: "協力会社（下請）としての案件",
  partner: "同業他社との協業・JV",
  international: "海外企業・海外案件との取引",
} as const;
export type Interest = keyof typeof INTERESTS;
export const INTEREST_KEYS = Object.keys(INTERESTS) as Interest[];

/** What a referral or agency partner is. */
export const AGENT_TYPES = {
  agency: "販売代理店・商社",
  consultant: "コンサルタント・士業",
  bd: "事業開発・紹介パートナー（個人事業主を含む）",
  association: "業界団体・地域の商工団体",
  // International commercial partnerships (29 Nov 2026): a company outside Japan; no Japanese address or 法人番号 asked.
  international: "海外の企業（国際的な協業・日本での事業展開）",
} as const;
export type AgentType = keyof typeof AGENT_TYPES;
export const AGENT_TYPE_KEYS = Object.keys(AGENT_TYPES) as AgentType[];

/** Consumption tax rate on quotes and invoices (standard rate). */
export const TAX_RATE = 10;
