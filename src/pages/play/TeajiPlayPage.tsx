import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, RotateCcw, Star } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutationRecordGameSession, useQueryGetChildren } from "@/api";
import { dino, giraffe, koalaJump } from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";
import { GameTutorial } from "./components";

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
    cupClass: "h-36 w-28 sm:h-40 sm:w-32 rounded-b-[24px]",
  },
  {
    label: "Medium",
    target: 50,
    maxCapacity: 90,
    cupClass: "h-44 w-32 sm:h-48 sm:w-36 rounded-b-[28px]",
  },
  {
    label: "Large",
    target: 100,
    maxCapacity: 140,
    cupClass: "h-52 w-32 sm:h-60 sm:w-36 rounded-b-[28px]",
  },
  {
    label: "Extra Large",
    target: 120,
    maxCapacity: 160,
    cupClass: "h-56 w-40 sm:h-64 sm:w-44 rounded-b-[34px]",
  },
];

const CUSTOMERS = [
  { name: "Jerapah", image: giraffe },
  { name: "Koala", image: koalaJump },
  { name: "Dino", image: dino },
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

export default function TeajiPlayPage() {
  const navigate = useNavigate();
  const { childId } = useParams();
  const { data: childrenList = [], isLoading } = useQueryGetChildren();
  const recordGameMutation = useMutationRecordGameSession();

  const child =
    childrenList.find((item) => item.id === childId) ?? childrenList[0] ?? null;

  const [hasStarted, setHasStarted] = useState(false);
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
  const [isFinished, setIsFinished] = useState(false);

  const startedAtRef = useRef(Date.now());
  const finishedRef = useRef(false);
  const currentRound = rounds[roundIndex];
  const currentCustomer = CUSTOMERS[roundIndex % CUSTOMERS.length];

  const finishGame = useCallback(
    (finalScores: number[]) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setIsPouring(false);
      setIsFinished(true);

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

  function handleStartGame() {
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    setHasStarted(true);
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
    setIsFinished(false);
    setHasStarted(true);
  }

  useEffect(() => {
    if (!hasStarted || isFinished) return;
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
  }, [hasStarted, isFinished]);

  useEffect(() => {
    if (hasStarted && timeLeft === 0 && !isFinished) {
      finishGame(roundScores);
    }
  }, [hasStarted, timeLeft, isFinished, roundScores, finishGame]);

  useEffect(() => {
    if (!hasStarted || !isPouring || isFinished) return;
    const interval = window.setInterval(() => {
      setFillLevel((prev) =>
        Math.min(
          currentRound.maxCapacity,
          prev + currentRound.maxCapacity / 44,
        ),
      );
    }, 40);
    return () => window.clearInterval(interval);
  }, [hasStarted, isPouring, isFinished, currentRound]);

  const handleRelease = useCallback(() => {
    if (!hasStarted || !isPouring || isFinished) return;
    setIsPouring(false);

    const roundedFill = Math.round(fillLevel);
    const earned = calculateTeajiRoundScore(roundedFill, currentRound.target);
    const nextScores = [...roundScores, earned];
    setRoundScores(nextScores);
    setJudgment({
      earned,
      label: earned === 10 ? "Sempurna!" : earned >= 7 ? "Mantap!" : "Hampir!",
    });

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
    hasStarted,
    isPouring,
    isFinished,
    fillLevel,
    currentRound,
    roundScores,
    roundIndex,
    finishGame,
  ]);

  const handleHardwareEvent = useCallback(
    (event: { action: "PRESS" | "RELEASE" }) => {
      if (!hasStarted || isFinished) return;
      setIsAutoDemo(false);
      if (event.action === "PRESS") {
        setIsPouring(true);
      } else {
        handleRelease();
      }
    },
    [hasStarted, handleRelease, isFinished],
  );

  useEffect(() => {
    if (!hasStarted || !isAutoDemo || isFinished || isPouring || fillLevel > 0) {
      return;
    }
    const startTimer = window.setTimeout(() => {
      setIsPouring(true);
    }, 650);
    return () => window.clearTimeout(startTimer);
  }, [hasStarted, isAutoDemo, isFinished, isPouring, fillLevel, roundIndex]);

  useEffect(() => {
    if (!hasStarted || !isAutoDemo || isFinished || !isPouring) return;
    if (fillLevel >= currentRound.target - 1) {
      handleRelease();
    }
  }, [
    hasStarted,
    isAutoDemo,
    isFinished,
    isPouring,
    fillLevel,
    currentRound,
    handleRelease,
  ]);

  useHardwareButtonEvents(hasStarted && !isFinished, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code === "Space" && !event.repeat && hasStarted && !isFinished) {
        event.preventDefault();
        setIsAutoDemo(false);
        setIsPouring(true);
      }
    }
    function handleKeyUp(event: KeyboardEvent) {
      if (event.code === "Space" && hasStarted) {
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
  }, [hasStarted, handleRelease, isFinished]);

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

  return (
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#2C1E1A] select-none">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 42% 35%, #593A2E 0%, #3A251E 52%, #241612 100%)",
        }}
      />

      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[76%] opacity-15"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, #FDE68A 0px, #FDE68A 2px, transparent 2px, transparent 72px)",
        }}
      />

      <div className="pointer-events-none absolute left-1/4 top-0 z-10 flex flex-col items-center">
        <div className="h-12 w-1 bg-[#1B110E]" />
        <div className="h-7 w-16 rounded-t-full border-b-4 border-amber-300 bg-[#B45309] shadow-[0_12px_45px_rgba(253,224,71,0.5)]" />
      </div>
      <div className="pointer-events-none absolute right-1/3 top-0 z-10 hidden flex-col items-center sm:flex">
        <div className="h-10 w-1 bg-[#1B110E]" />
        <div className="h-7 w-16 rounded-t-full border-b-4 border-amber-300 bg-[#B45309] shadow-[0_12px_45px_rgba(253,224,71,0.5)]" />
      </div>

      <Link
        to="/dashboard"
        aria-label="Kembali ke Dashboard"
        className="absolute left-4 top-4 z-40 flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-amber-200/30 bg-[#3A251E]/90 text-amber-100 shadow-md transition hover:bg-[#593A2E]"
      >
        <ArrowLeft className="h-5 w-5" />
      </Link>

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

      {!hasStarted ? (
        <GameTutorial
          mode="TEAJI"
          childName={child?.name}
          onBack={() => navigate("/dashboard")}
          onStart={handleStartGame}
        />
      ) : isFinished ? (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-[36px] border-4 border-[#D4A373] bg-[#FFFDF8] p-8 text-center shadow-2xl">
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
      ) : (
        <div
          className="relative z-20 flex flex-1 flex-col justify-end"
          onMouseDown={() => {
            setIsAutoDemo(false);
            setIsPouring(true);
          }}
          onMouseUp={handleRelease}
          onTouchStart={(event) => {
            event.preventDefault();
            setIsAutoDemo(false);
            setIsPouring(true);
          }}
          onTouchEnd={(event) => {
            event.preventDefault();
            handleRelease();
          }}
        >
          <div className="pointer-events-none absolute right-0 top-[14%] z-30 flex items-start">
            <div className="flex flex-col items-end pt-7">
              <div className="flex items-center">
                <div
                  className={`h-4 w-20 origin-right rounded-full border-2 border-[#451A03] bg-gradient-to-r from-[#FDE68A] to-[#D97706] shadow-md transition-transform duration-150 sm:w-28 ${
                    isPouring ? "-rotate-[28deg]" : "rotate-0"
                  }`}
                />
                <div className="relative flex flex-col items-center">
                  <div className="h-5 w-8 rounded-t-lg border-2 border-[#451A03] bg-[#F59E0B]" />
                  <div className="h-10 w-10 rounded-xl border-4 border-[#451A03] bg-[#D97706] shadow-md" />
                  <div className="h-5 w-5 rounded-b-md border-x-2 border-b-2 border-[#451A03] bg-[#B45309]" />
                </div>
                <div className="h-7 w-10 border-y-4 border-[#451A03] bg-[#D97706] sm:w-16" />
              </div>
            </div>

            <div className="flex h-64 w-16 flex-col items-center justify-center rounded-l-3xl border-y-4 border-l-4 border-[#451A03] bg-gradient-to-b from-[#FEF3C7] via-[#FDE68A] to-[#F59E0B] shadow-2xl sm:h-72 sm:w-20">
              <span
                className="font-display text-2xl font-bold tracking-[0.28em] text-[#582F0E] sm:text-3xl"
                style={{ writingMode: "vertical-rl", textOrientation: "upright" }}
              >
                TEAJI
              </span>
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-6xl flex-1 items-end justify-between px-4 pb-0 sm:px-10">
            <div className="relative z-30 hidden flex-col items-center pb-1 sm:flex">
              <div className="relative flex h-28 w-24 flex-col items-center justify-center rounded-b-[24px] rounded-t-xl border-4 border-amber-100/80 bg-white/15 backdrop-blur-xs shadow-lg">
                <div className="absolute -top-3.5 h-3.5 w-16 rounded-t-lg border-2 border-[#451A03] bg-[#B45309]" />
                <div className="flex items-center gap-1 rounded-xl bg-[#FFF8EB] px-2.5 py-1 shadow-xs">
                  <Star className="h-4 w-4 fill-mamoru-yellow text-amber-500" />
                  <span className="font-display text-lg font-bold text-[#582F0E]">
                    {totalScore}
                  </span>
                </div>
                <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-amber-100/90">
                  Tip Jar
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`customer-${roundIndex}`}
                initial={{ x: -50, opacity: 0 }}
                animate={{
                  x: 0,
                  opacity: 1,
                  y: judgment ? [0, -10, 0] : 0,
                }}
                exit={{ x: -50, opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="relative z-20 flex flex-col items-center"
              >
                <div className="relative mb-2 rounded-3xl border-4 border-[#582F0E] bg-[#FFFDF8] px-5 py-2.5 shadow-xl">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                    {judgment ? judgment.label : `${currentCustomer.name} pesan`}
                  </p>
                  <p className="font-display text-xl font-bold text-[#3A251E] sm:text-2xl">
                    {judgment ? (
                      <span className="text-mamoru-grass">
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
                  <div className="absolute -bottom-2.5 left-10 h-4 w-4 rotate-45 border-b-4 border-r-4 border-[#582F0E] bg-[#FFFDF8]" />
                </div>

                <img
                  src={currentCustomer.image}
                  alt={currentCustomer.name}
                  className="-mb-4 h-48 w-48 object-contain object-bottom drop-shadow-[0_8px_16px_rgba(0,0,0,0.4)] sm:h-64 sm:w-64"
                />
              </motion.div>
            </AnimatePresence>

            <div className="relative z-30 mr-14 flex flex-col items-center sm:mr-28">
              <div className="relative flex h-24 w-full justify-center">
                {isPouring && (
                  <div className="h-full w-3.5 animate-pulse bg-gradient-to-b from-[#FDE68A] via-[#F59E0B] to-[#D97706] shadow-[0_0_18px_rgba(251,191,36,0.75)]" />
                )}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`cup-${roundIndex}`}
                  initial={{ x: 60, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -60, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`relative overflow-hidden rounded-t-lg border-[5px] border-amber-100/90 bg-white/15 shadow-[0_12px_30px_rgba(0,0,0,0.35)] backdrop-blur-[2px] ${currentRound.cupClass}`}
                >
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
                    <span className="rounded-xl bg-[#241612]/65 px-2.5 py-0.5 font-display text-2xl font-bold text-white">
                      {Math.round(fillLevel)}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative z-30 hidden flex-col items-center pb-1 md:flex">
              <div className="relative flex h-24 w-24 flex-col items-center justify-center rounded-full border-[5px] border-[#FDE68A] bg-[#1F1410] text-white shadow-xl">
                <div className="absolute -top-3.5 h-3 w-7 rounded-t-md bg-[#F59E0B]" />
                <span className="font-display text-3xl font-bold leading-none">
                  {timeLeft}
                </span>
                <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-300">
                  Detik
                </span>
              </div>
            </div>
          </div>

          <div
            className="relative z-30 h-20 border-t-[8px] border-[#451A03] shadow-[0_-10px_28px_rgba(0,0,0,0.45)] sm:h-24"
            style={{
              background:
                "repeating-linear-gradient(180deg, #9A5B2C 0px, #9A5B2C 18px, #854D22 18px, #854D22 22px)",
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
      )}
    </div>
  );
}
