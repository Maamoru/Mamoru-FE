import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { MamoruSelect } from "@/components/common";
import type { MascotType } from "@/types";
import { MASCOT_LABEL_MAP } from "../config";
import { MascotAvatar } from "./MascotAvatar";

interface AddChildModalProps {
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    age: number;
    mascot: MascotType;
    dailyLimit: number;
  }) => Promise<void>;
}

const MASCOT_CHOICES: MascotType[] = ["GIRAFFE", "DINO", "KOALA"];
const AGE_OPTIONS = [3, 4, 5, 6].map((val) => ({
  value: val,
  label: `${val} Tahun`,
}));
const DAILY_LIMIT_OPTIONS = [15, 20, 30, 45].map((val) => ({
  value: val,
  label: `${val} Menit`,
}));

export function AddChildModal({
  isSubmitting,
  onClose,
  onSubmit,
}: AddChildModalProps) {
  const [name, setName] = useState("");
  const [age, setAge] = useState(5);
  const [dailyLimit, setDailyLimit] = useState(20);
  const [mascot, setMascot] = useState<MascotType>("GIRAFFE");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    await onSubmit({ name: name.trim(), age, mascot, dailyLimit });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md space-y-5 rounded-[32px] bg-white p-6 shadow-2xl sm:p-7">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold text-mamoru-ink">
            Tambah Profil Anak
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="child-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Nama Panggilan Anak
            </label>
            <input
              id="child-name"
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Alya"
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-semibold focus:border-mamoru-sky focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="child-age"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Usia Anak
              </label>
              <MamoruSelect<number>
                id="child-age"
                value={age}
                options={AGE_OPTIONS}
                onChange={setAge}
              />
            </div>

            <div>
              <label
                htmlFor="child-limit"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Batas Main/Hari
              </label>
              <MamoruSelect<number>
                id="child-limit"
                value={dailyLimit}
                options={DAILY_LIMIT_OPTIONS}
                onChange={setDailyLimit}
              />
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Pilih Maskot Favorit
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {MASCOT_CHOICES.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() => setMascot(choice)}
                  className={`flex flex-col items-center rounded-2xl border-2 p-3 transition ${
                    mascot === choice
                      ? "border-mamoru-sky bg-sky-50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <MascotAvatar mascot={choice} className="h-12 w-12" />
                  <span className="mt-1 font-display text-xs font-semibold text-mamoru-ink">
                    {MASCOT_LABEL_MAP[choice]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl bg-slate-100 px-4 py-2.5 font-display text-sm font-semibold text-slate-600"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-tactile rounded-2xl bg-mamoru-grass px-5 py-2.5 font-display text-sm font-semibold text-white shadow-[0_4px_0_#3E8800] disabled:opacity-60"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan Profil"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
