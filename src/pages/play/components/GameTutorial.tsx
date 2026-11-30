import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useQueryGetSettings } from "@/api";
import {
  ballBlue,
  ballGreen,
  ballRed,
  chewingGif,
  dino,
  giraffe,
  happyGif,
  koalaJump,
  mascotTrio,
  trainDino,
  trainGiraffe,
  trainKoala,
  wagonBlue,
  wagonEmpty,
  wagonGreen,
  wagonRed,
  waitingGif,
} from "@/assets";
import type { ChildProfile, GameMode } from "@/types";
import { MascotAvatar } from "../../dashboard/components";
import { FOOD_BUTTONS } from "../../dashboard/config";

interface TutorialStep {
  title: string;
  instruction: string;
  caption: string;
}

const TUTORIAL_CONTENT: Record<
  GameMode,
  {
    title: string;
    accentPill: string;
    ctaClass: string;
    cardBorder: string;
    steps: TutorialStep[];
  }
> = {
  TEAJI: {
    title: "Kedai Teaji",
    accentPill: "bg-amber-100 text-amber-900",
    ctaClass: "bg-mamoru-yellow text-mamoru-ink shadow-[0_5px_0_#D97706]",
    cardBorder: "border-[#8D5524]",
    steps: [
      {
        title: "Lihat Pesanan Maskot",
        instruction:
          "Maskot temanmu akan memesan ukuran gelas minuman: Small, Medium, Large, atau Extra Large.",
        caption: "Perhatikan garis hijau di gelasnya ya!",
      },
      {
        title: "Tekan & Tahan Tombol",
        instruction:
          "Tekan lalu tahan tombol supaya teh boba mengalir dari keran ke dalam gelas.",
        caption: "Air akan naik pelan-pelan, tetap fokus ya!",
      },
      {
        title: "Lepas di Garis Hijau",
        instruction:
          "Saat minuman menyentuh garis hijau, lepaskan tombol untuk mendapat +10 poin!",
        caption: "Semakin pas dengan garis hijau, semakin banyak bintangmu.",
      },
      {
        title: "Siap Jadi Barista Cilik?",
        instruction:
          "Layani 5 gelas pesanan dalam 30 detik. Ayo kita mulai bermain!",
        caption: "Tekan tombol Ayo Mulai di bawah ya!",
      },
    ],
  },
  FEED_MASCOT: {
    title: "Pesta Makan",
    accentPill: "bg-emerald-100 text-emerald-800",
    ctaClass: "bg-mamoru-grass text-white shadow-[0_5px_0_#3E8800]",
    cardBorder: "border-white",
    steps: [
      {
        title: "Kenali 4 Tombol Warna",
        instruction:
          "Merah untuk Daging, Biru untuk Air, Kuning untuk Pisang, dan Hijau untuk Daun.",
        caption: "Ingat warna dan gambar makanannya ya!",
      },
      {
        title: "Lihat Balon Makanan",
        instruction:
          "Jerapah, Dino, dan Koala akan menunjukkan gambar makanan yang mereka mau.",
        caption: "Perhatikan balon di atas kepala maskot.",
      },
      {
        title: "Tekan Tombol yang Cocok",
        instruction:
          "Tekan tombol warna yang sama supaya maskot makan dengan senang dan dapat +4 poin!",
        caption: "Kalau salah, tinggal coba tekan tombol yang benar.",
      },
      {
        title: "Ayo Beri Makan Maskot!",
        instruction:
          "Ada 3 ronde seru dengan tambahan waktu di tiap ronde. Sudah siap?",
        caption: "Yuk tekan tombol Ayo Mulai!",
      },
    ],
  },
  COLOR_TRAIN: {
    title: "Gerbong Warna",
    accentPill: "bg-purple-100 text-purple-800",
    ctaClass: "bg-mamoru-purple text-white shadow-[0_5px_0_#7B2CBF]",
    cardBorder: "border-white",
    steps: [
      {
        title: "Kereta Masuk Stasiun",
        instruction:
          "Kereta Jerapah, Dino, dan Koala akan datang membawa 5 gerbong kosong.",
        caption: "Lihat tanda warna di atas setiap gerbong ya!",
      },
      {
        title: "Siapkan 3 Bola Warna",
        instruction:
          "Ada bola Merah, Hijau, dan Biru — masing-masing 5 bola untuk 3 kereta.",
        caption: "Kenali warnanya sebelum kereta tiba.",
      },
      {
        title: "Masukkan Bola Sesuai Warna",
        instruction:
          "Masukkan bola yang sama dengan warna gerbong aktif untuk meraih +10 poin!",
        caption: "Tunggu kereta berhenti dulu sebelum memasukkan bola ya.",
      },
      {
        title: "Masinis Cilik Siap!",
        instruction:
          "Isi semua gerbong di 3 kereta sebelum waktu habis. Ayo berangkat!",
        caption: "Tekan tombol Ayo Mulai di bawah!",
      },
    ],
  },
};

