import { motion } from "framer-motion";
import { LogOut, Settings, X } from "lucide-react";
import { Link } from "react-router-dom";
import {
  logoFull,
  navChildrenIcon,
  navGamesIcon,
  navLeaderboardIcon,
} from "@/assets";
import type { ChildProfile } from "@/types";
import { MascotAvatar } from "./MascotAvatar";

export type DashboardTab = "games" | "children" | "leaderboard" | "settings";

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  activeChild: ChildProfile | null;
  childrenCount: number;
  isMobileOpen: boolean;
  onSelectTab: (tab: DashboardTab) => void;
  onCloseMobile: () => void;
  onRequestLogout: () => void;
}

export function DashboardSidebar({
  activeTab,
  activeChild,
  childrenCount,
  isMobileOpen,
  onSelectTab,
  onCloseMobile,
  onRequestLogout,
}: DashboardSidebarProps) {
  const navItems: Array<{
    id: DashboardTab;
    label: string;
    iconSrc: string;
    iconBg: string;
    badge?: number;
  }> = [
    {
      id: "games",
      label: "Games",
      iconSrc: navGamesIcon,
      iconBg: "bg-sky-100/80",
      badge: 3,
    },
    {
      id: "children",
      label: "Daftar Anak",
      iconSrc: navChildrenIcon,
      iconBg: "bg-emerald-100/80",
      badge: childrenCount,
    },
    {
      id: "leaderboard",
      label: "Leaderboard",
      iconSrc: navLeaderboardIcon,
      iconBg: "bg-purple-100/80",
    },
  ];

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[264px] shrink-0 flex-col justify-between bg-[#F0F7FF] py-6 pl-5 pr-4 transition-transform duration-300 lg:sticky lg:translate-x-0 lg:pr-0 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="mb-7 flex items-center justify-between pr-4">
            <Link
              to="/"
              className="flex items-center gap-2 focus:outline-none"
            >
              <img
                src={logoFull}
                alt="Mamoru"
                className="h-9 w-auto object-contain"
              />
            </Link>

            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu"
              className="rounded-xl bg-white p-2 text-slate-500 lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {activeChild && (
            <div className="mb-6 mr-0 rounded-3xl border border-white bg-white/85 p-3.5 shadow-2xs lg:mr-5">
              <div className="flex items-center gap-3">
                <MascotAvatar mascot={activeChild.mascot} className="h-11 w-11" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Profil Aktif
                  </p>
                  <p className="truncate font-display text-base font-bold text-mamoru-ink">
                    {activeChild.name} ({activeChild.age} th)
                  </p>
                  <p className="text-xs font-bold text-amber-600">
                    ★ {activeChild.starsWeek} Bintang
                  </p>
                </div>
              </div>
            </div>
          )}

          <nav className="space-y-2" aria-label="Menu Utama">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Menu Bermain
            </p>

            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex w-full items-center justify-between px-4 py-3.5 text-left font-display text-[16px] font-semibold transition-colors lg:pr-5 ${
                    isActive
                      ? "text-mamoru-sky"
                      : "text-slate-600 hover:text-mamoru-sky"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="pointer-events-none absolute inset-0 rounded-2xl bg-white shadow-xs lg:rounded-r-none lg:rounded-l-[24px] lg:shadow-none"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl p-1.5 ${item.iconBg}`}
                    >
                      <img
                        src={item.iconSrc}
                        alt=""
                        aria-hidden="true"
                        className="h-full w-full object-contain"
                      />
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="relative z-10 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-slate-200/80 pt-4">
          <button
            type="button"
            onClick={() => onSelectTab("settings")}
            className={`relative flex w-full items-center gap-3.5 px-4 py-3 text-left font-display text-[15px] font-semibold transition-colors lg:pr-5 ${
              activeTab === "settings"
                ? "text-mamoru-sky"
                : "text-slate-600 hover:text-mamoru-sky"
            }`}
          >
            {activeTab === "settings" && (
              <motion.span
                layoutId="sidebar-active-pill"
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 32,
                }}
                className="pointer-events-none absolute inset-0 rounded-2xl bg-white shadow-xs lg:rounded-r-none lg:rounded-l-[24px] lg:shadow-none"
              />
            )}
            <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-200/70 text-slate-600">
              <Settings className="h-5 w-5" />
            </span>
            <span className="relative z-10">Settings</span>
          </button>

          <div className="mr-0 lg:mr-5">
            <button
              type="button"
              onClick={onRequestLogout}
              className="group flex w-full items-center gap-3.5 rounded-2xl bg-mamoru-coral/10 px-4 py-3 text-left font-display text-[15px] font-semibold text-mamoru-coral transition-all hover:bg-mamoru-coral hover:text-white"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-mamoru-coral transition group-hover:bg-white/20 group-hover:text-white">
                <LogOut className="h-5 w-5" />
              </span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
