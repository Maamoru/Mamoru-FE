import { useState, type FormEvent } from "react";
import { dino, giraffe, koalaJump, mascotTrio } from "@/assets";

interface OnboardingWelcomeProps {
  initialCaregiverName: string;
  isSubmitting: boolean;
  onComplete: (payload: {
    caregiverName: string;
    childName: string;
    age: number;
    mascot: "GIRAFFE" | "DINO" | "KOALA";
  }) => Promise<void>;
}

const MASCOT_CHOICES = [
  {
    id: "GIRAFFE" as const,
    label: "Jerapah",
    image: giraffe,
    activeClass: "border-mamoru-yellow bg-mamoru-yellow/15",
  },
  {
    id: "KOALA" as const,
    label: "Koala",
    image: koalaJump,
    activeClass: "border-mamoru-sky bg-sky-50",
  },
  {
    id: "DINO" as const,
    label: "Dino",
    image: dino,
    activeClass: "border-mamoru-grass bg-emerald-50",
  },
];

export function OnboardingWelcome({
  initialCaregiverName,
  isSubmitting,
  onComplete,
}: OnboardingWelcomeProps) {
  const [caregiverName, setCaregiverName] = useState(initialCaregiverName);
  const [childName, setChildName] = useState("");
  const [age, setAge] = useState(4);
  const [mascot, setMascot] = useState<"GIRAFFE" | "DINO" | "KOALA">("GIRAFFE");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedCaregiver = caregiverName.trim();
    const trimmedChild = childName.trim();

    if (trimmedCaregiver.length < 2) {
      setErrorMsg("Nama pendamping minimal 2 karakter.");
      return;
    }

    if (trimmedChild.length < 2) {
      setErrorMsg("Nama panggilan anak minimal 2 karakter.");
      return;
    }

    setErrorMsg("");
    await onComplete({
      caregiverName: trimmedCaregiver,
      childName: trimmedChild,
      age,
      mascot,
    });
  }

  return (
    <div className="pt-6">
      <div className="overflow-hidden rounded-[32px] border-2 border-sky-100 bg-white shadow-[0_12px_36px_rgba(14,165,233,0.08)] lg:grid lg:grid-cols-12">
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-b from-[#E0F4FF] via-[#F0F9FF] to-[#F4FBE8] lg:col-span-5">
          <div className="relative z-10 p-7 pb-4 sm:p-8 sm:pb-4">
            <h2 className="font-display text-2xl font-bold leading-snug text-mamoru-ink sm:text-3xl">
              Siapkan Profil Pendamping &amp; Anak Pertama
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Lengkapi nama orang tua/pendamping dan profil anak agar progres
              bermain, bintang, dan durasi harian tercatat otomatis.
            </p>

            <div className="mt-5 space-y-2.5 text-xs font-bold text-slate-700">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mamoru-sky text-white">
                  1
                </span>
                <span>Tentukan nama panggilan pendamping</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mamoru-yellow text-mamoru-ink">
                  2
                </span>
                <span>Buat profil anak usia 3–6 tahun &amp; pilih maskot</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mamoru-grass text-white">
                  3
                </span>
                <span>Langsung main Kedai Teaji, Pesta Makan &amp; Gerbong Warna!</span>
              </div>
            </div>
          </div>

          <div className="relative mt-2 flex justify-center pt-4">
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 rounded-t-[100%] bg-[#5BC604]" />
            <img
              src={mascotTrio}
              alt="Maskot Jerapah, Koala, dan Dino Mamoru"
              className="relative z-10 block h-48 w-auto object-contain object-bottom sm:h-52"
            />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col justify-center space-y-5 p-6 sm:p-8 lg:col-span-7"
        >
          {errorMsg && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          <div>
            <label
              htmlFor="onboarding-caregiver"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Nama Orang Tua / Pendamping
            </label>
            <input
              id="onboarding-caregiver"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={caregiverName}
              onChange={(event) => setCaregiverName(event.target.value)}
              placeholder="Contoh: Ibu Rina atau Ayah Budi"
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-semibold text-mamoru-ink focus:border-mamoru-sky focus:outline-none"
            />
            <p className="mt-1 text-xs text-slate-400">
              Dipakai untuk sapaan di dashboard orang tua.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <label
                htmlFor="onboarding-child"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Nama Panggilan Anak
              </label>
              <input
                id="onboarding-child"
                type="text"
                required
                minLength={2}
                maxLength={60}
                value={childName}
                onChange={(event) => setChildName(event.target.value)}
                placeholder="Contoh: Rafi"
                className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-semibold text-mamoru-ink focus:border-mamoru-sky focus:outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Usia Anak
              </span>
              <div className="grid grid-cols-4 gap-2">
                {[3, 4, 5, 6].map((optionAge) => (
                  <button
                    key={optionAge}
                    type="button"
                    onClick={() => setAge(optionAge)}
                    className={`rounded-2xl border-2 py-2.5 font-display text-sm font-bold transition ${
                      age === optionAge
                        ? "border-mamoru-sky bg-sky-50 text-mamoru-sky"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {optionAge} th
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Pilih Maskot Favorit Anak
            </span>
            <div className="grid grid-cols-3 gap-3">
              {MASCOT_CHOICES.map((choice) => {
                const isSelected = mascot === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => setMascot(choice.id)}
                    className={`flex flex-col items-center rounded-3xl border-2 p-3 transition ${
                      isSelected
                        ? `${choice.activeClass} shadow-xs`
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 p-1.5 shadow-2xs">
                      <img
                        src={choice.image}
                        alt={choice.label}
                        className={`h-full w-full object-contain ${
                          choice.id === "DINO" ? "scale-110" : ""
                        }`}
                      />
                    </div>
                    <span className="mt-1.5 font-display text-sm font-bold text-mamoru-ink">
                      {choice.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-tactile w-full rounded-2xl bg-mamoru-sky py-3.5 font-display text-base font-bold text-white shadow-[0_4px_0_#0096C7] transition hover:brightness-95 disabled:opacity-60"
          >
            {isSubmitting
              ? "Menyimpan Profil..."
              : "Simpan & Mulai Bermain"}
          </button>
        </form>
      </div>
    </div>
  );
}