function playChime(frequency: number, durationMs = 150) {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + durationMs / 1000,
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000 + 0.02);
  } catch {
    return;
  }
}

function WorldBackdrop({ mode }: { mode: GameMode }) {
  if (mode === "TEAJI") {
    return (
      <>
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 42% 35%, #593A2E 0%, #3A251E 52%, #241612 100%)",
          }}
        />
        <div className="pointer-events-none absolute left-1/4 top-0 flex flex-col items-center">
          <div className="h-10 w-1 bg-[#1B110E]" />
          <div className="h-6 w-14 rounded-t-full border-b-4 border-amber-300 bg-[#B45309] shadow-[0_12px_40px_rgba(253,224,71,0.45)]" />
        </div>
        <div className="pointer-events-none absolute right-1/4 top-0 hidden flex-col items-center sm:flex">
          <div className="h-10 w-1 bg-[#1B110E]" />
          <div className="h-6 w-14 rounded-t-full border-b-4 border-amber-300 bg-[#B45309] shadow-[0_12px_40px_rgba(253,224,71,0.45)]" />
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 border-t-[8px] border-[#451A03] sm:h-24"
          style={{
            background:
              "repeating-linear-gradient(180deg, #9A5B2C 0px, #9A5B2C 18px, #854D22 18px, #854D22 22px)",
          }}
        />
      </>
    );
  }

  if (mode === "FEED_MASCOT") {
    return (
      <>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#8CE0FF] via-[#D6F5FF] to-[#E9FCD8]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[32%] rounded-t-[48%] bg-[#5BC604]" />
      </>
    );
  }

  return (
    <>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#7DD3FC] via-[#E0F2FE] to-[#DCFCE7]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] rounded-t-[45%] bg-[#5BC604]" />
      <div className="pointer-events-none absolute inset-x-6 bottom-12 h-3 rounded-full border-y-2 border-[#5C3A21] bg-[#8D5524] opacity-75" />
    </>
  );
}

