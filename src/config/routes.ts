import { lazy } from "react";
import type { AppRoute } from "@/types";

const HomePage = lazy(() => import("@/pages/home"));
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
    path: "*",
    title: "Halaman Tidak Ditemukan | Mamoru",
    description: "Halaman yang kamu cari tidak tersedia di Mamoru.",
    access: "public",
    component: NotFoundPage,
  },
];
