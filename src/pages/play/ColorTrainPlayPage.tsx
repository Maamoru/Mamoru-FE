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
  useQueryGetSettings,
} from "@/api";
import { IS_PRODUCTION_MODE } from "@/config";
import {
  ballBlue,
  ballGreen,
  ballRed,
  teajiGiraffeHappy,
  teajiGiraffeSad,
  teajiGiraffeWatching,
  trainDino,
  trainGiraffe,
  trainKoala,
  trainStationBg,
  wagonBlue,
  wagonEmpty,
  wagonGreen,
  wagonRed,
} from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";
import {
  playSfx,
  playVoiceover,
  startTrainIdleSfx,
  stopTrainIdleSfx,
  stopVoiceover,
} from "@/utils/sound";
import { MascotAvatar } from "../dashboard/components";
import { GameSessionControls } from "./components";

type BallColor = "RED" | "GREEN" | "BLUE";
type BallPool = Record<BallColor, number>;

interface WagonSlot {
  targetColor: BallColor;
  filled: boolean;
}

const TRAIN_THEMES = [
  { id: "GIRAFFE", label: "Kereta Jerapah", image: trainGiraffe },
  { id: "DINO", label: "Kereta Dino", image: trainDino },
  { id: "KOALA", label: "Kereta Koala", image: trainKoala },
] as const;

const BALL_OPTIONS: Array<{
  color: BallColor;
  label: string;
  shortLabel: string;
  keyHint: string;
  ballImg: string;
  wagonImg: string;
  btnClass: string;
  badgeClass: string;
  dotClass: string;
}> = [
  {
    color: "RED",
    label: "Bola Merah",
    shortLabel: "Merah",
    keyHint: "1",
    ballImg: ballRed,
    wagonImg: wagonRed,
    btnClass:
      "bg-mamoru-coral text-white border-rose-300 shadow-[0_5px_0_#BE123C]",
    badgeClass: "bg-rose-100 text-rose-700 border-rose-300",
    dotClass: "bg-mamoru-coral",
  },
  {
    color: "GREEN",
    label: "Bola Hijau",
    shortLabel: "Hijau",
    keyHint: "2",
    ballImg: ballGreen,
    wagonImg: wagonGreen,
    btnClass:
      "bg-mamoru-grass text-white border-emerald-300 shadow-[0_5px_0_#15803D]",
    badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-300",
    dotClass: "bg-mamoru-grass",
  },
  {
    color: "BLUE",
    label: "Bola Biru",
    shortLabel: "Biru",
    keyHint: "3",
    ballImg: ballBlue,
    wagonImg: wagonBlue,
    btnClass:
      "bg-mamoru-sky text-white border-sky-200 shadow-[0_5px_0_#0369A1]",
    badgeClass: "bg-sky-100 text-sky-700 border-sky-300",
    dotClass: "bg-mamoru-sky",
  },
];

const TOTAL_TRAINS = 3;
const MAX_WAGONS_PER_TRAIN = 5;
const SECONDS_PER_ROUND = 30;
const INITIAL_POOL: BallPool = { RED: 5, GREEN: 5, BLUE: 5 };

const TUTORIAL_WAGONS: WagonSlot[] = [
  { targetColor: "RED", filled: false },
  { targetColor: "BLUE", filled: false },
  { targetColor: "GREEN", filled: false },
  { targetColor: "RED", filled: false },
  { targetColor: "BLUE", filled: false },
];

const TUTORIAL_STEPS = [
  {
    title: "Kereta Tiba di Stasiun!",
    text: "Lihat 5 gerbong kereta di rel. Setiap gerbong punya tanda warna bola yang harus dimasukkan!",
  },
  {
    title: "Masukkan Bola Warna yang Sama",
    text: "Gerbong aktif minta Bola Merah! Masukkan Bola Merah di perangkat atau klik Bola Merah di bawah.",
  },
  {
    title: "Isi 5 Gerbong Sebelum Berangkat!",
    text: "Setiap bola yang cocok langsung mengisi gerbong dan dapat +10 poin! Sisa waktu otomatis lanjut ke kereta berikutnya.",
  },
];

