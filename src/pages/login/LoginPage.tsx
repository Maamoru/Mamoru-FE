import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  useMutationGoogleSignIn,
  useMutationSignInEmail,
  useQueryGetAuthCapabilities,
} from "@/api";
import { ErrorMessage } from "@/components/common";
import { AuthLayout } from "@/components/layout";
import { getApiErrorMessage } from "@/lib";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const { data: capabilities } = useQueryGetAuthCapabilities();
  const signInMutation = useMutationSignInEmail();
  const googleMutation = useMutationGoogleSignIn();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg("");

    try {
      await signInMutation.mutateAsync({ email, password });
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "Email atau kata sandi belum sesuai."),
      );
    }
  }

  async function handleGoogleLogin() {
    setErrorMsg("");
    if (capabilities && !capabilities.googleOAuth) {
      setErrorMsg(
        "Google OAuth belum dikonfigurasi di server (isi GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET di backend).",
      );
      return;
    }

    try {
      const result = await googleMutation.mutateAsync(
        `${window.location.origin}/dashboard`,
      );
      if (result.url) {
        window.location.href = result.url;
      }
    } catch (error) {
      setErrorMsg(getApiErrorMessage(error, "Gagal masuk dengan Google."));
    }
  }

  return (
    <AuthLayout
      variant="login"
      title="Masuk ke Mamoru"
      subtitle="Lanjutkan aktivitas bermain dan pantau perkembangan anak di rumah."
    >
      <div className="space-y-3.5">
        {errorMsg && <ErrorMessage message={errorMsg} />}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleMutation.isPending}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-slate-200 bg-white py-2.5 font-display text-sm font-bold text-mamoru-ink shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
        >
          <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          <span>
            {googleMutation.isPending
              ? "Menghubungkan ke Google..."
              : "Lanjutkan dengan Google"}
          </span>
        </button>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            atau email
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Email Orang Tua
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@email.com"
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold text-mamoru-ink focus:border-mamoru-sky focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-500"
            >
              Kata Sandi
            </label>
            <input
              id="login-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full rounded-2xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold text-mamoru-ink focus:border-mamoru-sky focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={signInMutation.isPending}
            className="btn-tactile w-full rounded-2xl bg-mamoru-sky py-3 font-display text-base font-bold text-white shadow-[0_4px_0_#0096C7] transition hover:brightness-95 disabled:opacity-60"
          >
            {signInMutation.isPending ? "Memproses..." : "Masuk Sekarang"}
          </button>

          <p className="pt-1 text-center text-sm text-slate-500">
            Belum punya akun?{" "}
            <Link
              to="/register"
              className="font-display font-bold text-mamoru-sky hover:underline"
            >
              Daftar di sini
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
}
