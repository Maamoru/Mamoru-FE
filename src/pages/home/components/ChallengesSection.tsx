import { motion } from "framer-motion";
import { CHALLENGE_CARDS } from "../config";

export function ChallengesSection() {
  return (
    <section className="bg-white px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-bold tracking-wide text-mamoru-ink/70">
            Tantangan di rumah
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-tight text-mamoru-blue sm:text-4xl">
            Paham Pentingnya Stimulasi, Tapi Sering Bingung Mulainya?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-mamoru-ink sm:text-base">
            Menyediakan aktivitas yang konsisten dan memahami cara anak
            berinteraksi saat bermain tidak selalu mudah.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {CHALLENGE_CARDS.map((card, index) => (
            <motion.article
              key={card.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: index * 0.1 }}
              whileHover={{ y: -6 }}
              className={`flex flex-col items-center rounded-2xl px-6 py-8 text-center shadow-sm transition-shadow hover:shadow-md ${card.bgClass}`}
            >
              <div className="flex h-48 w-48 shrink-0 items-center justify-center">
                <img
                  src={card.image}
                  alt={card.imageAlt}
                  className="h-44 w-44 object-contain"
                />
              </div>
              <h3 className={`mt-4 font-display text-2xl font-bold ${card.titleClass}`}>
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-mamoru-ink">
                {card.description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
