import React, { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import { AuthUser, updateAdminCredentials } from "../services/auth";

interface ChangePasswordModalProps {
  open: boolean;
  user: AuthUser;
  onClose: () => void;
  onUserUpdated: (user: AuthUser) => void;
  onNotify: (message: string) => void;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  open,
  user,
  onClose,
  onUserUpdated,
  onNotify,
}) => {
  const [username, setUsername] = useState(
    user.storedUsername || (user.authMethod === "password" ? user.username : "admin.p2k3")
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setUsername(
        user.storedUsername || (user.authMethod === "password" ? user.username : "admin.p2k3")
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setErrorMessage(null);
    }
  }, [open, user]);

  if (!open) return null;

  const requiresCurrentPassword = user.authMethod === "password" && user.hasPasswordAccount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedUser = username.trim();
    if (trimmedUser.length < 3) {
      setErrorMessage("Username minimal 3 karakter.");
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMessage("Konfirmasi password baru tidak cocok.");
      return;
    }

    setIsSaving(true);
    try {
      const result = await updateAdminCredentials({
        username: trimmedUser,
        currentPassword: requiresCurrentPassword ? currentPassword : undefined,
        newPassword,
      });
      onUserUpdated(result.user);
      onNotify(result.message);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Gagal memperbarui kredensial.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kelola Username dan Password Login"
      onClick={() => {
        if (!isSaving) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Kelola Username &amp; Password</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Masuk sebagai:{" "}
              <span className="font-mono font-semibold text-slate-800">{user.username}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Tutup modal kelola akun"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label htmlFor="cp-username" className="block text-xs font-semibold text-slate-700 mb-1">
              Username Login Komite K3
            </label>
            <input
              id="cp-username"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Contoh: admin.p2k3"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
            />
          </div>

          {requiresCurrentPassword && (
            <div>
              <label
                htmlFor="cp-current"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Password Saat Ini
              </label>
              <input
                id="cp-current"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
              />
            </div>
          )}

          <div>
            <label htmlFor="cp-new" className="block text-xs font-semibold text-slate-700 mb-1">
              Password Baru (minimal 8 karakter)
            </label>
            <input
              id="cp-new"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="cp-confirm" className="block text-xs font-semibold text-slate-700 mb-1">
              Konfirmasi Password Baru
            </label>
            <input
              id="cp-confirm"
              type="password"
              required
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600/25 focus:border-emerald-700"
            />
          </div>

          {user.authMethod === "google" && (
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Karena Anda masuk dengan akun Google admin, Anda dapat langsung menetapkan atau
              mereset username dan password login di sini.
            </p>
          )}

          {errorMessage && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              {errorMessage}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Simpan Akun Login</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
