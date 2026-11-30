import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Bot, RotateCcw, Wifi, WifiOff } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import {
  useMutationRecordGameSession,
  useQueryGetChildren,
  useQueryGetDeviceReadiness,
} from "@/api";
import { angryGif, chewingGif, happyGif, logoFull, waitingGif } from "@/assets";
import { LoadingSpinner } from "@/components/common";
import { useHardwareButtonEvents } from "@/hooks";
import type { MascotType } from "@/types";
import { FOOD_BUTTONS, MASCOT_LABEL_MAP } from "../dashboard/config";

type FoodId = (typeof FOOD_BUTTONS)[number]["id"];

interface FeedRequest {
  mascot: MascotType;
  food: FoodId;
}

const VALID_FOODS: Record<MascotType, FoodId[]> = {
  GIRAFFE: ["LEAF", "BANANA", "WATER"],
  DINO: ["MEAT", "WATER"],
  KOALA: ["LEAF", "BANANA", "WATER"],
};

const MASCOT_KEYS: MascotType[] = ["GIRAFFE", "DINO", "KOALA"];
const TOTAL_ROUNDS = 3;
const REQUESTS_PER_ROUND = 5;
const SECONDS_PER_ROUND = 20;

function generateRoundRequests(): FeedRequest[] {
  return Array.from({ length: REQUESTS_PER_ROUND }, () => {
    const mascot = MASCOT_KEYS[Math.floor(Math.random() * MASCOT_KEYS.length)];
    const foods = VALID_FOODS[mascot];
    const food = foods[Math.floor(Math.random() * foods.length)];
    return { mascot, food };
  });
}

