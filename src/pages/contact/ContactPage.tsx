import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useMutationSubmitContact } from "@/api";
import {
  contactEmailMascot,
  contactHeroMascot,
  contactLocationMascot,
  contactSupportMascot,
  koalaNotes,
} from "@/assets";
import { ErrorMessage } from "@/components/common";
import { PublicFooter, PublicNavbar } from "@/components/layout";
import { getApiErrorMessage } from "@/lib";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSent, setIsSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const submitContactMutation = useMutationSubmitContact();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg("");
    setIsSent(false);

    try {
      await submitContactMutation.mutateAsync({ name, email, message });
      setIsSent(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "Gagal mengirim pesan. Coba lagi sebentar."),
      );
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicNavbar />

      <main className="flex-1 px-6 py-14 sm:py-20">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-5 md:col-span-5">
            <img
              src={contactHeroMascot}
              alt="Jerapah dan Dino Mamoru mengirim surat"
              className="h-44 w-44 object-contain mix-blend-multiply sm:h-52 sm:w-52"
            />
            <h1 className="font-display text-4xl font-bold leading-tight text-mamoru-blue">
              Ada Pertanyaan atau Masukan?
            </h1>
            <p className="text-sm leading-relaxed text-mamoru-ink/80 sm:text-base">
              Kami senang mendengar cerita orang tua, pendidik, maupun mitra
              yang ingin mencoba sistem permainan fisik–digital Mamoru.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3.5 rounded-2xl bg-[#F0F7FF] p-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-xs">
                  <img
                    src={contactEmailMascot}
                    alt="Icon Email Dino Mamoru"
                    className="h-full w-full object-contain"
                  />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-400">Email</p>
                  <p className="font-display text-sm font-bold text-mamoru-ink">
                    hello@maamoru.my.id
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl bg-[#F0F7FF] p-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-xs">
                  <img
                    src={contactSupportMascot}
                    alt="Icon Dukungan Koala Mamoru"
                    className="h-full w-full object-contain"
                  />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-400">
                    Dukungan Pengguna
                  </p>
                  <p className="font-display text-sm font-bold text-mamoru-ink">
                    Senin – Jumat, 09.00 – 17.00 WIB
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl bg-[#F0F7FF] p-3.5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-xs">
                  <img
                    src={contactLocationMascot}
                    alt="Icon Lokasi Jerapah Mamoru"
                    className="h-full w-full object-contain"
                  />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-400">Lokasi</p>
                  <p className="font-display text-sm font-bold text-mamoru-ink">
                    Jakarta, Indonesia
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 md:pt-8">
            <div className="relative rounded-[32px] border-2 border-slate-100 bg-[#F8FBFF] p-7 sm:p-9">
              <motion.img
                src={koalaNotes}
                alt="Koala Mamoru siap mencatat pesan"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                className="pointer-events-none absolute -top-14 right-6 hidden h-24 w-auto object-contain sm:block"
              />
              <h2 className="font-display text-2xl font-bold text-mamoru-ink">
                Kirim Pesan Langsung
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Pesan kamu tersimpan langsung ke sistem Mamoru dan akan segera
                kami balas.
              </p>

              {errorMsg && (
                <div className="mt-4">
                  <ErrorMessage message={errorMsg} />
                </div>
              )}

              {isSent && (
                <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                  Terima kasih! Pesan kamu sudah tersimpan dan kami terima.
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Nama kamu"
                    className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-mamoru-ink focus:border-mamoru-sky focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-mamoru-ink focus:border-mamoru-sky focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500"
                  >
                    Pesan
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    minLength={5}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Tulis pertanyaan atau masukan kamu di sini..."
                    className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-mamoru-ink focus:border-mamoru-sky focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitContactMutation.isPending}
                  className="btn-tactile w-full rounded-2xl bg-mamoru-sky py-3.5 font-display text-base font-bold text-white shadow-[0_4px_0_#0096C7] transition hover:brightness-95 disabled:opacity-60"
                >
                  {submitContactMutation.isPending
                    ? "Mengirim..."
                    : "Kirim Pesan"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
