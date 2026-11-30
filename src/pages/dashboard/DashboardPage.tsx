import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Lock, Menu, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  useMutationAddObservationNote,
  useMutationCreateChild,
  useMutationSignOut,
  useMutationUpdateChild,
  useMutationUpdateSettings,
  useQueryGetChildren,
  useQueryGetLeaderboard,
  useQueryGetSession,
  useQueryGetSettings,
} from "@/api";
import { logoFull, mascotWarning } from "@/assets";
import type { ChildProfile, GameMode, LeaderboardPeriod } from "@/types";
import {
  AddChildModal,
  ChildrenScreen,
  DashboardSidebar,
  GamesScreen,
  LeaderboardScreen,
  MascotAvatar,
  OnboardingWelcome,
  SettingsScreen,
  type DashboardTab,
} from "./components";

type PinGateAction =
  | { type: "children" }
  | { type: "settings" }
  | { type: "logout" }
  | { type: "switch-child"; childId: string }
  | { type: "add-child" };

export default function DashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<DashboardTab>("games");
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const [selectedDetailChildId, setSelectedDetailChildId] = useState<
    string | null
  >(null);
  const [leaderboardPeriod, setLeaderboardPeriod] =
    useState<LeaderboardPeriod>("week");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [isAddChildOpen, setIsAddChildOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [pinGateAction, setPinGateAction] = useState<PinGateAction | null>(
    null,
  );
  const [pinEntry, setPinEntry] = useState("");
  const [pinError, setPinError] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { data: session } = useQueryGetSession();
  const { data: childrenList = [], isLoading: isLoadingChildren } =
    useQueryGetChildren();
  const { data: leaderboardRows = [] } =
    useQueryGetLeaderboard(leaderboardPeriod);
  const { data: settings } = useQueryGetSettings();

  const createChildMutation = useMutationCreateChild();
  const updateChildMutation = useMutationUpdateChild();
  const addNoteMutation = useMutationAddObservationNote();
  const updateSettingsMutation = useMutationUpdateSettings();
  const signOutMutation = useMutationSignOut();

  const activeChild =
    childrenList.find((c) => c.id === activeChildId) ?? childrenList[0] ?? null;

  function showToast(message: string) {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 3000);
  }

  function handleLaunchGame(mode: GameMode, targetChildId?: string) {
    const resolvedChildId = targetChildId ?? activeChild?.id;
    if (!resolvedChildId) {
      setIsAddChildOpen(true);
      return;
    }

    if (mode === "TEAJI") {
      navigate(`/play/teaji/${resolvedChildId}`);
    } else if (mode === "FEED_MASCOT") {
      navigate(`/play/feed-mascot/${resolvedChildId}`);
    } else if (mode === "COLOR_TRAIN") {
      navigate(`/play/color-train/${resolvedChildId}`);
    }
  }

  async function executeLogout() {
    setIsLogoutConfirmOpen(false);
    await signOutMutation.mutateAsync();
    navigate("/login", { replace: true });
  }

  function requestPin(action: PinGateAction) {
    setPinEntry("");
    setPinError("");
    setPinGateAction(action);
  }

  function handleRequestLogout() {
    if (settings?.parentPinEnabled) {
      requestPin({ type: "logout" });
      return;
    }
    setIsLogoutConfirmOpen(true);
  }

  function handleSelectTab(tab: DashboardTab) {
    setIsMobileSidebarOpen(false);
    if (
      (tab === "settings" || tab === "children") &&
      settings?.parentPinEnabled &&
      activeTab !== tab
    ) {
      requestPin({ type: tab });
      return;
    }
    setActiveTab(tab);
    if (tab === "children") {
      setSelectedDetailChildId(null);
    }
  }

  function handleRequestSwitchChild(childId: string) {
    setIsSwitcherOpen(false);
    if (childId === activeChild?.id) return;
    if (settings?.parentPinEnabled) {
      requestPin({ type: "switch-child", childId });
      return;
    }
    setActiveChildId(childId);
    setSelectedDetailChildId(childId);
  }

  function handleRequestAddChildFromSwitcher() {
    setIsSwitcherOpen(false);
    if (settings?.parentPinEnabled) {
      requestPin({ type: "add-child" });
      return;
    }
    setIsAddChildOpen(true);
  }

  function handleVerifyPin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const expectedPin = settings?.parentPin ?? "1234";
    if (pinEntry !== expectedPin) {
      setPinError("PIN belum sesuai. Coba lagi ya.");
      return;
    }
    const action = pinGateAction;
    setPinGateAction(null);
    setPinEntry("");
    setPinError("");
    if (!action) return;
    if (action.type === "children") {
      setActiveTab("children");
      setSelectedDetailChildId(null);
    } else if (action.type === "settings") {
      setActiveTab("settings");
    } else if (action.type === "logout") {
      setIsLogoutConfirmOpen(true);
    } else if (action.type === "switch-child") {
      setActiveChildId(action.childId);
      setSelectedDetailChildId(action.childId);
    } else if (action.type === "add-child") {
      setIsAddChildOpen(true);
    }
  }

  async function handleCreateChild(payload: {
    name: string;
    age: number;
    mascot: "GIRAFFE" | "DINO" | "KOALA";
    dailyLimit: number;
  }) {
    const created = await createChildMutation.mutateAsync(payload);
    setActiveChildId(created.id);
    setSelectedDetailChildId(created.id);
    setIsAddChildOpen(false);
    showToast(`Profil ${created.name} berhasil ditambahkan!`);
  }

  function handleToggleInterest(child: ChildProfile, interestId: string) {
    const nextInterests = child.interests.includes(interestId)
      ? child.interests.filter((item) => item !== interestId)
      : [...child.interests, interestId];

    updateChildMutation.mutate(
      { id: child.id, payload: { interests: nextInterests } },
      {
        onSuccess: () => showToast(`Minat ${child.name} diperbarui`),
      },
    );
  }

  async function handleAddNote(childId: string, content: string) {
    await addNoteMutation.mutateAsync({ childId, content });
    showToast("Catatan observasi tersimpan!");
  }

  async function handleCompleteOnboarding(payload: {
    caregiverName: string;
    childName: string;
    age: number;
    mascot: "GIRAFFE" | "DINO" | "KOALA";
  }) {
    if (payload.caregiverName !== session?.user.name) {
      await updateSettingsMutation.mutateAsync({
        caregiverName: payload.caregiverName,
      });
    }
    const created = await createChildMutation.mutateAsync({
      name: payload.childName,
      age: payload.age,
      mascot: payload.mascot,
      dailyLimit: settings?.dailyLimitMinutes ?? 20,
    });
    setActiveChildId(created.id);
    setSelectedDetailChildId(created.id);
    showToast(`Selamat datang, ${payload.caregiverName}! Profil ${created.name} siap dimainkan.`);
  }

  const headerCopy =
    activeTab === "games"
      ? {
          title: activeChild
            ? `Halo, ${activeChild.name}! Yuk Pilih Permainanmu`
            : `Halo, ${session?.user.name ?? "Orang Tua"}!`,
          subtitle: activeChild
            ? "Belajar sambil bermain bersama Jerapah, Dino, dan Koala Mamoru."
            : "Lengkapi nama pendamping dan profil anak pertama untuk mulai bermain.",
        }
      : activeTab === "children"
        ? {
            title: "Daftar Anak & Peta Tumbuh Kembang",
            subtitle:
              "Pantau 4 pilar stimulasi, minat favorit, lencana, dan catatan observasi orang tua.",
          }
        : activeTab === "leaderboard"
          ? {
              title: "Leaderboard Bintang Mamoru",
              subtitle:
                "Apresiasi semangat bermain harian dan pencapaian bintang setiap anak.",
            }
          : {
              title: "Settings & Kontrol Orang Tua",
              subtitle:
                "Sesuaikan batas durasi bermain harian, efek suara, dan keamanan akun.",
            };

  return (
    <div className="flex min-h-screen flex-col bg-[#F0F7FF] lg:flex-row">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-[#F0F7FF] px-4 py-3 lg:hidden">
        <Link to="/" className="flex items-center gap-2">
          <img
            src={logoFull}
            alt="Mamoru"
            className="h-8 w-auto object-contain"
          />
        </Link>

        <button
          type="button"
          onClick={() => setIsMobileSidebarOpen(true)}
          aria-label="Buka menu"
          className="rounded-2xl border border-slate-200 bg-white p-2.5 text-slate-700"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      <DashboardSidebar
        activeTab={activeTab}
        activeChild={activeChild}
        childrenCount={childrenList.length}
        isMobileOpen={isMobileSidebarOpen}
        onSelectTab={handleSelectTab}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onRequestLogout={handleRequestLogout}
      />

      <main className="min-w-0 flex-1 p-3 sm:p-5 lg:py-4 lg:pl-0 lg:pr-4">
        <div className="min-h-[calc(100vh-2rem)] rounded-[28px] border border-white bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] sm:p-7 lg:p-9">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 md:flex-row md:items-center">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-mamoru-ink sm:text-3xl">
                {headerCopy.title}
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500">
                {headerCopy.subtitle}
              </p>
            </div>

            {activeChild && (
              <div className="relative self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setIsSwitcherOpen((prev) => !prev)}
                  className="flex items-center gap-3 rounded-full border-2 border-sky-200/80 bg-[#F0F7FF] py-2 pl-2.5 pr-4 transition hover:bg-sky-100/80"
                >
                  <MascotAvatar
                    mascot={activeChild.mascot}
                    className="h-9 w-9 rounded-full bg-white"
                  />
                  <div className="text-left">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Sedang bermain:
                    </span>
                    <span className="flex items-center gap-1 font-display text-sm font-bold text-mamoru-ink sm:text-base">
                      {`${activeChild.name} (${activeChild.age} th)`}
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    </span>
                  </div>
                </button>

                {isSwitcherOpen && (
                  <div className="absolute right-0 z-40 mt-2.5 w-72 rounded-3xl border border-slate-100 bg-white p-2.5 shadow-2xl">
                    <p className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Ganti Profil Anak
                    </p>
                    <div className="my-1 space-y-1">
                      {childrenList.map((child) => {
                        const isCurrent = child.id === activeChild.id;
                        return (
                          <button
                            key={child.id}
                            type="button"
                            onClick={() => handleRequestSwitchChild(child.id)}
                            className={`flex w-full items-center justify-between rounded-2xl p-2.5 transition ${
                              isCurrent
                                ? "border border-sky-200 bg-sky-50"
                                : "hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <MascotAvatar
                                mascot={child.mascot}
                                className="h-9 w-9"
                              />
                              <div className="text-left">
                                <p className="font-display text-sm font-semibold text-mamoru-ink">
                                  {child.name}{" "}
                                  <span className="font-sans text-xs text-slate-400">
                                    ({child.age} th)
                                  </span>
                                </p>
                                <p className="text-[11px] font-bold text-amber-600">
                                  ★ {child.starsWeek} Bintang
                                </p>
                              </div>
                            </div>
                            {isCurrent && (
                              <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-mamoru-sky">
                                Aktif
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-1 border-t border-slate-100 pt-2">
                      <button
                        type="button"
                        onClick={handleRequestAddChildFromSwitcher}
                        className="w-full rounded-2xl bg-sky-50 px-3 py-2.5 font-display text-sm font-semibold text-mamoru-sky transition hover:bg-mamoru-sky hover:text-white"
                      >
                        + Tambah Anak
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {isLoadingChildren ? (
            <div className="space-y-7 pt-6 animate-pulse">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="flex h-36 items-center justify-between rounded-[26px] bg-slate-100 p-6"
                  >
                    <div className="space-y-3">
                      <div className="h-3.5 w-28 rounded-full bg-slate-200" />
                      <div className="h-9 w-24 rounded-2xl bg-slate-200" />
                      <div className="h-5 w-32 rounded-full bg-slate-200/80" />
                    </div>
                    <div className="h-16 w-16 rounded-2xl bg-slate-200" />
                  </div>
                ))}
              </div>
              <div className="space-y-2 pt-1">
                <div className="h-6 w-64 rounded-full bg-slate-200" />
                <div className="h-4 w-80 rounded-full bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between rounded-[28px] border-2 border-slate-100 bg-slate-50/70 p-6"
                  >
                    <div className="space-y-4">
                      <div className="h-40 w-full rounded-3xl bg-white" />
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-2xl bg-slate-200" />
                        <div className="space-y-1.5">
                          <div className="h-4 w-32 rounded-full bg-slate-200" />
                          <div className="h-3 w-24 rounded-full bg-slate-200/80" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 w-full rounded-full bg-slate-200/70" />
                        <div className="h-3 w-4/5 rounded-full bg-slate-200/70" />
                      </div>
                    </div>
                    <div className="mt-6 h-12 w-full rounded-2xl bg-slate-200" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${selectedDetailChildId ?? "list"}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                {activeTab === "games" && !activeChild ? (
                  <OnboardingWelcome
                    initialCaregiverName={session?.user.name ?? ""}
                    isSubmitting={
                      updateSettingsMutation.isPending ||
                      createChildMutation.isPending
                    }
                    onComplete={handleCompleteOnboarding}
                  />
                ) : activeTab === "games" ? (
                  <GamesScreen
                    activeChild={activeChild}
                    onPlayGame={(mode) => handleLaunchGame(mode)}
                    onOpenChildren={() => {
                      setSelectedDetailChildId(activeChild?.id ?? null);
                      setActiveTab("children");
                    }}
                    onOpenAddChild={() => setIsAddChildOpen(true)}
                  />
                ) : activeTab === "children" ? (
                  <ChildrenScreen
                    childrenList={childrenList}
                    activeChildId={activeChild?.id ?? null}
                    detailChildId={selectedDetailChildId}
                    onOpenDetail={(id) => setSelectedDetailChildId(id)}
                    onPlayAsChild={(id, mode) => {
                      setActiveChildId(id);
                      if (mode) {
                        handleLaunchGame(mode, id);
                      } else {
                        setActiveTab("games");
                      }
                    }}
                    onOpenAddChild={() => setIsAddChildOpen(true)}
                    onUpdateChildProfile={async (id, payload) => {
                      await updateChildMutation.mutateAsync({ id, payload });
                      showToast(`Profil ${payload.name} berhasil diperbarui!`);
                    }}
                    onToggleInterest={handleToggleInterest}
                    onAddNote={handleAddNote}
                  />
                ) : activeTab === "leaderboard" ? (
                  <LeaderboardScreen
                    period={leaderboardPeriod}
                    rows={leaderboardRows}
                    onChangePeriod={setLeaderboardPeriod}
                  />
                ) : (
                  <SettingsScreen
                    caregiverName={session?.user.name ?? ""}
                    setting={settings}
                    onUpdateSetting={(payload) =>
                      updateSettingsMutation.mutate(payload, {
                        onSuccess: () =>
                          showToast("Pengaturan berhasil disimpan"),
                      })
                    }
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </main>

      {isAddChildOpen && (
        <AddChildModal
          isSubmitting={createChildMutation.isPending}
          onClose={() => setIsAddChildOpen(false)}
          onSubmit={handleCreateChild}
        />
      )}

      {pinGateAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-[32px] bg-white p-6 text-center shadow-2xl sm:p-7">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPinGateAction(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-mamoru-purple">
              <Lock className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-mamoru-ink">
              Masukkan PIN Orang Tua
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Verifikasi PIN 4 digit untuk{" "}
              {pinGateAction.type === "children"
                ? "membuka Daftar Anak & catatan orang tua"
                : pinGateAction.type === "switch-child"
                  ? "mengganti profil anak yang sedang bermain"
                  : pinGateAction.type === "add-child"
                    ? "menambahkan profil anak baru"
                    : pinGateAction.type === "settings"
                      ? "membuka menu Settings"
                      : "keluar dari akun"}
              .
            </p>

            <form onSubmit={handleVerifyPin} className="mt-5 space-y-3">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                required
                value={pinEntry}
                onChange={(event) => {
                  setPinEntry(event.target.value.replace(/\D/g, "").slice(0, 4));
                  setPinError("");
                }}
                placeholder="••••"
                className="w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-center font-display text-2xl font-bold tracking-[0.6em] text-mamoru-ink focus:border-mamoru-purple focus:outline-none"
              />
              {pinError && (
                <p className="text-xs font-bold text-rose-600">{pinError}</p>
              )}
              <button
                type="submit"
                disabled={pinEntry.length !== 4}
                className="btn-tactile w-full rounded-2xl bg-mamoru-purple py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#7B2CBF] disabled:opacity-50"
              >
                Verifikasi PIN
              </button>
            </form>
          </div>
        </div>
      )}

      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-[32px] bg-white p-6 text-center shadow-2xl sm:p-7">
            <img
              src={mascotWarning}
              alt="Konfirmasi keluar"
              className="mx-auto h-28 w-28 object-contain drop-shadow-sm"
            />
            <h3 className="mt-2 font-display text-2xl font-bold text-mamoru-ink">
              Keluar dari Mamoru?
            </h3>
            <p className="mt-1.5 text-sm text-slate-500">
              Semua progres bermain dan bintang anak sudah tersimpan otomatis di
              akun kamu.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="flex-1 rounded-2xl bg-slate-100 py-3 font-display text-sm font-bold text-slate-600 transition hover:bg-slate-200"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={signOutMutation.isPending}
                onClick={executeLogout}
                className="btn-tactile flex-1 rounded-2xl bg-mamoru-coral py-3 font-display text-sm font-bold text-white shadow-[0_4px_0_#D62828] disabled:opacity-60"
              >
                {signOutMutation.isPending ? "Keluar..." : "Ya, Keluar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-mamoru-ink px-5 py-3.5 text-sm font-semibold text-white shadow-xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
