import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { authLoginScene, authRegisterScene, logoFull } from "@/assets";

interface AuthLayoutProps {
  variant?: "login" | "register";
  title: string;
  subtitle: string;
  children: ReactNode;
}

const PANEL_CONTENT = {
  login: {
    image: authLoginScene,
    imageAlt: "Taman bermain cerah Mamoru",
    headline: "Selamat Datang Kembali di Taman Bermain Mamoru",
    description:
      "Lanjutkan sesi bermain aktif anak usia 3–6 tahun, pantau progres harian, dan lihat catatan perkembangan langsung dari dashboard orang tua.",
  },
  register: {
    image: authRegisterScene,
    imageAlt: "Petualangan bukit bermain dan kereta warna Mamoru",
    headline: "Mulai Petualangan Bermain Fisik di Rumah",
    description:
      "Buat profil anak, hubungkan perangkat interaktif Mamoru, dan ubah rutinitas harian menjadi momen tumbuh kembang yang menyenangkan.",
  },
} as const;

export default function AuthLayout({
  variant = "login",
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  const panel = PANEL_CONTENT[variant];

  return (
    <div className="flex min-h-[100dvh] flex-col bg-white lg:h-[100dvh] lg:flex-row lg:overflow-hidden">
      <div className="relative hidden h-full flex-col justify-start overflow-hidden bg-mamoru-sky p-8 text-white lg:flex lg:w-5/12 xl:p-12">
        <img
          src={panel.image}
          alt={panel.imageAlt}
          className="absolute inset-0 h-full w-full object-cover object-bottom"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[62%] bg-gradient-to-b from-[#075985]/85 via-[#0369A1]/60 to-transparent" />

        <div className="relative z-10 mt-1 flex flex-col">
          <div className="max-w-md space-y-2.5">
            <h2 className="font-display text-3xl font-bold leading-tight text-white drop-shadow-[0_2px_12px_rgba(7,89,133,0.45)] xl:text-4xl">
              {panel.headline}
            </h2>
            <p className="text-sm leading-relaxed font-medium text-white/95 drop-shadow-[0_1px_8px_rgba(7,89,133,0.45)] xl:text-[15px]">
              {panel.description}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 justify-center bg-white px-5 py-5 sm:px-10 lg:h-full lg:overflow-y-auto lg:px-12 lg:py-4">
        <div className="my-auto w-full max-w-md">
          <div className="mb-4 flex items-center justify-between">
            <Link to="/" className="inline-flex items-center">
              <img
                src={logoFull}
                alt="Mamoru"
                className="h-7 w-auto object-contain sm:h-8"
              />
            </Link>
            <Link
              to="/"
              className="text-xs font-bold text-mamoru-sky hover:underline lg:hidden"
            >
              Kembali
            </Link>
          </div>

          <h1 className="font-display text-2xl font-bold text-mamoru-ink sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">{subtitle}</p>

          <div className="mt-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
