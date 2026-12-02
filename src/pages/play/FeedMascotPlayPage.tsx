import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronRight,
  Clock,
  Play,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  useMutationRecordGameSession,
  useQueryGetChildren,
  useQueryGetDeviceReadiness,
  useQueryGetSettings,
} from "@/api";
import { IS_PRODUCTION_MODE } from "@/config";
import {
  feedDinoEating,
  feedDinoHungry,
  feedDinoIdle,
  feedDinerBg,
  feedGiraffeEating,
  feedGiraffeHungry,
  feedGiraffeIdle,
  feedKoalaEating,
  feedKoalaHungry,
  feedKoalaIdle,
  feedPlate,
  teajiDinoAngry,
  teajiGiraffeAngry,
  teajiKoalaAngry,
} from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";
import type { MascotType } from "@/types";
import { playSfx, playVoiceover, stopVoiceover } from "@/utils/sound";
import { MascotAvatar } from "../dashboard/components";
import { FOOD_BUTTONS } from "../dashboard/config";
import { GameSessionControls } from "./components";

type FoodId = (typeof FOOD_BUTTONS)[number]["id"];
type DinerMood = "idle" | "hungry" | "eating" | "angry";

interface FeedRequest {
  mascot: MascotType;
  food: FoodId;
}

const VALID_FOODS: Record<MascotType, FoodId[]> = {
  GIRAFFE: ["LEAF", "BANANA", "WATER"],
  DINO: ["MEAT", "WATER"],
  KOALA: ["LEAF", "BANANA", "WATER"],
};

const DINING_SEATS: MascotType[] = ["GIRAFFE", "DINO", "KOALA"];

const MASCOT_SPRITES: Record<MascotType, Record<DinerMood, string>> = {
  GIRAFFE: {
    idle: feedGiraffeIdle,
    hungry: feedGiraffeHungry,
    eating: feedGiraffeEating,
    angry: teajiGiraffeAngry,
  },
  DINO: {
    idle: feedDinoIdle,
    hungry: feedDinoHungry,
    eating: feedDinoEating,
    angry: teajiDinoAngry,
  },
  KOALA: {
    idle: feedKoalaIdle,
    hungry: feedKoalaHungry,
    eating: feedKoalaEating,
    angry: teajiKoalaAngry,
  },
};

const MASCOT_NAMES: Record<MascotType, string> = {
  GIRAFFE: "Jerapah",
  DINO: "Dino",
  KOALA: "Koala",
};

const COLOR_BADGE_MAP: Record<FoodId, { label: string; badgeClass: string }> = {
  MEAT: {
    label: "Tombol Merah",
    badgeClass: "bg-rose-100 text-rose-700 border-rose-300",
  },
  WATER: {
    label: "Tombol Biru",
    badgeClass: "bg-sky-100 text-sky-700 border-sky-300",
  },
  BANANA: {
    label: "Tombol Kuning",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
  },
  LEAF: {
    label: "Tombol Hijau",
    badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-300",
  },
};

const TOTAL_ROUNDS = 3;
const REQUESTS_PER_ROUND = 5;
const SECONDS_PER_ROUND = 20;

const TUTORIAL_REQUEST: FeedRequest = {
  mascot: "DINO",
  food: "MEAT",
};

const TUTORIAL_STEPS = [
  {
    title: "Lihat Siapa yang Buka Mulut!",
    text: "Ketiga maskot duduk di meja makan. Dino lagi lapar pegang sendok-garpu dan minta Daging (Tombol Merah)!",
  },
  {
    title: "Tekan Tombol Warna yang Sama",
    text: "Tekan Tombol Merah di perangkat atau meja makan untuk menyajikan Daging ke piring Dino!",
  },
  {
    title: "Suapi Tepat Sebelum Waktu Habis!",
    text: "Jika benar, makanan langsung mendarat di piring dan dapat +4 poin! Kalau salah, maskot ngambek dan -4 poin.",
  },
];

function generateRoundRequests(): FeedRequest[] {
  return Array.from({ length: REQUESTS_PER_ROUND }, () => {
    const mascot =
      DINING_SEATS[Math.floor(Math.random() * DINING_SEATS.length)];
    const foods = VALID_FOODS[mascot];
    const food = foods[Math.floor(Math.random() * foods.length)];
    return { mascot, food };
  });
}

