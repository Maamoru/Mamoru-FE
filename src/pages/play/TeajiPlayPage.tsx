import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  Wifi,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import {
  useMutationRecordGameSession,
  useQueryGetChildren,
  useQueryGetSettings,
} from "@/api";
import { dino, giraffe, koalaJump } from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";
import { MascotAvatar } from "../dashboard/components";

type MascotMood = "idle" | "watching" | "happy" | "sad";

interface TeajiSize {
  label: "Small" | "Medium" | "Large" | "Extra Large";
  target: number;
  maxCapacity: number;
  cupClass: string;
}

const TEAJI_SIZES: TeajiSize[] = [
  {
    label: "Small",
    target: 30,
    maxCapacity: 60,
    cupClass: "h-44 w-32 sm:h-52 sm:w-36 rounded-b-[28px]",
  },
  {
    label: "Medium",
    target: 50,
    maxCapacity: 90,
    cupClass: "h-52 w-36 sm:h-60 sm:w-40 rounded-b-[32px]",
  },
  {
    label: "Large",
    target: 100,
    maxCapacity: 140,
    cupClass: "h-56 w-36 sm:h-64 sm:w-42 rounded-b-[32px]",
  },
  {
    label: "Extra Large",
    target: 120,
    maxCapacity: 160,
    cupClass: "h-60 w-40 sm:h-68 sm:w-44 rounded-b-[36px]",
  },
];

interface CustomerProfile {
  id: "giraffe" | "koala" | "dino";
  name: string;
  sprites: Record<MascotMood, string>;
  offsetClass: string;
}

const CUSTOMERS: CustomerProfile[] = [
  {
    id: "giraffe",
    name: "Jerapah",
    sprites: {
      idle: giraffe,
      watching: giraffe,
      happy: giraffe,
      sad: giraffe,
    },
    offsetClass: "-mb-4 h-60 w-60 sm:-mb-5 sm:h-76 sm:w-76 lg:h-84 lg:w-84",
  },
  {
    id: "koala",
    name: "Koala",
    sprites: {
      idle: koalaJump,
      watching: koalaJump,
      happy: koalaJump,
      sad: koalaJump,
    },
    offsetClass: "-mb-5 h-56 w-56 sm:-mb-6 sm:h-72 sm:w-72 lg:h-80 lg:w-80",
  },
  {
    id: "dino",
    name: "Dino",
    sprites: {
      idle: dino,
      watching: dino,
      happy: dino,
      sad: dino,
    },
    offsetClass:
      "-mb-[68px] h-56 w-56 sm:-mb-[88px] sm:h-74 sm:w-74 lg:-mb-[98px] lg:h-82 lg:w-82",
  },
];

const TUTORIAL_STEPS = [
  {
    title: "Maskot Datang Memesan!",
    text: "Lihat pesanan di balon atas maskot. Setiap gelas punya garis hijau targetnya sendiri.",
  },
  {
    title: "Tekan & Tahan untuk Tuang",
    text: "Tahan tombol supaya teh boba mengalir dari keran langsung masuk ke dalam gelas!",
  },
  {
    title: "Lepas Tepat di Garis Hijau",
    text: "Begitu minuman menyentuh garis hijau, langsung lepas tombol biar dapat +10 poin!",
  },
];

const TOTAL_ROUNDS = 5;
const TOTAL_SECONDS = 30;

function generateRounds(): TeajiSize[] {
  return Array.from({ length: TOTAL_ROUNDS }, () => {
    const idx = Math.floor(Math.random() * TEAJI_SIZES.length);
    return TEAJI_SIZES[idx];
  });
}

function calculateTeajiRoundScore(filled: number, target: number): number {
  const diff = Math.abs(Math.round(filled) - target);
  if (diff <= 3) {
    return 10;
  }
  const penalty = Math.min(10, Math.floor(diff / 4));
  return 10 - penalty;
}

function playTone(frequency: number, durationMs = 150) {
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
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.02);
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

