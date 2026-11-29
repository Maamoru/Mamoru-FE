import { logoFull } from "@/assets";

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center px-6">
        <a href="#top" className="inline-flex items-center focus:outline-none">
          <img
            src={logoFull}
            alt="Mamoru"
            className="h-9 w-auto object-contain"
          />
        </a>
      </div>
    </header>
  );
}
