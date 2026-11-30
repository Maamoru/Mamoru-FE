import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Play, RotateCcw, Star } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useMutationRecordGameSession, useQueryGetChildren } from "@/api";
import {
  angryGif,
  chewingGif,
  gameFeedMascot,
  happyGif,
  waitingGif,
} from "@/assets";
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
  const recordGameMutation = useMutationRecordGameSession();

  const child =
    childrenList.find((item) => item.id === childId) ?? childrenList[0] ?? null;

  const [hasStarted, setHasStarted] = useState(false);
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
        score: Math.max(0, finalScore),
        maxScore: TOTAL_ROUNDS * REQUESTS_PER_ROUND * 4,
        accuracy,
        durationSeconds,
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
    setRoundNumber(1);
    setRequests(generateRoundRequests());
    setRequestIndex(0);
    setTimeLeft(SECONDS_PER_ROUND);
    setScore(0);
    setCorrectCount(0);
    setAttemptCount(0);
    setMood("waiting");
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
      finishGame(score, correctCount, attemptCount);
    }
  }, [
    hasStarted,
    timeLeft,
    isFinished,
    score,
    correctCount,
    attemptCount,
    finishGame,
  ]);

  const handleSelectFood = useCallback(
    (foodId: FoodId) => {
      if (!hasStarted || isFinished) return;

      const nextAttempts = attemptCount + 1;
      setAttemptCount(nextAttempts);

      if (foodId === currentRequest.food) {
        const nextScore = score + 4;
        const nextCorrect = correctCount + 1;
        setScore(nextScore);
        setCorrectCount(nextCorrect);
        setMood("eating");

        if (requestIndex + 1 >= REQUESTS_PER_ROUND) {
          if (roundNumber >= TOTAL_ROUNDS) {
            window.setTimeout(
              () => finishGame(nextScore, nextCorrect, nextAttempts),
              500,
            );
          } else {
            window.setTimeout(() => {
              setRoundNumber((prev) => prev + 1);
              setRequests(generateRoundRequests());
              setRequestIndex(0);
              setTimeLeft((prev) => prev + SECONDS_PER_ROUND);
              setMood("waiting");
            }, 600);
          }
        } else {
          window.setTimeout(() => {
            setRequestIndex((prev) => prev + 1);
            setMood("waiting");
          }, 480);
        }
      } else {
        setScore((prev) => prev - 4);
        setMood("angry");
        window.setTimeout(() => {
          setMood("waiting");
        }, 550);
      }
    },
    [
      hasStarted,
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
      if (!hasStarted || isFinished || event.action !== "PRESS") return;
      setIsAutoDemo(false);
      const matched = FOOD_BUTTONS.find(
        (btn) => btn.buttonCode === event.button,
      );
      if (matched) {
        handleSelectFood(matched.id);
      }
    },
    [hasStarted, handleSelectFood, isFinished],
  );

  useEffect(() => {
    if (!hasStarted || !isAutoDemo || isFinished || mood !== "waiting") return;
    const autoTimer = window.setTimeout(() => {
      handleSelectFood(currentRequest.food);
    }, 1150);
    return () => window.clearTimeout(autoTimer);
  }, [hasStarted, isAutoDemo, isFinished, mood, currentRequest, handleSelectFood]);

  useHardwareButtonEvents(hasStarted && !isFinished, handleHardwareEvent);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!hasStarted || isFinished) return;
      const matched = FOOD_BUTTONS.find((btn) => btn.keyHint === event.key);
      if (matched) {
        setIsAutoDemo(false);
        handleSelectFood(matched.id);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasStarted, handleSelectFood, isFinished]);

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
    <div className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-gradient-to-b from-[#8CE0FF] via-[#D6F5FF] to-[#E9FCD8] select-none">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[36%] rounded-t-[48%] bg-[#5BC604]" />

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
            {score} / 60
          </span>
        </div>
      </div>

      {!hasStarted ? (
        <div className="relative z-40 flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-lg rounded-[36px] border-4 border-white bg-white p-7 text-center shadow-2xl sm:p-9">
            <img
              src={gameFeedMascot}
              alt="Feed 3 Mascot"
              className="mx-auto h-28 w-28 object-contain"
            />
            <h1 className="mt-3 font-display text-3xl font-bold text-mamoru-ink">
              Cara Bermain Feed 3 Mascot
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Bantu Jerapah, Dino, dan Koala makan sesuai favorit mereka!
            </p>

            <div className="mt-5 space-y-2.5 text-left text-sm font-semibold text-slate-700">
              <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mamoru-grass font-display font-bold text-white">
                  1
                </span>
                <span>Lihat gambar makanan yang diminta maskot pada balon di atasnya.</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-amber-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mamoru-yellow font-display font-bold text-mamoru-ink">
                  2
                </span>
                <span>Pilih tombol warna sesuai makanan: Merah (Daging), Biru (Air), Kuning (Pisang), Hijau (Daun).</span>
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-sky-50 p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mamoru-sky font-display font-bold text-white">
                  3
                </span>
                <span>Benar +4 poin, salah -4 poin. Sisa waktu akan ditambahkan ke ronde berikutnya!</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartGame}
              className="btn-tactile mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-mamoru-grass py-3.5 font-display text-lg font-bold text-white shadow-[0_5px_0_#3E8800]"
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
              src={happyGif}
              alt="Mascot senang"
              className="mx-auto h-36 w-36 object-contain"
            />
            <h1 className="mt-3 font-display text-3xl font-bold text-mamoru-ink">
              Semua Mascot Kenyang!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              {child ? `${child.name} berhasil` : "Kamu berhasil"} memberi makan{" "}
              <strong>{correctCount} kali</strong> dengan skor{" "}
              <strong>{score} / 60</strong>.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleRestart}
                className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl bg-mamoru-grass px-6 py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#3E8800]"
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
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="relative mb-3 flex items-center gap-3 rounded-3xl border-4 border-white bg-white/95 px-6 py-3 shadow-lg">
              {targetFoodMeta && (
                <img
                  src={targetFoodMeta.image}
                  alt={targetFoodMeta.label}
                  className="h-12 w-12 object-contain"
                />
              )}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-mamoru-sky">
                  Ronde {roundNumber}/{TOTAL_ROUNDS} · Permintaan{" "}
                  {requestIndex + 1}/{REQUESTS_PER_ROUND}
                </p>
                <p className="font-display text-xl font-bold text-mamoru-ink sm:text-2xl">
                  {MASCOT_LABEL_MAP[currentRequest.mascot]} mau{" "}
                  <span className="text-mamoru-grass">
                    {targetFoodMeta?.label}
                  </span>
                  !
                </p>
              </div>
              <div className="absolute -bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-white" />
            </div>

            <img
              src={activeGif}
              alt="Mascot Mamoru"
              className="h-44 w-44 object-contain drop-shadow-md sm:h-56 sm:w-56"
            />
          </div>

          <div className="mx-auto grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {FOOD_BUTTONS.map((food) => (
              <button
                key={food.id}
                type="button"
                onClick={() => {
                  setIsAutoDemo(false);
                  handleSelectFood(food.id);
                }}
                className={`btn-tactile flex flex-col items-center gap-1.5 rounded-3xl border-2 px-3 py-3.5 font-display text-sm font-bold sm:py-4 sm:text-base ${food.buttonClass}`}
              >
                <img
                  src={food.image}
                  alt={food.label}
                  className="h-11 w-11 object-contain drop-shadow-xs sm:h-12 sm:w-12"
                />
                <span>{food.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
