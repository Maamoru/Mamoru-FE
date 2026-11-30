import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, LogOut, Pause, Play, RotateCcw } from "lucide-react";
import { mascotWarning, teajiKoalaIdle } from "@/assets";

interface GameSessionControlsProps {
  variant?: "dark" | "light";
  isActiveSession: boolean;
  canPause: boolean;
  isPaused: boolean;
  onPauseChange: (paused: boolean) => void;
  onRestart?: () => void;
  onConfirmExit: () => void;
  childName?: string;
  gameTitle: string;
  scoreLabel?: string;
  timeLeft?: number;
}

export function GameSessionControls({
  variant = "light",
  isActiveSession,
  canPause,
  isPaused,
  onPauseChange,
  onRestart,
  onConfirmExit,
  childName,
  gameTitle,
  scoreLabel,
  timeLeft,
}: GameSessionControlsProps) {
  const [modalMode, setModalMode] = useState<"pause" | "exit" | null>(null);

  useEffect(() => {
    if (!canPause) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (modalMode) {
          setModalMode(null);
          onPauseChange(false);
        } else {
          setModalMode("pause");
          onPauseChange(true);
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canPause, modalMode, onPauseChange]);

  function handleBackClick() {
    if (!isActiveSession) {
      onConfirmExit();
      return;
    }
    onPauseChange(true);
    setModalMode("exit");
  }

  function handlePauseClick() {
    if (!canPause) return;
    if (isPaused) {
      setModalMode(null);
      onPauseChange(false);
    } else {
      onPauseChange(true);
      setModalMode("pause");
    }
  }

  function handleResume() {
    setModalMode(null);
    onPauseChange(false);
  }

  function handleRestartClick() {
    setModalMode(null);
    onPauseChange(false);
    onRestart?.();
  }

  const buttonClass =
    variant === "dark"
      ? "border-2 border-amber-200/35 bg-[#3A251E]/90 text-amber-100 hover:bg-[#593A2E]"
      : "border-2 border-slate-200/80 bg-white/95 text-mamoru-ink hover:bg-slate-50";

  return (
    <>
      <div
        className="absolute left-4 top-4 z-50 flex items-center gap-2"
        onMouseDown={(event) => event.stopPropagation()}
        onTouchStart={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleBackClick}
          aria-label="Kembali ke Dashboard"
          className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-md transition ${buttonClass}`}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        {canPause && (
          <button
            type="button"
            onClick={handlePauseClick}
            aria-label={isPaused ? "Lanjutkan Permainan" : "Jeda Permainan"}
            className={`flex h-11 items-center gap-1.5 rounded-2xl px-3.5 font-display text-xs font-bold shadow-md transition ${buttonClass}`}
          >
            {isPaused ? (
              <Play className="h-4 w-4 fill-current" />
            ) : (
              <Pause className="h-4 w-4 fill-current" />
            )}
            <span className="hidden sm:inline">
              {isPaused ? "Lanjut" : "Jeda"}
            </span>
          </button>
        )}
      </div>

      <AnimatePresence>
        {modalMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onMouseDown={(event) => event.stopPropagation()}
            onTouchStart={(event) => event.stopPropagation()}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-sm rounded-[32px] border-4 border-white bg-[#FFFDF8] p-6 text-center shadow-2xl sm:p-7"
            >
              {modalMode === "exit" ? (
                <>
                  <img
                    src={mascotWarning}
                    alt="Peringatan keluar sesi"
                    className="mx-auto h-28 w-28 object-contain drop-shadow-sm"
                  />
                  <h2 className="mt-2 font-display text-2xl font-bold text-mamoru-ink">
                    Keluar dari Sesi?
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Sesi bermain{" "}
                    <strong className="text-mamoru-ink">
                      {childName ?? "anak"}
                    </strong>{" "}
                    di <strong>{gameTitle}</strong> sedang berjalan. Progres
                    ronde ini belum tersimpan.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={onConfirmExit}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-rose-200 bg-rose-50 py-3 font-display text-sm font-bold text-rose-600 transition hover:bg-rose-100"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Ya, Keluar</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResume}
                      className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-2xl bg-mamoru-sky py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#0096C7]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Lanjut Main</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <img
                    src={teajiKoalaIdle}
                    alt="Permainan dijeda"
                    className="mx-auto h-24 w-24 object-contain drop-shadow-sm"
                  />
                  <h2 className="mt-2 font-display text-2xl font-bold text-mamoru-ink">
                    Permainan Dijeda
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {gameTitle} · {childName ?? "Pemain"}
                  </p>

                  {(scoreLabel || typeof timeLeft === "number") && (
                    <div className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-amber-50/90 px-4 py-2.5 text-xs font-bold text-amber-900">
                      {scoreLabel && <span>Skor: {scoreLabel}</span>}
                      {scoreLabel && typeof timeLeft === "number" && (
                        <span className="text-amber-300">|</span>
                      )}
                      {typeof timeLeft === "number" && (
                        <span>Sisa Waktu: {timeLeft} dtk</span>
                      )}
                    </div>
                  )}

                  <div className="mt-5 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleResume}
                      className="btn-tactile inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-mamoru-yellow py-3.5 font-display text-sm font-bold text-mamoru-ink shadow-[0_4px_0_#D97706]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Lanjutkan Main</span>
                    </button>

                    <div
                      className={`grid gap-2.5 ${onRestart ? "grid-cols-2" : "grid-cols-1"}`}
                    >
                      {onRestart && (
                        <button
                          type="button"
                          onClick={handleRestartClick}
                          className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white py-2.5 font-display text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span>Ulangi</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setModalMode("exit")}
                        className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-rose-200 bg-rose-50 py-2.5 font-display text-sm font-bold text-rose-600 transition hover:bg-rose-100"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Keluar</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
