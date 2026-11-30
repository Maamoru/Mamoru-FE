import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Play, RotateCcw, Star } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useMutationRecordGameSession, useQueryGetChildren } from "@/api";
import {
  ballBlue,
  ballGreen,
  ballRed,
  gameColorTrain,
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
  const recordGameMutation = useMutationRecordGameSession();

  const child =
    childrenList.find((item) => item.id === childId) ?? childrenList[0] ?? null;

  const [hasStarted, setHasStarted] = useState(false);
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
      }, 900);
    },
    [trainIndex, finishGame],
  );

  function handleStartGame() {
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    setHasStarted(true);
  }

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
    setHasStarted(true);
  }

  useEffect(() => {
    if (!hasStarted || isFinished || isTransitioning) return;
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
  }, [hasStarted, isFinished, isTransitioning]);

  useEffect(() => {
    if (hasStarted && timeLeft === 0 && !isFinished && !isTransitioning) {
      advanceToNextTrain(score, correctCount, attemptCount, false);
    }
  }, [
    hasStarted,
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
      if (!hasStarted || isFinished || poolRef.current[color] <= 0) return;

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

        if (activeWagonIndex + 1 >= wagons.length) {
          advanceToNextTrain(nextScore, nextCorrect, nextAttempts, true);
        } else {
          window.setTimeout(() => {
            setActiveWagonIndex((prev) => prev + 1);
          }, 300);
        }
      } else {
        setScore((prev) => prev - 5);
      }
    },
    [
      hasStarted,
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
      !hasStarted ||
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
  }, [
    hasStarted,
    isAutoDemo,
    isFinished,
    isTransitioning,
    currentWagon,
    handleDropBall,
  ]);

  const handleHardwareEvent = useCallback(
    (event: {
      button: "RED" | "BLUE" | "YELLOW" | "GREEN";
      action: "PRESS" | "RELEASE";
    }) => {
      if (!hasStarted || isFinished || event.action !== "PRESS") return;
      if (
        event.button === "RED" ||
        event.button === "GREEN" ||
        event.button === "BLUE"
      ) {
        setIsAutoDemo(false);
        handleDropBall(event.button);
      }
    },
    [hasStarted, handleDropBall, isFinished],
  );

  useHardwareButtonEvents(hasStarted && !isFinished, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!hasStarted || isFinished) return;
      const matched = BALL_OPTIONS.find((item) => item.keyHint === event.key);
      if (matched) {
        setIsAutoDemo(false);
        handleDropBall(matched.color);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasStarted, handleDropBall, isFinished]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const targetMeta = BALL_OPTIONS.find(
    (item) => item.color === currentWagon?.targetColor,
  );

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-gradient-to-b from-[#7DD3FC] via-[#E0F2FE] to-[#DCFCE7] select-none">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] rounded-t-[45%] bg-[#5BC604]" />

      <div className="relative z-30 flex items-start justify-between px-4 pt-4 sm:px-8 sm:pt-5">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            aria-label="Kembali ke Dashboard"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-white/80 bg-white/90 text-mamoru-ink shadow-sm transition hover:bg-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div className="rounded-2xl border-4 border-white bg-mamoru-coral px-4 py-1.5 text-center text-white shadow-md">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-white/85">
              Waktu
            </span>
            <span className="font-display text-2xl font-bold leading-none">
              {timeLeft}s
            </span>
          </div>
        </div>

        <div className="rounded-2xl border-4 border-white bg-mamoru-yellow px-4 py-1.5 text-mamoru-ink shadow-md">
          <span className="flex items-center gap-1.5 font-display text-lg font-bold">
            <Star className="h-4 w-4 fill-current" />
            {score} / 150
          </span>
        </div>
      </div>

      {!hasStarted ? (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-lg rounded-[36px] border-4 border-white bg-white p-7 text-center shadow-2xl sm:p-9">
            <img
              src={gameColorTrain}
              alt="Color Train"
              className="mx-auto h-28 w-28 object-contain"
            />
            <h1 className="mt-3 font-display text-3xl font-bold text-mamoru-ink">
              Cara Bermain Color Train
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Muat bola warna yang tepat ke 5 gerbong di setiap kereta!
            </p>

            <div className="mt-5 space-y-2.5 text-left text-sm font-semibold text-slate-700">
              <div className="flex items-center gap-3 rounded-2xl bg-purple-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mamoru-purple font-display font-bold text-white">
                  1
                </span>
                <span>Kereta Jerapah, Dino, dan Koala masuk satu per satu dari kanan.</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-amber-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mamoru-yellow font-display font-bold text-mamoru-ink">
                  2
                </span>
                <span>Masukkan bola Merah, Hijau, atau Biru sesuai tanda warna gerbong aktif.</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mamoru-grass font-display font-bold text-white">
                  3
                </span>
                <span>Benar +10 poin, salah -5 poin. Tersedia 15 bola (5 tiap warna) untuk 3 kereta!</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartGame}
              className="btn-tactile mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-mamoru-purple py-3.5 font-display text-lg font-bold text-white shadow-[0_5px_0_#7B2CBF]"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Mulai Bermain</span>
            </button>
          </div>
        </div>
      ) : isFinished ? (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-[36px] border-4 border-white bg-white p-8 text-center shadow-2xl">
            <img
              src={trainKoala}
              alt="Kereta selesai"
              className="mx-auto h-32 w-32 object-contain"
            />
            <h1 className="mt-3 font-display text-3xl font-bold text-mamoru-ink">
              Kereta Warna Selesai!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {child ? `${child.name} berhasil` : "Kamu berhasil"} mengisi{" "}
              <strong>{correctCount} gerbong</strong> dengan skor{" "}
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
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-20 flex flex-1 flex-col justify-between px-4 pb-5 pt-2 sm:px-8">
          <div className="text-center">
            <span className="inline-block rounded-full bg-white/90 px-4 py-1 font-display text-xs font-bold text-mamoru-purple shadow-xs sm:text-sm">
              {currentTrain.label} · Kereta {trainIndex + 1}/{TOTAL_TRAINS}
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold text-mamoru-ink drop-shadow-xs sm:text-4xl">
              {isTransitioning ? (
                "Kereta Berangkat!"
              ) : (
                <>
                  Masukkan{" "}
                  <span className="text-mamoru-purple">{targetMeta?.label}</span>
                </>
              )}
            </h1>
          </div>

          <div className="relative my-auto w-full overflow-hidden py-4">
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
                <div className="flex min-w-[640px] items-end justify-center gap-3 px-4">
                  <img
                    src={currentTrain.image}
                    alt={currentTrain.label}
                    className="h-28 w-28 object-contain drop-shadow-md sm:h-32 sm:w-32"
                  />

                  {wagons.map((slot, idx) => {
                    const slotMeta = BALL_OPTIONS.find(
                      (b) => b.color === slot.targetColor,
                    );
                    const isActive =
                      idx === activeWagonIndex && !isTransitioning;
                    return (
                      <div
                        key={idx}
                        className={`flex flex-col items-center rounded-3xl border-2 px-2 py-1.5 transition ${
                          isActive
                            ? "scale-110 border-white bg-white/80 shadow-lg"
                            : "border-transparent"
                        }`}
                      >
                        <span
                          className={`mb-1 h-3.5 w-3.5 rounded-full border-2 border-white shadow-xs ${slotMeta?.dotClass}`}
                        />
                        <img
                          src={slot.filled ? slotMeta?.wagonImg : wagonEmpty}
                          alt={`Gerbong ${idx + 1}`}
                          className="h-20 w-24 object-contain sm:h-24 sm:w-28"
                        />
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mx-auto mt-1 h-3 w-full max-w-5xl rounded-full border-y-2 border-[#5C3A21] bg-[#8D5524] shadow-md" />
          </div>

          <div className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-3 sm:gap-4">
            {BALL_OPTIONS.map((ball) => (
              <button
                key={ball.color}
                type="button"
                disabled={pool[ball.color] <= 0}
                onClick={() => {
                  setIsAutoDemo(false);
                  handleDropBall(ball.color);
                }}
                className={`btn-tactile flex flex-col items-center gap-1 rounded-3xl border-2 px-3 py-3.5 font-display text-sm font-bold disabled:opacity-45 sm:text-base ${ball.btnClass}`}
              >
                <img
                  src={ball.ballImg}
                  alt={ball.label}
                  className="h-11 w-11 object-contain drop-shadow-xs sm:h-12 sm:w-12"
                />
                <span>{ball.label}</span>
                <span className="rounded-full bg-white/25 px-2.5 py-0.5 text-[11px]">
                  Sisa {pool[ball.color]}/5
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
