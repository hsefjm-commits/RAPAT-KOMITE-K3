import React, { useEffect, useState } from "react";
import { User } from "firebase/auth";
import {
  CheckCircle2,
  CloudUpload,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  LogOut,
  X,
} from "lucide-react";
import {
  DriveUploadedFile,
  getAccessToken,
  googleLogout,
  googleSignIn,
  listSavedDrivePresentations,
  uploadPptxToGoogleDrive,
} from "../services/googleDrive";
import { PeriodData } from "../types/p2k3";
import { generateP2k3PowerPoint } from "../utils/pptxGenerator";

interface PowerPointDriveModalProps {
  open: boolean;
  period: PeriodData;
  googleUser: User | null;
  googleToken: string | null;
  onAuthUpdated: (user: User | null, token: string | null) => void;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export const PowerPointDriveModal: React.FC<PowerPointDriveModalProps> = ({
  open,
  period,
  googleUser,
  googleToken,
  onAuthUpdated,
  onClose,
  onNotify,
}) => {
  const [autoSaveDrive, setAutoSaveDrive] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [statusStep, setStatusStep] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastUploaded, setLastUploaded] = useState<DriveUploadedFile | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveUploadedFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);

  useEffect(() => {
    if (!open || !googleToken) {
      setDriveFiles([]);
      return;
    }
    let cancelled = false;
    setLoadingFiles(true);
    listSavedDrivePresentations(googleToken)
      .then((files) => {
        if (!cancelled) setDriveFiles(files);
      })
      .finally(() => {
        if (!cancelled) setLoadingFiles(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, googleToken]);

  if (!open) return null;

  const triggerLocalDownload = (blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const handleGoogleLogin = async (): Promise<string | null> => {
    setErrorMessage(null);
    setIsSigningIn(true);
    try {
      const res = await googleSignIn();
      onAuthUpdated(res.user, res.accessToken);
      onNotify(`Terhubung ke Google Drive (${res.user.email ?? "Akun Google"}).`);
      return res.accessToken;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal masuk ke akun Google. Silakan coba lagi.";
      setErrorMessage(msg);
      return null;
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await googleLogout();
    onAuthUpdated(null, null);
    setLastUploaded(null);
    setDriveFiles([]);
    onNotify("Koneksi Google Drive diputuskan.");
  };

  const handleExportAndUpload = async (shouldSaveToDrive: boolean) => {
    setErrorMessage(null);
    setLastUploaded(null);

    try {
      let activeToken = googleToken || getAccessToken();

      if (shouldSaveToDrive && !activeToken) {
        setStatusStep("Menghubungkan akun Google Drive...");
        activeToken = await handleGoogleLogin();
        if (!activeToken) {
          setStatusStep(null);
          return;
        }
      }

      setStatusStep("Menyusun slide PowerPoint (.pptx)...");
      const { blob, fileName, slideCount } = await generateP2k3PowerPoint(period);

      setStatusStep("Mengunduh file ke perangkat...");
      triggerLocalDownload(blob, fileName);

      if (shouldSaveToDrive && activeToken) {
        setStatusStep("Menyimpan otomatis ke Google Drive...");
        const uploaded = await uploadPptxToGoogleDrive(blob, fileName, activeToken);
        setLastUploaded(uploaded);
        setDriveFiles((prev) => [uploaded, ...prev.filter((f) => f.id !== uploaded.id)].slice(0, 8));
        onNotify(
          `PowerPoint (${slideCount} slide) berhasil diunduh & tersimpan di Google Drive.`
        );
      } else {
        onNotify(`PowerPoint (${slideCount} slide) berhasil diunduh ke perangkat.`);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat membuat atau mengunggah PowerPoint.";
      setErrorMessage(msg);
      if (msg.toLowerCase().includes("sesi google drive")) {
        onAuthUpdated(null, null);
      }
    } finally {
      setStatusStep(null);
    }
  };

  const isBusy = Boolean(statusStep) || isSigningIn;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Unduh PowerPoint dan Simpan ke Google Drive"
      onClick={() => {
        if (!isBusy) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-emerald-800">
              Ekspor Presentasi · {period.name}
            </p>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Unduh PowerPoint (.pptx) &amp; Google Drive
            </h3>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label="Tutup modal ekspor"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Google Drive Connection Box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800">Koneksi Google Drive</p>
                {googleUser && googleToken ? (
                  <p className="text-xs text-emerald-700 font-medium mt-0.5 truncate">
                    Terhubung sebagai {googleUser.email ?? googleUser.displayName ?? "Akun Google"}
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 mt-0.5">
                    Masuk dengan Google agar file PowerPoint otomatis tersimpan ke Google Drive Anda.
                  </p>
                )}
              </div>

              {googleUser && googleToken ? (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              ) : (
                /* Official Google Sign-In Button Styling */
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handleGoogleLogin()}
                  className="inline-flex items-center justify-center gap-2.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-semibold shadow-2xs transition-colors shrink-0 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>{isSigningIn ? "Menghubungkan..." : "Sign in with Google"}</span>
                </button>
              )}
            </div>
          </div>

          {/* Deck Summary */}
          <div className="text-xs text-slate-600 space-y-1.5">
            <p className="font-semibold text-slate-900">Isi File PowerPoint (16:9 Widescreen):</p>
            <p className="leading-relaxed">
              Mencakup Cover &amp; KPI Utama, Agenda Rapat, Matriks PICA, 25 Program Leading K3,
              KPI Lagging &amp; Statistik Keselamatan, Kronologi Case Insiden, Grafik Tren Injury
              &amp; Lalu Lintas, Safety Program, Health Program &amp; Grafik Fit To Work, Support
              Requirement, serta seluruh foto dokumentasi yang telah Anda unggah.
            </p>
          </div>

          {/* Auto-Save Toggle */}
          <label className="flex items-start gap-2.5 text-xs text-slate-800 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoSaveDrive}
              onChange={(e) => setAutoSaveDrive(e.target.checked)}
              disabled={isBusy}
              className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span>
              <strong>Simpan otomatis ke Google Drive</strong> (folder{" "}
              <span className="font-medium text-emerald-800">
                Rapat Komite K3 — PT. Fokus Jasa Mitra
              </span>
              ) bersamaan saat file diunduh.
            </span>
          </label>

          {/* Status / Error / Success Feedback */}
          {statusStep && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-2.5 text-xs font-semibold text-emerald-900">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-700 shrink-0" />
              <span>{statusStep}</span>
            </div>
          )}

          {errorMessage && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
              {errorMessage}
            </div>
          )}

          {lastUploaded && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-emerald-950">
                    Tersimpan otomatis di Google Drive
                  </p>
                  <p className="text-xs text-emerald-800 truncate mt-0.5">{lastUploaded.name}</p>
                </div>
              </div>
              {lastUploaded.webViewLink && (
                <a
                  href={lastUploaded.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold shrink-0 whitespace-nowrap"
                >
                  <span>Buka di Drive</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleExportAndUpload(autoSaveDrive)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {autoSaveDrive ? (
                <>
                  <CloudUpload className="w-4 h-4" />
                  <span>Unduh PPTX &amp; Simpan ke Drive</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Unduh PowerPoint (.pptx)</span>
                </>
              )}
            </button>

            {autoSaveDrive && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleExportAndUpload(false)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Perangkat Saja</span>
              </button>
            )}
          </div>

          {/* Saved Files Archive in Google Drive */}
          {googleToken && (
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-800">
                  Arsip PowerPoint di Google Drive
                </p>
                {loadingFiles && <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400" />}
              </div>

              {driveFiles.length === 0 && !loadingFiles ? (
                <p className="text-xs text-slate-500">
                  Belum ada file PowerPoint yang tersimpan di Google Drive dari aplikasi ini.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden bg-white">
                  {driveFiles.map((file) => (
                    <li
                      key={file.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileSpreadsheet className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="font-medium text-slate-800 truncate">{file.name}</span>
                      </div>
                      {file.webViewLink && (
                        <a
                          href={file.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-semibold shrink-0 whitespace-nowrap"
                        >
                          <span>Buka</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
