import {
  koalaJump,
  koalaNotes,
  koalaSearch,
  skillAtensi,
  skillMotorik,
  skillSinkronisasi,
  skillWarna,
} from "@/assets";

export interface ChallengeCardItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  bgClass: string;
  titleClass: string;
}

export interface SkillCardItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface TrackingPointItem {
  id: string;
  text: string;
  textClass: string;
}

export const CHALLENGE_CARDS: ChallengeCardItem[] = [
  {
    id: "what-to-do",
    title: "What to Do?",
    description:
      "Bingung mencari ide aktivitas bermain yang terstruktur, menarik, dan sesuai tahap usia balita setiap harinya.",
    image: koalaSearch,
    imageAlt: "Koala mencari ide aktivitas bermain",
    bgClass: "bg-mamoru-yellow",
    titleClass: "text-[#8A6000]",
  },
  {
    id: "how-to-engage",
    title: "How to Engage?",
    description:
      "Menjaga antusiasme anak agar tetap bergerak aktif menyentuh dan bermain, bukan sekadar menatap layar secara pasif.",
    image: koalaJump,
    imageAlt: "Koala melompat dengan antusias",
    bgClass: "bg-mamoru-coral",
    titleClass: "text-[#9B1C22]",
  },
  {
    id: "how-to-know",
    title: "How to Know?",
    description:
      "Sulit memantau secara objektif bagaimana fokus, respons, dan perkembangan motorik anak dari waktu ke waktu.",
    image: koalaNotes,
    imageAlt: "Koala mencatat perkembangan bermain",
    bgClass: "bg-mamoru-purple",
    titleClass: "text-[#4C1D95]",
  },
];

export const SKILL_CARDS: SkillCardItem[] = [
  {
    id: "motorik",
    title: "Motorik & Gerak Aktif",
    description:
      "Melatih anak mengambil, menggenggam, menekan, dan menggerakkan objek.",
    image: skillMotorik,
    imageAlt: "Ilustrasi motorik dan gerak aktif",
  },
  {
    id: "atensi",
    title: "Atensi & Fokus",
    description:
      "Melatih anak menjaga perhatian pada instruksi dan progres permainan.",
    image: skillAtensi,
    imageAlt: "Ilustrasi atensi dan fokus",
  },
  {
    id: "sinkronisasi",
    title: "Sinkronisasi",
    description:
      "Melatih penyelarasan antara apa yang dilihat di layar dengan ketepatan gerakan tangan dan jari.",
    image: skillSinkronisasi,
    imageAlt: "Ilustrasi sinkronisasi gerak",
  },
  {
    id: "warna-berhitung",
    title: "Warna & Berhitung",
    description:
      "Melatih pengenalan warna pada tombol dan bola serta menghitung jumlah.",
    image: skillWarna,
    imageAlt: "Ilustrasi warna dan berhitung",
  },
];

export const TRACKING_POINTS: TrackingPointItem[] = [
  {
    id: "summary",
    text: "Ringkasan aktivitas harian dan permainan yang paling disukai anak",
    textClass: "text-mamoru-teal",
  },
  {
    id: "accuracy",
    text: "Catatan ketepatan warna serta respons gerak (Press, Select, Move)",
    textClass: "text-mamoru-yellow",
  },
  {
    id: "guidance",
    text: "Panduan pendampingan sederhana berdasarkan pola bermain anak",
    textClass: "text-mamoru-purple",
  },
];