export default function FeedMascotPlayPage() {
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

  const [roundNumber, setRoundNumber] = useState(1);
  const [requests, setRequests] = useState<FeedRequest[]>(() =>
    generateRoundRequests(),
  );
  const [requestIndex, setRequestIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_ROUND);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [reaction, setReaction] = useState<{
    mascot: MascotType;
    kind: "eating" | "angry";
    servedFood?: FoodId;
    text: string;
  } | null>(null);
  const [isAutoDemo, setIsAutoDemo] = useState(!IS_PRODUCTION_MODE);
  const pendingSkipTutorialRef = useRef(false);
  const { data: deviceReadiness } = useQueryGetDeviceReadiness({
    enabled: IS_PRODUCTION_MODE && phase === "connecting",
    refetchInterval: 2000,
  });
  const [demoWrongDone, setDemoWrongDone] = useState(false);

  const startedAtRef = useRef(Date.now());
  const finishedRef = useRef(false);
  const voiceEnabled = voiceOverride ?? settings?.voiceoverEnabled ?? true;
  const soundEnabled = settings?.soundEnabled ?? true;

  const isPlaying = phase === "playing";
  const isTutorial = phase === "tutorial";
  const currentRequest = isTutorial
    ? TUTORIAL_REQUEST
    : requests[requestIndex];

  const finishGame = useCallback(
    (finalScore: number, totalCorrect: number, totalAttempts: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setPhase("finished");
      playSfx("victory", soundEnabled);

      if (!child) return;

      const accuracy =
        totalAttempts > 0
          ? Math.round((totalCorrect / totalAttempts) * 100)
          : 0;
      const durationSeconds = Math.max(
        1,
        Math.round((Date.now() - startedAtRef.current) / 1000),
      );

      recordGameMutation.mutate({
        childId: child.id,
        gameMode: "FEED_MASCOT",
        score: Math.max(0, finalScore),
        maxScore: TOTAL_ROUNDS * REQUESTS_PER_ROUND * 4,
        accuracy,
        durationSeconds,
      });
    },
    [child, recordGameMutation, soundEnabled],
  );

  function startConnecting(skipTutorial = false) {
    pendingSkipTutorialRef.current = skipTutorial;
    setDeviceReady(false);
    setPhase("connecting");

    if (IS_PRODUCTION_MODE) {
      return;
    }

    window.setTimeout(() => {
      setDeviceReady(true);
      window.setTimeout(() => {
        if (skipTutorial) {
          setCountdown(3);
          setPhase("countdown");
        } else {
          setTutorialStep(0);
          setReaction(null);
          setPhase("tutorial");
        }
      }, 650);
    }, 900);
  }

  useEffect(() => {
    if (!IS_PRODUCTION_MODE || phase !== "connecting") return;
    const controllerReady =
      Boolean(deviceReadiness?.hardwareOnline) ||
      deviceReadiness?.devices.some(
        (d) => d.key === "GAME_1_2_BUTTONS" && d.status === "READY",
      );
    if (!controllerReady) return;

    setDeviceReady(true);
    const timer = window.setTimeout(() => {
      if (pendingSkipTutorialRef.current) {
        setCountdown(3);
        setPhase("countdown");
      } else {
        setTutorialStep(0);
        setReaction(null);
        setPhase("tutorial");
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [phase, deviceReadiness]);

  function startCountdown() {
    stopVoiceover();
    setReaction(null);
    setCountdown(3);
    setPhase("countdown");
  }

  function handleRestart() {
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    setRoundNumber(1);
    setRequests(generateRoundRequests());
    setRequestIndex(0);
    setTimeLeft(SECONDS_PER_ROUND);
    setScore(0);
    setCorrectCount(0);
    setAttemptCount(0);
    setReaction(null);
    setDemoWrongDone(false);
    setCountdown(3);
    setPhase("countdown");
  }

  useEffect(() => {
    if (phase !== "tutorial") return;
    const voKeys = ["feed-1", "feed-2", "feed-3"] as const;
    playVoiceover(voKeys[tutorialStep], voiceEnabled);

    if (tutorialStep === 2) {
      setReaction({
        mascot: "DINO",
        kind: "eating",
        servedFood: "MEAT",
        text: "Yummy! +4 Poin",
      });
    } else {
      setReaction(null);
    }

    return () => {
      stopVoiceover();
    };
  }, [phase, tutorialStep, voiceEnabled]);

  useEffect(() => {
    if (phase !== "countdown" || isPaused) return;
    playSfx("countdown", soundEnabled);
    const timer = window.setTimeout(() => {
      if (countdown <= 1) {
        playSfx("start", soundEnabled);
        finishedRef.current = false;
        startedAtRef.current = Date.now();
        setReaction(null);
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
      finishGame(score, correctCount, attemptCount);
    }
  }, [
    isPlaying,
    isPaused,
    timeLeft,
    score,
    correctCount,
    attemptCount,
    finishGame,
  ]);

  const handleSelectFood = useCallback(
    (foodId: FoodId) => {
      if (!isPlaying || isPaused || reaction) return;

      const nextAttempts = attemptCount + 1;
      setAttemptCount(nextAttempts);

      if (foodId === currentRequest.food) {
        const nextScore = score + 4;
        const nextCorrect = correctCount + 1;
        setScore(nextScore);
        setCorrectCount(nextCorrect);
        setReaction({
          mascot: currentRequest.mascot,
          kind: "eating",
          servedFood: foodId,
          text: "Yummy! +4 Poin",
        });

        const foodSfxMap: Record<
          FoodId,
          "eat-meat" | "eat-water" | "eat-banana" | "eat-leaf"
        > = {
          MEAT: "eat-meat",
          WATER: "eat-water",
          BANANA: "eat-banana",
          LEAF: "eat-leaf",
        };
        playSfx(foodSfxMap[foodId], soundEnabled, 0.85);

        if (requestIndex + 1 >= REQUESTS_PER_ROUND) {
          if (roundNumber >= TOTAL_ROUNDS) {
            window.setTimeout(
              () => finishGame(nextScore, nextCorrect, nextAttempts),
              680,
            );
          } else {
            window.setTimeout(() => {
              setRoundNumber((prev) => prev + 1);
              setRequests(generateRoundRequests());
              setRequestIndex(0);
              setTimeLeft((prev) => prev + SECONDS_PER_ROUND);
              setReaction(null);
            }, 780);
          }
        } else {
          window.setTimeout(() => {
            setRequestIndex((prev) => prev + 1);
            setReaction(null);
          }, 680);
        }
      } else {
        setScore((prev) => prev - 4);
        setReaction({
          mascot: currentRequest.mascot,
          kind: "angry",
          text: "Bukan itu! -4",
        });
        playSfx("wrong", soundEnabled);
        window.setTimeout(() => {
          setReaction(null);
        }, 720);
      }
    },
    [
      isPlaying,
      isPaused,
      reaction,
      attemptCount,
      currentRequest,
      score,
      correctCount,
      requestIndex,
      roundNumber,
      soundEnabled,
      finishGame,
    ],
  );

  const handleHardwareEvent = useCallback(
    (event: {
      button: "RED" | "BLUE" | "YELLOW" | "GREEN";
      action: "PRESS" | "RELEASE";
    }) => {
      if (!isPlaying || isPaused || event.action !== "PRESS") return;
      setIsAutoDemo(false);
      const matched = FOOD_BUTTONS.find(
        (btn) => btn.buttonCode === event.button,
      );
      if (matched) {
        handleSelectFood(matched.id);
      }
    },
    [isPlaying, isPaused, handleSelectFood],
  );

  useEffect(() => {
    if (!isPlaying || !isAutoDemo || isPaused || reaction) return;
    const autoTimer = window.setTimeout(() => {
      if (roundNumber === 1 && requestIndex === 2 && !demoWrongDone) {
        setDemoWrongDone(true);
        const wrong = FOOD_BUTTONS.find((b) => b.id !== currentRequest.food);
        handleSelectFood(wrong ? wrong.id : currentRequest.food);
      } else {
        handleSelectFood(currentRequest.food);
      }
    }, 1050);
    return () => window.clearTimeout(autoTimer);
  }, [
    isPlaying,
    isAutoDemo,
    isPaused,
    reaction,
    roundNumber,
    requestIndex,
    demoWrongDone,
    currentRequest,
    handleSelectFood,
  ]);

  useHardwareButtonEvents(isPlaying && !isPaused, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!isPlaying || isPaused) return;
      const matched = FOOD_BUTTONS.find((btn) => btn.keyHint === event.key);
      if (matched) {
        setIsAutoDemo(false);
        handleSelectFood(matched.id);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, isPaused, handleSelectFood]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  function getMascotMood(mascot: MascotType): DinerMood {
    if (reaction?.mascot === mascot) {
      return reaction.kind;
    }
    if (currentRequest.mascot === mascot) {
      return "hungry";
    }
    return "idle";
  }

  const targetFoodMeta = FOOD_BUTTONS.find((b) => b.id === currentRequest.food);
  const targetBadge = COLOR_BADGE_MAP[currentRequest.food];

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#FDF6E7] select-none">
      <img
        src={feedDinerBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/10" />

      <GameSessionControls
        variant="light"
        isActiveSession={phase === "playing" || phase === "countdown"}
        canPause={phase === "playing"}
        isPaused={isPaused}
        onPauseChange={setIsPaused}
        onRestart={handleRestart}
        onConfirmExit={() => navigate("/dashboard")}
        childName={child?.name}
        gameTitle="Pesta Makan"
        scoreLabel={`${Math.max(0, score)} / 60`}
        timeLeft={timeLeft}
      />

      {(isPlaying || isTutorial) && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-white/90 bg-white/90 px-4 py-1.5 shadow-md backdrop-blur-xs">
          <span className="font-display text-xs font-bold text-slate-600">
            Ronde {roundNumber}/{TOTAL_ROUNDS}
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: REQUESTS_PER_ROUND }).map((_, idx) => (
              <span
                key={idx}
                className={`h-3 w-3 rounded-full border border-slate-300 transition ${
                  idx < requestIndex
                    ? "border-emerald-500 bg-mamoru-grass"
                    : idx === requestIndex
                      ? "scale-125 border-amber-500 bg-mamoru-yellow"
                      : "bg-slate-200"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {isPlaying && (
        <div className="pointer-events-none absolute right-4 top-4 z-30 flex items-center gap-2.5 sm:right-6">
          <div
            className={`flex items-center gap-1.5 rounded-2xl border-4 border-white bg-mamoru-coral px-3.5 py-1.5 text-white shadow-md ${
              timeLeft <= 6 ? "animate-pulse" : ""
            }`}
          >
            <Clock className="h-4 w-4" />
            <span className="font-display text-lg font-bold leading-none">
              {timeLeft}s
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-2xl border-4 border-white bg-mamoru-yellow px-3.5 py-1.5 text-mamoru-ink shadow-md">
            <Star className="h-4 w-4 fill-current" />
            <span className="font-display text-lg font-bold leading-none">
              {Math.max(0, score)}
            </span>
          </div>
        </div>
      )}

      {isTutorial && (
        <div className="absolute right-4 top-4 z-50 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVoiceOverride(!voiceEnabled)}
            aria-label={voiceEnabled ? "Matikan suara" : "Nyalakan suara"}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white/95 text-mamoru-ink shadow-md"
          >
            {voiceEnabled ? (
              <Volume2 className="h-5 w-5" />
            ) : (
              <VolumeX className="h-5 w-5 text-slate-400" />
            )}
          </button>
          <button
            type="button"
            onClick={startCountdown}
            className="rounded-2xl border-2 border-slate-200 bg-white/95 px-4 py-2 font-display text-xs font-bold text-slate-700 shadow-md hover:bg-slate-50"
          >
            Lewati
          </button>
        </div>
      )}

      {phase === "session" && (
        <div className="relative z-40 flex flex-1 items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-xl rounded-[36px] border-4 border-emerald-200 bg-[#FFFDF8] p-6 text-center shadow-2xl sm:p-8">
            <span className="inline-block rounded-full bg-emerald-100 px-4 py-1 font-display text-xs font-bold text-emerald-800">
              Cek Sesi · Pesta Makan
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold text-mamoru-ink">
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
                        ? "border-mamoru-grass bg-emerald-50 shadow-xs"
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
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mamoru-grass text-white">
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
                className="btn-tactile flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-grass py-3.5 font-display text-base font-bold text-white shadow-[0_5px_0_#3E8800]"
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
          <div className="w-full max-w-sm rounded-[36px] border-4 border-emerald-200 bg-[#FFFDF8] p-8 text-center shadow-2xl">
            <img
              src={deviceReady ? feedKoalaEating : feedKoalaHungry}
              alt={deviceReady ? "Perangkat siap" : "Menghubungkan perangkat"}
              className={`mx-auto h-28 w-28 object-contain drop-shadow-sm ${
                deviceReady ? "" : "animate-pulse"
              }`}
            />
            <h2 className="mt-3 font-display text-2xl font-bold text-mamoru-ink">
              {deviceReady
                ? "Perangkat Siap!"
                : "Menghubungkan Perangkat..."}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {deviceReady
                ? `Halo ${child?.name ?? "Juara"}, 3 maskot sudah duduk siap makan!`
                : "Menyiapkan koneksi tombol warna Mamoru."}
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
            className="flex h-40 w-40 items-center justify-center rounded-full border-8 border-white bg-mamoru-grass font-display text-7xl font-bold text-white shadow-2xl"
          >
            {countdown}
          </motion.div>
          <p className="mt-5 rounded-full bg-white px-6 py-2 font-display text-xl font-bold text-mamoru-ink shadow-lg">
            Siap-siap menyuapi, {child?.name ?? "Juara"}!
          </p>
        </div>
      )}

      {phase === "finished" && (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-[36px] border-4 border-emerald-200 bg-[#FFFDF8] p-8 text-center shadow-2xl">
            <img
              src={score >= 36 ? feedDinoEating : teajiDinoAngry}
              alt={score >= 36 ? "Kenyang dan senang!" : "Ayo coba lagi!"}
              className="mx-auto h-32 w-32 object-contain drop-shadow-sm"
            />
            <h1 className="mt-3 font-display text-3xl font-bold text-mamoru-ink">
              {score >= 36 ? "Semua Maskot Kenyang!" : "Yuk Coba Lagi!"}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {child ? `${child.name} mendapat` : "Kamu mendapat"} skor{" "}
              <strong>{Math.max(0, score)} / 60</strong> dengan{" "}
              <strong>{correctCount} sajian tepat</strong>.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-grass py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#3E8800]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Main Lagi</span>
              </button>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center rounded-2xl border-2 border-slate-200 bg-white py-3 font-display text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      )}

      {(isPlaying || isTutorial) && (
        <div className="relative z-20 flex flex-1 flex-col justify-end">
          {isTutorial && (
            <div
              className={`absolute z-40 w-[86%] max-w-xs sm:max-w-sm transition-all duration-300 ${
                tutorialStep === 0
                  ? "right-4 top-16 sm:right-12"
                  : tutorialStep === 1
                    ? "left-1/2 bottom-[148px] -translate-x-1/2 sm:bottom-[162px]"
                    : "left-4 top-16 sm:left-12"
              }`}
            >
              <motion.div
                key={tutorialStep}
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="relative rounded-[28px] border-4 border-emerald-300 bg-white/95 px-5 py-3.5 text-center shadow-[0_14px_36px_rgba(0,0,0,0.22)]"
              >
                <span className="inline-block rounded-full bg-emerald-100 px-3 py-0.5 font-display text-[11px] font-bold text-emerald-800">
                  Panduan {tutorialStep + 1} / {TUTORIAL_STEPS.length}
                </span>
                <h2 className="mt-1 font-display text-lg font-bold text-mamoru-ink sm:text-xl">
                  {TUTORIAL_STEPS[tutorialStep].title}
                </h2>
                <p className="mt-0.5 text-xs font-semibold leading-relaxed text-slate-600">
                  {TUTORIAL_STEPS[tutorialStep].text}
                </p>
                <div className="mt-2.5 flex items-center justify-center">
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
                      className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl bg-mamoru-grass px-6 py-1.5 font-display text-xs font-bold text-white shadow-[0_3px_0_#3E8800] sm:text-sm"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Ayo Mulai!</span>
                    </button>
                  )}
                </div>
              </motion.div>
            </div>
          )}

          <div className="relative mx-auto grid w-full max-w-6xl flex-1 grid-cols-3 items-end gap-2 px-2 sm:gap-6 sm:px-8">
            {DINING_SEATS.map((mascotKey) => {
              const mood = getMascotMood(mascotKey);
              const isOrdering = currentRequest.mascot === mascotKey;
              const servedFoodMeta =
                reaction?.mascot === mascotKey && reaction.servedFood
                  ? FOOD_BUTTONS.find((b) => b.id === reaction.servedFood)
                  : null;

              return (
                <div
                  key={mascotKey}
                  className="relative flex flex-col items-center"
                >
                  <div className="mb-1.5 flex min-h-[82px] items-end justify-center">
                    <AnimatePresence mode="wait">
                      {isOrdering && targetFoodMeta && (
                        <motion.div
                          key={`order-${roundNumber}-${requestIndex}-${reaction?.kind ?? "ask"}`}
                          initial={{ opacity: 0, y: 10, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -6, scale: 0.9 }}
                          transition={{ duration: 0.22 }}
                          className="relative flex items-center gap-2 rounded-[26px] border-4 border-[#6B4226] bg-white px-3.5 py-2 shadow-xl sm:px-4"
                        >
                          {reaction?.mascot === mascotKey ? (
                            <p
                              className={`font-display text-base font-bold sm:text-xl ${
                                reaction.kind === "eating"
                                  ? "text-mamoru-grass"
                                  : "text-rose-500"
                              }`}
                            >
                              {reaction.text}
                            </p>
                          ) : (
                            <>
                              <img
                                src={targetFoodMeta.image}
                                alt={targetFoodMeta.label}
                                className="h-10 w-10 shrink-0 object-contain sm:h-13 sm:w-13"
                              />
                              <div className="text-left">
                                <span
                                  className={`inline-block rounded-full border px-2 py-0.5 text-[9px] font-bold sm:text-[10px] ${targetBadge.badgeClass}`}
                                >
                                  {targetBadge.label}
                                </span>
                                <p className="mt-0.5 font-display text-sm font-bold text-mamoru-ink sm:text-lg">
                                  {MASCOT_NAMES[mascotKey]} mau{" "}
                                  {targetFoodMeta.label}!
                                </p>
                              </div>
                            </>
                          )}
                          <div className="absolute -bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b-4 border-r-4 border-[#6B4226] bg-white" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <motion.img
                    src={MASCOT_SPRITES[mascotKey][mood]}
                    alt={`${MASCOT_NAMES[mascotKey]} ${mood}`}
                    animate={{
                      x: mood === "angry" ? [0, -8, 8, -6, 6, 0] : 0,
                      y: mood === "eating" ? [0, -10, 0] : 0,
                    }}
                    transition={{ duration: 0.35 }}
                    className={`relative z-20 -mb-2 h-44 w-44 object-contain object-bottom drop-shadow-[0_10px_18px_rgba(45,22,8,0.24)] transition-opacity sm:-mb-3 sm:h-64 sm:w-64 lg:h-[310px] lg:w-[310px] ${
                      isOrdering ? "opacity-100" : "opacity-95"
                    }`}
                  />

                  <div className="pointer-events-none absolute -bottom-11 left-1/2 z-30 flex h-14 w-32 -translate-x-1/2 items-center justify-center sm:-bottom-12 sm:h-16 sm:w-44">
                    <img
                      src={feedPlate}
                      alt="Piring makan"
                      className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(45,22,8,0.25)]"
                    />
                    <AnimatePresence>
                      {servedFoodMeta && (
                        <motion.img
                          key={`served-${servedFoodMeta.id}`}
                          src={servedFoodMeta.image}
                          alt={servedFoodMeta.label}
                          initial={{ y: 55, scale: 0.5, opacity: 0 }}
                          animate={{ y: -8, scale: 1, opacity: 1 }}
                          exit={{ scale: 0.7, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="absolute h-12 w-12 object-contain drop-shadow-md sm:h-16 sm:w-16"
                        />
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="relative z-20">
            <div className="h-14 border-t-[5px] border-[#F6D6A8] bg-gradient-to-b from-[#D59B62] via-[#BA7F48] to-[#9E6533] shadow-[0_-6px_18px_rgba(45,22,8,0.22)] sm:h-16" />
            <div
              className="border-t-[4px] border-[#6E401C] px-3 py-3 shadow-[0_-4px_18px_rgba(0,0,0,0.3)] sm:px-6 sm:py-3.5"
              style={{
                background:
                  "repeating-linear-gradient(180deg, #8B5228 0px, #8B5228 16px, #77431E 16px, #77431E 20px)",
              }}
            >
              <div className="mx-auto grid max-w-2xl grid-cols-4 gap-2 sm:gap-3.5">
                {FOOD_BUTTONS.map((btn) => {
                  const isHighlighted =
                    isTutorial &&
                    tutorialStep === 1 &&
                    btn.id === TUTORIAL_REQUEST.food;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => {
                        setIsAutoDemo(false);
                        handleSelectFood(btn.id);
                      }}
                      className={`btn-tactile flex flex-col items-center justify-center gap-1 rounded-2xl border-2 px-2 py-2 font-display text-xs font-bold transition sm:flex-row sm:gap-2 sm:py-2.5 sm:text-sm ${btn.buttonClass} ${
                        isHighlighted
                          ? "animate-pulse scale-105 ring-4 ring-white"
                          : ""
                      }`}
                    >
                      <img
                        src={btn.image}
                        alt={btn.label}
                        className="h-8 w-8 object-contain drop-shadow-xs sm:h-9 sm:w-9"
                      />
                      <span className="truncate">{btn.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
