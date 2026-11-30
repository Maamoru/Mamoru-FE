import { useState, type FormEvent } from "react";
import { ArrowLeft, Pencil, Plus, X } from "lucide-react";
import { MamoruSelect } from "@/components/common";
import type { ChildProfile, GameMode, MascotType } from "@/types";
import {
  BADGES_CATALOG,
  GAME_MODE_LABEL,
  INTEREST_OPTIONS,
  MASCOT_LABEL_MAP,
} from "../config";
import { MascotAvatar } from "./MascotAvatar";

const MASCOT_CHOICES: MascotType[] = ["GIRAFFE", "DINO", "KOALA"];
const AGE_OPTIONS = [3, 4, 5, 6].map((val) => ({
  value: val,
  label: `${val} Tahun`,
}));
const LIMIT_OPTIONS = [15, 20, 30, 45].map((val) => ({
  value: val,
  label: `${val} Menit`,
}));

interface ChildrenScreenProps {
  childrenList: ChildProfile[];
  activeChildId: string | null;
  detailChildId: string | null;
  onOpenDetail: (childId: string | null) => void;
  onPlayAsChild: (childId: string, mode?: GameMode) => void;
  onOpenAddChild: () => void;
  onUpdateChildProfile: (
    childId: string,
    payload: { name: string; age: number; mascot: MascotType; dailyLimit: number },
  ) => Promise<void>;
  onToggleInterest: (child: ChildProfile, interestId: string) => void;
  onAddNote: (childId: string, content: string) => Promise<void>;
}

function getMasteryInfo(score: number) {
  if (score >= 85) {
    return { label: "Mahir", badgeClass: "bg-emerald-100 text-emerald-800" };
  }
  if (score >= 70) {
    return { label: "Berkembang", badgeClass: "bg-sky-100 text-sky-800" };
  }
  return { label: "Perlu Latihan", badgeClass: "bg-amber-100 text-amber-800" };
}

