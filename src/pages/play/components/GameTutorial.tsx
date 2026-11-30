import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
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
import type { GameMode } from "@/types";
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
    accentText: string;
    accentBg: string;
    accentShadow: string;
    steps: TutorialStep[];
  }
> = {
  TEAJI: {
    title: "Game 1 · Teaji",
    accentText: "text-amber-600",
    accentBg: "bg-mamoru-yellow text-mamoru-ink",
    accentShadow: "shadow-[0_5px_0_#D97706]",
    steps: [
      {
        title: "Lihat Pesanan Maskot",
        instruction:
          "Maskot temanmu akan memesan ukuran gelas minuman: Small, Medium, Large, atau Extra Large.",
        caption: "Perhatikan garis hijau pada gelasnya ya!",
      },
      {
        title: "Tekan & Tahan Tombol",
        instruction:
          "Tekan lalu tahan tombol agar teh boba mengalir dari keran masuk ke dalam gelas.",
        caption: "Jangan terburu-buru, perhatikan air yang naik pelan-pelan.",
      },
      {
        title: "Lepas Tepat di Garis Hijau",
        instruction:
          "Begitu minuman menyentuh garis putus-putus hijau, langsung lepaskan tombol untuk dapat +10 poin!",
        caption: "Semakin dekat dengan garis hijau, semakin banyak bintangmu.",
      },
      {
        title: "Ayo Mulai Bermain!",
        instruction:
          "Kamu akan melayani 5 gelas pesanan dalam 30 detik. Sudah siap jadi barista cilik?",
        caption: "Yuk tekan tombol Mulai Bermain di bawah!",
      },
    ],
  },
  FEED_MASCOT: {
    title: "Game 2 · Feed 3 Mascot",
    accentText: "text-mamoru-grass",
    accentBg: "bg-mamoru-grass text-white",
    accentShadow: "shadow-[0_5px_0_#3E8800]",
    steps: [
      {
        title: "Kenali 4 Tombol Makanan",
        instruction:
          "Ada 4 tombol warna di depanmu: Merah untuk Daging, Biru untuk Air, Kuning untuk Pisang, dan Hijau untuk Daun.",
        caption: "Ingat warna dan gambar makanannya ya!",
      },
      {
        title: "Lihat Makanan yang Diminta",
        instruction:
          "Jerapah, Dino, dan Koala akan membuka mulut dan menunjukkan gambar makanan yang mereka mau.",
        caption: "Perhatikan balon gambar di atas kepala maskot.",
      },
      {
        title: "Tekan Tombol yang Sama",
        instruction:
          "Tekan tombol warna yang sesuai agar maskot senang makan dan kamu mendapat +4 poin!",
        caption: "Kalau salah, tidak apa-apa — coba tekan tombol yang benar ya.",
      },
      {
        title: "Ayo Mulai Bermain!",
        instruction:
          "Ada 3 ronde seru! Sisa waktu di tiap ronde akan ditambahkan ke ronde berikutnya.",
        caption: "Yuk bantu semua maskot kenyang bersama!",
      },
    ],
  },
  COLOR_TRAIN: {
    title: "Game 3 · Color Train",
    accentText: "text-mamoru-purple",
    accentBg: "bg-mamoru-purple text-white",
    accentShadow: "shadow-[0_5px_0_#7B2CBF]",
    steps: [
      {
        title: "Kereta Masuk ke Stasiun",
        instruction:
          "Kereta Jerapah, Dino, dan Koala akan datang satu per satu membawa 5 gerbong kosong.",
        caption: "Setiap gerbong punya tanda lingkaran warna di atasnya.",
      },
      {
        title: "Kenali 3 Bola Warna",
        instruction:
          "Siapkan bola warna Merah, Hijau, dan Biru untuk dimasukkan ke gerbong kereta.",
        caption: "Ada 5 bola untuk masing-masing warna.",
      },
      {
        title: "Cocokkan Warna Bola",
        instruction:
          "Masukkan bola yang warnanya sama dengan gerbong aktif untuk meraih +10 poin per gerbong!",
        caption: "Tunggu kereta berhenti dulu sebelum memasukkan bola ya.",
      },
      {
        title: "Ayo Mulai Bermain!",
        instruction:
          "Isi semua gerbong di 3 kereta sebelum waktunya habis. Sisa waktu akan terbawa ke kereta berikutnya!",
        caption: "Masinis cilik, yuk mulai petualangannya!",
      },
    ],
  },
};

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
        <div className="flex flex-col items-center">
          <div className="relative mb-3 rounded-3xl border-4 border-[#6B4226] bg-white px-6 py-3 shadow-md">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Pesanan Jerapah
            </p>
            <p className="font-display text-2xl font-bold text-mamoru-ink">
              Medium · <span className="text-mamoru-grass">50</span>
            </p>
            <div className="absolute -bottom-2.5 left-10 h-4 w-4 rotate-45 border-b-4 border-r-4 border-[#6B4226] bg-white" />
          </div>
          <img
            src={giraffe}
            alt="Jerapah memesan minuman"
            className="h-52 w-52 object-contain"
          />
        </div>
      );
    }
    if (step === 1 || step === 2) {
      const targetHeight = step === 1 ? (pulseIndex % 2 === 0 ? 35 : 62) : 64;
      return (
        <div className="flex flex-col items-center">
          <div className="h-6 w-12 rounded-t-xl border-4 border-[#6B4226] bg-slate-300" />
          <div
            className={`h-10 w-3 transition-opacity ${
              step === 1 ? "bg-amber-400 opacity-100" : "opacity-0"
            }`}
          />
          <div className="relative h-52 w-36 overflow-hidden rounded-b-[28px] rounded-t-xl border-[5px] border-[#582F0E] bg-white shadow-inner">
            <div
              className="absolute inset-x-0 z-20 border-t-4 border-dashed border-mamoru-grass"
              style={{ bottom: "65%" }}
            >
              <span className="absolute -top-6 right-1.5 rounded-full bg-mamoru-grass px-2 py-0.5 text-[10px] font-bold text-white">
                Target
              </span>
            </div>
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#C87D28] via-[#E5A93B] to-[#FDE68A] transition-all duration-700"
              style={{ height: `${targetHeight}%` }}
            >
              <div className="h-2.5 w-full bg-white/50" />
            </div>
          </div>
          {step === 2 && (
            <span className="mt-3 rounded-full bg-mamoru-grass px-4 py-1 font-display text-sm font-bold text-white shadow-sm">
              Pas di Garis Hijau · +10 Poin!
            </span>
          )}
        </div>
      );
    }
    return (
      <div className="flex flex-col items-center">
        <img
          src={mascotTrio}
          alt="Maskot Mamoru siap bermain"
          className="h-56 w-auto object-contain"
        />
      </div>
    );
  }

  if (mode === "FEED_MASCOT") {
    if (step === 0) {
      return (
        <div className="grid w-full max-w-md grid-cols-2 gap-3.5">
          {FOOD_BUTTONS.map((food, idx) => {
            const isHighlighted = idx === pulseIndex;
            return (
              <div
                key={food.id}
                className={`flex flex-col items-center gap-1.5 rounded-3xl border-2 p-4 font-display text-sm font-bold transition ${
                  food.buttonClass
                } ${isHighlighted ? "scale-105 ring-4 ring-white" : "opacity-85"}`}
              >
                <img
                  src={food.image}
                  alt={food.label}
                  className="h-12 w-12 object-contain"
                />
                <span>
                  {food.colorName} · {food.label}
                </span>
              </div>
            );
          })}
        </div>
      );
    }
    if (step === 1) {
      return (
        <div className="flex flex-col items-center">
          <div className="mb-3 flex items-center gap-3 rounded-3xl border-4 border-sky-200 bg-white px-5 py-3 shadow-md">
            <img
              src={FOOD_BUTTONS[2].image}
              alt="Pisang"
              className="h-11 w-11 object-contain"
            />
            <span className="font-display text-xl font-bold text-mamoru-ink">
              Mau Pisang!
            </span>
          </div>
          <img
            src={waitingGif}
            alt="Maskot menunggu makanan"
            className="h-48 w-48 object-contain"
          />
        </div>
      );
    }
    if (step === 2) {
      return (
        <div className="flex flex-col items-center">
          <img
            src={chewingGif}
            alt="Maskot makan senang"
            className="h-52 w-52 object-contain"
          />
          <span className="mt-2 rounded-full bg-mamoru-grass px-4 py-1 font-display text-sm font-bold text-white shadow-sm">
            Yummy! +4 Poin
          </span>
        </div>
      );
    }
    return (
      <img
        src={happyGif}
        alt="Maskot siap bermain"
        className="h-56 w-56 object-contain"
      />
    );
  }

  if (step === 0) {
    return (
      <div className="flex flex-col items-center gap-3">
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
        <div className="h-2.5 w-72 rounded-full bg-[#8D5524]" />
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
      <div className="grid grid-cols-3 gap-4">
        {balls.map((ball, idx) => (
          <div
            key={ball.label}
            className={`flex flex-col items-center rounded-3xl border-2 p-4 transition ${
              ball.ring
            } ${pulseIndex % 3 === idx ? "scale-110 shadow-md" : ""}`}
          >
            <img
              src={ball.img}
              alt={ball.label}
              className="h-16 w-16 object-contain"
            />
            <span className="mt-2 font-display text-sm font-bold text-mamoru-ink">
              {ball.label}
            </span>
          </div>
        ))}
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-end gap-2">
          <img
            src={wagonRed}
            alt="Gerbong merah"
            className="h-20 w-24 object-contain"
          />
          <img
            src={wagonGreen}
            alt="Gerbong hijau"
            className="h-20 w-24 object-contain"
          />
          <img
            src={wagonBlue}
            alt="Gerbong biru"
            className="h-20 w-24 object-contain"
          />
        </div>
        <span className="rounded-full bg-mamoru-purple px-4 py-1 font-display text-sm font-bold text-white shadow-sm">
          Warna Cocok! +10 Poin
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-end gap-4">
      <img src={trainDino} alt="Kereta Dino" className="h-28 w-28 object-contain" />
      <img src={trainKoala} alt="Kereta Koala" className="h-28 w-28 object-contain" />
      <img src={koalaJump} alt="Koala" className="hidden h-24 w-24 object-contain sm:block" />
      <img src={dino} alt="Dino" className="hidden h-20 w-20 object-contain sm:block" />
    </div>
  );
}