function generateWagonsFromPool(pool: BallPool): WagonSlot[] {
  const available: BallColor[] = [];
  (["RED", "GREEN", "BLUE"] as BallColor[]).forEach((color) => {
    for (let i = 0; i < pool[color]; i += 1) {
      available.push(color);
    }
  });

  for (let i = available.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = available[i];
    available[i] = available[j];
    available[j] = temp;
  }

  const count = Math.min(MAX_WAGONS_PER_TRAIN, available.length);
  return available.slice(0, count).map((targetColor) => ({
    targetColor,
    filled: false,
  }));
}

export default function ColorTrainPlayPage() {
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

  const [pool, setPool] = useState<BallPool>(() => ({ ...INITIAL_POOL }));
  const [trainIndex, setTrainIndex] = useState(0);
  const [wagons, setWagons] = useState<WagonSlot[]>(() =>
    generateWagonsFromPool(INITIAL_POOL),
  );
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_ROUND);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [dropFeedback, setDropFeedback] = useState<{
    wagonIdx: number;
    color: BallColor;
    ok: boolean;
    text: string;
  } | null>(null);
  const [isAutoDemo, setIsAutoDemo] = useState(true);
  const [demoWrongDone, setDemoWrongDone] = useState(false);

  const startedAtRef = useRef(Date.now());
  const finishedRef = useRef(false);
  const poolRef = useRef<BallPool>({ ...INITIAL_POOL });
  const voiceEnabled = voiceOverride ?? settings?.voiceoverEnabled ?? true;
  const soundEnabled = settings?.soundEnabled ?? true;

  const isPlaying = phase === "playing";
  const isTutorial = phase === "tutorial";
  const currentTrain = isTutorial ? TRAIN_THEMES[0] : TRAIN_THEMES[trainIndex];
  const displayWagons = isTutorial
    ? TUTORIAL_WAGONS.map((slot, idx) => ({
        ...slot,
        filled: tutorialStep === 2 && idx === 0,
      }))
    : wagons;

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
        gameMode: "COLOR_TRAIN",
        score: Math.max(0, finalScore),
        maxScore: TOTAL_TRAINS * MAX_WAGONS_PER_TRAIN * 10,
        accuracy,
        durationSeconds,
      });
    },
    [child, recordGameMutation, soundEnabled],
  );

  const advanceToNextTrain = useCallback(
    (
      nextScore: number,
      nextCorrect: number,
      nextAttempts: number,
      addCarryOver: boolean,
    ) => {
      if (trainIndex + 1 >= TOTAL_TRAINS) {
        setIsTransitioning(true);
        window.setTimeout(() => {
          finishGame(nextScore, nextCorrect, nextAttempts);
        }, 700);
        return;
      }

      setIsTransitioning(true);
      playSfx("train", soundEnabled);
      window.setTimeout(() => {
        const nextWagons = generateWagonsFromPool(poolRef.current);
        if (nextWagons.length === 0) {
          finishGame(nextScore, nextCorrect, nextAttempts);
          return;
        }
        setTrainIndex((prev) => prev + 1);
        setWagons(nextWagons);
        setTimeLeft((prev) =>
          addCarryOver ? prev + SECONDS_PER_ROUND : SECONDS_PER_ROUND,
        );
        setDropFeedback(null);
        setIsTransitioning(false);
      }, 950);
    },
    [trainIndex, finishGame, soundEnabled],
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
          setDropFeedback(null);
          setPhase("tutorial");
        }
      }, 650);
    }, 900);
  }

  function startCountdown() {
    stopVoiceover();
    setDropFeedback(null);
    setCountdown(3);
    setPhase("countdown");
  }

  function handleRestart() {
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    const freshPool = { ...INITIAL_POOL };
    poolRef.current = freshPool;
    setPool(freshPool);
    setTrainIndex(0);
    setWagons(generateWagonsFromPool(freshPool));
    setTimeLeft(SECONDS_PER_ROUND);
    setScore(0);
    setCorrectCount(0);
    setAttemptCount(0);
    setIsTransitioning(false);
    setDropFeedback(null);
    setDemoWrongDone(false);
    setCountdown(3);
    setPhase("countdown");
  }

  useEffect(() => {
    if (phase !== "tutorial") return;
    const voKeys = ["train-1", "train-2", "train-3"] as const;
    playVoiceover(voKeys[tutorialStep], voiceEnabled);

    if (tutorialStep === 2) {
      setDropFeedback({
        wagonIdx: 0,
        color: "RED",
        ok: true,
        text: "+10 Poin!",
      });
    } else {
      setDropFeedback(null);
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
        playSfx("train", soundEnabled);
        finishedRef.current = false;
        startedAtRef.current = Date.now();
        setDropFeedback(null);
        setPhase("playing");
      } else {
        setCountdown((prev) => prev - 1);
      }
    }, 850);
    return () => window.clearTimeout(timer);
  }, [phase, countdown, soundEnabled, isPaused]);

  useEffect(() => {
    if (!isPlaying || isPaused) {
      stopTrainIdleSfx();
      return;
    }
    startTrainIdleSfx(soundEnabled);
    const hornTimer = window.setInterval(() => {
      playSfx("train-horn", soundEnabled, 0.55);
    }, 7500);
    return () => {
      window.clearInterval(hornTimer);
      stopTrainIdleSfx();
    };
  }, [isPlaying, isPaused, soundEnabled]);

  useEffect(() => {
    if (!isPlaying || isTransitioning || isPaused) return;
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
  }, [isPlaying, isTransitioning, isPaused]);

  useEffect(() => {
    if (isPlaying && !isPaused && timeLeft === 0 && !isTransitioning) {
      advanceToNextTrain(score, correctCount, attemptCount, false);
    }
  }, [
    isPlaying,
    isPaused,
    timeLeft,
    isTransitioning,
    score,
    correctCount,
    attemptCount,
    advanceToNextTrain,
  ]);

  const handleDropBall = useCallback(
    (color: BallColor) => {
      if (!isPlaying || isPaused || poolRef.current[color] <= 0) return;

      const nextPool: BallPool = {
        ...poolRef.current,
        [color]: Math.max(0, poolRef.current[color] - 1),
      };
      poolRef.current = nextPool;
      setPool(nextPool);

      const nextAttempts = attemptCount + 1;
      setAttemptCount(nextAttempts);

      if (isTransitioning) {
        setScore((prev) => prev - 5);
        playSfx("wrong", soundEnabled);
        return;
      }

      const matchedIdx = wagons.findIndex(
        (slot) => !slot.filled && slot.targetColor === color,
      );

      if (matchedIdx !== -1) {
        const nextScore = score + 10;
        const nextCorrect = correctCount + 1;
        setScore(nextScore);
        setCorrectCount(nextCorrect);
        setDropFeedback({
          wagonIdx: matchedIdx,
          color,
          ok: true,
          text: "+10!",
        });
        const nextWagons = wagons.map((slot, idx) =>
          idx === matchedIdx ? { ...slot, filled: true } : slot,
        );
        setWagons(nextWagons);
        playSfx("success", soundEnabled);

        const allFilled = nextWagons.every((slot) => slot.filled);
        if (allFilled) {
          advanceToNextTrain(nextScore, nextCorrect, nextAttempts, true);
        } else {
          window.setTimeout(() => {
            setDropFeedback(null);
          }, 420);
        }
      } else {
        const fallbackIdx = wagons.findIndex((slot) => !slot.filled);
        setScore((prev) => prev - 5);
        setDropFeedback({
          wagonIdx: fallbackIdx === -1 ? 0 : fallbackIdx,
          color,
          ok: false,
          text: "Tidak Diminta! -5",
        });
        playSfx("wrong", soundEnabled);
        window.setTimeout(() => {
          setDropFeedback(null);
        }, 550);
      }
    },
    [
      isPlaying,
      isPaused,
      isTransitioning,
      wagons,
      attemptCount,
      score,
      correctCount,
      soundEnabled,
      advanceToNextTrain,
    ],
  );

  useEffect(() => {
    if (!isPlaying || !isAutoDemo || isPaused || isTransitioning || dropFeedback) {
      return;
    }
    const unfilled = wagons
      .map((slot, idx) => ({ slot, idx }))
      .filter((item) => !item.slot.filled);
    if (unfilled.length === 0) return;

    const timer = window.setTimeout(() => {
      if (trainIndex === 0 && unfilled.length === 3 && !demoWrongDone) {
        const unneeded = BALL_OPTIONS.find(
          (opt) =>
            !unfilled.some((u) => u.slot.targetColor === opt.color) &&
            poolRef.current[opt.color] > 1,
        );
        if (unneeded) {
          setDemoWrongDone(true);
          handleDropBall(unneeded.color);
          return;
        }
      }
      const pick =
        unfilled.length > 1 ? unfilled[unfilled.length - 1] : unfilled[0];
      handleDropBall(pick.slot.targetColor);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [
    isPlaying,
    isAutoDemo,
    isPaused,
    isTransitioning,
    dropFeedback,
    wagons,
    trainIndex,
    demoWrongDone,
    handleDropBall,
  ]);

  const handleHardwareEvent = useCallback(
    (event: {
      button: "RED" | "BLUE" | "YELLOW" | "GREEN";
      action: "PRESS" | "RELEASE";
    }) => {
      if (!isPlaying || isPaused || event.action !== "PRESS") return;
      if (
        event.button === "RED" ||
        event.button === "GREEN" ||
        event.button === "BLUE"
      ) {
        setIsAutoDemo(false);
        handleDropBall(event.button);
      }
    },
    [isPlaying, handleDropBall, isPaused],
  );

  useHardwareButtonEvents(isPlaying && !isPaused, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!isPlaying || isPaused) return;
      const matched = BALL_OPTIONS.find((item) => item.keyHint === event.key);
      if (matched) {
        setIsAutoDemo(false);
        handleDropBall(matched.color);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, handleDropBall, isPaused]);

  if (IS_PRODUCTION_MODE) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F0F7FF] p-6 text-center">
        <div className="w-full max-w-md rounded-[36px] border-4 border-sky-200 bg-white p-8 shadow-2xl">
          <img
            src={teajiGiraffeWatching}
            alt="Gerbong Warna segera hadir"
            className="mx-auto h-36 w-36 object-contain"
          />
          <span className="mt-2 inline-block rounded-full bg-purple-100 px-4 py-1 font-display text-xs font-bold text-mamoru-purple">
            Mode Produksi · Menunggu Modul Fisik
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold text-mamoru-ink">
            Gerbong Warna Segera Hadir
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Modul sensor bola fisik untuk permainan Gerbong Warna sedang dalam
            tahap pengembangan. Saat ini gunakan Kedai Teaji atau Pesta Makan,
            atau aktifkan mode demo untuk mencoba simulasi.
          </p>
          <Link
            to="/dashboard"
            className="btn-tactile mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-mamoru-sky px-6 py-3.5 font-display text-sm font-bold text-white shadow-[0_5px_0_#0284C7]"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#CBEFFF] select-none">
      <img
        src={trainStationBg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-900/5 via-transparent to-black/15" />

      <GameSessionControls
        variant="light"
        isActiveSession={phase === "playing" || phase === "countdown"}
        canPause={phase === "playing"}
        isPaused={isPaused}
        onPauseChange={setIsPaused}
        onRestart={handleRestart}
        onConfirmExit={() => navigate("/dashboard")}
        childName={child?.name}
        gameTitle="Gerbong Warna"
        scoreLabel={`${Math.max(0, score)} / 150`}
        timeLeft={timeLeft}
      />

      {(isPlaying || isTutorial) && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-white/95 bg-white/95 px-4 py-1.5 shadow-md backdrop-blur-xs">
          <span className="font-display text-xs font-bold text-slate-700">
            Kereta {trainIndex + 1}/{TOTAL_TRAINS} · {currentTrain.label}
          </span>
        </div>
      )}

      {isPlaying && (
        <div className="pointer-events-none absolute right-4 top-4 z-30 flex items-center gap-2.5 sm:right-6">
          <div
            className={`flex items-center gap-1.5 rounded-2xl border-4 border-white bg-mamoru-coral px-3.5 py-1.5 text-white shadow-md ${
              timeLeft <= 8 ? "animate-pulse" : ""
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
          <div className="w-full max-w-xl rounded-[36px] border-4 border-sky-200 bg-[#FFFDF8] p-6 text-center shadow-2xl sm:p-8">
            <span className="inline-block rounded-full bg-sky-100 px-4 py-1 font-display text-xs font-bold text-sky-800">
              Cek Sesi · Gerbong Warna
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
                        ? "border-mamoru-sky bg-sky-50 shadow-xs"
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
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-mamoru-sky text-white">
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
                className="btn-tactile flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-sky py-3.5 font-display text-base font-bold text-white shadow-[0_5px_0_#0096C7]"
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
          <div className="w-full max-w-sm rounded-[36px] border-4 border-sky-200 bg-[#FFFDF8] p-8 text-center shadow-2xl">
            <img
              src={deviceReady ? teajiGiraffeHappy : teajiGiraffeWatching}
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
                ? `Halo ${child?.name ?? "Juara"}, kereta pertama segera masuk stasiun!`
                : "Menyiapkan sensor bola warna Stasiun Mamoru."}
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
            className="flex h-40 w-40 items-center justify-center rounded-full border-8 border-white bg-mamoru-sky font-display text-7xl font-bold text-white shadow-2xl"
          >
            {countdown}
          </motion.div>
          <p className="mt-5 rounded-full bg-white px-6 py-2 font-display text-xl font-bold text-mamoru-ink shadow-lg">
            Siap-siap di Stasiun, {child?.name ?? "Juara"}!
          </p>
        </div>
      )}

      {phase === "finished" && (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-[36px] border-4 border-sky-200 bg-[#FFFDF8] p-8 text-center shadow-2xl">
            <img
              src={score >= 90 ? teajiGiraffeHappy : teajiGiraffeSad}
              alt={score >= 90 ? "Kereta berangkat!" : "Ayo coba lagi!"}
              className="mx-auto h-32 w-32 object-contain drop-shadow-sm"
            />
            <h1 className="mt-3 font-display text-3xl font-bold text-mamoru-ink">
              {score >= 90 ? "Semua Kereta Berangkat!" : "Yuk Coba Lagi!"}
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {child ? `${child.name} mendapat` : "Kamu mendapat"} skor{" "}
              <strong>{Math.max(0, score)} / 150</strong> dengan{" "}
              <strong>{correctCount} bola tepat</strong>.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-sky py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#0096C7]"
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
                    ? "left-4 top-16 sm:left-12"
                    : "left-1/2 top-16 -translate-x-1/2"
              }`}
            >
              <motion.div
                key={tutorialStep}
                initial={{ opacity: 0, y: -10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="relative rounded-[28px] border-4 border-sky-300 bg-white/95 px-5 py-3.5 text-center shadow-[0_14px_36px_rgba(0,0,0,0.22)]"
              >
                <span className="inline-block rounded-full bg-sky-100 px-3 py-0.5 font-display text-[11px] font-bold text-sky-800">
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
                      className="btn-tactile inline-flex items-center gap-1.5 rounded-2xl bg-mamoru-yellow px-6 py-1.5 font-display text-xs font-bold text-mamoru-ink shadow-[0_3px_0_#D97706] sm:text-sm"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Ayo Mulai!</span>
                    </button>
                  )}
                </div>
              </motion.div>
            </div>
          )}

          <div className="relative flex flex-1 flex-col justify-end pb-1 sm:pb-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={`train-${isTutorial ? "tut" : trainIndex}`}
                initial={{ x: "100%" }}
                animate={{ x: isTransitioning ? "-115%" : "0%" }}
                exit={{ x: "-115%" }}
                transition={{ duration: 0.75, ease: "easeInOut" }}
                className="mx-auto flex w-full max-w-6xl items-end justify-center gap-0 px-2 sm:px-6"
              >
                <div className="relative z-20 shrink-0">
                  {[0, 0.55, 1.1].map((delay, puffIdx) => (
                    <motion.div
                      key={puffIdx}
                      animate={{
                        x: [0, 14, 36],
                        y: [0, -24, -52],
                        opacity: [0, 0.9, 0],
                        scale: [0.45, 1.1, 1.55],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.65,
                        delay,
                        ease: "easeOut",
                      }}
                      className="pointer-events-none absolute left-[34%] top-0 z-10 flex items-center"
                    >
                      <span className="h-5 w-5 rounded-full bg-white/90 shadow-xs sm:h-7 sm:w-7" />
                      <span className="-ml-2.5 h-4 w-4 rounded-full bg-white/85 sm:h-6 sm:w-6" />
                    </motion.div>
                  ))}
                  <img
                    src={currentTrain.image}
                    alt={currentTrain.label}
                    className="h-24 w-auto object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.28)] sm:h-36 lg:h-44"
                  />
                </div>

                {displayWagons.map((slot, idx) => {
                  const meta = BALL_OPTIONS.find(
                    (b) => b.color === slot.targetColor,
                  )!;
                  const isUnfilled = !isTransitioning && !slot.filled;
                  const isFeedbackHere = dropFeedback?.wagonIdx === idx;

                  return (
                    <div
                      key={idx}
                      className={`relative flex flex-col items-center ${
                        idx === 0 ? "-ml-2 sm:-ml-3.5" : "-ml-1.5 sm:-ml-2.5"
                      }`}
                    >
                      <div className="mb-1 flex h-12 items-end justify-center sm:h-14">
                        <AnimatePresence mode="wait">
                          {isFeedbackHere && dropFeedback ? (
                            <motion.span
                              key={`fb-${idx}-${dropFeedback.ok}`}
                              initial={{ y: 8, opacity: 0, scale: 0.85 }}
                              animate={{ y: -4, opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              className={`whitespace-nowrap rounded-full border-2 border-white px-2.5 py-0.5 font-display text-xs font-bold shadow-md sm:text-sm ${
                                dropFeedback.ok
                                  ? "bg-mamoru-grass text-white"
                                  : "bg-rose-500 text-white"
                              }`}
                            >
                              {dropFeedback.text}
                            </motion.span>
                          ) : isUnfilled ? (
                            <motion.div
                              key={`target-${idx}`}
                              animate={{ y: [0, -4, 0] }}
                              transition={{
                                repeat: Infinity,
                                duration: 1.2,
                                delay: idx * 0.15,
                              }}
                              className="flex items-center gap-1 rounded-full border-2 border-white bg-white px-2 py-0.5 shadow-md"
                            >
                              <img
                                src={meta.ballImg}
                                alt={meta.label}
                                className="h-5 w-5 object-contain sm:h-6 sm:w-6"
                              />
                              <span className="hidden font-display text-[11px] font-bold text-mamoru-ink lg:inline">
                                {meta.shortLabel}
                              </span>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                      </div>

                      <div className="relative">
                        {isFeedbackHere && dropFeedback?.ok && (
                          <motion.img
                            src={meta.ballImg}
                            alt=""
                            initial={{ y: -56, scale: 0.9, opacity: 1 }}
                            animate={{ y: 4, scale: 0.7, opacity: 0 }}
                            transition={{ duration: 0.32 }}
                            className="pointer-events-none absolute left-1/2 top-0 z-30 h-9 w-9 -translate-x-1/2 object-contain"
                          />
                        )}
                        <img
                          src={slot.filled ? meta.wagonImg : wagonEmpty}
                          alt={`Gerbong ${idx + 1}`}
                          className="h-20 w-auto translate-y-1.5 object-contain drop-shadow-[0_10px_14px_rgba(15,23,42,0.25)] transition sm:h-30 sm:translate-y-2.5 lg:h-36 lg:translate-y-3"
                        />
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="relative z-30 border-t-4 border-[#9E6533] bg-[#6B3E1E]/95 px-3 py-3 shadow-[0_-6px_22px_rgba(0,0,0,0.3)] backdrop-blur-xs sm:px-6 sm:py-3.5">
            <div className="mx-auto flex max-w-3xl flex-col items-center gap-2 sm:flex-row sm:justify-between">
              <div className="hidden items-center gap-2 rounded-2xl bg-white/15 px-3.5 py-2 text-xs font-bold text-amber-100 sm:flex">
                <span>Sisa Bola:</span>
                {BALL_OPTIONS.map((opt) => (
                  <span key={opt.color} className="flex items-center gap-1">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${opt.dotClass}`}
                    />
                    {pool[opt.color]}
                  </span>
                ))}
              </div>

              <div className="grid w-full max-w-md flex-1 grid-cols-3 gap-2.5 sm:gap-3">
                {BALL_OPTIONS.map((opt) => {
                  const remaining = pool[opt.color];
                  const isHighlighted =
                    isTutorial &&
                    tutorialStep === 1 &&
                    opt.color === TUTORIAL_WAGONS[0].targetColor;

                  return (
                    <button
                      key={opt.color}
                      type="button"
                      disabled={remaining <= 0}
                      onClick={() => {
                        setIsAutoDemo(false);
                        handleDropBall(opt.color);
                      }}
                      className={`btn-tactile flex items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2 font-display text-xs font-bold transition disabled:opacity-40 sm:py-2.5 sm:text-sm ${opt.btnClass} ${
                        isHighlighted
                          ? "animate-pulse scale-105 ring-4 ring-white"
                          : ""
                      }`}
                    >
                      <img
                        src={opt.ballImg}
                        alt={opt.label}
                        className="h-7 w-7 object-contain drop-shadow-xs sm:h-8 sm:w-8"
                      />
                      <span>{opt.shortLabel}</span>
                      <span className="rounded-full bg-black/20 px-1.5 py-0.5 text-[10px]">
                        {remaining}
                      </span>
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