export default function TeajiPlayPage() {
  const { childId } = useParams();
  const { data: childrenList = [], isLoading } = useQueryGetChildren();
  const { data: settings } = useQueryGetSettings();
  const recordGameMutation = useMutationRecordGameSession();

  const [selectedChildId, setSelectedChildId] = useState<string | undefined>(
    childId,
  );
  const child =
    childrenList.find((item) => item.id === selectedChildId) ??
    childrenList.find((item) => item.id === childId) ??
    childrenList[0] ??
    null;

  const [phase, setPhase] = useState<
    "session" | "connecting" | "tutorial" | "countdown" | "playing" | "finished"
  >("session");
  const [tutorialStep, setTutorialStep] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [voiceOverride, setVoiceOverride] = useState<boolean | null>(null);
  const [deviceReady, setDeviceReady] = useState(false);

  const [rounds, setRounds] = useState<TeajiSize[]>(() => generateRounds());
  const [roundIndex, setRoundIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [fillLevel, setFillLevel] = useState(0);
  const [isPouring, setIsPouring] = useState(false);
  const [isAutoDemo, setIsAutoDemo] = useState(true);
  const [roundScores, setRoundScores] = useState<number[]>([]);
  const [judgment, setJudgment] = useState<{
    earned: number;
    label: string;
  } | null>(null);

  const startedAtRef = useRef(Date.now());
  const finishedRef = useRef(false);
  const voiceEnabled = voiceOverride ?? settings?.voiceoverEnabled ?? true;
  const soundEnabled = settings?.soundEnabled ?? true;

  const isPlaying = phase === "playing";
  const isTutorial = phase === "tutorial";
  const currentRound = isTutorial ? TEAJI_SIZES[1] : rounds[roundIndex];
  const currentCustomer = isTutorial
    ? CUSTOMERS[0]
    : CUSTOMERS[roundIndex % CUSTOMERS.length];

  const finishGame = useCallback(
    (finalScores: number[]) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setIsPouring(false);
      setPhase("finished");

      if (!child) return;

      const totalScore = finalScores.reduce((sum, s) => sum + s, 0);
      const maxScore = TOTAL_ROUNDS * 10;
      const accuracy = Math.max(
        0,
        Math.min(100, Math.round((totalScore / maxScore) * 100)),
      );
      const durationSeconds = Math.max(
        1,
        Math.min(
          TOTAL_SECONDS,
          Math.round((Date.now() - startedAtRef.current) / 1000),
        ),
      );

      recordGameMutation.mutate({
        childId: child.id,
        gameMode: "TEAJI",
        score: totalScore,
        maxScore,
        accuracy,
        durationSeconds,
        roundsData: finalScores,
      });
    },
    [child, recordGameMutation],
  );

  function startConnecting(skipTutorial = false) {
    setDeviceReady(false);
    setPhase("connecting");
    window.setTimeout(() => {
      setDeviceReady(true);
      window.setTimeout(() => {
        if (skipTutorial) {
          setCountdown(3);
          setPhase("countdown");
        } else {
          setTutorialStep(0);
          setFillLevel(0);
          setPhase("tutorial");
        }
      }, 650);
    }, 900);
  }

  function startCountdown() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPouring(false);
    setFillLevel(0);
    setCountdown(3);
    setPhase("countdown");
  }

  function handleRestart() {
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    setRounds(generateRounds());
    setRoundIndex(0);
    setTimeLeft(TOTAL_SECONDS);
    setFillLevel(0);
    setIsPouring(false);
    setRoundScores([]);
    setJudgment(null);
    setCountdown(3);
    setPhase("countdown");
  }

  useEffect(() => {
    if (phase !== "tutorial") return;
    if (voiceEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(
        `${TUTORIAL_STEPS[tutorialStep].title}. ${TUTORIAL_STEPS[tutorialStep].text}`,
      );
      u.lang = "id-ID";
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    }

    if (tutorialStep === 0) {
      setIsPouring(false);
      setFillLevel(0);
    } else if (tutorialStep === 1) {
      setFillLevel(0);
      setIsPouring(true);
      const t = window.setInterval(() => {
        setFillLevel((prev) => (prev >= 48 ? 10 : prev + 3));
      }, 70);
      return () => {
        window.clearInterval(t);
        setIsPouring(false);
      };
    } else if (tutorialStep === 2) {
      setIsPouring(false);
      setFillLevel(50);
    }

    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [phase, tutorialStep, voiceEnabled]);

  useEffect(() => {
    if (phase !== "countdown") return;
    if (soundEnabled) {
      playTone(countdown === 1 ? 784 : 587, 150);
    }
    const timer = window.setTimeout(() => {
      if (countdown <= 1) {
        if (soundEnabled) {
          playTone(1046, 260);
        }
        finishedRef.current = false;
        startedAtRef.current = Date.now();
        setFillLevel(0);
        setIsPouring(false);
        setPhase("playing");
      } else {
        setCountdown((prev) => prev - 1);
      }
    }, 850);
    return () => window.clearTimeout(timer);
  }, [phase, countdown, soundEnabled]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying && timeLeft === 0) {
      finishGame(roundScores);
    }
  }, [isPlaying, timeLeft, roundScores, finishGame]);

  useEffect(() => {
    if (!isPlaying || !isPouring) return;
    const interval = window.setInterval(() => {
      setFillLevel((prev) =>
        Math.min(
          currentRound.maxCapacity,
          prev + currentRound.maxCapacity / 44,
        ),
      );
    }, 40);
    return () => window.clearInterval(interval);
  }, [isPlaying, isPouring, currentRound]);

  const handleRelease = useCallback(() => {
    if (!isPlaying || !isPouring) return;
    setIsPouring(false);

    const roundedFill = Math.round(fillLevel);
    const earned = calculateTeajiRoundScore(roundedFill, currentRound.target);
    const nextScores = [...roundScores, earned];
    setRoundScores(nextScores);
    setJudgment({
      earned,
      label: earned === 10 ? "Sempurna!" : earned >= 7 ? "Mantap!" : "Hampir!",
    });

    if (soundEnabled) {
      playTone(earned >= 8 ? 880 : 440, 180);
    }

    if (roundIndex + 1 >= TOTAL_ROUNDS) {
      window.setTimeout(() => finishGame(nextScores), 700);
    } else {
      window.setTimeout(() => {
        setRoundIndex((prev) => prev + 1);
        setFillLevel(0);
        setJudgment(null);
      }, 850);
    }
  }, [
    isPlaying,
    isPouring,
    fillLevel,
    currentRound,
    roundScores,
    roundIndex,
    soundEnabled,
    finishGame,
  ]);

  const handleHardwareEvent = useCallback(
    (event: { action: "PRESS" | "RELEASE" }) => {
      if (!isPlaying) return;
      setIsAutoDemo(false);
      if (event.action === "PRESS") {
        setIsPouring(true);
      } else {
        handleRelease();
      }
    },
    [isPlaying, handleRelease],
  );

  useEffect(() => {
    if (!isPlaying || !isAutoDemo || isPouring || fillLevel > 0) {
      return;
    }
    const startTimer = window.setTimeout(() => {
      setIsPouring(true);
    }, 650);
    return () => window.clearTimeout(startTimer);
  }, [isPlaying, isAutoDemo, isPouring, fillLevel, roundIndex]);

  useEffect(() => {
    if (!isPlaying || !isAutoDemo || !isPouring) return;
    if (fillLevel >= currentRound.target - 1) {
      handleRelease();
    }
  }, [isPlaying, isAutoDemo, isPouring, fillLevel, currentRound, handleRelease]);

  useHardwareButtonEvents(isPlaying, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code === "Space" && !event.repeat && isPlaying) {
        event.preventDefault();
        setIsAutoDemo(false);
        setIsPouring(true);
      }
    }
    function handleKeyUp(event: KeyboardEvent) {
      if (event.code === "Space" && isPlaying) {
        event.preventDefault();
        handleRelease();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [isPlaying, handleRelease]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const totalScore = roundScores.reduce((sum, s) => sum + s, 0);
  const fillPct = Math.min(
    100,
    Math.round((fillLevel / currentRound.maxCapacity) * 100),
  );
  const targetPct = Math.round(
    (currentRound.target / currentRound.maxCapacity) * 100,
  );
  const mascotMood: MascotMood = judgment
    ? judgment.earned >= 8
      ? "happy"
      : "sad"
    : isPouring
      ? "watching"
      : "idle";

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#2C1E1A] select-none">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 46% 35%, #5C3D2E 0%, #3B261E 54%, #231511 100%)",
        }}
      />

      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[76%] opacity-15"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, #FDE68A 0px, #FDE68A 2px, transparent 2px, transparent 72px)",
        }}
      />

      <div className="pointer-events-none absolute left-[10%] top-[24%] z-10 hidden w-56 sm:block">
        <div className="flex items-end justify-around px-3">
          <div className="h-12 w-7 rounded-t-lg border-2 border-[#451A03] bg-[#F59E0B]/80" />
          <div className="h-14 w-8 rounded-t-xl border-2 border-[#451A03] bg-[#10B981]/75" />
          <div className="h-11 w-7 rounded-t-lg border-2 border-[#451A03] bg-[#EF4444]/75" />
          <div className="h-13 w-8 rounded-t-xl border-2 border-[#451A03] bg-[#38BDF8]/75" />
        </div>
        <div className="h-3 w-full rounded-full border-2 border-[#451A03] bg-[#9A5B2C] shadow-md" />
      </div>

      <div className="pointer-events-none absolute left-1/4 top-0 z-10 flex flex-col items-center">
        <div className="h-12 w-1 bg-[#1B110E]" />
        <div className="h-7 w-16 rounded-t-full border-b-4 border-amber-300 bg-[#B45309] shadow-[0_14px_48px_rgba(253,224,71,0.5)]" />
      </div>
      <div className="pointer-events-none absolute right-[30%] top-0 z-10 hidden flex-col items-center sm:flex">
        <div className="h-10 w-1 bg-[#1B110E]" />
        <div className="h-7 w-16 rounded-t-full border-b-4 border-amber-300 bg-[#B45309] shadow-[0_14px_48px_rgba(253,224,71,0.5)]" />
      </div>

      <Link
        to="/dashboard"
        aria-label="Kembali ke Dashboard"
        className="absolute left-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-amber-200/35 bg-[#3A251E]/90 text-amber-100 shadow-md transition hover:bg-[#593A2E]"
      >
        <ArrowLeft className="h-5 w-5" />
      </Link>

      {(isPlaying || isTutorial) && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-amber-300/30 bg-[#1F1410]/70 px-4 py-1.5 backdrop-blur-xs">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => (
            <span
              key={idx}
              className={`h-3.5 w-3.5 rounded-full border-2 border-amber-100/70 transition ${
                idx < roundScores.length
                  ? "bg-mamoru-grass"
                  : idx === roundIndex
                    ? "scale-125 bg-mamoru-yellow"
                    : "bg-white/15"
              }`}
            />
          ))}
        </div>
      )}

      {isTutorial && (
        <div className="absolute right-4 top-4 z-50 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVoiceOverride(!voiceEnabled)}
            aria-label={voiceEnabled ? "Matikan suara" : "Nyalakan suara"}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-amber-200/40 bg-[#3A251E]/90 text-amber-200 shadow-md"
          >
            {voiceEnabled ? (
              <Volume2 className="h-5 w-5" />
            ) : (
              <VolumeX className="h-5 w-5 text-amber-200/50" />
            )}
          </button>
          <button
            type="button"
            onClick={startCountdown}
            className="rounded-2xl border-2 border-amber-200/40 bg-[#3A251E]/90 px-4 py-2 font-display text-xs font-bold text-amber-100 shadow-md hover:bg-[#593A2E]"
          >
            Lewati
          </button>
        </div>
      )}

      {phase === "session" && (
        <div className="relative z-40 flex flex-1 items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-xl rounded-[36px] border-4 border-[#8D5524] bg-[#FFFDF8] p-6 text-center shadow-2xl sm:p-8">
            <span className="inline-block rounded-full bg-amber-100 px-4 py-1 font-display text-xs font-bold text-amber-900">
              Cek Sesi · Teaji Bar
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-[#4A2C1D]">
              Siapa yang Akan Bermain?
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Pilih profil anak agar bintang dan riwayat bermain tercatat tepat.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {childrenList.map((item) => {
                const isSelected = item.id === child?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedChildId(item.id)}
                    className={`flex items-center justify-between rounded-3xl border-2 p-3.5 text-left transition ${
                      isSelected
                        ? "border-mamoru-yellow bg-amber-50 shadow-xs"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <MascotAvatar mascot={item.mascot} className="h-12 w-12" />
                      <div>
                        <p className="font-display text-base font-bold text-mamoru-ink">
                          {item.name}
                        </p>
                        <p className="text-xs font-semibold text-slate-500">
                          {item.age} Tahun · ★ {item.starsWeek}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mamoru-yellow text-mamoru-ink">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => startConnecting(false)}
                className="btn-tactile flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-yellow py-3.5 font-display text-base font-bold text-mamoru-ink shadow-[0_5px_0_#D97706]"
              >
                <span>Lanjut ke Panduan</span>
                <ChevronRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => startConnecting(true)}
                className="rounded-2xl border-2 border-slate-200 bg-white px-5 py-3.5 font-display text-sm font-bold text-slate-600 transition hover:border-slate-300"
              >
                Langsung Main
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === "connecting" && (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-sm rounded-[36px] border-4 border-[#8D5524] bg-[#FFFDF8] p-8 text-center shadow-2xl">
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full transition ${
                deviceReady
                  ? "bg-emerald-100 text-mamoru-grass"
                  : "animate-pulse bg-amber-100 text-amber-600"
              }`}
            >
              {deviceReady ? (
                <Check className="h-9 w-9" />
              ) : (
                <Wifi className="h-8 w-8" />
              )}
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-[#4A2C1D]">
              {deviceReady
                ? "Perangkat Siap!"
                : "Menghubungkan Perangkat..."}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {deviceReady
                ? `Halo ${child?.name ?? "Juara"}, yuk masuk ke Bar Teaji!`
                : "Menyiapkan koneksi tombol interaktif Mamoru."}
            </p>
          </div>
        </div>
      )}

      {phase === "countdown" && (
        <div className="relative z-40 flex flex-1 flex-col items-center justify-center p-6 text-center">
          <motion.div
            key={countdown}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="flex h-40 w-40 items-center justify-center rounded-full border-8 border-white bg-mamoru-yellow font-display text-7xl font-bold text-mamoru-ink shadow-2xl"
          >
            {countdown}
          </motion.div>
          <p className="mt-5 rounded-full bg-[#FFFDF8] px-6 py-2 font-display text-xl font-bold text-[#4A2C1D] shadow-lg">
            Siap-siap, {child?.name ?? "Juara"}!
          </p>
        </div>
      )}

      {phase === "finished" && (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-[36px] border-4 border-[#8D5524] bg-[#FFFDF8] p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-500">
              <Star className="h-9 w-9 fill-current" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold text-[#4A2C1D]">
              Shift Bar Teaji Selesai!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {child ? `${child.name} melayani` : "Kamu melayani"}{" "}
              <strong>{roundScores.length} pelanggan</strong> dengan total skor{" "}
              <strong>{totalScore} / 50</strong>.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-yellow px-6 py-3 font-display text-sm font-bold text-mamoru-ink shadow-[0_4px_0_#D97706]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Main Lagi</span>
              </button>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center rounded-2xl bg-slate-100 px-6 py-3 font-display text-sm font-bold text-slate-700"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      )}

      {(isPlaying || isTutorial) && (
        <div
          className="relative z-20 flex flex-1 flex-col justify-end"
          onMouseDown={() => {
            if (!isPlaying) return;
            setIsAutoDemo(false);
            setIsPouring(true);
          }}
          onMouseUp={handleRelease}
          onTouchStart={(event) => {
            if (!isPlaying) return;
            event.preventDefault();
            setIsAutoDemo(false);
            setIsPouring(true);
          }}
          onTouchEnd={(event) => {
            if (!isPlaying) return;
            event.preventDefault();
            handleRelease();
          }}
        >
          {isTutorial && (
            <div className="absolute left-1/2 top-16 z-40 w-[92%] max-w-lg -translate-x-1/2">
              <motion.div
                key={tutorialStep}
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="relative rounded-[32px] border-4 border-amber-300 bg-white/95 px-6 py-4 text-center shadow-[0_14px_36px_rgba(0,0,0,0.35)]"
              >
                <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 font-display text-[11px] font-bold text-amber-900">
                  Panduan {tutorialStep + 1} / {TUTORIAL_STEPS.length}
                </span>
                <h2 className="mt-1.5 font-display text-xl font-bold text-[#4A2C1D] sm:text-2xl">
                  {TUTORIAL_STEPS[tutorialStep].title}
                </h2>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-600 sm:text-sm">
                  {TUTORIAL_STEPS[tutorialStep].text}
                </p>
                <div className="mt-3 flex items-center justify-center gap-2.5">
                  {tutorialStep < TUTORIAL_STEPS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setTutorialStep((prev) => prev + 1)}
                      className="btn-tactile inline-flex items-center gap-1 rounded-2xl bg-mamoru-sky px-5 py-2 font-display text-xs font-bold text-white shadow-[0_3px_0_#0096C7] sm:text-sm"
                    >
                      <span>Lanjut</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startCountdown}
                      className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl bg-mamoru-yellow px-6 py-2 font-display text-xs font-bold text-mamoru-ink shadow-[0_3px_0_#D97706] sm:text-sm"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Ayo Mulai!</span>
                    </button>
                  )}
                </div>
                <div className="absolute -bottom-3 left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-b-4 border-r-4 border-amber-300 bg-white" />
              </motion.div>
            </div>
          )}

          <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-end justify-between pl-4 pr-0 sm:pl-10">
            <div className="relative z-30 hidden flex-col items-center sm:flex">
              <div className="relative mb-[-2px] flex h-28 w-24 flex-col items-center justify-center rounded-b-[22px] rounded-t-[16px] border-[4px] border-[#3B2314] bg-[#FEF3C7]/20 shadow-[0_10px_24px_rgba(0,0,0,0.45)] backdrop-blur-xs">
                <div className="absolute -top-5 left-4 flex h-8 w-8 -rotate-12 items-center justify-center rounded-lg border-[3px] border-[#3B2314] bg-mamoru-yellow shadow-xs">
                  <Star className="h-4 w-4 fill-amber-600 text-amber-700" />
                </div>
                <div className="absolute -top-3 h-3.5 w-18 rounded-md border-[3px] border-[#3B2314] bg-[#D97706]" />
                <div className="mt-1 flex items-center gap-1 rounded-xl border-2 border-[#582F0E]/30 bg-[#FFFDF8] px-3 py-1 shadow-xs">
                  <Star className="h-4 w-4 fill-mamoru-yellow text-amber-500" />
                  <span className="font-display text-lg font-bold text-[#4A2C1D]">
                    {totalScore}
                  </span>
                </div>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-amber-100/90">
                  Tip Jar
                </span>
              </div>
              <div className="h-2.5 w-24 rounded-full bg-black/35 blur-[2px]" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`customer-${isTutorial ? "tut" : roundIndex}`}
                initial={{ x: -80, opacity: 0 }}
                animate={{
                  x: mascotMood === "watching" ? 10 : 0,
                  opacity: 1,
                  y:
                    mascotMood === "happy"
                      ? [0, -14, 0]
                      : mascotMood === "watching"
                        ? -4
                        : 0,
                  rotate:
                    mascotMood === "watching"
                      ? 3
                      : mascotMood === "sad"
                        ? -4
                        : 0,
                }}
                exit={{ x: -80, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="relative z-20 flex flex-col items-center"
              >
                <div className="relative mb-1 rounded-3xl border-[4px] border-[#4A2C1D] bg-[#FFFDF8] px-5 py-2.5 shadow-xl">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                    {judgment
                      ? judgment.label
                      : mascotMood === "watching"
                        ? `${currentCustomer.name} memperhatikan...`
                        : `${currentCustomer.name} pesan`}
                  </p>
                  <p className="font-display text-xl font-bold text-[#3A251E] sm:text-2xl">
                    {judgment ? (
                      <span
                        className={
                          judgment.earned >= 8
                            ? "text-mamoru-grass"
                            : "text-amber-600"
                        }
                      >
                        +{judgment.earned} Poin!
                      </span>
                    ) : (
                      <>
                        {currentRound.label} ·{" "}
                        <span className="text-mamoru-grass">
                          {currentRound.target}
                        </span>
                      </>
                    )}
                  </p>
                  <div className="absolute -bottom-2.5 left-10 h-4 w-4 rotate-45 border-b-[4px] border-r-[4px] border-[#4A2C1D] bg-[#FFFDF8]" />
                </div>

                <img
                  src={currentCustomer.sprites[mascotMood]}
                  alt={`${currentCustomer.name} ${mascotMood}`}
                  className={`object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.5)] ${currentCustomer.offsetClass}`}
                />
              </motion.div>
            </AnimatePresence>

            <div className="relative z-30 flex items-end gap-2 sm:gap-4">
              <div className="relative flex flex-col items-center">
                <div className="relative z-30 flex items-center">
                  <div
                    className={`flex h-6 w-20 origin-right items-center justify-between rounded-l-xl rounded-r-md border-[3px] border-[#3B2314] bg-gradient-to-b from-[#FDE68A] via-[#D97706] to-[#92400E] px-2 shadow-lg transition-transform duration-150 sm:h-7 sm:w-28 ${
                      isPouring ? "-rotate-[26deg]" : "rotate-0"
                    }`}
                  >
                    <span className="h-full w-1 bg-[#451A03]/40" />
                    <span className="h-full w-1 bg-[#451A03]/40" />
                    <span className="h-full w-1 bg-[#451A03]/40" />
                  </div>

                  <div className="relative flex flex-col items-center">
                    <div className="flex items-center">
                      <div className="h-3 w-4 rounded-l-full border-2 border-[#3B2314] bg-[#FBBF24]" />
                      <div className="h-4 w-5 rounded-t-md border-2 border-[#3B2314] bg-[#D97706]" />
                      <div className="h-3 w-4 rounded-r-full border-2 border-[#3B2314] bg-[#FBBF24]" />
                    </div>
                    <div className="h-11 w-11 rounded-xl border-[4px] border-[#3B2314] bg-gradient-to-b from-[#F59E0B] to-[#B45309] shadow-lg" />
                    <div className="h-6 w-5 rounded-b-lg border-x-[3px] border-b-[3px] border-[#3B2314] bg-[#92400E]" />
                  </div>

                  <div className="h-7 w-14 border-y-[4px] border-[#3B2314] bg-gradient-to-b from-[#F59E0B] to-[#B45309] sm:w-20" />
                  <div className="h-14 w-5 rounded-l-full border-y-[4px] border-l-[4px] border-[#3B2314] bg-[#D97706]" />
                </div>

                <div className="relative flex flex-col items-center pr-14 sm:pr-20">
                  <div className="pointer-events-none relative -mt-1 flex h-14 w-full justify-center sm:h-16">
                    {isPouring && (
                      <div className="h-[calc(100%+210px)] w-3.5 bg-gradient-to-b from-[#FEF3C7] via-[#F59E0B] to-[#D97706] shadow-[0_0_18px_rgba(251,191,36,0.85)]" />
                    )}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`cup-${isTutorial ? "tut" : roundIndex}`}
                      initial={{ x: 60, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: -60, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col items-center"
                    >
                      <div
                        className={`relative z-20 overflow-hidden rounded-t-xl border-[5px] border-[#FDE68A]/90 bg-white/15 shadow-[0_14px_30px_rgba(0,0,0,0.45)] backdrop-blur-[2px] ${currentRound.cupClass}`}
                      >
                        <div className="pointer-events-none absolute inset-y-3 left-2.5 z-30 w-2 rounded-full bg-white/25" />

                        <div
                          className="absolute inset-x-0 z-20 border-t-[4px] border-dashed border-[#80ED99] shadow-[0_0_8px_rgba(128,237,153,0.9)]"
                          style={{ bottom: `${targetPct}%` }}
                        >
                          <span className="absolute -top-6 right-1.5 rounded-full bg-[#22C55E] px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                            {currentRound.target}
                          </span>
                        </div>

                        <div
                          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#78350F] via-[#D97706] to-[#FBBF24] transition-all duration-75"
                          style={{ height: `${fillPct}%` }}
                        >
                          <div className="h-4 w-full rounded-b-md bg-gradient-to-b from-[#FFFBEB] to-[#FEF3C7]/90" />
                          <div className="absolute inset-x-3 bottom-2 flex justify-around">
                            <span className="h-3.5 w-3.5 rounded-full bg-[#29150E]" />
                            <span className="h-3.5 w-3.5 rounded-full bg-[#29150E]" />
                            <span className="h-3.5 w-3.5 rounded-full bg-[#29150E]" />
                            <span className="h-3.5 w-3.5 rounded-full bg-[#29150E]" />
                          </div>
                        </div>

                        <div className="relative z-10 flex h-full items-center justify-center">
                          <span className="rounded-xl bg-[#241612]/75 px-2.5 py-0.5 font-display text-2xl font-bold text-white">
                            {Math.round(fillLevel)}
                          </span>
                        </div>
                      </div>
                      <div className="h-2.5 w-32 rounded-full bg-black/40 blur-[2px]" />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              <div className="relative hidden flex-col items-end sm:flex">
                <div className="relative mb-6 flex flex-col items-end">
                  <div className="flex h-60 w-20 flex-col items-center justify-center rounded-l-3xl border-y-[4px] border-l-[4px] border-[#3B2314] bg-gradient-to-b from-[#FEF3C7] via-[#FDE68A] to-[#F59E0B] shadow-2xl">
                    <span
                      className="font-display text-2xl font-bold tracking-[0.26em] text-[#4A2C1D]"
                      style={{
                        writingMode: "vertical-rl",
                        textOrientation: "upright",
                      }}
                    >
                      TEAJI
                    </span>
                  </div>
                  <div className="mr-4 h-7 w-7 rounded-bl-2xl border-b-[5px] border-l-[5px] border-[#3B2314] bg-[#B45309]" />
                </div>

                <div className="mr-4 flex flex-col items-center">
                  <div
                    className={`relative flex h-26 w-26 flex-col items-center justify-center rounded-full border-[5px] border-[#3B2314] bg-[#1F1410] text-white shadow-2xl ring-4 ring-[#FDE68A]/80 ${
                      timeLeft <= 8 && isPlaying ? "animate-pulse" : ""
                    }`}
                  >
                    <div className="absolute -top-4 h-3.5 w-8 rounded-t-md border-2 border-[#3B2314] bg-[#F59E0B]" />
                    <div className="absolute -right-2.5 top-2 h-3.5 w-3.5 rotate-45 rounded-xs border-2 border-[#3B2314] bg-[#D97706]" />
                    <span className="font-display text-3xl font-bold leading-none">
                      {timeLeft}
                    </span>
                    <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-300">
                      Detik
                    </span>
                  </div>
                  <div className="mt-0.5 h-2.5 w-22 rounded-full bg-black/40 blur-[2px]" />
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-30">
            <div className="h-7 border-t-[4px] border-[#4A2C1D] bg-gradient-to-b from-[#D49B6A] via-[#BA7F4E] to-[#9E6537]" />
            <div
              className="h-16 border-t-[4px] border-[#3B2314] shadow-[0_-8px_24px_rgba(0,0,0,0.5)] sm:h-20"
              style={{
                background:
                  "repeating-linear-gradient(180deg, #8A4F24 0px, #8A4F24 14px, #723E19 14px, #723E19 18px)",
              }}
            >
              <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-6 sm:hidden">
                <span className="rounded-xl bg-[#241612]/70 px-3 py-1 font-display text-sm font-bold text-amber-200">
                  ★ {totalScore} / 50
                </span>
                <span className="rounded-xl bg-[#241612]/70 px-3 py-1 font-display text-sm font-bold text-white">
                  {timeLeft}s
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
