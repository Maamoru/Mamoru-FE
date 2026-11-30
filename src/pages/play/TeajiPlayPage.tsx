import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Play, RotateCcw, Star } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useMutationRecordGameSession, useQueryGetChildren } from "@/api";
import { dino, gameTeaji, giraffe, koalaJump } from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";

interface TeajiSize {
  label: "Small" | "Medium" | "Large" | "Extra Large";
  target: number;
  maxCapacity: number;
  cupHeightClass: string;
}

const TEAJI_SIZES: TeajiSize[] = [
  { label: "Small", target: 30, maxCapacity: 60, cupHeightClass: "h-36 sm:h-44" },
  { label: "Medium", target: 50, maxCapacity: 90, cupHeightClass: "h-44 sm:h-52" },
  { label: "Large", target: 100, maxCapacity: 140, cupHeightClass: "h-52 sm:h-60" },
  {
    label: "Extra Large",
    target: 120,
    maxCapacity: 160,
    cupHeightClass: "h-56 sm:h-64",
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

  const [hasStarted, setHasStarted] = useState(false);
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
    setLastEarned(null);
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
    }, 600);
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
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#FDF1DC] select-none">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, #F7DFB7 0px, #F7DFB7 48px, #FDF1DC 48px, #FDF1DC 96px)",
        }}
      />

      <div className="pointer-events-none absolute inset-x-0 top-[26%] z-10 h-4 border-y-2 border-[#7F4F24]/50 bg-[#A47148]/80 shadow-sm" />

      <div className="pointer-events-none relative z-20 flex h-9 w-full overflow-hidden shadow-md">
        {Array.from({ length: 18 }).map((_, idx) => (
          <div
            key={idx}
            className={`h-full flex-1 rounded-b-2xl ${
              idx % 2 === 0 ? "bg-[#D95D39]" : "bg-[#FFF8EB]"
            }`}
          />
        ))}
      </div>

      <div className="relative z-30 flex items-start justify-between px-4 pt-3 sm:px-8 sm:pt-4">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            aria-label="Kembali ke Dashboard"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#8D5524]/40 bg-white/95 text-[#582F0E] shadow-sm transition hover:bg-amber-50"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div className="rounded-2xl border-4 border-[#6B4226] bg-[#2D1E17] px-5 py-1.5 text-center shadow-lg">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-amber-300">
              Waktu
            </span>
            <span className="font-display text-2xl font-bold leading-none text-white sm:text-3xl">
              {timeLeft}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border-4 border-[#6B4226] bg-[#FFF8EB] px-7 py-2 shadow-lg">
          <span className="font-display text-2xl font-bold tracking-wide text-[#582F0E] sm:text-3xl">
            Teaji
          </span>
        </div>
      </div>

      {!hasStarted ? (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-lg rounded-[36px] border-4 border-[#8D5524] bg-[#FFFDF8] p-7 text-center shadow-2xl sm:p-9">
            <img
              src={gameTeaji}
              alt="Teaji"
              className="mx-auto h-28 w-28 object-contain"
            />
            <h1 className="mt-3 font-display text-3xl font-bold text-[#582F0E]">
              Cara Bermain Teaji
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Jadilah barista cilik dan tuangkan minuman tepat di garis hijau!
            </p>

            <div className="mt-5 space-y-2.5 text-left text-sm font-semibold text-slate-700">
              <div className="flex items-center gap-3 rounded-2xl bg-amber-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mamoru-yellow font-display font-bold text-mamoru-ink">
                  1
                </span>
                <span>Lihat ukuran gelas pesanan maskot (Small, Medium, Large, XL).</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mamoru-grass font-display font-bold text-white">
                  2
                </span>
                <span>Tekan &amp; tahan tombol untuk menuang, lalu lepas tepat di garis hijau!</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-sky-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mamoru-sky font-display font-bold text-white">
                  3
                </span>
                <span>Selesaikan 5 gelas dalam 30 detik untuk meraih skor maksimal 50 poin.</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartGame}
              className="btn-tactile mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-mamoru-yellow py-3.5 font-display text-lg font-bold text-mamoru-ink shadow-[0_5px_0_#D97706]"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Mulai Bermain</span>
            </button>
          </div>
        </div>
      ) : isFinished ? (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-[36px] border-4 border-[#8D5524] bg-white p-8 text-center shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-500">
              <Star className="h-9 w-9 fill-current" />
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold text-mamoru-ink">
              Shift Teaji Selesai!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {child ? `${child.name} melayani` : "Kamu melayani"}{" "}
              <strong>{roundScores.length} pelanggan</strong> dengan skor{" "}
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
          <div className="mx-auto flex w-full max-w-6xl flex-1 items-end justify-between px-4 sm:px-10">
            <div className="flex items-end gap-4 sm:gap-8">
              <div className="hidden flex-col items-center pb-2 md:flex">
                <div className="relative flex h-24 w-20 flex-col items-center justify-center rounded-b-2xl rounded-t-lg border-4 border-[#6B4226]/70 bg-white/80 shadow-md">
                  <div className="absolute -top-3 h-3 w-14 rounded-t-lg border-2 border-[#6B4226] bg-[#D4A373]" />
                  <Star className="h-5 w-5 fill-mamoru-yellow text-amber-500" />
                  <span className="font-display text-lg font-bold text-[#582F0E]">
                    {totalScore}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center">
                <div className="relative mb-2 rounded-3xl border-4 border-[#6B4226] bg-white px-5 py-2.5 shadow-lg">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
                    Pesanan {currentCustomer.name}
                  </p>
                  <p className="font-display text-xl font-bold text-mamoru-ink sm:text-2xl">
                    {currentRound.label} ·{" "}
                    <span className="text-mamoru-grass">
                      {currentRound.target}
                    </span>
                  </p>
                  <div className="absolute -bottom-2.5 left-10 h-4 w-4 rotate-45 border-b-4 border-r-4 border-[#6B4226] bg-white" />
                </div>

                <img
                  src={currentCustomer.image}
                  alt={currentCustomer.name}
                  className="-mb-3 h-48 w-48 object-contain object-bottom sm:h-60 sm:w-60"
                />
              </div>
            </div>

            <div className="relative flex items-end gap-4 sm:gap-6">
              <div className="hidden items-end gap-2 pb-1 lg:flex">
                {TEAJI_SIZES.map((sz) => {
                  const isCurrent = sz.label === currentRound.label;
                  return (
                    <div
                      key={sz.label}
                      className={`w-7 rounded-b-lg rounded-t-sm border-2 transition ${
                        isCurrent
                          ? "border-mamoru-grass bg-amber-200/80"
                          : "border-[#6B4226]/40 bg-white/50"
                      }`}
                      style={{
                        height: `${Math.round((sz.target / 120) * 64) + 24}px`,
                      }}
                    />
                  );
                })}
              </div>

              <div className="relative flex flex-col items-center">
                {lastEarned !== null && (
                  <span className="absolute -top-12 z-30 rounded-full bg-mamoru-grass px-4 py-1 font-display text-base font-bold text-white shadow-md">
                    +{lastEarned} Poin!
                  </span>
                )}

                <div className="relative flex flex-col items-center">
                  <div className="relative flex items-center">
                    <div
                      className={`h-3.5 w-16 origin-right rounded-full border-2 border-[#475569] bg-[#CBD5E1] transition-transform duration-150 ${
                        isPouring ? "-rotate-25" : "rotate-0"
                      }`}
                    />
                    <div className="h-9 w-10 rounded-xl border-4 border-[#475569] bg-[#94A3B8] shadow-md" />
                    <div className="h-5 w-12 border-y-4 border-[#475569] bg-[#94A3B8]" />
                  </div>

                  <div className="relative flex h-14 w-full justify-center">
                    {isPouring && (
                      <div className="h-full w-3.5 bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 shadow-[0_0_12px_rgba(245,158,11,0.6)]" />
                    )}
                  </div>

                  <div
                    className={`relative w-32 overflow-hidden rounded-b-[30px] rounded-t-xl border-[5px] border-[#582F0E]/80 bg-white/85 shadow-inner sm:w-40 ${currentRound.cupHeightClass}`}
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
                      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#B45309] via-[#E5A93B] to-[#FDE68A] transition-all duration-75"
                      style={{ height: `${fillPct}%` }}
                    >
                      <div className="h-3 w-full bg-white/55" />
                      <div className="absolute inset-x-3 bottom-2 flex justify-around">
                        <span className="h-3.5 w-3.5 rounded-full bg-[#3E2723]" />
                        <span className="h-3.5 w-3.5 rounded-full bg-[#3E2723]" />
                        <span className="h-3.5 w-3.5 rounded-full bg-[#3E2723]" />
                        <span className="h-3.5 w-3.5 rounded-full bg-[#3E2723]" />
                      </div>
                    </div>

                    <div className="relative z-10 flex h-full items-center justify-center">
                      <span className="rounded-xl bg-white/85 px-2.5 py-0.5 font-display text-2xl font-bold text-[#4A2C1D]">
                        {Math.round(fillLevel)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="hidden h-72 w-24 flex-col justify-between rounded-tl-3xl border-l-4 border-t-4 border-[#582F0E] bg-gradient-to-b from-[#475569] to-[#334155] p-3 text-center text-white shadow-2xl sm:flex">
                <span className="rounded-xl bg-[#1E293B] py-1.5 font-display text-xs font-bold text-amber-300">
                  {roundIndex + 1}/{TOTAL_ROUNDS}
                </span>
                <div className="mx-auto h-24 w-3 rounded-full bg-[#1E293B]">
                  <div
                    className="w-full rounded-full bg-amber-400 transition-all"
                    style={{ height: `${fillPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold tracking-widest text-slate-300">
                  TAP
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-30 h-20 border-t-[8px] border-[#6B4226] bg-gradient-to-b from-[#C68B59] via-[#B07340] to-[#8D5524] px-6 shadow-[0_-8px_24px_rgba(88,47,14,0.28)] sm:h-24">
            <div className="mx-auto flex h-full max-w-6xl items-center justify-between">
              <div className="flex items-center gap-2 rounded-2xl bg-[#582F0E]/65 px-4 py-2 text-white">
                <Star className="h-5 w-5 fill-mamoru-yellow text-mamoru-yellow" />
                <span className="font-display text-lg font-bold">
                  {totalScore} / 50
                </span>
              </div>

              <div className="flex items-center gap-2">
                {Array.from({ length: TOTAL_ROUNDS }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-4 w-4 rounded-full border-2 border-[#FFF8EB] transition ${
                      idx < roundScores.length
                        ? "bg-mamoru-grass"
                        : idx === roundIndex
                          ? "scale-125 bg-mamoru-yellow"
                          : "bg-white/25"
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
