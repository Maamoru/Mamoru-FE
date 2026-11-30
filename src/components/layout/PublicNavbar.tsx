import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useQueryGetSession } from "@/api";
import { logoFull } from "@/assets";

const NAV_LINKS = [
  { to: "/", label: "Beranda" },
  { to: "/about", label: "Visi & Misi" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Kontak" },
];

export function PublicNavbar() {
  const { pathname } = useLocation();
  const { data: session } = useQueryGetSession();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link to="/" className="inline-flex items-center focus:outline-none">
          <img
            src={logoFull}
            alt="Mamoru"
            className="h-9 w-auto object-contain"
          />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`font-display text-sm font-semibold transition ${
                  isActive
                    ? "text-mamoru-sky"
                    : "text-mamoru-ink/75 hover:text-mamoru-sky"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {session?.user ? (
            <Link
              to="/dashboard"
              className="rounded-full bg-mamoru-sky px-5 py-2 font-display text-sm font-semibold text-white shadow-xs transition hover:brightness-95"
            >
              Buka Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 font-display text-sm font-semibold text-mamoru-ink transition hover:bg-slate-100"
              >
                Masuk
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-mamoru-yellow px-5 py-2 font-display text-sm font-bold text-mamoru-ink shadow-xs transition hover:brightness-95"
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-mamoru-ink md:hidden"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-slate-100 bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setIsOpen(false)}
                className="font-display text-sm font-semibold text-mamoru-ink"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
              {session?.user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 rounded-xl bg-mamoru-sky py-2.5 text-center font-display text-sm font-semibold text-white"
                >
                  Buka Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 rounded-xl bg-slate-100 py-2.5 text-center font-display text-sm font-semibold text-mamoru-ink"
                  >
                    Masuk
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 rounded-xl bg-mamoru-yellow py-2.5 text-center font-display text-sm font-bold text-mamoru-ink"
                  >
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
