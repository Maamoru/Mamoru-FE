import { motion } from "framer-motion";
import { Eye, Hand, Palette, Sparkles } from "lucide-react";
import { SKILL_CARDS, type SkillCardItem } from "../config";

function SkillIcon({ icon }: { icon: SkillCardItem["icon"] }) {
  switch (icon) {
    case "hand":
      return <Hand className="h-7 w-7" />;
    case "focus":
      return <Eye className="h-7 w-7" />;
    case "sync":
      return <Sparkles className="h-7 w-7" />;
    case "palette":
      return <Palette className="h-7 w-7" />;
  }
}

export function SkillsSection() {
  return (
    <section className="relative bg-white">
      <svg
        viewBox="0 0 1440 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-12 w-full sm:h-20"
        preserveAspectRatio="none"
      >
        <path
          d="M0 32C320 76 640 76 960 28C1160 -2 1320 4 1440 24V80H0V32Z"
          fill="#00BBF9"
        />
      </svg>

      <div className="bg-mamoru-sky px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-lg text-center font-display text-3xl font-bold leading-tight text-white sm:text-4xl"
          >
            Apa Saja yang Dilatih Lewat Permainan Mamoru?
          </motion.h2>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {SKILL_CARDS.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                whileHover={{ y: -4 }}
                className="flex items-center gap-5 rounded-2xl bg-white p-6 shadow-sm"
              >
                <div
                  className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${item.accentClass}`}
                >
                  <SkillIcon icon={item.icon} />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-mamoru-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-mamoru-ink/85">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <svg
        viewBox="0 0 1440 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-12 w-full sm:h-20"
        preserveAspectRatio="none"
      >
        <path
          d="M0 0H1440V36C1220 82 940 74 680 44C420 14 180 28 0 64V0Z"
          fill="#00BBF9"
        />
      </svg>
    </section>
  );
}