export default function FeedMascotPlayPage() {
  const { childId } = useParams();
  const { data: childrenList = [], isLoading } = useQueryGetChildren();
  const { data: deviceStatus } = useQueryGetDeviceReadiness();
  const recordGameMutation = useMutationRecordGameSession();

  const child =
    childrenList.find((item) => item.id === childId) ?? childrenList[0] ?? null;

  const [roundNumber, setRoundNumber] = useState(1);
  const [requests, setRequests] = useState<FeedRequest[]>(() =>
    generateRoundRequests(),
  );
  const [requestIndex, setRequestIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_ROUND);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [mood, setMood] = useState<"waiting" | "eating" | "angry" | "happy">(
    "waiting",
  );
  const [isAutoDemo, setIsAutoDemo] = useState(true);
  const [feedback, setFeedback] = useState(
    "Mode Auto Demo aktif! Klik Mode Manual atau tekan tombol warna fisik (1–4) kapan saja.",
  );
  const [isFinished, setIsFinished] = useState(false);

  const startedAtRef = useRef(Date.now());
  const finishedRef = useRef(false);
  const currentRequest = requests[requestIndex];

  const finishGame = useCallback(
    (finalScore: number, totalCorrect: number, totalAttempts: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setMood("happy");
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
        gameMode: "FEED_MASCOT",
        score: finalScore,
        maxScore: TOTAL_ROUNDS * REQUESTS_PER_ROUND * 4,
        accuracy,
        durationSeconds,
      });
    },
    [child, recordGameMutation],
  );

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
    setMood("waiting");
    setIsFinished(false);
    setFeedback(
      "Tekan tombol fisik warna makanan yang diminta mascot (atau tombol 1–4)!",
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
      finishGame(score, correctCount, attemptCount);
    }
  }, [timeLeft, isFinished, score, correctCount, attemptCount, finishGame]);

  const handleSelectFood = useCallback(
    (foodId: FoodId) => {
      if (isFinished) return;

      const nextAttempts = attemptCount + 1;
      setAttemptCount(nextAttempts);

      if (foodId === currentRequest.food) {
        const nextScore = score + 4;
        const nextCorrect = correctCount + 1;
        setScore(nextScore);
        setCorrectCount(nextCorrect);
        setMood("eating");
        setFeedback("Benar! Mascot senang makan (+4 poin)");

        if (requestIndex + 1 >= REQUESTS_PER_ROUND) {
          if (roundNumber >= TOTAL_ROUNDS) {
            finishGame(nextScore, nextCorrect, nextAttempts);
          } else {
            window.setTimeout(() => {
              setRoundNumber((prev) => prev + 1);
              setRequests(generateRoundRequests());
              setRequestIndex(0);
              setTimeLeft((prev) => prev + SECONDS_PER_ROUND);
              setMood("waiting");
              setFeedback("Ronde berikutnya! Sisa waktu ditambahkan +20 detik!");
            }, 600);
          }
        } else {
          window.setTimeout(() => {
            setRequestIndex((prev) => prev + 1);
            setMood("waiting");
          }, 450);
        }
      } else {
        setScore((prev) => prev - 4);
        setMood("angry");
        setFeedback("Ups, bukan makanan itu (-4 poin). Coba pilih lagi!");
        window.setTimeout(() => {
          setMood("waiting");
        }, 550);
      }
    },
    [
      isFinished,
      attemptCount,
      currentRequest,
      score,
      correctCount,
      requestIndex,
      roundNumber,
      finishGame,
    ],
  );

  const handleHardwareEvent = useCallback(
    (event: {
      button: "RED" | "BLUE" | "YELLOW" | "GREEN";
      action: "PRESS" | "RELEASE";
    }) => {
      if (isFinished || event.action !== "PRESS") return;
      setIsAutoDemo(false);
      const matched = FOOD_BUTTONS.find(
        (btn) => btn.buttonCode === event.button,
      );
      if (matched) {
        handleSelectFood(matched.id);
      }
    },
    [handleSelectFood, isFinished],
  );

  useEffect(() => {
    if (!isAutoDemo || isFinished || mood !== "waiting") return;
    const autoTimer = window.setTimeout(() => {
      handleSelectFood(currentRequest.food);
    }, 1150);
    return () => window.clearTimeout(autoTimer);
  }, [isAutoDemo, isFinished, mood, currentRequest, handleSelectFood]);

  useHardwareButtonEvents(!isFinished, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isFinished) return;
      const matched = FOOD_BUTTONS.find((btn) => btn.keyHint === event.key);
      if (matched) {
        handleSelectFood(matched.id);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSelectFood, isFinished]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const activeGif =
    mood === "eating"
      ? chewingGif
      : mood === "angry"
        ? angryGif
        : mood === "happy"
          ? happyGif
          : waitingGif;

  const targetFoodMeta = FOOD_BUTTONS.find((b) => b.id === currentRequest.food);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50 via-white to-sky-50">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-200/70 bg-white/90 px-6 py-4 backdrop-blur-sm">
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
                ? "bg-mamoru-grass text-white shadow-2xs"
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

          <span className="rounded-2xl bg-emerald-100 px-4 py-1.5 font-display text-base font-bold text-emerald-900">
            Ronde {roundNumber} / {TOTAL_ROUNDS} · {requestIndex + 1}/
            {REQUESTS_PER_ROUND}
          </span>
          <span className="rounded-2xl bg-mamoru-sky px-4 py-1.5 font-display text-base font-bold text-white">
            Skor: {score} / 60
          </span>
          <span className="rounded-2xl bg-mamoru-coral px-4 py-1.5 font-display text-lg font-bold text-white">
            {timeLeft}s
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 py-10">
        {isFinished ? (
          <div className="w-full max-w-lg rounded-[36px] border-4 border-emerald-200 bg-white p-10 text-center shadow-xl">
            <img
              src={happyGif}
              alt="Mascot gembira"
              className="mx-auto h-40 w-40 rounded-3xl object-contain"
            />
            <h1 className="mt-4 font-display text-4xl font-bold text-mamoru-ink">
              Keren Sekali, {child?.name ?? "Juara"}!
            </h1>
            <p className="mt-2 text-base font-semibold text-slate-600">
              Skor akhir Game 2 · Feed 3 Mascot:{" "}
              <strong className="text-emerald-700">{score} / 60 poin</strong>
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
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-grass px-7 py-3.5 font-display text-base font-bold text-white shadow-[0_5px_0_#3E8800]"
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
            <div className="flex flex-col items-center justify-center gap-6 sm:flex-row">
              <div className="rounded-[36px] border-4 border-white bg-white p-4 shadow-md">
                <img
                  src={activeGif}
                  alt="Animasi mascot Mamoru"
                  className="h-52 w-52 rounded-3xl object-contain sm:h-60 sm:w-60"
                />
              </div>

              {targetFoodMeta && (
                <div className="flex items-center gap-4 rounded-[32px] border-4 border-sky-200 bg-white px-7 py-6 shadow-md">
                  <img
                    src={targetFoodMeta.image}
                    alt={targetFoodMeta.label}
                    className="h-20 w-20 object-contain"
                  />
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-500">
                      {MASCOT_LABEL_MAP[currentRequest.mascot]} meminta:
                    </p>
                    <p className="font-display text-3xl font-bold text-mamoru-ink">
                      {targetFoodMeta.label}
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-sky-50 px-3 py-0.5 text-xs font-bold text-mamoru-sky">
                      Tekan tombol {targetFoodMeta.colorName}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {FOOD_BUTTONS.map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleSelectFood(btn.id)}
                  className={`btn-tactile flex flex-col items-center gap-2 rounded-3xl border-2 p-5 font-display font-bold ${btn.buttonClass}`}
                >
                  <img
                    src={btn.image}
                    alt={btn.label}
                    className="h-16 w-16 rounded-2xl bg-white/95 p-1.5 object-contain"
                  />
                  <span className="text-lg">{btn.label}</span>
                  <span className="text-xs opacity-90">
                    Tombol {btn.colorName} ({btn.keyHint})
                  </span>
                </button>
              ))}
            </div>

            <p className="min-h-[24px] text-base font-bold text-slate-600">
              {feedback}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
