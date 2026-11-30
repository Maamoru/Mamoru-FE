import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Bot, RotateCcw, Wifi, WifiOff } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import {
  useMutationRecordGameSession,
  useQueryGetChildren,
  useQueryGetDeviceReadiness,
} from "@/api";
import { gameTeaji, logoFull } from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";

interface TeajiSize {
  label: "Small" | "Medium" | "Large" | "Extra Large";
  target: number;
  maxCapacity: number;
}

const TEAJI_SIZES: TeajiSize[] = [
  { label: "Small", target: 30, maxCapacity: 60 },
  { label: "Medium", target: 50, maxCapacity: 90 },
  { label: "Large", target: 100, maxCapacity: 140 },
  { label: "Extra Large", target: 120, maxCapacity: 160 },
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
  const { data: deviceStatus } = useQueryGetDeviceReadiness();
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
  const [feedback, setFeedback] = useState(
    "Mode Auto Demo aktif! Klik Mode Manual atau tekan tombol fisik/Spasi kapan saja.",
  );
  const [isFinished, setIsFinished] = useState(false);

  const startedAtRef = useRef(Date.now());
  const finishedRef = useRef(false);
  const currentRound = rounds[roundIndex];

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
    setIsFinished(false);
    setFeedback(
      "Tahan tombol fisik / tombol di bawah / Spasi lalu lepas tepat di garis target!",
    );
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
          prev + currentRound.maxCapacity / 45,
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

    const diff = Math.abs(roundedFill - currentRound.target);
    if (diff <= 3) {
      setFeedback(
        `Pas banget! Isi ${roundedFill} / target ${currentRound.target} (+${earned} poin)`,
      );
    } else {
      setFeedback(
        `Isi ${roundedFill} / target ${currentRound.target} (selisih ${diff}) → +${earned} poin`,
      );
    }

    if (roundIndex + 1 >= TOTAL_ROUNDS) {
      finishGame(nextScores);
    } else {
      window.setTimeout(() => {
        setRoundIndex((prev) => prev + 1);
        setFillLevel(0);
      }, 650);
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
    }, 550);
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
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-amber-50 via-white to-sky-50">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200/70 bg-white/90 px-6 py-4 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-4 py-2 font-display text-sm font-bold text-mamoru-ink transition hover:bg-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Keluar
          </Link>
          <img
            src={logoFull}
            alt="Mamoru"
            className="hidden h-8 w-auto object-contain sm:block"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsAutoDemo((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              isAutoDemo
                ? "bg-amber-500 text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            {isAutoDemo ? "Auto Demo: ON" : "Mode Manual"}
          </button>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
              deviceStatus?.mqttConnected
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {deviceStatus?.mqttConnected ? (
              <Wifi className="h-3.5 w-3.5" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" />
            )}
            {deviceStatus?.mqttConnected ? "MQTT Aktif" : "Simulasi Layar"}
          </span>

          <span className="rounded-2xl bg-amber-100 px-4 py-1.5 font-display text-base font-bold text-amber-900">
            Ronde {Math.min(roundIndex + 1, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}
          </span>
          <span className="rounded-2xl bg-mamoru-sky px-4 py-1.5 font-display text-base font-bold text-white">
            Skor: {totalScore} / 50
          </span>
          <span className="rounded-2xl bg-mamoru-coral px-4 py-1.5 font-display text-lg font-bold text-white">
            {timeLeft}s
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-6 py-10">
        {isFinished ? (
          <div className="w-full max-w-lg rounded-[36px] border-4 border-amber-200 bg-white p-10 text-center shadow-xl">
            <img
              src={gameTeaji}
              alt="Teaji selesai"
              className="mx-auto h-32 w-32 object-contain"
            />
            <h1 className="mt-4 font-display text-4xl font-bold text-mamoru-ink">
              Hebat, {child?.name ?? "Juara"}!
            </h1>
            <p className="mt-2 text-base font-semibold text-slate-600">
              Skor akhir Game 1 · Teaji:{" "}
              <strong className="text-amber-600">{totalScore} / 50 poin</strong>
            </p>
            <p className="mt-1 text-xs font-bold text-slate-500">
              {recordGameMutation.isPending
                ? "Menyimpan sesi ke PostgreSQL..."
                : "Sesi, bintang, dan progres pilar sudah tersimpan!"}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-yellow px-7 py-3.5 font-display text-base font-bold text-mamoru-ink shadow-[0_5px_0_#E09F3E]"
              >
                <RotateCcw className="h-4 w-4" />
                Main Lagi
              </button>
              <Link
                to="/dashboard"
                className="btn-tactile inline-flex items-center justify-center rounded-2xl bg-mamoru-sky px-7 py-3.5 font-display text-base font-bold text-white shadow-[0_5px_0_#0096C7]"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="w-full space-y-8 text-center">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-amber-100 px-4 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
                Toko Minuman Teaji · Mode PRESS
              </span>
              <h1 className="font-display text-3xl font-bold text-mamoru-ink sm:text-4xl">
                Ukuran Gelas:{" "}
                <span className="text-amber-600">{currentRound.label}</span> ·
                Target{" "}
                <span className="text-mamoru-grass">{currentRound.target}</span>
              </h1>
              <p className="text-sm font-semibold text-slate-500">
                Zona aman ±3 dari target (+10 poin) · Pemula atau pro, tetap
                fokus pada garis hijau!
              </p>
            </div>

            <div className="mx-auto flex flex-col items-center justify-center gap-8 sm:flex-row">
              <img
                src={gameTeaji}
                alt="Teaji"
                className="hidden h-44 w-44 rounded-3xl bg-white p-3 shadow-sm object-contain sm:block"
              />

              <div className="relative h-72 w-44 overflow-hidden rounded-b-[40px] rounded-t-2xl border-8 border-slate-300 bg-white shadow-inner">
                <div
                  className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-amber-500 via-mamoru-yellow to-amber-300 transition-all duration-75"
                  style={{ height: `${fillPct}%` }}
                />
                <div
                  className="absolute inset-x-0 border-t-4 border-dashed border-mamoru-grass"
                  style={{ bottom: `${targetPct}%` }}
                >
                  <span className="absolute -top-7 right-2 rounded-lg bg-mamoru-grass px-2 py-0.5 font-display text-xs font-bold text-white">
                    Target {currentRound.target}
                  </span>
                </div>
                <div className="absolute inset-0 flex items-center justify-center font-display text-4xl font-bold text-mamoru-ink">
                  {Math.round(fillLevel)}
                </div>
              </div>
            </div>

            <div className="mx-auto max-w-md space-y-3">
              <button
                type="button"
                onMouseDown={() => setIsPouring(true)}
                onMouseUp={handleRelease}
                onMouseLeave={() => {
                  if (isPouring) handleRelease();
                }}
                onTouchStart={(event) => {
                  event.preventDefault();
                  setIsPouring(true);
                }}
                onTouchEnd={handleRelease}
                className="btn-tactile w-full select-none rounded-3xl bg-mamoru-yellow py-5 font-display text-xl font-bold text-mamoru-ink shadow-[0_6px_0_#E09F3E]"
              >
                {isPouring
                  ? "Sedang Mengisi... Lepas di Garis Hijau!"
                  : "Tahan untuk Isi Minuman (atau Spasi)"}
              </button>

              <p className="min-h-[24px] text-sm font-bold text-slate-600">
                {feedback}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
