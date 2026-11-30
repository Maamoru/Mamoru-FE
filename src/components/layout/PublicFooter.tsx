import { Link } from "react-router-dom";
import { logoFull } from "@/assets";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-100 bg-[#F0F7FF] px-6 py-12 text-mamoru-ink">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-3 md:col-span-5">
          <img
            src={logoFull}
            alt="Mamoru"
            className="h-9 w-auto object-contain"
          />
          <p className="max-w-sm text-sm leading-relaxed text-mamoru-ink/75">
            Sistem permainan interaktif fisik dan digital untuk membantu anak
            usia 3–6 tahun bermain aktif bersama orang tua di rumah.
          </p>
          <p className="text-xs text-slate-500">
            Mamoru bukan perangkat medis, alat diagnosis, maupun pengganti
            evaluasi tenaga profesional.
          </p>
        </div>

        <div className="space-y-2.5 md:col-span-3">
          <h3 className="font-display text-sm font-bold text-mamoru-blue">
            Navigasi
          </h3>
          <ul className="space-y-2 text-sm text-mamoru-ink/80">
            <li>
              <Link to="/" className="hover:text-mamoru-sky">
                Beranda
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-mamoru-sky">
                Visi &amp; Misi
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-mamoru-sky">
                FAQ
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-mamoru-sky">
                Kontak
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 md:col-span-4">
          <h3 className="font-display text-sm font-bold text-mamoru-blue">
            Akses Aplikasi
          </h3>
          <ul className="space-y-2 text-sm text-mamoru-ink/80">
            <li>
              <Link to="/login" className="hover:text-mamoru-sky">
                Masuk Orang Tua
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-mamoru-sky">
                Daftar Akun Baru
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-mamoru-sky">
                Dashboard Bermain
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-5xl border-t border-slate-200/80 pt-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} Mamoru. Interactive Physical Play System for Early Childhood.
      </div>
    </footer>
  );
}
