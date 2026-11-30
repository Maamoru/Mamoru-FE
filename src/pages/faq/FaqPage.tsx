import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { dino, faqHelper } from "@/assets";
import { PublicFooter, PublicNavbar } from "@/components/layout";

const FAQ_ITEMS = [
  {
    question: "Untuk rentang usia berapa Mamoru dirancang?",
    answer:
      "Mamoru dirancang khusus untuk anak usia 3–6 tahun yang bermain dengan pendampingan orang tua atau caregiver di rumah.",
  },
  {
    question: "Apakah anak harus memakai perangkat fisik IoT untuk bermain?",
    answer:
      "Perangkat IoT 4-tombol (untuk Game 1 Teaji dan Game 2 Feed 3 Mascot) terhubung via MQTT agar anak melakukan interaksi fisik langsung. Namun, orang tua juga dapat mencoba mode simulasi langsung di layar saat perangkat belum tersambung.",
  },
  {
    question: "Bagaimana status Game 3 (Color Train)?",
    answer:
      "Game 1 (Teaji) dan Game 2 (Feed 3 Mascot) sudah aktif dan siap dimainkan layar penuh. Game 3 (Color Train) menggunakan perangkat sensor bola warna baru yang saat ini masih dalam tahap persiapan hardware dan akan segera dibuka.",
  },
  {
    question: "Apakah hasil activity insights Mamoru merupakan diagnosis medis?",
    answer:
      "Bukan. Data aktivitas seperti bintang, durasi bermain, akurasi warna, dan catatan observasi hanya bertujuan membantu orang tua memahami pola bermain anak, bukan sebagai alat diagnosis atau penilaian klinis.",
  },
  {
    question: "Bisakah satu akun orang tua mengelola lebih dari satu profil anak?",
    answer:
      "Bisa! Melalui menu Daftar Anak di dashboard, orang tua dapat menambahkan beberapa profil anak, memilih maskot favorit masing-masing, serta memantau progres dan catatan observasi secara terpisah.",
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar />

      <main className="flex-1 px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <img
              src={faqHelper}
              alt="Koala Mamoru siap membantu pertanyaan"
              className="mx-auto h-40 w-40 object-contain mix-blend-multiply sm:h-48 sm:w-48"
            />
            <h1 className="mt-2 font-display text-4xl font-bold text-mamoru-blue">
              Frequently Asked Questions
            </h1>
            <p className="mt-2 text-sm text-mamoru-ink/80 sm:text-base">
              Jawaban cepat seputar cara kerja Mamoru, perangkat IoT, dan
              pendampingan anak di rumah.
            </p>
          </div>

          <div className="mt-10 space-y-3.5">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={item.question}
                  className="overflow-hidden rounded-3xl border-2 border-slate-100 bg-[#F8FBFF]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span className="font-display text-base font-bold text-mamoru-ink sm:text-lg">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-mamoru-sky transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 bg-white px-6 py-4 text-sm leading-relaxed text-mamoru-ink/85">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="relative mt-16 rounded-3xl bg-mamoru-purple p-7 text-center text-white">
            <motion.img
              src={dino}
              alt="Dino Mamoru mengintip"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -top-14 right-6 hidden h-24 w-auto object-contain sm:block"
            />
            <h2 className="font-display text-2xl font-bold">
              Masih punya pertanyaan lain?
            </h2>
            <p className="mt-1 text-sm text-white/90">
              Tim Mamoru siap membantu pertanyaan seputar aplikasi maupun
              perangkat IoT.
            </p>
            <Link
              to="/contact"
              className="btn-tactile mt-5 inline-flex rounded-2xl bg-mamoru-yellow px-7 py-3 font-display text-base font-bold text-mamoru-ink shadow-[0_4px_0_#E09F3E]"
            >
              Hubungi Kami
            </Link>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
