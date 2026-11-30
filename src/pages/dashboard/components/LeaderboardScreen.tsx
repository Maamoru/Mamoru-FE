import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import { dino } from "@/assets";
import type { LeaderboardPeriod, LeaderboardRow } from "@/types";
import { MascotAvatar } from "./MascotAvatar";

interface LeaderboardScreenProps {
  period: LeaderboardPeriod;
  rows: LeaderboardRow[];
  onChangePeriod: (period: LeaderboardPeriod) => void;
}

const PERIOD_TABS: Array<{ id: LeaderboardPeriod; label: string }> = [
  { id: "week", label: "Minggu Ini" },
  { id: "month", label: "Bulan Ini" },
  { id: "all", label: "Semua Waktu" },
];

export function LeaderboardScreen({
  period,
  rows,
  onChangePeriod,
}: LeaderboardScreenProps) {
  const podiumSlots = [
    {
      row: rows[1],
      rank: 2,
      height: "h-24",
      bg: "bg-sky-100 text-sky-900",
      ring: "ring-sky-300",
    },
    {
      row: rows[0],
      rank: 1,
      height: "h-32",
      bg: "bg-gradient-to-b from-mamoru-yellow to-[#F4A261] text-white",
      ring: "ring-amber-400",
    },
    {
      row: rows[2],
      rank: 3,
      height: "h-20",
      bg: "bg-rose-100 text-rose-900",
      ring: "ring-rose-300",
    },
  ].filter((slot): slot is typeof slot & { row: LeaderboardRow } =>
    Boolean(slot.row),
  );

  return (
    <div className="space-y-7 pt-10">
      <div className="relative flex flex-col justify-between gap-4 rounded-[28px] bg-gradient-to-r from-mamoru-purple via-[#8338EC] to-mamoru-sky p-6 text-white sm:flex-row sm:items-center sm:p-7">
        <motion.img
          src={dino}
          alt="Dino Mamoru menyemangati leaderboard"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-14 right-8 hidden h-22 w-auto object-contain sm:block"
        />
        <div>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Leaderboard Anak Mamoru
          </h2>
          <p className="mt-1 text-sm text-white/90">
            Setiap bintang adalah hasil eksplorasi dan semangat belajar anak!
          </p>
        </div>

        <div className="inline-flex self-start rounded-2xl bg-white/20 p-1.5 text-xs font-bold sm:self-auto">
          {PERIOD_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangePeriod(tab.id)}
              className={`rounded-xl px-3.5 py-2 transition ${
                period === tab.id
                  ? "bg-white text-mamoru-purple shadow-2xs"
                  : "text-white hover:bg-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-[28px] border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Tambahkan profil anak terlebih dahulu untuk melihat papan peringkat
          bintang.
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="rounded-[28px] border border-purple-100 bg-gradient-to-b from-purple-50 to-amber-50/40 p-6 lg:col-span-5">
            <h3 className="mb-3 text-center font-display text-lg font-bold text-mamoru-ink">
              Podium Bintang Teraktif
            </h3>
            <div className="grid grid-cols-3 items-end gap-3 pt-4 text-center">
              {podiumSlots.map((slot) => (
                <div key={slot.row.id} className="flex flex-col items-center">
                  {slot.rank === 1 && (
                    <Crown className="mb-1 h-6 w-6 fill-mamoru-yellow text-amber-500" />
                  )}
                  <div
                    className={`mb-2 rounded-2xl bg-white p-0.5 ring-4 ${slot.ring}`}
                  >
                    <MascotAvatar
                      mascot={slot.row.mascot}
                      className="h-14 w-14 sm:h-16 sm:w-16"
                    />
                  </div>
                  <p className="font-display text-sm font-bold text-mamoru-ink sm:text-base">
                    {slot.row.name}
                  </p>
                  <p className="mb-2 text-xs font-bold text-amber-600">
                    ★ {slot.row.stars}
                  </p>
                  <div
                    className={`flex w-full items-center justify-center rounded-t-2xl font-display text-xl font-bold shadow-2xs ${slot.height} ${slot.bg}`}
                  >
                    #{slot.rank}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200/80 bg-white p-6 lg:col-span-7">
            <h3 className="mb-4 font-display text-lg font-bold text-mamoru-ink">
              Peringkat &amp; Lencana Konsistensi
            </h3>
            <div className="space-y-3">
              {rows.map((row, index) => (
                <div
                  key={row.id}
                  className={`flex items-center justify-between rounded-2xl p-4 ${
                    index === 0
                      ? "border-2 border-amber-200 bg-amber-50"
                      : "border border-slate-100 bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full font-display text-sm font-bold shadow-2xs ${
                        index === 0
                          ? "bg-mamoru-yellow text-mamoru-ink"
                          : "bg-white text-slate-600"
                      }`}
                    >
                      {row.rank}
                    </span>
                    <MascotAvatar mascot={row.mascot} className="h-11 w-11" />
                    <div>
                      <p className="font-display text-base font-bold text-mamoru-ink">
                        {row.name}{" "}
                        <span className="font-sans text-xs font-semibold text-slate-400">
                          ({row.age} th · Level {row.level})
                        </span>
                      </p>
                      <p className="text-xs font-bold text-slate-500">
                        Streak {row.streak} hari · {row.unlockedBadges.length}{" "}
                        Lencana
                      </p>
                    </div>
                  </div>
                  <div className="rounded-full border border-amber-200 bg-white px-3.5 py-1.5 text-xs font-bold text-amber-600 sm:text-sm">
                    ★ {row.stars}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
