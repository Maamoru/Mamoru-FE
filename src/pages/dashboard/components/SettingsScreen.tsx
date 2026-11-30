import { useState, type FormEvent } from "react";
import {
  settingParentIcon,
  settingPinIcon,
  settingScreentimeIcon,
  settingSoundIcon,
  settingVoiceIcon,
} from "@/assets";
import type { ParentSetting } from "@/types";

interface SettingsScreenProps {
  caregiverName: string;
  setting: ParentSetting | undefined;
  onUpdateSetting: (
    payload: Partial<{
      caregiverName: string;
      dailyLimitMinutes: number;
      soundEnabled: boolean;
      voiceoverEnabled: boolean;
      parentPinEnabled: boolean;
      parentPin: string;
    }>,
  ) => void;
}

const DAILY_LIMIT_STEPS = [10, 15, 20, 30, 45, 60];

interface ToggleSwitchProps {
  checked: boolean;
  activeColorClass: string;
  label: string;
  onToggle: () => void;
}

function ToggleSwitch({
  checked,
  activeColorClass,
  label,
  onToggle,
}: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors duration-200 focus:outline-none ${
        checked ? activeColorClass : "bg-slate-200"
      }`}
    >
      <span
        className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          checked ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export function SettingsScreen({
  caregiverName,
  setting,
  onUpdateSetting,
}: SettingsScreenProps) {
  const [nameInput, setNameInput] = useState(caregiverName);
  const [pinInput, setPinInput] = useState(setting?.parentPin ?? "1234");
  const dailyLimit = setting?.dailyLimitMinutes ?? 20;
  const soundEnabled = setting?.soundEnabled ?? true;
  const voiceoverEnabled = setting?.voiceoverEnabled ?? true;
  const parentPinEnabled = setting?.parentPinEnabled ?? false;

  function handleSaveCaregiverName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = nameInput.trim();
    if (trimmed.length < 2) return;
    onUpdateSetting({ caregiverName: trimmed });
  }

  function handleSavePin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{4}$/.test(pinInput)) return;
    onUpdateSetting({ parentPin: pinInput });
  }

  return (
    <div className="pt-6">
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <form
            onSubmit={handleSaveCaregiverName}
            className="space-y-4 rounded-[26px] border border-slate-200/80 bg-slate-50/60 p-6"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100/80 p-1.5">
                <img
                  src={settingParentIcon}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-mamoru-ink sm:text-lg">
                  Nama Orang Tua / Pendamping
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Nama panggilan yang tampil pada sapaan dashboard Mamoru.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={nameInput}
                onChange={(event) => setNameInput(event.target.value)}
                placeholder="Contoh: Ibu Rina"
                className="flex-1 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-mamoru-ink focus:border-mamoru-sky focus:outline-none"
              />
              <button
                type="submit"
                className="btn-tactile rounded-2xl bg-mamoru-sky px-5 py-2.5 font-display text-sm font-bold text-white shadow-[0_4px_0_#0096C7] transition hover:brightness-95"
              >
                Simpan Nama
              </button>
            </div>
          </form>

          <div className="space-y-4 rounded-[26px] border border-slate-200/80 bg-slate-50/60 p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-100/80 p-1.5">
                  <img
                    src={settingScreentimeIcon}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-mamoru-ink sm:text-lg">
                    Batas Waktu Bermain Harian
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Pilih target durasi bermain terarah per hari.
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-2xl bg-mamoru-sky px-3.5 py-1.5 font-display text-sm font-bold text-white">
                {dailyLimit} Menit
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              {DAILY_LIMIT_STEPS.map((minutes) => {
                const isSelected = dailyLimit === minutes;
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() =>
                      onUpdateSetting({ dailyLimitMinutes: minutes })
                    }
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 px-3 py-2.5 font-display text-sm font-bold transition ${
                      isSelected
                        ? "border-mamoru-sky bg-sky-50 text-mamoru-sky shadow-2xs"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    <span>{minutes} mnt</span>
                    {minutes === 20 && (
                      <span className="mt-0.5 text-[10px] font-bold text-amber-600">
                        Ideal
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-4 rounded-[26px] border border-slate-200/80 bg-slate-50/60 p-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100/80 p-1.5">
                <img
                  src={settingSoundIcon}
                  alt=""
                  aria-hidden="true"
                  className={`h-full w-full object-contain transition ${
                    soundEnabled ? "" : "opacity-40 grayscale"
                  }`}
                />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-mamoru-ink">
                  Efek Suara &amp; Musik Ceria
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Musik latar lembut dan efek tepuk tangan saat anak menjawab
                  benar.
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={soundEnabled}
              activeColorClass="bg-mamoru-grass"
              label="Aktifkan efek suara dan musik ceria"
              onToggle={() => onUpdateSetting({ soundEnabled: !soundEnabled })}
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-[26px] border border-slate-200/80 bg-slate-50/60 p-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100/80 p-1.5">
                <img
                  src={settingVoiceIcon}
                  alt=""
                  aria-hidden="true"
                  className={`h-full w-full object-contain transition ${
                    voiceoverEnabled ? "" : "opacity-40 grayscale"
                  }`}
                />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-mamoru-ink">
                  Panduan Suara Anak (Voiceover)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Bacakan instruksi permainan otomatis untuk anak usia dini.
                </p>
              </div>
            </div>
            <ToggleSwitch
              checked={voiceoverEnabled}
              activeColorClass="bg-mamoru-sky"
              label="Aktifkan panduan suara anak"
              onToggle={() =>
                onUpdateSetting({ voiceoverEnabled: !voiceoverEnabled })
              }
            />
          </div>

          <div className="space-y-4 rounded-[26px] border border-slate-200/80 bg-slate-50/60 p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-100/80 p-1.5">
                  <img
                    src={settingPinIcon}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-mamoru-ink">
                    PIN Orang Tua
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Kunci akses Daftar Anak, ganti profil anak, Settings, dan
                    Logout dengan PIN 4 digit orang tua.
                  </p>
                </div>
              </div>
              <ToggleSwitch
                checked={parentPinEnabled}
                activeColorClass="bg-mamoru-purple"
                label="Aktifkan PIN orang tua"
                onToggle={() =>
                  onUpdateSetting({ parentPinEnabled: !parentPinEnabled })
                }
              />
            </div>

            {parentPinEnabled && (
              <form
                onSubmit={handleSavePin}
                className="flex flex-col gap-2.5 border-t border-slate-200/70 pt-3.5 sm:flex-row sm:items-center"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  pattern="\d{4}"
                  required
                  value={pinInput}
                  onChange={(event) =>
                    setPinInput(event.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  placeholder="PIN 4 digit (contoh: 1234)"
                  className="flex-1 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 text-center font-display text-base font-bold tracking-[0.4em] text-mamoru-ink focus:border-mamoru-purple focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={pinInput.length !== 4}
                  className="btn-tactile rounded-2xl bg-mamoru-purple px-5 py-2.5 font-display text-sm font-bold text-white shadow-[0_4px_0_#7B2CBF] disabled:opacity-50"
                >
                  Simpan PIN
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
