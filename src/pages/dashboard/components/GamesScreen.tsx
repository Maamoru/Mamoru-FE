import { Clock, Flame, Lock, Play, Star, Wifi, WifiOff } from "lucide-react";
import type { ChildProfile, DeviceReadiness, GameMode } from "@/types";
import { DASHBOARD_GAMES } from "../config";
import { MascotAvatar } from "./MascotAvatar";

interface GamesScreenProps {
  activeChild: ChildProfile | null;
  deviceStatus?: DeviceReadiness;
  onPlayGame: (mode: GameMode) => void;
  onOpenChildren: () => void;
  onOpenAddChild: () => void;
}

export function GamesScreen({
  activeChild,
  deviceStatus,
  onPlayGame,
  onOpenChildren,
  onOpenAddChild,
}: GamesScreenProps) {
  if (!activeChild) {
    return (
      <div className="pt-8 text-center">
        <div className="mx-auto max-w-md rounded-[28px] border-2 border-dashed border-sky-200 bg-sky-50/40 p-8">
          <h2 className="font-display text-2xl font-bold text-mamoru-ink">
            Belum Ada Profil Anak
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Buat profil anak pertama terlebih dahulu agar bintang, durasi
            bermain, dan perkembangan bisa tercatat otomatis.
          </p>
          <button
            type="button"
            onClick={onOpenAddChild}
            className="btn-tactile mt-5 rounded-2xl bg-mamoru-sky px-6 py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#0096C7]"
          >
            + Tambah Profil Anak
          </button>
        </div>
      </div>
    );
  }

  const dailyPercent = Math.min(
    100,
    Math.round((activeChild.dailyMinutes / Math.max(1, activeChild.dailyLimit)) * 100),
  );

  return (
    <div className="space-y-7 pt-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="relative flex items-center justify-between overflow-hidden rounded-[26px] bg-gradient-to-br from-mamoru-coral to-[#E63946] p-5 text-white shadow-[0_10px_24px_rgba(255,89,94,0.22)] sm:p-6">
          <div className="relative z-10">
            <p className="text-xs font-semibold text-white/90 sm:text-sm">
              Total Bintang Terkumpul
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold leading-none">
                {activeChild.starsWeek}
              </span>
              <span className="font-display text-base font-semibold">
                Bintang
              </span>
            </div>
            <span className="mt-3 inline-block rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold">
              Level {activeChild.level} · Aktif bermain
            </span>
          </div>
          <div className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <Star className="h-9 w-9 fill-mamoru-yellow text-mamoru-yellow" />
          </div>
        </div>

        <div className="relative flex items-center justify-between overflow-hidden rounded-[26px] bg-gradient-to-br from-mamoru-sky to-mamoru-blue p-5 text-white shadow-[0_10px_24px_rgba(0,187,249,0.22)] sm:p-6">
          <div className="relative z-10">
            <p className="text-xs font-semibold text-white/90 sm:text-sm">
              Streak Bermain Aktif
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold leading-none">
                {activeChild.streak} Hari
              </span>
            </div>
            <span className="mt-3 inline-block rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold">
              Konsistensi bermain harian
            </span>
          </div>
          <div className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <Flame className="h-9 w-9 fill-mamoru-yellow text-mamoru-yellow" />
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-3 overflow-hidden rounded-[26px] bg-gradient-to-br from-mamoru-grass via-[#4AA000] to-mamoru-teal p-5 text-white shadow-[0_10px_24px_rgba(91,198,4,0.22)] sm:p-6">
          <div className="relative z-10 min-w-0 flex-1">
            <p className="text-xs font-semibold text-white/90 sm:text-sm">
              Target Main Hari Ini
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-3xl font-bold leading-tight">
                {activeChild.dailyMinutes} / {activeChild.dailyLimit}
              </span>
              <span className="font-display text-base font-semibold">
                menit
              </span>
            </div>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-mamoru-yellow transition-all duration-500"
                style={{ width: `${dailyPercent}%` }}
              />
            </div>
          </div>
          <div className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20">
            <Clock className="h-9 w-9 text-white" />
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-mamoru-sky">
              3 Mode Permainan Mamoru
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                deviceStatus?.mqttConnected
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {deviceStatus?.mqttConnected ? (
                <Wifi className="h-3.5 w-3.5" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" />
              )}
              {deviceStatus?.mqttConnected
                ? "MQTT Broker Terhubung"
                : "Mode Simulasi Layar"}
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-mamoru-ink sm:text-2xl">
            Pilih Petualangan Bermain Hari Ini
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenChildren}
          className="self-start text-xs font-bold text-mamoru-sky hover:underline sm:self-auto sm:text-sm"
        >
          Lihat Peta Perkembangan Anak →
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {DASHBOARD_GAMES.map((game) => (
          <article
            key={game.id}
            className={`flex flex-col justify-between rounded-[28px] border-2 p-5 transition duration-200 sm:p-6 ${
              game.isAvailable
                ? `${game.cardBg} ${game.cardBorder} hover:-translate-y-1 hover:shadow-xl`
                : `${game.cardBg} ${game.cardBorder} opacity-80`
            }`}
          >
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap gap-1.5">
                  {game.badges.map((badge, index) => (
                    <span
                      key={badge}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${game.badgeStyles[index]}`}
                    >
                      {badge}
                    </span>
                  ))}
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-500">
                  {game.interactionMode}
                </span>
              </div>

              <div className="mb-4 flex h-40 items-center justify-center overflow-hidden rounded-3xl border border-white bg-white p-3 shadow-2xs">
                <img
                  src={game.image}
                  alt={game.title}
                  className={`h-full w-full object-contain ${
                    game.isAvailable ? "" : "grayscale"
                  }`}
                />
              </div>

              <div className="mb-2 flex items-center gap-2.5">
                <MascotAvatar mascot={game.mascot} className="h-9 w-9" />
                <div>
                  <h3 className="font-display text-xl font-bold leading-tight text-mamoru-ink">
                    {game.title}
                  </h3>
                  <p className="text-xs font-bold text-slate-500">
                    {game.mascotLabel}
                  </p>
                </div>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {game.description}
              </p>
            </div>

            <div className="mt-6 border-t border-slate-200/60 pt-4">
              <p className="mb-2.5 text-[11px] font-bold text-slate-500">
                {game.hardwareLabel}
              </p>
              {game.isAvailable ? (
                <button
                  type="button"
                  onClick={() => onPlayGame(game.id)}
                  className={`btn-tactile flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 font-display text-base font-bold ${game.btnStyle}`}
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Main Sekarang</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl bg-slate-200 px-5 py-3.5 font-display text-base font-bold text-slate-500"
                >
                  <Lock className="h-4 w-4" />
                  <span>Segera Hadir</span>
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
