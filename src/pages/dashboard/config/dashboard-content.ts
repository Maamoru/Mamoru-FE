import {
  badgeTeaji,
  banana,
  dino,
  gameColorTrain,
  gameFeedMascot,
  gameTeaji,
  giraffe,
  koalaJump,
  leaf,
  meat,
  skillAtensi,
  skillMotorik,
  skillWarna,
  water,
} from "@/assets";
import type { GameMode, MascotType } from "@/types";

export interface DashboardGameCard {
  id: GameMode;
  title: string;
  interactionMode: "PRESS" | "SELECT" | "MOVE";
  mascot: MascotType;
  mascotLabel: string;
  badges: string[];
  badgeStyles: string[];
  cardBg: string;
  cardBorder: string;
  btnStyle: string;
  image: string;
  description: string;
  isAvailable: boolean;
  hardwareLabel: string;
}

export const MASCOT_IMAGE_MAP: Record<MascotType, string> = {
  GIRAFFE: giraffe,
  DINO: dino,
  KOALA: koalaJump,
};

export const MASCOT_BG_MAP: Record<MascotType, string> = {
  GIRAFFE: "bg-amber-50",
  DINO: "bg-emerald-50",
  KOALA: "bg-purple-50",
};

export const MASCOT_LABEL_MAP: Record<MascotType, string> = {
  GIRAFFE: "Jerapah",
  DINO: "Dino",
  KOALA: "Koala",
};

export const GAME_MODE_LABEL: Record<GameMode, string> = {
  TEAJI: "Game 1 · Teaji",
  FEED_MASCOT: "Game 2 · Feed 3 Mascot",
  COLOR_TRAIN: "Game 3 · Color Train",
};

export const DASHBOARD_GAMES: DashboardGameCard[] = [
  {
    id: "TEAJI",
    title: "Game 1 · Teaji",
    interactionMode: "PRESS",
    mascot: "GIRAFFE",
    mascotLabel: "Mode PRESS · 5 Ronde (30 dtk)",
    badges: ["Motorik & Kontrol Tekan", "Atensi & Fokus"],
    badgeStyles: ["bg-amber-100 text-amber-800", "bg-sky-100 text-sky-800"],
    cardBg: "bg-amber-50/90",
    cardBorder: "border-amber-200",
    btnStyle:
      "bg-mamoru-yellow hover:brightness-95 text-mamoru-ink shadow-[0_5px_0_#E09F3E]",
    image: gameTeaji,
    description:
      "Isi gelas minuman Teaji (Small 30, Medium 50, Large 100, Extra Large 120) tepat di garis target memakai alat 4-tombol.",
    isAvailable: true,
    hardwareLabel: "Alat 4-Tombol Arka (MQTT)",
  },
  {
    id: "FEED_MASCOT",
    title: "Game 2 · Feed 3 Mascot",
    interactionMode: "SELECT",
    mascot: "DINO",
    mascotLabel: "Mode SELECT · 3 Ronde (20 dtk + carry)",
    badges: ["Warna & Klasifikasi", "Respons Cepat"],
    badgeStyles: [
      "bg-emerald-100 text-emerald-800",
      "bg-teal-100 text-teal-800",
    ],
    cardBg: "bg-emerald-50/90",
    cardBorder: "border-emerald-200",
    btnStyle:
      "bg-mamoru-grass hover:brightness-95 text-white shadow-[0_5px_0_#3E8800]",
    image: gameFeedMascot,
    description:
      "Beri makan Jerapah, Dino, dan Koala memakai 4 tombol warna: Merah (Daging), Biru (Air), Kuning (Pisang), dan Hijau (Daun).",
    isAvailable: true,
    hardwareLabel: "Alat 4-Tombol Arka (MQTT)",
  },
  {
    id: "COLOR_TRAIN",
    title: "Game 3 · Color Train",
    interactionMode: "MOVE",
    mascot: "KOALA",
    mascotLabel: "Mode MOVE · 3 Kereta × 5 Gerbong",
    badges: ["Sekuensiasi", "Warna & Berhitung"],
    badgeStyles: [
      "bg-purple-100 text-purple-800",
      "bg-indigo-100 text-indigo-800",
    ],
    cardBg: "bg-purple-50/90",
    cardBorder: "border-purple-200",
    btnStyle:
      "bg-mamoru-purple hover:brightness-95 text-white shadow-[0_5px_0_#7B2CBF]",
    image: gameColorTrain,
    description:
      "Masukkan bola warna Merah, Hijau, dan Biru ke 5 gerbong kereta berjalan bersama Jerapah, Dino, dan Koala.",
    isAvailable: true,
    hardwareLabel: "Mode Auto Demo / Sensor Bola",
  },
];

export const FOOD_BUTTONS = [
  {
    id: "MEAT",
    buttonCode: "RED",
    label: "Daging",
    colorName: "Merah",
    keyHint: "1",
    image: meat,
    buttonClass:
      "bg-mamoru-coral text-white shadow-[0_6px_0_#D62828] border-rose-400",
  },
  {
    id: "WATER",
    buttonCode: "BLUE",
    label: "Air",
    colorName: "Biru",
    keyHint: "2",
    image: water,
    buttonClass:
      "bg-mamoru-sky text-white shadow-[0_6px_0_#0096C7] border-sky-400",
  },
  {
    id: "BANANA",
    buttonCode: "YELLOW",
    label: "Pisang",
    colorName: "Kuning",
    keyHint: "3",
    image: banana,
    buttonClass:
      "bg-mamoru-yellow text-mamoru-ink shadow-[0_6px_0_#E09F3E] border-amber-400",
  },
  {
    id: "LEAF",
    buttonCode: "GREEN",
    label: "Daun",
    colorName: "Hijau",
    keyHint: "4",
    image: leaf,
    buttonClass:
      "bg-mamoru-grass text-white shadow-[0_6px_0_#3E8800] border-emerald-500",
  },
] as const;

export const INTEREST_OPTIONS = [
  { id: "hewan", label: "Hewan & Alam" },
  { id: "minuman", label: "Toko Teaji" },
  { id: "gerak", label: "Gerak Aktif" },
  { id: "warna", label: "Warna & Bentuk" },
  { id: "kereta", label: "Kereta & Pola" },
];

export const BADGES_CATALOG = [
  {
    id: "sahabat-jerapah",
    name: "Sahabat Teaji",
    image: badgeTeaji,
    desc: "Menyelesaikan sesi Game 1 Teaji",
  },
  {
    id: "pelompat-lincah",
    name: "Penjaga 3 Mascot",
    image: skillWarna,
    desc: "Menyelesaikan sesi Game 2 Feed 3 Mascot",
  },
  {
    id: "juara-gerbong",
    name: "Masinis Cilik",
    image: skillMotorik,
    desc: "Siap menyambut Game 3 Color Train",
  },
  {
    id: "rajin-5-hari",
    name: "Rajin 5 Hari",
    image: skillAtensi,
    desc: "Bermain terarah 5 hari berturut-turut",
  },
];