export function ChildrenScreen({
  childrenList,
  activeChildId,
  detailChildId,
  onOpenDetail,
  onPlayAsChild,
  onOpenAddChild,
  onUpdateChildProfile,
  onToggleInterest,
  onAddNote,
}: ChildrenScreenProps) {
  const [noteInput, setNoteInput] = useState("");
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<"ALL" | GameMode>("ALL");
  const [editName, setEditName] = useState("");
  const [editAge, setEditAge] = useState(4);
  const [editLimit, setEditLimit] = useState(20);
  const [editMascot, setEditMascot] = useState<MascotType>("GIRAFFE");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const selectedChild = detailChildId
    ? (childrenList.find((c) => c.id === detailChildId) ?? null)
    : null;

  function openEditModal(child: ChildProfile) {
    setEditName(child.name);
    setEditAge(child.age);
    setEditLimit(child.dailyLimit);
    setEditMascot(child.mascot);
    setIsEditOpen(true);
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedChild || editName.trim().length < 2) return;
    setIsSavingProfile(true);
    try {
      await onUpdateChildProfile(selectedChild.id, {
        name: editName.trim(),
        age: editAge,
        mascot: editMascot,
        dailyLimit: editLimit,
      });
      setIsEditOpen(false);
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleNoteSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedChild || !noteInput.trim()) return;
    setIsSubmittingNote(true);
    try {
      await onAddNote(selectedChild.id, noteInput.trim());
      setNoteInput("");
    } finally {
      setIsSubmittingNote(false);
    }
  }

  const pillars = selectedChild
    ? [
        {
          key: "motorik",
          name: "Motorik & Gerak Aktif",
          score: selectedChild.motorikScore,
          barColor: "bg-mamoru-grass",
          insight: "Kontrol tekanan tombol dan ketepatan gerak tangan.",
          gameMode: "TEAJI" as GameMode,
          gameTitle: "Game 1 · Teaji",
        },
        {
          key: "fokus",
          name: "Atensi & Fokus",
          score: selectedChild.fokusScore,
          barColor: "bg-mamoru-sky",
          insight: "Menjaga perhatian pada target gelas dan instruksi mascot.",
          gameMode: "TEAJI" as GameMode,
          gameTitle: "Game 1 · Teaji",
        },
        {
          key: "sekuensiasi",
          name: "Sekuensiasi",
          score: selectedChild.sekuensiasiScore,
          barColor: "bg-mamoru-purple",
          insight: "Memahami urutan permintaan dan langkah permainan.",
          gameMode: "FEED_MASCOT" as GameMode,
          gameTitle: "Game 2 · Feed 3 Mascot",
        },
        {
          key: "warna",
          name: "Warna & Berhitung",
          score: selectedChild.warnaScore,
          barColor: "bg-mamoru-yellow",
          insight: "Mengenali 4 warna tombol makanan dan angka target.",
          gameMode: "FEED_MASCOT" as GameMode,
          gameTitle: "Game 2 · Feed 3 Mascot",
        },
      ]
    : [];

  const lowestPillar = pillars.reduce(
    (lowest, current) => (current.score < lowest.score ? current : lowest),
    pillars[0],
  );

  if (!selectedChild) {
    return (
      <div className="space-y-6 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-mamoru-ink">
              Daftar Profil Anak
            </h2>
            <p className="text-xs text-slate-500 sm:text-sm">
              Pilih profil untuk melihat laporan tumbuh kembang lengkap atau
              ganti profil yang sedang bermain.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {childrenList.map((child) => {
            const isActive = child.id === activeChildId;
            const pct = Math.min(
              100,
              Math.round(
                (child.dailyMinutes / Math.max(1, child.dailyLimit)) * 100,
              ),
            );

            return (
              <div
                key={child.id}
                className={`flex flex-col justify-between rounded-[26px] border-2 p-5 transition ${
                  isActive
                    ? "border-mamoru-sky bg-sky-50/50 shadow-xs"
                    : "border-slate-200/80 bg-white hover:border-sky-200"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <MascotAvatar mascot={child.mascot} className="h-12 w-12" />
                      <div>
                        <h3 className="font-display text-lg font-bold text-mamoru-ink">
                          {child.name}
                        </h3>
                        <p className="text-xs font-bold text-slate-500">
                          {child.age} Tahun · Level {child.level}
                        </p>
                      </div>
                    </div>
                    {isActive && (
                      <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-mamoru-sky shadow-2xs">
                        Sedang Aktif
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs font-bold">
                    <span className="text-amber-600">
                      ★ {child.starsWeek} Bintang
                    </span>
                    <span className="text-slate-500">
                      Streak {child.streak} Hari
                    </span>
                  </div>

                  <div className="mt-3 border-t border-slate-200/60 pt-3">
                    <div className="mb-1 flex justify-between text-[11px] font-bold">
                      <span className="text-slate-500">Waktu Main Hari Ini</span>
                      <span className="text-slate-700">
                        {child.dailyMinutes} / {child.dailyLimit} mnt
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className="h-full rounded-full bg-mamoru-grass"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(child.id)}
                    className="btn-tactile flex-1 rounded-2xl bg-mamoru-sky px-3 py-2.5 font-display text-xs font-bold text-white shadow-[0_3px_0_#0096C7]"
                  >
                    Lihat Laporan Detail
                  </button>
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => onPlayAsChild(child.id)}
                      className="rounded-2xl border-2 border-slate-200 bg-white px-3 py-2.5 font-display text-xs font-bold text-mamoru-ink transition hover:border-mamoru-sky hover:text-mamoru-sky"
                    >
                      Pilih Bermain
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={onOpenAddChild}
            className="group flex min-h-[215px] flex-col items-center justify-center rounded-[26px] border-2 border-dashed border-sky-300 bg-sky-50/30 p-6 text-center transition hover:bg-sky-50"
          >
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-mamoru-sky transition group-hover:scale-110">
              <Plus className="h-7 w-7" />
            </div>
            <span className="font-display text-base font-bold text-mamoru-sky">
              + Tambah Anak
            </span>
            <span className="mt-1 text-xs text-slate-500">
              Buat profil bermain baru
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-6">
      <button
        type="button"
        onClick={() => onOpenDetail(null)}
        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 font-display text-xs font-bold text-slate-600 transition hover:border-mamoru-sky hover:text-mamoru-sky sm:text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Daftar Anak</span>
      </button>

      <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 rounded-[28px] border border-sky-100 bg-gradient-to-r from-[#F0F7FF] to-sky-50 p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="flex items-center gap-4">
              <MascotAvatar
                mascot={selectedChild.mascot}
                className="h-16 w-16 bg-white"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-2xl font-bold text-mamoru-ink">
                    Laporan Stimulasi {selectedChild.name}
                  </h3>
                  <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-mamoru-sky shadow-2xs">
                    {selectedChild.age} Tahun · Level {selectedChild.level}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  Ringkasan perkembangan non-klinis berdasarkan aktivitas
                  bermain di rumah.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => openEditModal(selectedChild)}
                className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 font-display text-sm font-bold text-mamoru-ink transition hover:border-mamoru-sky hover:text-mamoru-sky"
              >
                <Pencil className="h-4 w-4" />
                <span>Edit Profil</span>
              </button>
              <button
                type="button"
                onClick={() => onPlayAsChild(selectedChild.id)}
                className="btn-tactile shrink-0 rounded-2xl bg-mamoru-grass px-5 py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#3E8800]"
              >
                Mulai Sesi untuk {selectedChild.name}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-5 rounded-[28px] border border-slate-200/80 bg-white p-6 lg:col-span-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-mamoru-sky">
                  Indikator Perkembangan
                </span>
                <h4 className="font-display text-xl font-bold text-mamoru-ink">
                  Peta 4 Pilar Stimulasi
                </h4>
              </div>

              <div className="space-y-4">
                {pillars.map((pillar) => {
                  const mastery = getMasteryInfo(pillar.score);
                  return (
                    <div
                      key={pillar.key}
                      className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4"
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-mamoru-ink">
                          {pillar.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${mastery.badgeClass}`}
                          >
                            {mastery.label}
                          </span>
                          <span className="font-display text-sm font-bold text-mamoru-ink">
                            {pillar.score}%
                          </span>
                        </div>
                      </div>
                      <div className="mb-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                        <div
                          className={`h-full rounded-full ${pillar.barColor}`}
                          style={{ width: `${pillar.score}%` }}
                        />
                      </div>
                      <p className="text-xs text-slate-500">{pillar.insight}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              {lowestPillar && (
                <div className="space-y-4 rounded-[28px] bg-gradient-to-br from-mamoru-purple to-[#7B2CBF] p-6 text-white shadow-md">
                  <h4 className="font-display text-xl font-bold leading-snug">
                    Yuk Tingkatkan Pilar “{lowestPillar.name}”
                  </h4>
                  <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
                    Skor <strong>{lowestPillar.name}</strong>{" "}
                    {selectedChild.name} saat ini{" "}
                    <strong>{lowestPillar.score}%</strong>. Bermain{" "}
                    <strong>{lowestPillar.gameTitle}</strong> membantu melatih
                    aspek ini secara menyenangkan.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onPlayAsChild(selectedChild.id, lowestPillar.gameMode)
                    }
                    className="btn-tactile w-full rounded-2xl bg-mamoru-yellow px-5 py-3.5 font-display text-sm font-bold text-mamoru-ink shadow-[0_4px_0_#E09F3E]"
                  >
                    Latih Sekarang: {lowestPillar.gameTitle} →
                  </button>
                </div>
              )}

              <div className="space-y-3 rounded-[28px] border border-slate-200/80 bg-white p-6">
                <div>
                  <h4 className="font-display text-lg font-bold text-mamoru-ink">
                    Minat &amp; Tema Favorit
                  </h4>
                  <p className="text-xs text-slate-500">
                    Tap untuk menandai tema yang paling disukai{" "}
                    {selectedChild.name}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {INTEREST_OPTIONS.map((item) => {
                    const isActive = selectedChild.interests.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onToggleInterest(selectedChild, item.id)}
                        className={`inline-flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 text-xs font-bold transition ${
                          isActive
                            ? "border-mamoru-sky bg-sky-50 text-mamoru-sky"
                            : "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300"
                        }`}
                      >
                        <img
                          src={item.image}
                          alt=""
                          aria-hidden="true"
                          className="h-5 w-5 object-contain"
                        />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-[28px] border border-amber-200/70 bg-amber-50/50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-display text-xl font-bold text-mamoru-ink">
                  Koleksi Stiker &amp; Lencana
                </h4>
                <p className="text-xs text-slate-500">
                  Apresiasi pencapaian {selectedChild.name} selama bermain di
                  Mamoru
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                {selectedChild.unlockedBadges.length} / {BADGES_CATALOG.length}{" "}
                Terbuka
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {BADGES_CATALOG.map((badge) => {
                const isUnlocked = selectedChild.unlockedBadges.includes(
                  badge.id,
                );
                return (
                  <div
                    key={badge.id}
                    className={`rounded-3xl border-2 p-4 text-center transition ${
                      isUnlocked
                        ? "border-amber-300 bg-white shadow-2xs"
                        : "border-slate-200 bg-slate-100/80 opacity-65"
                    }`}
                  >
                    <div
                      className={`mx-auto mb-2 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 ${
                        isUnlocked ? "" : "grayscale"
                      }`}
                    >
                      <img
                        src={badge.image}
                        alt={badge.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <p className="font-display text-xs font-bold leading-tight text-mamoru-ink">
                      {badge.name}
                    </p>
                    <p className="mt-1 text-[10px] leading-snug text-slate-500">
                      {isUnlocked ? "Sudah Diraih!" : badge.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-[28px] border border-slate-200/80 bg-white p-6 lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-lg font-bold text-mamoru-ink">
                  Riwayat Sesi Bermain Terakhir
                </h4>
                {selectedChild.sessions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setHistoryFilter("ALL");
                      setIsHistoryOpen(true);
                    }}
                    className="rounded-xl bg-sky-50 px-3 py-1.5 font-display text-xs font-bold text-mamoru-sky transition hover:bg-sky-100"
                  >
                    Lihat Semua ({selectedChild.sessions.length})
                  </button>
                )}
              </div>
              {selectedChild.sessions.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Belum ada sesi permainan tercatat. Yuk main Teaji, Feed 3
                  Mascot, atau Color Train!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {selectedChild.sessions.slice(0, 5).map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50 p-3.5"
                    >
                      <div>
                        <p className="font-display text-sm font-semibold text-mamoru-ink">
                          {GAME_MODE_LABEL[session.gameMode]}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Skor {session.score}/{session.maxScore} ·{" "}
                          {session.durationSeconds} dtk ·{" "}
                          {new Date(session.playedAt).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "short",
                            },
                          )}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                        {session.accuracy}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4 rounded-[28px] border border-slate-200/80 bg-white p-6 lg:col-span-7">
              <div>
                <h4 className="font-display text-lg font-bold text-mamoru-ink">
                  Catatan Observasi Orang Tua
                </h4>
                <p className="text-xs text-slate-500">
                  Catat perkembangan nyata {selectedChild.name} di rumah setelah
                  sesi bermain
                </p>
              </div>

              <form
                onSubmit={handleNoteSubmit}
                className="flex flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="text"
                  required
                  value={noteInput}
                  onChange={(event) => setNoteInput(event.target.value)}
                  placeholder="Tulis observasi singkat..."
                  className="flex-1 rounded-2xl border-2 border-slate-200 px-4 py-3 text-xs font-medium focus:border-mamoru-sky focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={isSubmittingNote}
                  className="btn-tactile shrink-0 rounded-2xl bg-mamoru-sky px-5 py-3 font-display text-sm font-semibold text-white shadow-[0_4px_0_#0096C7] disabled:opacity-60"
                >
                  Simpan Catatan
                </button>
              </form>

              <div className="max-h-48 space-y-2.5 overflow-y-auto pr-1">
                {selectedChild.observationNotes.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada catatan observasi untuk {selectedChild.name}.
                  </p>
                ) : (
                  selectedChild.observationNotes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-2xl border border-sky-100 bg-sky-50/70 p-3.5"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-mamoru-sky">
                        {new Date(note.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {note.content}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

      {isHistoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-[32px] bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-mamoru-ink">
                  Riwayat Bermain {selectedChild.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Total {selectedChild.sessions.length} sesi tercatat di
                  database.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {(
                [
                  ["ALL", "Semua"],
                  ["TEAJI", "Teaji"],
                  ["FEED_MASCOT", "Feed 3 Mascot"],
                  ["COLOR_TRAIN", "Color Train"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setHistoryFilter(key)}
                  className={`rounded-2xl px-3.5 py-1.5 font-display text-xs font-bold transition ${
                    historyFilter === key
                      ? "bg-mamoru-sky text-white shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-4 flex-1 space-y-2.5 overflow-y-auto pr-1">
              {selectedChild.sessions
                .filter(
                  (s) =>
                    historyFilter === "ALL" || s.gameMode === historyFilter,
                )
                .map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-mamoru-ink">
                        {GAME_MODE_LABEL[session.gameMode]}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Skor{" "}
                        <strong className="text-slate-700">
                          {session.score}/{session.maxScore}
                        </strong>{" "}
                        · Durasi {session.durationSeconds} dtk ·{" "}
                        {new Date(session.playedAt).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-xl px-3 py-1 text-xs font-bold ${
                        session.accuracy >= 80
                          ? "bg-emerald-100 text-emerald-800"
                          : session.accuracy >= 50
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {session.accuracy}%
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-5 rounded-[32px] bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold text-mamoru-ink">
                Edit Profil {selectedChild.name}
              </h3>
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-child-name"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  Nama Panggilan Anak
                </label>
                <input
                  id="edit-child-name"
                  type="text"
                  required
                  minLength={2}
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-semibold focus:border-mamoru-sky focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="edit-child-age"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Usia Anak
                  </label>
                  <MamoruSelect<number>
                    id="edit-child-age"
                    value={editAge}
                    options={AGE_OPTIONS}
                    onChange={setEditAge}
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-child-limit"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Batas Main/Hari
                  </label>
                  <MamoruSelect<number>
                    id="edit-child-limit"
                    value={editLimit}
                    options={LIMIT_OPTIONS}
                    onChange={setEditLimit}
                  />
                </div>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Pilih Maskot Favorit
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {MASCOT_CHOICES.map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => setEditMascot(choice)}
                      className={`flex flex-col items-center rounded-2xl border-2 p-3 transition ${
                        editMascot === choice
                          ? "border-mamoru-sky bg-sky-50"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <MascotAvatar mascot={choice} className="h-12 w-12" />
                      <span className="mt-1 font-display text-xs font-semibold text-mamoru-ink">
                        {MASCOT_LABEL_MAP[choice]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="rounded-2xl bg-slate-100 px-4 py-2.5 font-display text-sm font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="btn-tactile rounded-2xl bg-mamoru-sky px-5 py-2.5 font-display text-sm font-semibold text-white shadow-[0_4px_0_#0096C7] disabled:opacity-60"
                >
                  {isSavingProfile ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
