import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  aboutActivePlay,
  aboutModularIot,
  aboutParentInsight,
  aboutVisionMascot,
  dino,
} from "@/assets";
import { PublicFooter, PublicNavbar } from "@/components/layout";

const MISSIONS = [
  {
    id: "active-play",
    title: "Mengubah Screen Time Menjadi Gerak Aktif",
    description:
      "Menghubungkan instruksi digital yang ceria dengan tindakan fisik nyata (PRESS, SELECT, dan MOVE) melalui perangkat IoT yang ramah anak.",
    bgClass: "bg-mamoru-yellow/20 border-mamoru-yellow",
    image: aboutActivePlay,
  },
  {
    id: "caregiver-clarity",
    title: "Memberikan Ringkasan Sederhana untuk Orang Tua",
    description:
      "Mencatat progres bermain harian, akurasi warna, dan respons gerak secara otomatis dalam bahasa yang mudah dipahami tanpa istilah klinis yang rumit.",
    bgClass: "bg-mamoru-sky/15 border-mamoru-sky/40",
    image: aboutParentInsight,
  },
  {
    id: "sustainable-platform",
    title: "Satu Platform Perangkat untuk Banyak Permainan",
    description:
      "Merancang ekosistem modular sehingga satu perangkat fisik dapat digunakan ulang untuk berbagai mode permainan seiring pertumbuhan anak.",
    bgClass: "bg-mamoru-purple/15 border-mamoru-purple/40",
    image: aboutModularIot,
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar />

      <main className="flex-1">
        <section className="bg-gradient-to-b from-[#F0F7FF] to-white px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="space-y-4"
            >
              <img
                src={aboutVisionMascot}
                alt="Trio maskot Mamoru menatap bintang visi"
                className="mx-auto h-44 w-44 object-contain mix-blend-multiply sm:h-52 sm:w-52"
              />
              <h1 className="font-display text-4xl font-bold leading-tight text-mamoru-blue sm:text-5xl">
                Visi &amp; Misi Kami untuk Tumbuh Kembang Anak Usia Dini
              </h1>
              <p className="mx-auto max-w-2xl text-base leading-relaxed text-mamoru-ink/85">
                Mamoru hadir untuk membantu keluarga menciptakan pengalaman
                bermain yang seimbang antara dunia digital dan interaksi fisik
                bagi anak usia 3–6 tahun dengan pendampingan orang tua.
              </p>
            </motion.div>
          </div>
        </section>

        <section className="px-6 pb-12 pt-16">
          <div className="relative mx-auto max-w-4xl rounded-[32px] bg-gradient-to-r from-mamoru-sky to-mamoru-blue p-8 text-center text-white shadow-md sm:p-12">
            <motion.img
              src={dino}
              alt="Dino Mamoru mengintip ceria"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -top-14 right-6 hidden h-24 w-auto object-contain sm:block"
            />
            <p className="text-xs font-bold uppercase tracking-widest text-white/80">
              Visi Kami
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold leading-snug sm:text-3xl">
              “Menjadi pendamping bermain fisik–digital yang aman, menyenangkan,
              dan terarah di setiap rumah agar anak usia dini tumbuh aktif
              bersama orang tua.”
            </h2>
          </div>
        </section>

        <section className="px-6 py-14">
          <div className="mx-auto max-w-5xl">
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold text-mamoru-blue sm:text-4xl">
                Misi Mamoru
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-mamoru-ink/80 sm:text-base">
                Tiga pilar utama yang menjadi landasan setiap fitur dan
                perangkat yang kami bangun.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {MISSIONS.map((mission) => (
                <article
                  key={mission.id}
                  className={`flex flex-col items-center rounded-[28px] border-2 p-6 text-center ${mission.bgClass}`}
                >
                  <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-3xl bg-white p-2 shadow-2xs">
                    <img
                      src={mission.image}
                      alt={mission.title}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-mamoru-ink">
                    {mission.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-mamoru-ink/85">
                    {mission.description}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-12 rounded-3xl border border-amber-200 bg-amber-50/70 p-6 text-center">
              <p className="font-display text-base font-bold text-amber-900">
                Catatan Pendampingan
              </p>
              <p className="mx-auto mt-1 max-w-2xl text-sm text-amber-900/80">
                Mamoru dirancang sebagai sarana bermain edukatif yang didampingi
                orang tua/caregiver, bukan sebagai alat diagnosis, terapi
                medis, maupun pengganti evaluasi perkembangan klinis.
              </p>
              <div className="mt-5">
                <Link
                  to="/register"
                  className="btn-tactile inline-flex rounded-2xl bg-mamoru-yellow px-7 py-3 font-display text-base font-bold text-mamoru-ink shadow-[0_4px_0_#E09F3E] transition hover:brightness-95"
                >
                  Coba Mamoru Sekarang
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
