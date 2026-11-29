import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { dino, giraffe } from "@/assets";

export function CtaSection() {
  const giraffeRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const element = giraffeRef.current;
    if (!element) return;

    const tween = gsap.to(element, {
      rotation: 2.5,
      y: -6,
      duration: 2.2,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      transformOrigin: "bottom center",
    });

    return () => {
      tween.kill();
    };
  }, []);

  return (
    <section id="cta" className="relative bg-white">
      <div className="relative">
        <div className="pointer-events-none mx-auto max-w-5xl px-6">
          <motion.img
            src={dino}
            alt="Mascot Buaya Mamoru mengintip"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="absolute -top-[56px] right-4 z-20 w-44 object-contain sm:-top-[66px] sm:right-12 sm:w-56 md:-top-[82px] md:right-20 md:w-64"
          />
        </div>

        <svg
          viewBox="0 0 1440 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative z-10 block h-12 w-full sm:h-20"
          preserveAspectRatio="none"
        >
          <path
            d="M0 36C280 -8 580 -4 900 32C1120 56 1300 44 1440 24V80H0V36Z"
            fill="#9B5DE5"
          />
        </svg>
      </div>

      <div className="bg-mamoru-purple px-6 pb-20 pt-10 sm:pb-24 sm:pt-14">
        <div className="mx-auto grid max-w-4xl grid-cols-1 items-center gap-8 md:grid-cols-12">
          <div className="flex justify-center md:col-span-4 md:justify-start">
            <img
              ref={giraffeRef}
              src={giraffe}
              alt="Mascot Jerapah Mamoru melambai"
              className="w-40 object-contain sm:w-48"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="text-center md:col-span-8 md:text-left"
          >
            <h2 className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
              Siap Membuat Waktu Bermain di Rumah Lebih Terarah?
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
              Setiap interaksi anak selama bermain terekam otomatis menjadi
              ringkasan sederhana yang mudah dipahami orang tua di rumah.
            </p>
            <div className="mt-7">
              <motion.a
                href="#top"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center rounded-2xl bg-mamoru-yellow px-10 py-3.5 font-display text-xl font-bold text-white shadow-md transition hover:brightness-95"
              >
                Coba Sekarang
              </motion.a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
