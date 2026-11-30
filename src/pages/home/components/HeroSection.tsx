import { motion } from "framer-motion";
import { mascotTrio } from "@/assets";

export function HeroSection() {
  return (
    <div id="top" className="relative bg-white">
      <section className="relative h-[calc(100vh-4rem)] min-h-[560px] max-h-[820px] overflow-hidden bg-white">
        <div className="relative z-20 mx-auto max-w-5xl px-6 pt-10 sm:pt-14 md:pt-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="max-w-md space-y-4"
          >
            <h1 className="font-display text-4xl font-bold leading-[1.12] tracking-tight text-mamoru-blue sm:text-5xl">
              Ubah Waktu Bermain Jadi Tumbuh Kembang yang Terarah!
            </h1>
            <p className="max-w-sm text-base leading-relaxed text-mamoru-ink sm:text-lg">
              Stimulasi motorik dan kognitif lewat permainan fisik seru yang
              terpantau untuk orang tua.
            </p>
          </motion.div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[32%]"
        >
          <svg
            viewBox="0 0 1440 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block h-full w-full"
            preserveAspectRatio="none"
          >
            <path
              d="M0 78C260 112 520 108 820 56C1060 14 1280 18 1440 44V240H0V78Z"
              fill="#5BC604"
            />
          </svg>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
          className="pointer-events-none absolute bottom-0 right-0 z-10 flex h-[64%] items-end justify-end md:right-[4%] lg:right-[7%]"
        >
          <img
            src={mascotTrio}
            alt="Mascot Jerapah, Koala, dan Buaya Mamoru bermain bersama"
            className="block h-full w-auto max-w-[92vw] object-contain object-bottom"
          />
        </motion.div>
      </section>

      <div aria-hidden="true" className="pointer-events-none -mt-px w-full">
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block h-10 w-full sm:h-14 md:h-16"
          preserveAspectRatio="none"
        >
          <path
            d="M0 0H1440V30C1210 68 950 64 680 34C410 4 190 16 0 54V0Z"
            fill="#5BC604"
          />
        </svg>
      </div>
    </div>
  );
}
