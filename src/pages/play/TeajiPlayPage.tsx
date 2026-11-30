import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Bot, RotateCcw, Star } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useMutationRecordGameSession, useQueryGetChildren } from "@/api";
import { dino, giraffe, koalaJump } from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";

interface TeajiSize {
  label: "Small" | "Medium" | "Large" | "Extra Large";
  target: number;
  maxCapacity: number;
  cupHeightClass: string;
}

const TEAJI_SIZES: TeajiSize[] = [
  { label: "Small", target: 30, maxCapacity: 60, cupHeightClass: "h-40 sm:h-48" },
  { label: "Medium", target: 50, maxCapacity: 90, cupHeightClass: "h-48 sm:h-56" },
  { label: "Large", target: 100, maxCapacity: 140, cupHeightClass: "h-56 sm:h-64" },
  {
    label: "Extra Large",
    target: 120,
    maxCapacity: 160,
    cupHeightClass: "h-60 sm:h-72",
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
  const { childId } = useParams();
  const { data: childrenList = [], isLoading } = useQueryGetChildren();
  const recordGameMutation = useMutationRecordGameSession();

  const child =
    childrenList.find((item) => item.id === childId) ?? childrenList[0] ?? null;

  const [rounds, setRounds] = useState<TeajiSize[]>(() => generateRounds());
  const [roundIndex, setRoundIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [fillLevel, setFillLevel] = useState(0);
  const [isPouring, setIsPouring] = useState(false);
  const [isAutoDemo, setIsAutoDemo] = useState(true);
  const [roundScores, setRoundScores] = useState<number[]>([]);
  const [lastEarned, setLastEarned] = useState<number | null>(null);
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

  function handleRestart() {
    finishedRef.current = false;
    startedAtRef.current = Date.now();
    setRounds(generateRounds());
    setRoundIndex(0);
    setTimeLeft(TOTAL_SECONDS);
    setFillLevel(0);
    setIsPouring(false);
    setRoundScores([]);
    setLastEarned(null);
    setIsFinished(false);
  }

  useEffect(() => {
    if (isFinished) return;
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
  }, [isFinished]);

  useEffect(() => {
    if (timeLeft === 0 && !isFinished) {
      finishGame(roundScores);
    }
  }, [timeLeft, isFinished, roundScores, finishGame]);

  useEffect(() => {
    if (!isPouring || isFinished) return;
    const interval = window.setInterval(() => {
      setFillLevel((prev) =>
        Math.min(
          currentRound.maxCapacity,
          prev + currentRound.maxCapacity / 44,
        ),
      );
    }, 40);
    return () => window.clearInterval(interval);
  }, [isPouring, isFinished, currentRound]);

  const handleRelease = useCallback(() => {
    if (!isPouring || isFinished) return;
    setIsPouring(false);

    const roundedFill = Math.round(fillLevel);
    const earned = calculateTeajiRoundScore(roundedFill, currentRound.target);
    const nextScores = [...roundScores, earned];
    setRoundScores(nextScores);
    setLastEarned(earned);

    if (roundIndex + 1 >= TOTAL_ROUNDS) {
      window.setTimeout(() => finishGame(nextScores), 550);
    } else {
      window.setTimeout(() => {
        setRoundIndex((prev) => prev + 1);
        setFillLevel(0);
        setLastEarned(null);
      }, 700);
    }
  }, [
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
      if (isFinished) return;
      setIsAutoDemo(false);
      if (event.action === "PRESS") {
        setIsPouring(true);
      } else {
        handleRelease();
      }
    },
    [handleRelease, isFinished],
  );

  useEffect(() => {
    if (!isAutoDemo || isFinished || isPouring || fillLevel > 0) return;
    const startTimer = window.setTimeout(() => {
      setIsPouring(true);
    }, 600);
    return () => window.clearTimeout(startTimer);
  }, [isAutoDemo, isFinished, isPouring, fillLevel, roundIndex]);

  useEffect(() => {
    if (!isAutoDemo || isFinished || !isPouring) return;
    if (fillLevel >= currentRound.target - 1) {
      handleRelease();
    }
  }, [isAutoDemo, isFinished, isPouring, fillLevel, currentRound, handleRelease]);

  useHardwareButtonEvents(!isFinished, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.code === "Space" && !event.repeat && !isFinished) {
        event.preventDefault();
        setIsAutoDemo(false);
        setIsPouring(true);
      }
    }
    function handleKeyUp(event: KeyboardEvent) {
      if (event.code === "Space") {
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
  }, [handleRelease, isFinished]);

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
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#FFF6E5] select-none">
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, #FDE7C2 0px, #FDE7C2 42px, #FFF6E5 42px, #FFF6E5 84px)",
        }}
      />

      <div className="pointer-events-none relative z-20 flex h-8 w-full overflow-hidden shadow-sm">
        {Array.from({ length: 18 }).map((_, idx) => (
          <div
            key={idx}
            className={`h-full flex-1 rounded-b-2xl ${
              idx % 2 === 0 ? "bg-[#E76F51]" : "bg-[#FFF8EB]"
            }`}
          />
        ))}
      </div>

      <div className="relative z-30 flex items-start justify-between px-4 pt-3 sm:px-8 sm:pt-5">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            aria-label="Kembali ke Dashboard"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#D4A373] bg-white/95 text-[#6B4226] shadow-sm transition hover:bg-amber-50"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div className="rounded-2xl border-4 border-[#8D5524] bg-[#2D1E17] px-5 py-2 text-center shadow-md">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-amber-300">
              Waktu
            </span>
            <span className="font-display text-2xl font-bold leading-none text-white sm:text-3xl">
              {timeLeft}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsAutoDemo((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 font-display text-xs font-bold shadow-sm transition ${
              isAutoDemo
                ? "border-amber-600 bg-mamoru-yellow text-mamoru-ink"
                : "border-[#D4A373] bg-white/95 text-[#6B4226]"
            }`}
          >
            <Bot className="h-4 w-4" />
            <span>{isAutoDemo ? "Auto" : "Manual"}</span>
          </button>

          <div className="rounded-2xl border-4 border-[#8D5524] bg-[#FFF8EB] px-6 py-2 shadow-md">
            <span className="font-display text-2xl font-bold tracking-wide text-[#6B4226] sm:text-3xl">
              Teaji
            </span>
          </div>
        </div>
      </div>

      {isFinished ? (
        <div className="relative z-30 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-[36px] border-4 border-[#D4A373] bg-white p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-500">
              <Star className="h-9 w-9 fill-current" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold text-mamoru-ink">
              Shift Teaji Selesai!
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
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-yellow px-6 py-3 font-display text-sm font-bold text-mamoru-ink shadow-[0_4px_0_#E09F3E]"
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
        <div className="relative z-20 flex flex-1 flex-col justify-end">
          <div className="mx-auto flex w-full max-w-5xl flex-1 items-end justify-between px-4 pb-0 sm:px-10">
            <div className="flex flex-col items-center">
              <div className="relative mb-3 rounded-3xl border-4 border-[#8D5524] bg-white px-5 py-3 shadow-lg">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                  Pesanan {currentCustomer.name}
                </p>
                <p className="font-display text-xl font-bold text-mamoru-ink sm:text-2xl">
                  {currentRound.label} ·{" "}
                  <span className="text-mamoru-grass">{currentRound.target}</span>
                </p>
                <div className="absolute -bottom-2.5 left-10 h-4 w-4 rotate-45 border-b-4 border-r-4 border-[#8D5524] bg-white" />
              </div>

              <img
                src={currentCustomer.image}
                alt={currentCustomer.name}
                className="h-44 w-44 object-contain object-bottom sm:h-56 sm:w-56"
              />
            </div>

            <div className="relative flex items-end gap-4 sm:gap-8">
              <div className="relative flex flex-col items-center">
                {lastEarned !== null && (
                  <span className="mb-2 rounded-full bg-mamoru-grass px-3.5 py-1 font-display text-sm font-bold text-white shadow-md">
                    +{lastEarned} Poin!
                  </span>
                )}

                <div className="relative flex flex-col items-center">
                  <div className="relative z-10 h-7 w-14 rounded-t-xl border-4 border-[#6B4226] bg-[#94A3B8]" />
                  {isPouring && (
                    <div className="h-14 w-3.5 animate-pulse bg-gradient-to-b from-amber-400 to-amber-500" />
                  )}
                  {!isPouring && <div className="h-14 w-3.5" />}

                  <div
                    className={`relative w-32 overflow-hidden rounded-b-[28px] rounded-t-xl border-[5px] border-[#6B4226]/80 bg-white/85 shadow-inner sm:w-40 ${currentRound.cupHeightClass}`}
                  >
                    <div
                      className="absolute inset-x-0 z-20 border-t-4 border-dashed border-mamoru-grass"
                      style={{ bottom: `${targetPct}%` }}
                    >
                      <span className="absolute -top-6 right-1.5 rounded-full bg-mamoru-grass px-2 py-0.5 text-[10px] font-bold text-white">
                        {currentRound.target}
                      </span>
                    </div>

                    <div
                      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#C87D28] via-[#E5A93B] to-[#F6D365] transition-all duration-75"
                      style={{ height: `${fillPct}%` }}
                    >
                      <div className="h-2.5 w-full bg-white/45" />
                      <div className="absolute inset-x-3 bottom-2 flex justify-around">
                        <span className="h-3.5 w-3.5 rounded-full bg-[#3E2723]" />
                        <span className="h-3.5 w-3.5 rounded-full bg-[#3E2723]" />
                        <span className="h-3.5 w-3.5 rounded-full bg-[#3E2723]" />
                        <span className="h-3.5 w-3.5 rounded-full bg-[#3E2723]" />
                      </div>
                    </div>

                    <div className="relative z-10 flex h-full items-center justify-center">
                      <span className="rounded-xl bg-white/80 px-2.5 py-0.5 font-display text-2xl font-bold text-[#4A2C1D]">
                        {Math.round(fillLevel)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="hidden h-72 w-40 flex-col justify-between rounded-t-[32px] border-4 border-b-0 border-[#6B4226] bg-gradient-to-b from-[#475569] to-[#334155] p-4 text-white shadow-xl md:flex">
                <div className="rounded-2xl bg-[#1E293B] p-3 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                    Gelas
                  </p>
                  <p className="font-display text-xl font-bold">
                    {roundIndex + 1} / {TOTAL_ROUNDS}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2.5 w-full rounded-full bg-emerald-400" />
                  <div className="h-2.5 w-2/3 rounded-full bg-amber-300" />
                </div>

                <div className="rounded-2xl bg-[#1E293B] p-2.5 text-center text-[11px] font-bold text-slate-300">
                  TEAJI TAP
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-30 border-t-[6px] border-[#8D5524] bg-gradient-to-b from-[#C68B59] to-[#A46B3C] px-4 py-4 shadow-[0_-6px_20px_rgba(74,44,29,0.2)] sm:px-10">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
              <div className="flex items-center gap-3 rounded-2xl border-2 border-[#FFF8EB]/50 bg-[#6B4226]/70 px-4 py-2 text-white">
                <Star className="h-5 w-5 fill-mamoru-yellow text-mamoru-yellow" />
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-200">
                    Skor Jar
                  </span>
                  <span className="font-display text-lg font-bold leading-none">
                    {totalScore} / 50
                  </span>
                </div>
              </div>

              <button
                type="button"
                onMouseDown={() => {
                  setIsAutoDemo(false);
                  setIsPouring(true);
                }}
                onMouseUp={handleRelease}
                onMouseLeave={handleRelease}
                onTouchStart={(event) => {
                  event.preventDefault();
                  setIsAutoDemo(false);
                  setIsPouring(true);
                }}
                onTouchEnd={(event) => {
                  event.preventDefault();
                  handleRelease();
                }}
                className="btn-tactile flex-1 max-w-md rounded-2xl bg-mamoru-yellow py-3.5 font-display text-base font-bold text-mamoru-ink shadow-[0_5px_0_#D97706] sm:text-lg"
              >
                {isPouring ? "Lepas di Garis Hijau!" : "Tahan untuk Tuang Teaji"}
              </button>

              <div className="hidden items-center gap-1.5 sm:flex">
                {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-3.5 w-3.5 rounded-full border-2 border-white ${
                      idx < roundScores.length
                        ? "bg-mamoru-grass"
                        : idx === roundIndex
                          ? "bg-mamoru-yellow"
                          : "bg-white/30"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
