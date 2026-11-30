import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronRight,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  Wifi,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  useMutationRecordGameSession,
  useQueryGetChildren,
  useQueryGetSettings,
} from "@/api";
import {
  teajiCafeBg,
  teajiDinoAngry,
  teajiDinoHappy,
  teajiDinoIdle,
  teajiDinoSad,
  teajiDinoWatching,
  teajiDispenser,
  teajiGiraffeAngry,
  teajiGiraffeHappy,
  teajiGiraffeIdle,
  teajiGiraffeSad,
  teajiGiraffeWatching,
  teajiKoalaAngry,
  teajiKoalaHappy,
  teajiKoalaIdle,
  teajiKoalaSad,
  teajiKoalaWatching,
  teajiStopwatch,
  teajiTipJar,
} from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";
import { MascotAvatar } from "../dashboard/components";
import { GameSessionControls } from "./components";

type MascotMood = "idle" | "watching" | "happy" | "sad" | "angry";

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
    id: "dino",
    name: "Dino",
    sprites: {
      idle: teajiDinoIdle,
      watching: teajiDinoWatching,
      happy: teajiDinoHappy,
      sad: teajiDinoSad,
      angry: teajiDinoAngry,
    },
    offsetClass:
      "-mb-2 h-64 w-64 sm:-mb-3 sm:h-84 sm:w-84 lg:h-[380px] lg:w-[380px]",
  },
  {
    id: "koala",
    name: "Koala",
    sprites: {
      idle: teajiKoalaIdle,
      watching: teajiKoalaWatching,
      happy: teajiKoalaHappy,
      sad: teajiKoalaSad,
      angry: teajiKoalaAngry,
    },
    offsetClass:
      "-mb-2 h-64 w-64 sm:-mb-3 sm:h-84 sm:w-84 lg:h-[380px] lg:w-[380px]",
  },
  {
    id: "giraffe",
    name: "Jerapah",
    sprites: {
      idle: teajiGiraffeIdle,
      watching: teajiGiraffeWatching,
      happy: teajiGiraffeHappy,
      sad: teajiGiraffeSad,
      angry: teajiGiraffeAngry,
    },
    offsetClass:
      "-mb-2 h-64 w-64 sm:-mb-3 sm:h-84 sm:w-84 lg:h-[380px] lg:w-[380px]",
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
  const navigate = useNavigate();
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
  const [isPaused, setIsPaused] = useState(false);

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
    if (phase !== "countdown" || isPaused) return;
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
  }, [phase, countdown, soundEnabled, isPaused]);

  useEffect(() => {
    if (!isPlaying || isPaused) return;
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
  }, [isPlaying, isPaused]);

  useEffect(() => {
    if (isPlaying && !isPaused && timeLeft === 0) {
      finishGame(roundScores);
    }
  }, [isPlaying, isPaused, timeLeft, roundScores, finishGame]);

  useEffect(() => {
    if (!isPlaying || !isPouring || isPaused) return;
    const interval = window.setInterval(() => {
      setFillLevel((prev) =>
        Math.min(
          currentRound.maxCapacity,
          prev + currentRound.maxCapacity / 44,
        ),
      );
    }, 40);
    return () => window.clearInterval(interval);
  }, [isPlaying, isPouring, isPaused, currentRound]);

  const handleRelease = useCallback(() => {
    if (!isPlaying || !isPouring || isPaused) return;
    setIsPouring(false);

    const roundedFill = Math.round(fillLevel);
    const earned = calculateTeajiRoundScore(roundedFill, currentRound.target);
    const nextScores = [...roundScores, earned];
    setRoundScores(nextScores);
    setJudgment({
      earned,
      label:
        earned === 10
          ? "Sempurna!"
          : earned >= 8
            ? "Mantap!"
            : earned >= 4
              ? "Yah, Kurang Pas!"
              : "Waduh, Jauh Banget!",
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
    isPaused,
    fillLevel,
    currentRound,
    roundScores,
    roundIndex,
    soundEnabled,
    finishGame,
  ]);

  const handleHardwareEvent = useCallback(
    (event: { action: "PRESS" | "RELEASE" }) => {
      if (!isPlaying || isPaused) return;
      setIsAutoDemo(false);
      if (event.action === "PRESS") {
        setIsPouring(true);
      } else {
        handleRelease();
      }
    },
    [isPlaying, isPaused, handleRelease],
  );

  useEffect(() => {
    if (!isPlaying || !isAutoDemo || isPouring || isPaused || fillLevel > 0) {
      return;
    }
    const startTimer = window.setTimeout(() => {
      setIsPouring(true);
    }, 650);
    return () => window.clearTimeout(startTimer);
  }, [isPlaying, isAutoDemo, isPouring, isPaused, fillLevel, roundIndex]);

  useEffect(() => {
    if (!isPlaying || !isAutoDemo || !isPouring || isPaused) return;
    if (fillLevel >= currentRound.target - 1) {
      handleRelease();
    }
  }, [
    isPlaying,
    isAutoDemo,
    isPouring,
    isPaused,
    fillLevel,
    currentRound,
    handleRelease,
  ]);

  useHardwareButtonEvents(isPlaying && !isPaused, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code === "Space" && !event.repeat && isPlaying && !isPaused) {
        event.preventDefault();
        setIsAutoDemo(false);
        setIsPouring(true);
      }
    }
    function handleKeyUp(event: KeyboardEvent) {
      if (event.code === "Space" && isPlaying && !isPaused) {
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
  }, [isPlaying, isPaused, handleRelease]);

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
      : judgment.earned >= 4
        ? "sad"
        : "angry"
    : isPouring
      ? "watching"
      : "idle";

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#2C1E1A] select-none">
      <img
        src={teajiCafeBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/20" />

      <GameSessionControls
        variant="dark"
        isActiveSession={phase === "playing" || phase === "countdown"}
        canPause={phase === "playing"}
        isPaused={isPaused}
        onPauseChange={(paused) => {
          setIsPaused(paused);
          if (paused) setIsPouring(false);
        }}
        onRestart={handleRestart}
        onConfirmExit={() => navigate("/dashboard")}
        childName={child?.name}
        gameTitle="Teaji Bar"
        scoreLabel={`${totalScore} / 50`}
        timeLeft={timeLeft}
      />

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
            if (!isPlaying || isPaused) return;
            setIsAutoDemo(false);
            setIsPouring(true);
          }}
          onMouseUp={handleRelease}
          onTouchStart={(event) => {
            if (!isPlaying || isPaused) return;
            event.preventDefault();
            setIsAutoDemo(false);
            setIsPouring(true);
          }}
          onTouchEnd={(event) => {
            if (!isPlaying || isPaused) return;
            event.preventDefault();
            handleRelease();
          }}
        >
          {isTutorial && (
            <div className="absolute left-1/2 top-14 z-40 w-[92%] max-w-md -translate-x-1/2">
              <motion.div
                key={tutorialStep}
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="relative rounded-[28px] border-4 border-amber-300 bg-white/95 px-5 py-3 text-center shadow-[0_14px_36px_rgba(0,0,0,0.3)]"
              >
                <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 font-display text-[11px] font-bold text-amber-900">
                  Panduan {tutorialStep + 1} / {TUTORIAL_STEPS.length}
                </span>
                <h2 className="mt-1 font-display text-lg font-bold text-[#4A2C1D] sm:text-xl">
                  {TUTORIAL_STEPS[tutorialStep].title}
                </h2>
                <p className="mt-0.5 text-xs font-semibold leading-relaxed text-slate-600">
                  {TUTORIAL_STEPS[tutorialStep].text}
                </p>
                <div className="mt-2.5 flex items-center justify-center gap-2.5">
                  {tutorialStep < TUTORIAL_STEPS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setTutorialStep((prev) => prev + 1)}
                      className="btn-tactile inline-flex items-center gap-1 rounded-2xl bg-mamoru-sky px-5 py-1.5 font-display text-xs font-bold text-white shadow-[0_3px_0_#0096C7] sm:text-sm"
                    >
                      <span>Lanjut</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startCountdown}
                      className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl bg-mamoru-yellow px-6 py-1.5 font-display text-xs font-bold text-mamoru-ink shadow-[0_3px_0_#D97706] sm:text-sm"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Ayo Mulai!</span>
                    </button>
                  )}
                </div>
                <div className="absolute -bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b-4 border-r-4 border-amber-300 bg-white" />
              </motion.div>
            </div>
          )}

          <div className="relative flex w-full flex-1 items-end justify-between pl-4 pr-0 sm:pl-12">
            <div className="relative z-30 hidden flex-col items-center sm:flex">
              <div className="relative mb-[-6px] flex h-36 w-32 items-center justify-center lg:h-40 lg:w-36">
                <img
                  src={teajiTipJar}
                  alt="Tip Jar"
                  className="h-full w-full object-contain drop-shadow-[0_10px_16px_rgba(0,0,0,0.35)]"
                />
                <div className="pointer-events-none absolute top-[41%] flex flex-col items-center">
                  <span className="flex items-center gap-1 font-display text-lg font-bold leading-none text-[#582F0E]">
                    <Star className="h-4 w-4 fill-mamoru-yellow text-amber-500" />
                    {totalScore}
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-28 rounded-full bg-black/30 blur-[2px]" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`customer-${isTutorial ? "tut" : roundIndex}`}
                initial={{ x: -80, opacity: 0 }}
                animate={{
                  x: mascotMood === "angry" ? [0, -8, 8, -6, 6, 0] : 0,
                  opacity: 1,
                  y: mascotMood === "happy" ? [0, -10, 0] : 0,
                }}
                exit={{ x: -80, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="relative z-20 flex flex-col items-center"
              >
                <div className="relative mb-2 rounded-3xl border-[4px] border-[#4A2C1D] bg-[#FFFDF8] px-5 py-2.5 shadow-xl">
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
                  className={`object-contain object-bottom drop-shadow-[0_10px_18px_rgba(0,0,0,0.45)] ${currentCustomer.offsetClass}`}
                />
              </motion.div>
            </AnimatePresence>

            <div className="relative z-30 flex items-end">
              <div className="relative flex flex-col items-end">
                <div className="relative -mr-4 w-[300px] sm:w-[370px] lg:w-[420px]">
                  <motion.div
                    animate={
                      isPouring ? { y: [0, 1.5, 0] } : { y: 0 }
                    }
                    transition={{
                      repeat: isPouring ? Infinity : 0,
                      duration: 0.25,
                    }}
                    className="relative"
                  >
                    <img
                      src={teajiDispenser}
                      alt="Mesin Keran Teaji"
                      className="w-full object-contain drop-shadow-[0_14px_24px_rgba(45,22,8,0.4)]"
                    />
                    <span
                      className="pointer-events-none absolute right-[20%] top-[13%] font-display text-2xl font-bold tracking-[0.28em] text-[#582F0E] sm:text-3xl"
                      style={{
                        writingMode: "vertical-rl",
                        textOrientation: "upright",
                      }}
                    >
                      TEAJI
                    </span>
                  </motion.div>

                  {isPouring && (
                    <div className="pointer-events-none absolute left-[8.5%] top-[80%] z-10 h-[280px] w-3.5 -translate-x-1/2 rounded-b-full bg-gradient-to-b from-[#FEF3C7] via-[#F59E0B] to-[#D97706] shadow-[0_0_18px_rgba(251,191,36,0.9)]" />
                  )}
                </div>

                <div className="relative -mt-6 flex w-full items-end justify-between pr-4 sm:-mt-8 sm:pr-6">
                  <div className="relative -ml-8 flex flex-col items-center sm:-ml-10">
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
                          className={`relative z-20 overflow-hidden rounded-t-xl border-[5px] border-[#FFF7E0] bg-white/20 shadow-[0_14px_30px_rgba(45,22,8,0.38)] backdrop-blur-[2px] ${currentRound.cupClass}`}
                        >
                          <div className="pointer-events-none absolute inset-y-3 left-2.5 z-30 w-2 rounded-full bg-white/35" />
                          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-2 bg-white/30" />

                          <div
                            className="absolute inset-x-0 z-20 border-t-[4px] border-dashed border-[#4ADE80] shadow-[0_0_8px_rgba(74,222,128,0.95)]"
                            style={{ bottom: `${targetPct}%` }}
                          >
                            <span className="absolute -top-6 right-1.5 rounded-full bg-[#16A34A] px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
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
                        <div className="h-2.5 w-32 rounded-full bg-black/35 blur-[2px]" />
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="hidden flex-col items-center sm:flex">
                    <div
                      className={`relative mb-[-6px] flex h-32 w-32 items-center justify-center lg:h-36 lg:w-36 ${
                        timeLeft <= 8 && isPlaying ? "animate-pulse" : ""
                      }`}
                    >
                      <img
                        src={teajiStopwatch}
                        alt="Stopwatch"
                        className="h-full w-full object-contain drop-shadow-[0_10px_16px_rgba(45,22,8,0.38)]"
                      />
                      <div className="pointer-events-none absolute left-[46%] top-[57%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-white">
                        <span className="font-display text-3xl font-bold leading-none">
                          {timeLeft}
                        </span>
                        <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-300">
                          Detik
                        </span>
                      </div>
                    </div>
                    <div className="mt-0.5 h-2.5 w-24 rounded-full bg-black/35 blur-[2px]" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-30">
            <div className="h-7 border-t-[5px] border-[#F1C48F] bg-gradient-to-b from-[#9E5B2D] via-[#844920] to-[#6B3917] shadow-[0_-6px_18px_rgba(45,22,8,0.35)]" />
            <div
              className="h-16 border-t-[4px] border-[#4A250E] shadow-[0_-4px_20px_rgba(0,0,0,0.4)] sm:h-20"
              style={{
                background:
                  "repeating-linear-gradient(180deg, #633315 0px, #633315 16px, #51280F 16px, #51280F 20px)",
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
