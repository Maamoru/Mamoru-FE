import { lazy } from "react";
import type { AppRoute } from "@/types";

const HomePage = lazy(() => import("@/pages/home"));
const AboutPage = lazy(() => import("@/pages/about"));
const FaqPage = lazy(() => import("@/pages/faq"));
const ContactPage = lazy(() => import("@/pages/contact"));
const LoginPage = lazy(() => import("@/pages/login"));
const RegisterPage = lazy(() => import("@/pages/register"));
const DashboardPage = lazy(() => import("@/pages/dashboard"));
const TeajiPlayPage = lazy(() => import("@/pages/play/TeajiPlayPage"));
const FeedMascotPlayPage = lazy(
  () => import("@/pages/play/FeedMascotPlayPage"),
);
const ColorTrainPlayPage = lazy(
  () => import("@/pages/play/ColorTrainPlayPage"),
);
const NotFoundPage = lazy(() => import("@/pages/not-found"));

export const APP_ROUTES: AppRoute[] = [
  {
    path: "/",
    title: "Mamoru — Ubah Waktu Bermain Jadi Tumbuh Kembang yang Terarah",
    description:
      "Stimulasi motorik dan kognitif lewat permainan fisik seru yang terpantau untuk orang tua.",
    access: "public",
    component: HomePage,
  },
  {
    path: "/about",
    title: "Visi & Misi | Mamoru",
    description:
      "Visi, misi, dan pendekatan bermain fisik-digital Mamoru untuk anak usia 3–6 tahun.",
    access: "public",
    component: AboutPage,
  },
  {
    path: "/faq",
    title: "FAQ | Mamoru",
    description:
      "Pertanyaan umum seputar aplikasi web, perangkat IoT, dan pendampingan bermain di Mamoru.",
    access: "public",
    component: FaqPage,
  },
  {
    path: "/contact",
    title: "Kontak | Mamoru",
    description: "Hubungi tim Mamoru untuk pertanyaan, masukan, dan kolaborasi.",
    access: "public",
    component: ContactPage,
  },
  {
    path: "/login",
    title: "Masuk | Mamoru",
    description: "Masuk ke akun orang tua Mamoru.",
    access: "guest",
    component: LoginPage,
  },
  {
    path: "/register",
    title: "Daftar | Mamoru",
    description: "Buat akun orang tua baru di Mamoru.",
    access: "guest",
    component: RegisterPage,
  },
  {
    path: "/dashboard",
    title: "Dashboard Bermain | Mamoru",
    description:
      "Pilih permainan interaktif, pantau profil anak, dan kelola pengaturan di Mamoru.",
    access: "protected",
    component: DashboardPage,
  },
  {
    path: "/play/teaji/:childId",
    title: "Game 1 · Teaji | Mamoru",
    description: "Permainan layar penuh Teaji (Mode PRESS) Mamoru.",
    access: "protected",
    component: TeajiPlayPage,
  },
  {
    path: "/play/feed-mascot/:childId",
    title: "Game 2 · Feed 3 Mascot | Mamoru",
    description: "Permainan layar penuh Feed 3 Mascot (Mode SELECT) Mamoru.",
    access: "protected",
    component: FeedMascotPlayPage,
  },
  {
    path: "/play/color-train/:childId",
    title: "Game 3 · Color Train | Mamoru",
    description: "Permainan layar penuh Color Train (Mode MOVE) Mamoru.",
    access: "protected",
    component: ColorTrainPlayPage,
  },
  {
    path: "*",
    title: "Halaman Tidak Ditemukan | Mamoru",
    description: "Halaman yang kamu cari tidak tersedia di Mamoru.",
    access: "public",
    component: NotFoundPage,
  },
];
