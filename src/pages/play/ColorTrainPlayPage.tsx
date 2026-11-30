import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bot, RotateCcw, Wifi, WifiOff } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import {
  useMutationRecordGameSession,
  useQueryGetChildren,
  useQueryGetDeviceReadiness,
} from "@/api";
import {
  ballBlue,
  ballGreen,
  ballRed,
  logoFull,
  trainDino,
  trainGiraffe,
  trainKoala,
  wagonBlue,
  wagonEmpty,
  wagonGreen,
  wagonRed,
} from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";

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
      "bg-mamoru-coral text-white border-rose-400 shadow-[0_6px_0_#D62828]",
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
      "bg-mamoru-grass text-white border-emerald-500 shadow-[0_6px_0_#3E8800]",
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
      "bg-mamoru-sky text-white border-sky-400 shadow-[0_6px_0_#0096C7]",
    dotClass: "bg-mamoru-sky",
  },
];

const TOTAL_TRAINS = 3;
const MAX_WAGONS_PER_TRAIN = 5;
const SECONDS_PER_ROUND = 30;
const INITIAL_POOL: BallPool = { RED: 5, GREEN: 5, BLUE: 5 };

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
  const { childId } = useParams();
  const { data: childrenList = [], isLoading } = useQueryGetChildren();
  const { data: deviceStatus } = useQueryGetDeviceReadiness();
  const recordGameMutation = useMutationRecordGameSession();

  const child =
    childrenList.find((item) => item.id === childId) ?? childrenList[0] ?? null;

  const [pool, setPool] = useState<BallPool>(() => ({ ...INITIAL_POOL }));
  const [trainIndex, setTrainIndex] = useState(0);
  const [wagons, setWagons] = useState<WagonSlot[]>(() =>
    generateWagonsFromPool(INITIAL_POOL),
  );
  const [activeWagonIndex, setActiveWagonIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_ROUND);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isAutoDemo, setIsAutoDemo] = useState(true);
  const [feedback, setFeedback] = useState(
    "Mode Auto Demo aktif! Kereta datang dari kanan — masukkan bola warna sesuai gerbong.",
  );
  const [isFinished, setIsFinished] = useState(false);

  const startedAtRef = useRef(Date.now());
  const finishedRef = useRef(false);
  const poolRef = useRef<BallPool>({ ...INITIAL_POOL });

  const currentTrain = TRAIN_THEMES[trainIndex];
  const currentWagon = wagons[activeWagonIndex];

  const finishGame = useCallback(
    (finalScore: number, totalCorrect: number, totalAttempts: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setIsFinished(true);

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
    [child, recordGameMutation],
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
        }, 650);
        return;
      }

      setIsTransitioning(true);
      window.setTimeout(() => {
        const nextWagons = generateWagonsFromPool(poolRef.current);
        if (nextWagons.length === 0) {
          finishGame(nextScore, nextCorrect, nextAttempts);
          return;
        }
        setTrainIndex((prev) => prev + 1);
        setWagons(nextWagons);
        setActiveWagonIndex(0);
        setTimeLeft((prev) =>
          addCarryOver ? prev + SECONDS_PER_ROUND : SECONDS_PER_ROUND,
        );
        setIsTransitioning(false);
        setFeedback(
          addCarryOver
            ? "Kereta berikutnya tiba dari kanan! Sisa waktu +30 detik."
            : "Waktu habis! Kereta berikutnya berangkat masuk stasiun.",
        );
      }, 900);
    },
    [trainIndex, finishGame],
  );

  function handleRestart() {
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    const freshPool = { ...INITIAL_POOL };
    poolRef.current = freshPool;
    setPool(freshPool);
    setTrainIndex(0);
    setWagons(generateWagonsFromPool(freshPool));
    setActiveWagonIndex(0);
    setTimeLeft(SECONDS_PER_ROUND);
    setScore(0);
    setCorrectCount(0);
    setAttemptCount(0);
    setIsTransitioning(false);
    setIsFinished(false);
    setFeedback(
      isAutoDemo
        ? "Mode Auto Demo aktif! Kereta datang dari kanan — bola otomatis masuk gerbong."
        : "Masukkan bola Merah, Hijau, atau Biru sesuai warna gerbong!",
    );
  }

  useEffect(() => {
    if (isFinished || isTransitioning) return;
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
  }, [isFinished, isTransitioning]);

  useEffect(() => {
    if (timeLeft === 0 && !isFinished && !isTransitioning) {
      advanceToNextTrain(score, correctCount, attemptCount, false);
    }
  }, [
    timeLeft,
    isFinished,
    isTransitioning,
    score,
    correctCount,
    attemptCount,
    advanceToNextTrain,
  ]);

  const handleDropBall = useCallback(
    (color: BallColor) => {
      if (isFinished) return;

      if (poolRef.current[color] <= 0) {
        setFeedback(`Stok bola ${color} sudah habis di pool!`);
        return;
      }

      const nextPool: BallPool = {
        ...poolRef.current,
        [color]: Math.max(0, poolRef.current[color] - 1),
      };
      poolRef.current = nextPool;
      setPool(nextPool);

      const nextAttempts = attemptCount + 1;
      setAttemptCount(nextAttempts);

      if (isTransitioning || !currentWagon) {
        setScore((prev) => prev - 5);
        setFeedback(
          "Bola masuk saat transisi kereta (-5 poin & stok bola berkurang 1)!",
        );
        return;
      }

      if (color === currentWagon.targetColor) {
        const nextScore = score + 10;
        const nextCorrect = correctCount + 1;
        setScore(nextScore);
        setCorrectCount(nextCorrect);
        setWagons((prev) =>
          prev.map((slot, idx) =>
            idx === activeWagonIndex ? { ...slot, filled: true } : slot,
          ),
        );
        setFeedback("Tepat sekali! Gerbong terisi bola warna (+10 poin)");

        if (activeWagonIndex + 1 >= wagons.length) {
          advanceToNextTrain(nextScore, nextCorrect, nextAttempts, true);
        } else {
          window.setTimeout(() => {
            setActiveWagonIndex((prev) => prev + 1);
          }, 300);
        }
      } else {
        setScore((prev) => prev - 5);
        setFeedback(
          "Warna bola belum cocok (-5 poin). Pool bola menyesuaikan otomatis!",
        );
      }
    },
    [
      isFinished,
      isTransitioning,
      currentWagon,
      attemptCount,
      score,
      correctCount,
      activeWagonIndex,
      wagons.length,
      advanceToNextTrain,
    ],
  );

  useEffect(() => {
    if (
      !isAutoDemo ||
      isFinished ||
      isTransitioning ||
      !currentWagon ||
      currentWagon.filled
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      handleDropBall(currentWagon.targetColor);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [isAutoDemo, isFinished, isTransitioning, currentWagon, handleDropBall]);

  const handleHardwareEvent = useCallback(
    (event: {
      button: "RED" | "BLUE" | "YELLOW" | "GREEN";
      action: "PRESS" | "RELEASE";
    }) => {
      if (isFinished || event.action !== "PRESS") return;
      if (
        event.button === "RED" ||
        event.button === "GREEN" ||
        event.button === "BLUE"
      ) {
        setIsAutoDemo(false);
        handleDropBall(event.button);
      }
    },
    [handleDropBall, isFinished],
  );

  useHardwareButtonEvents(!isFinished, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isFinished) return;
      const matched = BALL_OPTIONS.find((item) => item.keyHint === event.key);
      if (matched) {
        setIsAutoDemo(false);
        handleDropBall(matched.color);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleDropBall, isFinished]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const targetMeta = BALL_OPTIONS.find(
    (item) => item.color === currentWagon?.targetColor,
  );

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-purple-50 via-white to-sky-50">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 bg-white/90 px-5 py-3.5 backdrop-blur-sm sm:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Keluar</span>
          </Link>
          <img src={logoFull} alt="Mamoru" className="hidden h-7 sm:block" />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsAutoDemo((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              isAutoDemo
                ? "bg-mamoru-purple text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            {isAutoDemo ? "Auto Demo: ON" : "Mode Manual"}
          </button>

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
            {deviceStatus?.mqttConnected ? "MQTT Ready" : "Simulasi"}
          </span>

          <span className="rounded-2xl bg-purple-100 px-3.5 py-1 font-display text-xs font-bold text-purple-800 sm:text-sm">
            Kereta {trainIndex + 1} / {TOTAL_TRAINS}
          </span>
          <span className="rounded-2xl bg-mamoru-sky px-3.5 py-1 font-display text-xs font-bold text-white sm:text-sm">
            Skor: {score} / 150
          </span>
          <span className="rounded-2xl bg-mamoru-coral px-3.5 py-1 font-display text-sm font-bold text-white sm:text-base">
            {timeLeft}s
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-8">
        {isFinished ? (
          <div className="w-full max-w-lg rounded-[36px] border-2 border-purple-200 bg-white p-8 text-center shadow-xl">
            <img
              src={trainKoala}
              alt="Kereta selesai"
              className="mx-auto h-32 w-32 object-contain"
            />
            <h1 className="mt-4 font-display text-3xl font-bold text-mamoru-ink">
              Kereta Warna Selesai!
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {child ? `${child.name} berhasil` : "Kamu berhasil"} mengisi{" "}
              <strong>{correctCount}</strong> gerbong dengan skor akhir{" "}
              <strong>{score} / 150</strong>.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-purple px-6 py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#7B2CBF]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Main Lagi</span>
              </button>
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center rounded-2xl bg-slate-100 px-6 py-3 font-display text-sm font-bold text-slate-700"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-6">
            <div className="text-center">
              <p className="font-display text-lg font-bold text-mamoru-purple">
                {currentTrain.label} · Gerbong{" "}
                {Math.min(activeWagonIndex + 1, wagons.length)} dari{" "}
                {wagons.length}
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-mamoru-ink sm:text-4xl">
                {isTransitioning ? (
                  "Kereta Berangkat..."
                ) : (
                  <>
                    Masukkan{" "}
                    <span className="text-mamoru-purple">
                      {targetMeta?.label}
                    </span>
                  </>
                )}
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-500">
                {feedback}
              </p>
            </div>

            <div className="overflow-hidden rounded-[32px] border-2 border-purple-100 bg-white p-6 shadow-sm">
              <AnimatePresence mode="wait">
                <motion.div
                  key={trainIndex}
                  initial={{ x: "100%", opacity: 0 }}
                  animate={{
                    x: isTransitioning ? "-100%" : "0%",
                    opacity: isTransitioning ? 0 : 1,
                  }}
                  exit={{ x: "-100%", opacity: 0 }}
                  transition={{ duration: 0.65, ease: "easeInOut" }}
                  className="overflow-x-auto"
                >
                  <div className="flex min-w-[640px] items-end justify-center gap-3">
                    <div className="flex flex-col items-center">
                      <img
                        src={currentTrain.image}
                        alt={currentTrain.label}
                        className="h-28 w-28 object-contain"
                      />
                      <span className="mt-1 rounded-full bg-purple-100 px-3 py-0.5 text-[11px] font-bold text-purple-800">
                        Lokomotif
                      </span>
                    </div>

                    {wagons.map((slot, idx) => {
                      const slotMeta = BALL_OPTIONS.find(
                        (b) => b.color === slot.targetColor,
                      );
                      const isActive =
                        idx === activeWagonIndex && !isTransitioning;
                      return (
                        <div
                          key={idx}
                          className={`flex flex-col items-center rounded-3xl border-2 p-2.5 transition ${
                            isActive
                              ? "scale-105 border-mamoru-purple bg-purple-50/70 shadow-sm"
                              : "border-transparent bg-slate-50/60"
                          }`}
                        >
                          <div className="mb-1 flex items-center gap-1.5">
                            <span
                              className={`h-3 w-3 rounded-full ${slotMeta?.dotClass}`}
                            />
                            <span className="text-[11px] font-bold text-slate-600">
                              {slotMeta?.shortLabel}
                            </span>
                          </div>
                          <img
                            src={slot.filled ? slotMeta?.wagonImg : wagonEmpty}
                            alt={`Gerbong ${idx + 1}`}
                            className="h-20 w-24 object-contain"
                          />
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>
              <div className="mt-3 h-2 w-full rounded-full bg-slate-200" />
            </div>

            <div className="mx-auto grid max-w-2xl grid-cols-3 gap-4">
              {BALL_OPTIONS.map((ball) => (
                <button
                  key={ball.color}
                  type="button"
                  disabled={pool[ball.color] <= 0}
                  onClick={() => {
                    setIsAutoDemo(false);
                    handleDropBall(ball.color);
                  }}
                  className={`btn-tactile flex flex-col items-center gap-1.5 rounded-3xl border-2 px-4 py-4 font-display text-base font-bold disabled:opacity-45 ${ball.btnClass}`}
                >
                  <img
                    src={ball.ballImg}
                    alt={ball.label}
                    className="h-12 w-12 object-contain drop-shadow-xs"
                  />
                  <span>{ball.label}</span>
                  <span className="rounded-full bg-white/25 px-2.5 py-0.5 text-[11px]">
                    Sisa {pool[ball.color]}/5 · Key {ball.keyHint}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
