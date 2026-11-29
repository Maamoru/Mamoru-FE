import { motion } from "framer-motion";
import { mascotTrio } from "@/assets";

export function HeroSection() {
  return (
    <section id="top" className="relative overflow-hidden bg-white pt-10 sm:pt-14">
      <div className="relative min-h-[430px] sm:min-h-[480px] md:min-h-[520px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0"
        >
          <svg
            viewBox="0 0 1440 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block h-[165px] w-full sm:h-[195px] md:h-[225px]"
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
          className="pointer-events-none absolute bottom-0 right-0 z-10 w-[86%] max-w-[540px] sm:w-[68%] md:right-[3%] md:w-[54%] md:max-w-[660px] lg:right-[6%]"
        >
          <img
            src={mascotTrio}
            alt="Mascot Jerapah, Koala, dan Buaya Mamoru bermain bersama"
            className="block h-auto w-full object-contain"
          />
        </motion.div>

        <div className="relative z-20 mx-auto max-w-5xl px-6 pb-52 sm:pb-60 md:pb-40">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="max-w-md space-y-4 pt-2 sm:pt-6"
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
          className="pointer-events-none absolute inset-x-0 -bottom-px z-30"
        >
          <svg
            viewBox="0 0 1440 70"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block h-10 w-full sm:h-14 md:h-16"
            preserveAspectRatio="none"
          >
            <path
              d="M0 44C260 12 560 4 880 28C1140 48 1320 42 1440 24V70H0V44Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