interface GameTutorialProps {
  mode: GameMode;
  childName?: string;
  onBack: () => void;
  onStart: () => void;
}

export function GameTutorial({
  mode,
  childName,
  onBack,
  onStart,
}: GameTutorialProps) {
  const [step, setStep] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const content = TUTORIAL_CONTENT[mode];
  const current = content.steps[step];
  const isLastStep = step === content.steps.length - 1;

  const speakStep = useCallback(
    (text: string) => {
      if (!voiceEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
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
    speakStep(`${current.title}. ${current.instruction}`);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [current.title, current.instruction, speakStep]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowLeft" && step > 0) {
        setStep((prev) => prev - 1);
      } else if (event.key === "ArrowRight") {
        if (step < content.steps.length - 1) {
          setStep((prev) => prev + 1);
        } else {
          onStart();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, content.steps.length, onStart]);

  return (
    <div className="fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col justify-between bg-gradient-to-b from-[#F0F9FF] via-white to-[#FFFBEB] px-5 py-5 sm:px-10 sm:py-7">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white text-mamoru-ink transition hover:border-mamoru-sky"
            aria-label="Kembali ke Dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Panduan Bermain{childName ? ` untuk ${childName}` : ""}
            </p>
            <h1 className="font-display text-2xl font-bold text-mamoru-ink sm:text-3xl">
              {content.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setVoiceEnabled((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white text-slate-600 transition hover:border-mamoru-sky"
            aria-label={voiceEnabled ? "Matikan suara panduan" : "Nyalakan suara panduan"}
          >
            {voiceEnabled ? (
              <Volume2 className="h-5 w-5 text-mamoru-sky" />
            ) : (
              <VolumeX className="h-5 w-5 text-slate-400" />
            )}
          </button>

          <span className="rounded-2xl bg-sky-50 px-3.5 py-2 font-display text-sm font-bold text-mamoru-sky">
            {step + 1} / {content.steps.length}
          </span>

          <button
            type="button"
            onClick={onStart}
            className="rounded-2xl px-3.5 py-2 font-display text-xs font-bold text-slate-500 transition hover:bg-slate-100 sm:text-sm"
          >
            Lewati
          </button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 py-4 lg:grid-cols-12">
        <div className="flex items-center justify-center lg:col-span-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${mode}-${step}`}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex min-h-[260px] w-full max-w-md items-center justify-center rounded-[36px] border-2 border-sky-100 bg-white p-6 shadow-[0_14px_36px_rgba(14,165,233,0.08)] sm:min-h-[320px]"
            >
              <TutorialStageVisual mode={mode} step={step} />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="lg:col-span-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.title}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24 }}
              className="space-y-4 text-center lg:text-left"
            >
              <span
                className={`inline-block rounded-full bg-slate-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${content.accentText}`}
              >
                Langkah {step + 1}
              </span>
              <h2 className="font-display text-3xl font-bold leading-tight text-mamoru-ink sm:text-4xl">
                {current.title}
              </h2>
              <p className="text-base leading-relaxed font-semibold text-slate-700 sm:text-xl">
                {current.instruction}
              </p>
              <p className="text-sm font-medium text-slate-500">
                {current.caption}
              </p>

              <div className="flex justify-center gap-2 pt-2 lg:justify-start">
                {content.steps.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Ke langkah ${idx + 1}`}
                    onClick={() => setStep(idx)}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === step
                        ? "w-8 bg-mamoru-sky"
                        : "w-2.5 bg-slate-200 hover:bg-slate-300"
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((prev) => Math.max(0, prev - 1))}
          className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 font-display text-sm font-bold text-slate-600 transition hover:border-slate-300 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Sebelumnya</span>
        </button>

        {isLastStep ? (
          <button
            type="button"
            onClick={onStart}
            className={`btn-tactile inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 font-display text-base font-bold ${content.accentBg} ${content.accentShadow}`}
          >
            <Play className="h-5 w-5 fill-current" />
            <span>Mulai Bermain</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep((prev) => prev + 1)}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl bg-mamoru-sky px-7 py-3.5 font-display text-base font-bold text-white shadow-[0_4px_0_#0096C7]"
          >
            <span>Berikutnya</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </footer>
    </div>
  );
}
