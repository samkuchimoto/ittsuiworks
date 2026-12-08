import type { Locale } from "@/lib/site";

/**
 * Photographs by others (Samuel, 8 Dec 2026: "authentic, appropriately licensed scientific, technological and advanced
 * engineering photography"; "never imply that third-party laboratories, equipment or prototypes belong to us").
 * Every one is credited where it appears, says it is not our work, and is listed on /credits with its licence and the
 * changes made (crop, resize: scripts/imagery.mjs). Public domain or CC BY-SA 4.0 only; none shows our own work.
 */
export type Plate = {
  /** public/media/<name>-<width>.webp */
  name: string;
  widths: number[];
  w: number;
  h: number;
  what: Record<Locale, string>;
  credit: string;
  license: string;
  licenseUrl?: string;
  source: string;
  changes: Record<Locale, string>;
};

const BYSA = { license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" };
const PD = { license: "Public domain" };
const CROP = { en: "cropped and resized", ja: "トリミング・縮小" };

export const PLATES = {
  nanolattice: {
    name: "img-nanolattice", widths: [720, 1100, 1600], w: 1600, h: 1381,
    what: { en: "A 3D-printed carbon nanolattice under an electron microscope (scale bar 2 µm)", ja: "3Dプリントされたカーボン・ナノラティスの電子顕微鏡写真（スケールバー2 µm）" },
    credit: "Jens Bauer / KIT", ...BYSA,
    source: "https://commons.wikimedia.org/wiki/File:CarbonNanolattice.tif",
    changes: { en: "resized", ja: "縮小" },
  },
  tensegrity: {
    name: "img-tensegrity", widths: [720, 1100], w: 1100, h: 825,
    what: { en: "SUPERball, NASA's tensegrity robot lander prototype: its cables and struts absorb the impact of landing", ja: "NASAのテンセグリティ・ロボット着陸機の試作機SUPERball。ケーブルと支柱が着地の衝撃を吸収する" },
    credit: "Sunspiral", ...BYSA,
    source: "https://commons.wikimedia.org/wiki/File:NASA_SUPERball_Tensegrity_Lander_Prototype.jpg",
    changes: CROP,
  },
  astrobee: {
    name: "img-astrobee", widths: [720, 1100, 1600], w: 1600, h: 1200,
    what: { en: "Experimental gripper arms with gecko-like adhesive pads on NASA's Astrobee robot, International Space Station, 2025", ja: "NASAのロボットAstrobeeに取り付けた、ヤモリに似た吸着パッドを持つ実験用グリッパー（国際宇宙ステーション、2025年）" },
    credit: "NASA", ...PD,
    source: "https://images.nasa.gov/details/iss072e593737",
    changes: CROP,
  },
  voxel: {
    name: "img-voxel", widths: [720, 1100, 1600], w: 1600, h: 1200,
    what: { en: "One building block of MADCAT, NASA's wing assembled from a lattice of identical parts", ja: "同じ部品の格子で組み立てたNASAの翼MADCATの、構成単位ひとつ" },
    credit: "NASA / Harlen Capen", ...PD,
    source: "https://images.nasa.gov/details/LRC-2017-B701_P-01807",
    changes: CROP,
  },
  kibble: {
    name: "img-kibble", widths: [720, 1100], w: 1100, h: 825,
    what: { en: "The NIST-4 Kibble balance, which measured Planck's constant to 13 parts per billion", ja: "プランク定数を10億分の13の精度で測定したNIST-4キッブルバランス" },
    credit: "Jennifer Lauren Lee / NIST", ...PD,
    source: "https://commons.wikimedia.org/wiki/File:NIST-4_Kibble_balance.jpg",
    changes: CROP,
  },
  optics: {
    name: "img-optics", widths: [720, 1100], w: 1100, h: 733,
    what: { en: "An optical table that levitates a nanodiamond in vacuum with a laser", ja: "レーザーで真空中にナノダイヤモンドを浮かせる光学定盤" },
    credit: "Gavin Morley", ...BYSA,
    source: "https://commons.wikimedia.org/wiki/File:Table_GWMorley.jpg",
    changes: { en: "resized", ja: "縮小" },
  },
} satisfies Record<string, Plate>;

export type PlateKey = keyof typeof PLATES;

/** Which photograph stands for which field (home and /research), in the order of RESEARCH[lang].fields. */
export const FIELD_PLATES: PlateKey[] = ["tensegrity", "astrobee", "voxel", "kibble"];

export const IMAGERY = {
  en: {
    ogAlt: "Ittsui Works: our mission, beside a render of our simulated pad under an impact",
    notOurs: "Not our work.",
    credits: "Image credits",
    archive: "Archive",
    creditsPage: {
      metaTitle: "Image credits | Ittsui Works",
      metaDescription: "Every photograph by others on ittsuiworks.com: author, licence, source and the changes made. None shows our own work.",
      label: "Image credits",
      title: "Photographs by others.",
      intro: "They show the fields we work in. None of them shows our laboratories, equipment or prototypes: we have none yet. Our own images are renders of our simulations, and they say so.",
      by: "By",
      license: "Licence",
      source: "Source",
      changes: "Changes",
      ours: "Ours: the link preview is a render of our own simulation (the Impact lab's engine), not a photograph.",
    },
    archivePage: {
      metaTitle: "Archive | Ittsui Works",
      metaDescription: "Photographs from the earlier site: Tokyo building sites, December 2026, taken by the founder.",
      label: "Archive",
      title: "Photographs from the earlier site.",
      intro: "Tokyo building sites, 3 and 6 December 2026. Taken by the founder. They were the site's images until 8 December 2026.",
      photos: [
        { name: "hero-tokyo-3", date: "6 Dec 2026", alt: "A building under construction in Tokyo, wrapped in scaffolding and mesh, with a safety platform over the street" },
        { name: "hero-tokyo-1", date: "3 Dec 2026", alt: "Houses under construction in Tokyo, wrapped in scaffolding and blue and green mesh sheets" },
        { name: "hero-tokyo-2", date: "3 Dec 2026", alt: "Scaffolding and blue and green mesh sheets on two houses under construction in Tokyo, under a cloudy sky" },
      ],
    },
  },
  ja: {
    ogAlt: "一対ワークス：私たちの使命と、衝撃を受ける当社のシミュレーション上のパッドの描画",
    notOurs: "当社のものではありません。",
    credits: "画像クレジット",
    archive: "アーカイブ",
    creditsPage: {
      metaTitle: "画像クレジット｜一対ワークス",
      metaDescription: "ittsuiworks.comに掲載している他者の写真の一覧：撮影者、ライセンス、出典、加工内容。当社の成果を写したものはありません。",
      label: "画像クレジット",
      title: "他者が撮影した写真。",
      intro: "私たちが取り組む分野を示す写真です。当社の研究所・設備・試作機を写したものではありません（現時点でいずれも保有していません）。当社自身の画像はシミュレーションの描画で、その旨を記しています。",
      by: "撮影・作成",
      license: "ライセンス",
      source: "出典",
      changes: "加工",
      ours: "当社のもの：リンクプレビュー画像は、当社のシミュレーション（インパクト・ラボのエンジン）の描画で、写真ではありません。",
    },
    archivePage: {
      metaTitle: "アーカイブ｜一対ワークス",
      metaDescription: "以前のサイトの写真：東京都内の工事現場、2026年12月、創業者撮影。",
      label: "アーカイブ",
      title: "以前のサイトの写真。",
      intro: "東京都内の工事現場。2026年12月3日・6日、創業者撮影。2026年12月8日までサイトの画像として使用していました。",
      photos: [
        { name: "hero-tokyo-3", date: "2026年12月6日", alt: "東京都内の工事現場。足場とメッシュシートに覆われた建物と、道路側に張り出した防護棚" },
        { name: "hero-tokyo-1", date: "2026年12月3日", alt: "東京都内の住宅の工事現場。足場と青・緑のメッシュシートに覆われた建物" },
        { name: "hero-tokyo-2", date: "2026年12月3日", alt: "曇り空の下、足場と青・緑のメッシュシートに覆われた東京都内の2棟の住宅" },
      ],
    },
  },
};
