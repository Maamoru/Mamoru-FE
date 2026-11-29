import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { TRACKING_POINTS } from "../config";

export function TrackingSection() {
  return (
    <section className="relative bg-white px-6 pb-28 pt-14 sm:pb-32 sm:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
        >
          <h2 className="font-display text-3xl font-bold leading-tight text-mamoru-blue sm:text-4xl">
            Pantau Perkembangan Anak
            <br />
            Tanpa Menebak-nebak
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-mamoru-ink sm:text-base">
            Setiap interaksi anak selama bermain terekam otomatis menjadi
            ringkasan sederhana yang mudah dipahami orang tua di rumah.
          </p>
        </motion.div>

        <ul className="mx-auto mt-10 max-w-lg space-y-5 text-left">
          {TRACKING_POINTS.map((point, index) => (
            <motion.li
              key={point.id}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex items-start gap-4"
            >
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mamoru-sky text-white shadow-xs">
                <Check className="h-5 w-5 stroke-[3]" />
              </span>
              <span
                className={`font-display text-base font-semibold leading-snug sm:text-lg ${point.textClass}`}
              >
                {point.text}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
