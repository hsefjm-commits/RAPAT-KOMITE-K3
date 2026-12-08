import React, { useState } from "react";
import type { User as FirebaseUser } from "firebase/auth";
import { Eye, EyeOff, KeyRound, Loader2, Lock, ShieldCheck, User } from "lucide-react";
import {
  AuthUser,
  loginWithCredentials,
  loginWithGoogleToken,
  setupAdminAccount,
} from "../services/auth";
import { googleSignIn } from "../services/googleDrive";
import { FjmLogo } from "./FjmLogo";

interface LoginGateProps {
  initialized: boolean;
  envConfigured: boolean;
  envUsesDefaultUsername: boolean;
  googleAuthAvailable: boolean;
  customLogo?: string;
  onAuthenticated: (
    user: AuthUser,
    googleSession?: { user: FirebaseUser; accessToken: string }
  ) => void;
}

const GoogleMark: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
    />
  </svg>
);

export const LoginGate: React.FC<LoginGateProps> = ({
  initialized,
  envConfigured,
  envUsesDefaultUsername,
  googleAuthAvailable,
  customLogo,
  onAuthenticated,
}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSetupMode = !initialized;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setErrorMessage("Username dan password wajib diisi.");
      return;
    }

    if (isSetupMode) {
      if (password.length < 8) {
        setErrorMessage("Password minimal 8 karakter.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage("Konfirmasi password tidak cocok.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const user = isSetupMode
        ? await setupAdminAccount(trimmedUser, password)
        : await loginWithCredentials(trimmedUser, password);
      onAuthenticated(user);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal memproses autentikasi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      const googleSession = await googleSignIn();
      const authUser = await loginWithGoogleToken(googleSession.idToken);
      onAuthenticated(authUser, {
        user: googleSession.user,
        accessToken: googleSession.accessToken,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal masuk dengan akun Google.";
      if (msg.includes("popup-closed-by-user")) {
        setErrorMessage("Jendela login Google ditutup sebelum selesai. Silakan coba lagi.");
      } else if (msg.includes("popup-blocked")) {
        setErrorMessage("Pop-up login diblokir browser. Izinkan pop-up untuk situs ini lalu coba lagi.");
      } else {
        setErrorMessage(msg);
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const busy = isSubmitting || isGoogleLoading;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 bg-slate-950 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="h-1.5 w-full ak3u-hazard-stripe" />
          <div className="p-8 sm:p-10 flex-1 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 p-2">
                <FjmLogo customLogo={customLogo} />
              </div>

              <div>
                <p className="text-xs font-medium text-emerald-400">
                  Portal Presentasi · Standar AK3U
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1.5 text-balance">
                  RAPAT KOMITE K3
                </h1>
                <p className="text-sm font-semibold text-slate-200 mt-1">
                  PT. FOKUS JASA MITRA
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Mitra Alih Daya Profesional · Departemen K3 &amp; Operasional
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800 space-y-3">
              <p className="text-sm italic text-amber-300/95 leading-relaxed">
                “Safety is not just a slogan, it&apos;s a way of life.”
              </p>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Akses dilindungi autentikasi terenkripsi server</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <p className="text-xs font-semibold text-emerald-800">
              {isSetupMode ? "Pengaturan Akun Awal" : "Akses Terbatas KOMITE K3"}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              {isSetupMode ? "Buat Username & Password Admin" : "Masuk ke Dashboard Presentasi"}
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              {isSetupMode
                ? "Tentukan username dan password admin pertama Anda untuk mengamankan akses presentasi Rapat Komite K3 PT. Fokus Jasa Mitra."
                : "Masukkan username dan password resmi, atau gunakan akun Google admin untuk masuk langsung."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-username"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  required
                  disabled={busy}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: admin.p2k3"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700 disabled:bg-slate-50"
                />
              </div>
              {envConfigured && envUsesDefaultUsername && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Username default aktif:{" "}
                  <span className="font-mono font-semibold text-slate-700">admin.p2k3</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSetupMode ? "new-password" : "current-password"}
                  required
                  disabled={busy}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSetupMode ? "Minimal 8 karakter" : "Masukkan password"}
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700 disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isSetupMode && (
              <div>
                <label
                  htmlFor="login-confirm-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-confirm-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    disabled={busy}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password yang sama"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700 disabled:bg-slate-50"
                  />
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : isSetupMode ? (
                <span>Aktifkan Akun &amp; Masuk</span>
              ) : (
                <span>Masuk ke Presentasi</span>
              )}
            </button>
          </form>

          {googleAuthAvailable && (
            <div className="mt-5 space-y-3">
              <div className="relative flex items-center">
                <div className="flex-1 border-t border-slate-200" />
                <span className="px-3 text-[11px] font-medium text-slate-400">
                  atau masuk cepat
                </span>
                <div className="flex-1 border-t border-slate-200" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogleLogin()}
                className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-50 border border-slate-300 text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
              >
                {isGoogleLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                    <span>Menghubungkan akun Google...</span>
                  </>
                ) : (
                  <>
                    <GoogleMark />
                    <span>Masuk dengan Google</span>
                  </>
                )}
              </button>
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
            {googleAuthAvailable ? (
              <p>
                Lupa password atau ingin membuat username baru? Masuk dengan akun Google admin, lalu
                atur ulang Username &amp; Password dari menu <strong className="text-slate-700">Password</strong> di sidebar.
              </p>
            ) : (
              <p>
                Hubungi Departemen K3 &amp; Operasional PT. Fokus Jasa Mitra apabila Anda lupa
                kredensial akses.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