function TutorialStageVisual({
  mode,
  step,
}: {
  mode: GameMode;
  step: number;
}) {
  const [pulseIndex, setPulseIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPulseIndex((prev) => (prev + 1) % 4);
    }, 900);
    return () => window.clearInterval(timer);
  }, []);

  if (mode === "TEAJI") {
    if (step === 0) {
      return (
        <div className="flex items-center gap-4">
          <img
            src={giraffe}
            alt="Jerapah memesan minuman"
            className="h-36 w-36 object-contain sm:h-40 sm:w-40"
          />
          <div className="rounded-3xl border-4 border-[#6B4226] bg-white px-5 py-3 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Pesanan Jerapah
            </p>
            <p className="font-display text-2xl font-bold text-mamoru-ink">
              Medium · <span className="text-mamoru-grass">50</span>
            </p>
          </div>
        </div>
      );
    }
    if (step === 1 || step === 2) {
      const targetHeight = step === 1 ? (pulseIndex % 2 === 0 ? 35 : 64) : 65;
      return (
        <div className="flex flex-col items-center">
          <div className="h-5 w-10 rounded-t-xl border-4 border-[#6B4226] bg-amber-500" />
          <div
            className={`h-7 w-2.5 transition-opacity ${
              step === 1 ? "bg-amber-400 opacity-100" : "opacity-0"
            }`}
          />
          <div className="relative h-36 w-28 overflow-hidden rounded-b-[24px] rounded-t-lg border-4 border-[#582F0E] bg-white shadow-inner">
            <div
              className="absolute inset-x-0 z-20 border-t-4 border-dashed border-mamoru-grass"
              style={{ bottom: "65%" }}
            />
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#B45309] via-[#E5A93B] to-[#FDE68A] transition-all duration-700"
              style={{ height: `${targetHeight}%` }}
            >
              <div className="h-2.5 w-full bg-white/60" />
            </div>
          </div>
          {step === 2 && (
            <span className="mt-2.5 rounded-full bg-mamoru-grass px-3.5 py-1 font-display text-xs font-bold text-white">
              Pas di Garis Hijau · +10 Poin!
            </span>
          )}
        </div>
      );
    }
    return (
      <img
        src={mascotTrio}
        alt="Maskot Mamoru siap bermain"
        className="h-44 w-auto object-contain"
      />
    );
  }

  if (mode === "FEED_MASCOT") {
    if (step === 0) {
      return (
        <div className="grid w-full max-w-md grid-cols-4 gap-2.5">
          {FOOD_BUTTONS.map((food, idx) => (
            <div
              key={food.id}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2.5 font-display text-xs font-bold transition ${
                food.buttonClass
              } ${idx === pulseIndex ? "scale-105 ring-4 ring-white" : "opacity-85"}`}
            >
              <img
                src={food.image}
                alt={food.label}
                className="h-10 w-10 object-contain"
              />
              <span>{food.label}</span>
            </div>
          ))}
        </div>
      );
    }
    if (step === 1) {
      return (
        <div className="flex items-center gap-4">
          <img
            src={waitingGif}
            alt="Maskot menunggu makanan"
            className="h-36 w-36 object-contain"
          />
          <div className="flex items-center gap-2.5 rounded-3xl border-4 border-sky-200 bg-white px-4 py-2.5 shadow-sm">
            <img
              src={FOOD_BUTTONS[2].image}
              alt="Pisang"
              className="h-10 w-10 object-contain"
            />
            <span className="font-display text-lg font-bold text-mamoru-ink">
              Mau Pisang!
            </span>
          </div>
        </div>
      );
    }
    if (step === 2) {
      return (
        <div className="flex flex-col items-center">
          <img
            src={chewingGif}
            alt="Maskot makan senang"
            className="h-40 w-40 object-contain"
          />
          <span className="mt-1 rounded-full bg-mamoru-grass px-3.5 py-1 font-display text-xs font-bold text-white">
            Yummy! +4 Poin
          </span>
        </div>
      );
    }
    return (
      <img
        src={happyGif}
        alt="Maskot siap bermain"
        className="h-44 w-44 object-contain"
      />
    );
  }

  if (step === 0) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-end gap-2">
          <img
            src={trainGiraffe}
            alt="Kereta Jerapah"
            className="h-24 w-24 object-contain"
          />
          <img
            src={wagonEmpty}
            alt="Gerbong kosong"
            className="h-16 w-20 object-contain"
          />
          <img
            src={wagonEmpty}
            alt="Gerbong kosong"
            className="h-16 w-20 object-contain"
          />
        </div>
        <div className="h-2 w-64 rounded-full bg-[#8D5524]" />
      </div>
    );
  }
  if (step === 1) {
    const balls = [
      { label: "Merah", img: ballRed, ring: "border-mamoru-coral bg-rose-50" },
      { label: "Hijau", img: ballGreen, ring: "border-mamoru-grass bg-emerald-50" },
      { label: "Biru", img: ballBlue, ring: "border-mamoru-sky bg-sky-50" },
    ];
    return (
      <div className="grid grid-cols-3 gap-3.5">
        {balls.map((ball, idx) => (
          <div
            key={ball.label}
            className={`flex flex-col items-center rounded-3xl border-2 p-3.5 transition ${
              ball.ring
            } ${pulseIndex % 3 === idx ? "scale-110 shadow-md" : ""}`}
          >
            <img
              src={ball.img}
              alt={ball.label}
              className="h-14 w-14 object-contain"
            />
            <span className="mt-1.5 font-display text-xs font-bold text-mamoru-ink">
              {ball.label}
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-end gap-2">
          <img src={wagonRed} alt="Gerbong merah" className="h-20 w-24 object-contain" />
          <img src={wagonGreen} alt="Gerbong hijau" className="h-20 w-24 object-contain" />
          <img src={wagonBlue} alt="Gerbong biru" className="h-20 w-24 object-contain" />
        </div>
        <span className="rounded-full bg-mamoru-purple px-3.5 py-1 font-display text-xs font-bold text-white">
          Warna Cocok! +10 Poin
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-end gap-3">
      <img src={trainDino} alt="Kereta Dino" className="h-24 w-24 object-contain" />
      <img src={trainKoala} alt="Kereta Koala" className="h-24 w-24 object-contain" />
      <img src={koalaJump} alt="Koala" className="hidden h-20 w-20 object-contain sm:block" />
    </div>
  );
}

interface GameTutorialProps {
  mode: GameMode;
  childrenList: ChildProfile[];
  initialChildId?: string;
  onBack: () => void;
  onStart: (selectedChildId: string) => void;
}

export function GameTutorial({
  mode,
  childrenList,
  initialChildId,
  onBack,
  onStart,
}: GameTutorialProps) {
  const { data: settings } = useQueryGetSettings();
  const [stage, setStage] = useState<"session" | "tutorial" | "countdown">(
    "session",
  );
  const [selectedChildId, setSelectedChildId] = useState<string>(
    () =>
      childrenList.find((c) => c.id === initialChildId)?.id ??
      childrenList[0]?.id ??
      "",
  );
  const [step, setStep] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [voiceOverride, setVoiceOverride] = useState<boolean | null>(null);
  const voiceEnabled = voiceOverride ?? settings?.voiceoverEnabled ?? true;
  const soundEnabled = settings?.soundEnabled ?? true;

  const selectedChild =
    childrenList.find((c) => c.id === selectedChildId) ?? childrenList[0];
  const content = TUTORIAL_CONTENT[mode];
  const current = content.steps[step];
  const isLastStep = step === content.steps.length - 1;

  const speakStep = useCallback(
    (text: string) => {
      if (
        !voiceEnabled ||
        typeof window === "undefined" ||
        !("speechSynthesis" in window)
      ) {
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "id-ID";
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    },
    [voiceEnabled],
  );

  useEffect(() => {
    if (stage !== "tutorial") return;
    speakStep(`${current.title}. ${current.instruction}`);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [stage, current.title, current.instruction, speakStep]);

  useEffect(() => {
    if (stage !== "countdown") return;
    if (soundEnabled) {
      playChime(countdown === 1 ? 784 : 587, 150);
    }
    const timer = window.setTimeout(() => {
      if (countdown <= 1) {
        if (soundEnabled) {
          playChime(1046, 260);
        }
        onStart(selectedChild?.id ?? selectedChildId);
      } else {
        setCountdown((prev) => prev - 1);
      }
    }, 850);
    return () => window.clearTimeout(timer);
  }, [stage, countdown, soundEnabled, onStart, selectedChild, selectedChildId]);

  function beginCountdown() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setCountdown(3);
    setStage("countdown");
  }

  useEffect(() => {
    if (stage !== "tutorial") return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft" && step > 0) {
        setStep((prev) => prev - 1);
      } else if (event.key === "ArrowRight") {
        if (step < content.steps.length - 1) {
          setStep((prev) => prev + 1);
        } else {
          beginCountdown();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [stage, step, content.steps.length]);

  return (
    <div className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col items-center justify-center overflow-hidden p-4 sm:p-6">
      <WorldBackdrop mode={mode} />

      <div className="absolute left-4 right-4 top-4 z-30 flex items-center justify-between sm:left-8 sm:right-8">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke Dashboard"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-white/80 bg-white/95 text-mamoru-ink shadow-md transition hover:scale-105"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        {stage === "tutorial" && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setVoiceOverride(!voiceEnabled)}
              aria-label={voiceEnabled ? "Matikan suara" : "Nyalakan suara"}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-white/80 bg-white/95 text-mamoru-sky shadow-md"
            >
              {voiceEnabled ? (
                <Volume2 className="h-5 w-5" />
              ) : (
                <VolumeX className="h-5 w-5 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              onClick={beginCountdown}
              className="rounded-2xl border-2 border-white/80 bg-white/95 px-4 py-2 font-display text-xs font-bold text-slate-600 shadow-md transition hover:bg-white sm:text-sm"
            >
              Lewati
            </button>
          </div>
        )}
      </div>

      {stage === "countdown" ? (
        <div className="relative z-30 flex flex-col items-center text-center">
          <motion.div
            key={countdown}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.4, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="flex h-40 w-40 items-center justify-center rounded-full border-8 border-white bg-mamoru-yellow font-display text-7xl font-bold text-mamoru-ink shadow-2xl"
          >
            {countdown}
          </motion.div>
          <p className="mt-5 rounded-full bg-white/95 px-6 py-2 font-display text-xl font-bold text-mamoru-ink shadow-lg">
            Siap-siap, {selectedChild?.name ?? "Juara"}!
          </p>
        </div>
      ) : stage === "session" ? (
        <div className="relative z-30 mt-6 w-full max-w-xl">
          <img
            src={dino}
            alt="Dino Mamoru menyapa"
            className="pointer-events-none absolute -top-[64px] right-8 hidden h-24 w-auto object-contain sm:block"
          />

          <div
            className={`rounded-[36px] border-4 bg-[#FFFDF8]/95 p-6 text-center shadow-2xl backdrop-blur-xs sm:p-8 ${content.cardBorder}`}
          >
            <span
              className={`inline-block rounded-full px-4 py-1 font-display text-xs font-bold ${content.accentPill}`}
            >
              Cek Sesi · {content.title}
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-mamoru-ink">
              Siapa yang Akan Bermain?
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Pastikan profil anak sudah benar agar bintang &amp; laporan tercatat
              tepat.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {childrenList.map((child) => {
                const isSelected = child.id === selectedChild?.id;
                return (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => setSelectedChildId(child.id)}
                    className={`flex items-center justify-between rounded-3xl border-2 p-3.5 text-left transition ${
                      isSelected
                        ? "border-mamoru-sky bg-sky-50 shadow-xs"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <MascotAvatar mascot={child.mascot} className="h-12 w-12" />
                      <div>
                        <p className="font-display text-base font-bold text-mamoru-ink">
                          {child.name}
                        </p>
                        <p className="text-xs font-semibold text-slate-500">
                          {child.age} Tahun · ★ {child.starsWeek}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mamoru-sky text-white">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => setStage("tutorial")}
                className={`btn-tactile flex-1 inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-base font-bold ${content.ctaClass}`}
              >
                <span>Lanjut ke Tutorial</span>
                <ChevronRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={beginCountdown}
                className="rounded-2xl border-2 border-slate-200 bg-white px-5 py-3.5 font-display text-sm font-bold text-slate-600 transition hover:border-slate-300"
              >
                Langsung Main
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-30 mt-8 w-full max-w-2xl">
          <img
            src={dino}
            alt="Dino Mamoru menyapa"
            className="pointer-events-none absolute -top-[64px] right-8 hidden h-24 w-auto object-contain sm:block"
          />

          <div
            className={`rounded-[36px] border-4 bg-[#FFFDF8]/95 p-6 text-center shadow-2xl backdrop-blur-xs sm:p-8 ${content.cardBorder}`}
          >
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span
                className={`rounded-full px-3.5 py-1 font-display text-xs font-bold ${content.accentPill}`}
              >
                {content.title}
                {selectedChild ? ` · Halo ${selectedChild.name}!` : ""}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 font-display text-xs font-bold text-slate-500">
                Langkah {step + 1} dari {content.steps.length}
              </span>
            </div>

            <div className="my-5 flex min-h-[190px] items-center justify-center rounded-[28px] bg-[#F8FBFF] p-4 sm:min-h-[210px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${mode}-${step}`}
                  initial={{ opacity: 0, scale: 0.94, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <TutorialStageVisual mode={mode} step={step} />
                </motion.div>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={current.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-2"
              >
                <h2 className="font-display text-2xl font-bold text-mamoru-ink sm:text-3xl">
                  {current.title}
                </h2>
                <p className="mx-auto max-w-lg text-sm leading-relaxed font-semibold text-slate-700 sm:text-base">
                  {current.instruction}
                </p>
                <p className="text-xs font-medium text-slate-400 sm:text-sm">
                  {current.caption}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  if (step === 0) {
                    setStage("session");
                  } else {
                    setStep((prev) => prev - 1);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 font-display text-sm font-bold text-slate-600 transition hover:border-slate-300"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Kembali</span>
              </button>

              <div className="flex items-center gap-1.5">
                {content.steps.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Langkah ${idx + 1}`}
                    onClick={() => setStep(idx)}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === step
                        ? "w-7 bg-mamoru-sky"
                        : "w-2.5 bg-slate-200 hover:bg-slate-300"
                    }`}
                  />
                ))}
              </div>

              {isLastStep ? (
                <button
                  type="button"
                  onClick={beginCountdown}
                  className={`btn-tactile inline-flex items-center gap-1.5 rounded-2xl px-6 py-3 font-display text-sm font-bold sm:text-base ${content.ctaClass}`}
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Ayo Mulai!</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep((prev) => prev + 1)}
                  className="btn-tactile inline-flex items-center gap-1 rounded-2xl bg-mamoru-sky px-6 py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#0096C7] sm:text-base"
                >
                  <span>Lanjut</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
