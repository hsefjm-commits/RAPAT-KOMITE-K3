import React, { useCallback, useEffect, useRef, useState } from "react";
import { User } from "firebase/auth";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  FileDown,
  KeyRound,
  Loader2,
  LogOut,
  Maximize,
  Menu,
  Minimize,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Presentation,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
  User as UserIcon,
  X,
} from "lucide-react";
import { SECTIONS } from "./data/defaultPeriods";
import { AuthUser, fetchAuthStatus, logoutSession } from "./services/auth";
import { initGoogleAuth } from "./services/googleDrive";
import { AppMode, AppState, PeriodData, SectionId } from "./types/p2k3";
import {
  createInitialState,
  loadPersistedState,
  savePersistedState,
  STORAGE_KEY,
} from "./utils/storage";
import { ChangePasswordModal } from "./components/ChangePasswordModal";
import { FjmLogo } from "./components/FjmLogo";
import { LoginGate } from "./components/LoginGate";
import { ConfirmModal, ImageLightboxModal, NewPeriodModal } from "./components/Modals";
import { PowerPointDriveModal } from "./components/PowerPointDriveModal";
import { Slide0Cover } from "./components/slides/Slide0Cover";
import { Slide1Pica } from "./components/slides/Slide1Pica";
import { Slide2Kpi } from "./components/slides/Slide2Kpi";
import { Slide3Incidents } from "./components/slides/Slide3Incidents";
import { Slide4SafetyProgram } from "./components/slides/Slide4SafetyProgram";
import { Slide5HealthProgram } from "./components/slides/Slide5HealthProgram";
import { Slide6Support } from "./components/slides/Slide6Support";

export default function App() {
  const [appState, setAppState] = useState<AppState>(() => loadPersistedState());
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [saveWarning, setSaveWarning] = useState(false);

  const [lightboxImage, setLightboxImage] = useState<{ src: string; caption: string } | null>(
    null
  );
  const [authLoading, setAuthLoading] = useState(true);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [authEnvConfigured, setAuthEnvConfigured] = useState(false);
  const [authEnvUsesDefaultUsername, setAuthEnvUsesDefaultUsername] = useState(false);
  const [googleAuthAvailable, setGoogleAuthAvailable] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const [newPeriodModalOpen, setNewPeriodModalOpen] = useState(false);
  const [pptxModalOpen, setPptxModalOpen] = useState(false);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const checkServerAuth = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const status = await fetchAuthStatus();
      setAuthInitialized(status.initialized);
      setAuthEnvConfigured(status.envConfigured);
      setAuthEnvUsesDefaultUsername(status.envUsesDefaultUsername);
      setGoogleAuthAvailable(status.googleAuthAvailable);
      setAuthUser(status.authenticated ? status.user : null);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Tidak dapat terhubung ke layanan autentikasi."
      );
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void checkServerAuth();
  }, [checkServerAuth]);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  useEffect(() => {
    const ok = savePersistedState(appState);
    setSaveWarning(!ok);
  }, [appState]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const currentPeriod: PeriodData =
    appState.periods[appState.activePeriodId] ?? Object.values(appState.periods)[0];

  const activeSectionIdx = Math.max(
    0,
    SECTIONS.findIndex((s) => s.id === appState.activeSection)
  );
  const activeSectionDef = SECTIONS[activeSectionIdx];

  const navigateTo = useCallback((sectionId: SectionId) => {
    setAppState((prev) => ({ ...prev, activeSection: sectionId }));
    setSidebarOpenMobile(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const prevSlide = useCallback(() => {
    if (activeSectionIdx > 0) {
      navigateTo(SECTIONS[activeSectionIdx - 1].id);
    }
  }, [activeSectionIdx, navigateTo]);

  const nextSlide = useCallback(() => {
    if (activeSectionIdx < SECTIONS.length - 1) {
      navigateTo(SECTIONS[activeSectionIdx + 1].id);
    }
  }, [activeSectionIdx, navigateTo]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!authUser) return;
      if (event.key === "Escape") {
        setLightboxImage(null);
        setNewPeriodModalOpen(false);
        setPptxModalOpen(false);
        setChangePasswordOpen(false);
        setConfirmModal(null);
        return;
      }
      const tag = (document.activeElement?.tagName ?? "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (lightboxImage || newPeriodModalOpen || pptxModalOpen || changePasswordOpen || confirmModal)
        return;

      if (event.key === "ArrowRight") nextSlide();
      if (event.key === "ArrowLeft") prevSlide();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    authUser,
    nextSlide,
    prevSlide,
    lightboxImage,
    newPeriodModalOpen,
    pptxModalOpen,
    changePasswordOpen,
    confirmModal,
  ]);

  const setMode = (mode: AppMode) => {
    setAppState((prev) => ({ ...prev, mode }));
    showToast(mode === "edit" ? "Mode Edit & Sisipkan Foto aktif." : "Mode Presentasi aktif.");
  };

  const updateCurrentPeriod = useCallback((updater: (prev: PeriodData) => PeriodData) => {
    setAppState((prev) => {
      const target = prev.periods[prev.activePeriodId];
      if (!target) return prev;
      return {
        ...prev,
        periods: {
          ...prev.periods,
          [prev.activePeriodId]: updater(target),
        },
      };
    });
  }, []);

  const handleSwitchPeriod = (periodId: string) => {
    const nextPeriod = appState.periods[periodId];
    if (!nextPeriod) return;
    setAppState((prev) => ({ ...prev, activePeriodId: periodId }));
    showToast(`Menampilkan periode ${nextPeriod.name}.`);
  };

  const handleCreatePeriod = (name: string, clearPhotos: boolean) => {
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()
      .toString()
      .slice(-4)}`;
    const clone: PeriodData = structuredClone(currentPeriod);
    clone.id = slug;
    clone.name = name;
    clone.cover.periodLabel = `Periode · ${name}`;

    if (clearPhotos) {
      clone.pica.items.forEach((item) => {
        item.buktiFoto = "";
      });
      clone.incidents.cases.forEach((c) => {
        c.photo = "";
        c.xrayPhoto = "";
      });
      clone.safetyProgram.supervisorDocs.forEach((d) => {
        d.photo = "";
      });
      clone.safetyProgram.docs.forEach((d) => {
        d.photo = "";
      });
      clone.healthProgram.docs.forEach((d) => {
        d.photo = "";
      });
      clone.healthProgram.extraDocs.forEach((d) => {
        d.photo = "";
      });
      clone.support.rewards.forEach((r) => {
        r.photo = "";
      });
      clone.support.hotIssues.forEach((h) => {
        h.photo = "";
      });
      clone.support.hotIssueDocs.forEach((d) => {
        d.photo = "";
      });
    }

    setAppState((prev) => ({
      ...prev,
      activePeriodId: slug,
      mode: "edit",
      periods: {
        ...prev.periods,
        [slug]: clone,
      },
    }));
    setNewPeriodModalOpen(false);
    showToast(`Periode "${name}" siap diedit.`);
  };

  const handleDeleteCurrentPeriod = () => {
    const periodKeys = Object.keys(appState.periods);
    if (periodKeys.length <= 1) return;
    setConfirmModal({
      title: "Hapus Periode Rapat",
      message: `Apakah Anda yakin ingin menghapus data periode "${currentPeriod.name}"? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: "Hapus Periode",
      destructive: true,
      onConfirm: () => {
        setAppState((prev) => {
          const nextPeriods = { ...prev.periods };
          delete nextPeriods[prev.activePeriodId];
          const remainingIds = Object.keys(nextPeriods);
          return {
            ...prev,
            activePeriodId: remainingIds[0],
            periods: nextPeriods,
          };
        });
        showToast("Periode berhasil dihapus.");
      },
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Backup-Rapat-Komite-K3-FJM-${currentPeriod.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("File cadangan JSON berhasil diunduh.");
  };

  const handleImportJson = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(String(e.target?.result)) as AppState;
        if (parsed && parsed.periods && Object.keys(parsed.periods).length > 0) {
          setAppState(parsed);
          showToast("Data cadangan JSON berhasil dipulihkan.");
        } else {
          showToast("Format file JSON tidak valid.");
        }
      } catch {
        showToast("Gagal membaca file JSON.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  const handleResetDefault = () => {
    setConfirmModal({
      title: "Reset ke Data Awal",
      message:
        "Seluruh perubahan manual akan dikembalikan ke data awal periode Oktober & September 2026. Lanjutkan?",
      confirmLabel: "Reset Data",
      destructive: true,
      onConfirm: () => {
        localStorage.removeItem(STORAGE_KEY);
        setAppState(createInitialState());
        showToast("Data berhasil dikembalikan ke kondisi awal.");
      },
    });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleLogout = async () => {
    await logoutSession();
    setAuthUser(null);
    setChangePasswordOpen(false);
    setPptxModalOpen(false);
    setNewPeriodModalOpen(false);
    setSidebarOpenMobile(false);
  };

  const isEdit = appState.mode === "edit";
  const periodList = Object.values(appState.periods);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-600 gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-700" />
        <p className="text-sm font-medium">Memuat portal Rapat Komite K3...</p>
      </div>
    );
  }

  if (authError && !authUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-4">
          <p className="text-sm font-semibold text-slate-900">Layanan Autentikasi Belum Siap</p>
          <p className="text-xs text-slate-600 leading-relaxed">{authError}</p>
          <button
            type="button"
            onClick={() => void checkServerAuth()}
            className="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <LoginGate
        initialized={authInitialized}
        envConfigured={authEnvConfigured}
        envUsesDefaultUsername={authEnvUsesDefaultUsername}
        googleAuthAvailable={googleAuthAvailable}
        customLogo={currentPeriod.customLogo}
        onAuthenticated={(user, googleSession) => {
          setAuthUser(user);
          if (user.hasPasswordAccount) {
            setAuthInitialized(true);
          }
          if (googleSession) {
            setGoogleUser(googleSession.user);
            setGoogleToken(googleSession.accessToken);
          }
          showToast(`Selamat datang, ${user.username}.`);
        }}
      />
    );
  }

  const renderActiveSlide = () => {
    switch (appState.activeSection) {
      case "sec-0":
        return (
          <Slide0Cover
            period={currentPeriod}
            isEdit={isEdit}
            onUpdatePeriod={updateCurrentPeriod}
            onNavigate={navigateTo}
            onNotify={showToast}
          />
        );
      case "sec-1":
        return (
          <Slide1Pica
            period={currentPeriod}
            isEdit={isEdit}
            onUpdatePeriod={updateCurrentPeriod}
            onOpenImage={(src, caption) => setLightboxImage({ src, caption })}
            onNotify={showToast}
          />
        );
      case "sec-2":
        return (
          <Slide2Kpi
            period={currentPeriod}
            isEdit={isEdit}
            onUpdatePeriod={updateCurrentPeriod}
          />
        );
      case "sec-3":
        return (
          <Slide3Incidents
            period={currentPeriod}
            isEdit={isEdit}
            onUpdatePeriod={updateCurrentPeriod}
            onOpenImage={(src, caption) => setLightboxImage({ src, caption })}
            onNotify={showToast}
          />
        );
      case "sec-4":
        return (
          <Slide4SafetyProgram
            period={currentPeriod}
            isEdit={isEdit}
            onUpdatePeriod={updateCurrentPeriod}
            onOpenImage={(src, caption) => setLightboxImage({ src, caption })}
            onNotify={showToast}
          />
        );
      case "sec-5":
        return (
          <Slide5HealthProgram
            period={currentPeriod}
            isEdit={isEdit}
            onUpdatePeriod={updateCurrentPeriod}
            onOpenImage={(src, caption) => setLightboxImage({ src, caption })}
            onNotify={showToast}
          />
        );
      case "sec-6":
        return (
          <Slide6Support
            period={currentPeriod}
            isEdit={isEdit}
            onUpdatePeriod={updateCurrentPeriod}
            onNavigate={navigateTo}
            onOpenImage={(src, caption) => setLightboxImage({ src, caption })}
            onNotify={showToast}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpenMobile && (
        <div
          onClick={() => setSidebarOpenMobile(false)}
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden no-print"
        />
      )}

      {/* Left Navigation Sidebar */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-40 h-screen bg-slate-950 text-slate-100 border-r border-slate-800 flex flex-col justify-between transition-all duration-200 shrink-0 ${
          sidebarOpenMobile ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${sidebarCollapsed ? "lg:w-0 lg:overflow-hidden lg:border-r-0" : "w-64"}`}
      >
        <div className="flex flex-col h-full w-64">
          {/* Sidebar Brand Header */}
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigateTo("sec-0")}
              className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 p-1 shrink-0">
                <FjmLogo customLogo={currentPeriod.customLogo} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">PT. Fokus Jasa Mitra</p>
                <p className="text-[11px] text-slate-400 truncate">Rapat Komite K3 · AK3U</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpenMobile(false)}
              aria-label="Tutup menu navigasi"
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Period Selector */}
          <div className="px-4 py-4 border-b border-slate-800 space-y-2.5">
            <label
              htmlFor="period-select"
              className="block text-[11px] font-medium text-slate-400"
            >
              Periode Laporan
            </label>
            <select
              id="period-select"
              value={appState.activePeriodId}
              onChange={(e) => handleSwitchPeriod(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {periodList.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                  {p.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNewPeriodModalOpen(true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-400" />
                <span>Periode Baru</span>
              </button>
              {isEdit && periodList.length > 1 && (
                <button
                  type="button"
                  onClick={handleDeleteCurrentPeriod}
                  title="Hapus periode aktif"
                  className="p-1.5 rounded-lg border border-rose-900/70 bg-rose-950/40 text-rose-400 hover:bg-rose-950 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Agenda Slide Navigation */}
          <nav
            aria-label="Agenda Presentasi Komite K3"
            className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
          >
            <p className="px-2.5 pb-1.5 text-[11px] font-medium text-slate-500">
              Materi Presentasi
            </p>
            {SECTIONS.map((sec) => {
              const active = sec.id === appState.activeSection;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => navigateTo(sec.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                    active
                      ? "bg-emerald-700 text-white font-semibold"
                      : "text-slate-300 hover:bg-slate-900 hover:text-white font-medium"
                  }`}
                >
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      active ? "text-amber-300 font-bold" : "text-slate-500"
                    }`}
                  >
                    {sec.code}
                  </span>
                  <span className="text-xs sm:text-[13px] truncate">{sec.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Data & Print Utilities */}
          <div className="px-4 py-3.5 border-t border-slate-800 space-y-2">
            <button
              type="button"
              onClick={() => {
                setSidebarOpenMobile(false);
                setPptxModalOpen(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              <span>Unduh PPTX &amp; Drive</span>
            </button>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5 text-slate-400" />
                <span>Cetak PDF</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                <span>Backup</span>
              </button>
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5 text-slate-400" />
                <span>Restore</span>
              </button>
              <button
                type="button"
                onClick={handleResetDefault}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-rose-950/70 text-xs font-medium text-slate-300 hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            {saveWarning && (
              <p className="text-[11px] text-amber-400 leading-snug">
                Penyimpanan browser penuh. Unduh Backup JSON agar data tetap aman.
              </p>
            )}

            {/* Authenticated User & Account Actions */}
            <div className="pt-2.5 mt-1 border-t border-slate-800 space-y-2">
              <div className="flex items-center gap-2 px-1">
                <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                  <UserIcon className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-white truncate">{authUser.username}</p>
                  <p className="text-[10px] text-slate-400 truncate">Admin Komite K3</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpenMobile(false);
                    setChangePasswordOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-[11px] font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <KeyRound className="w-3 h-3 text-amber-400" />
                  <span>Password</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/70 text-[11px] font-medium text-slate-300 hover:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Keluar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Presentation Stage */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Clean Single-Row Top Header */}
        <header className="no-print sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpenMobile(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? "Tampilkan sidebar" : "Sembunyikan sidebar"}
              title={sidebarCollapsed ? "Tampilkan Sidebar" : "Mode Fokus (Sembunyikan Sidebar)"}
              className="hidden lg:inline-flex p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            {/* Breadcrumb Trail */}
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0 truncate">
              <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0">
                Rapat Komite K3
              </span>
              <span aria-hidden="true" className="text-slate-300 shrink-0">
                /
              </span>
              <span className="text-slate-500 whitespace-nowrap shrink-0 hidden sm:inline">
                {currentPeriod.name}
              </span>
              <span aria-hidden="true" className="text-slate-300 shrink-0 hidden sm:inline">
                /
              </span>
              <span className="font-medium text-emerald-800 truncate">
                {activeSectionDef.code}. {activeSectionDef.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {/* Mode Segmented Switch */}
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setMode("present")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  !isEdit
                    ? "bg-white text-emerald-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Presentation className="w-3.5 h-3.5" />
                <span>Presentasi</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("edit")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isEdit
                    ? "bg-amber-500 text-slate-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>

            {/* Unduh PowerPoint & Google Drive CTA */}
            <button
              type="button"
              onClick={() => setPptxModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Unduh PPTX</span>
              <span className="sm:hidden">PPTX</span>
            </button>

            {/* Primary Fullscreen Presentation CTA */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isFullscreen ? (
                <>
                  <Minimize className="w-3.5 h-3.5" />
                  <span>Keluar Layar Penuh</span>
                </>
              ) : (
                <>
                  <Maximize className="w-3.5 h-3.5" />
                  <span>Layar Penuh</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Contextual Edit Banner */}
        {isEdit && (
          <div className="no-print bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-medium text-amber-950">
              Mode Edit aktif — ubah angka KPI, teks kronologi, atau sisipkan foto dokumentasi langsung di halaman ini. Semua perubahan tersimpan otomatis.
            </p>
            <button
              type="button"
              onClick={() => setMode("present")}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Selesai Edit</span>
            </button>
          </div>
        )}

        {/* Active Slide Content Viewport */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${appState.activePeriodId}-${appState.activeSection}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderActiveSlide()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Presenter Slide Navigation Bar */}
        <footer className="no-print sticky bottom-0 z-10 bg-white/95 backdrop-blur-xs border-t border-slate-200 px-4 sm:px-8 py-3">
          <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={prevSlide}
              disabled={activeSectionIdx <= 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Sebelumnya</span>
            </button>

            <div className="flex flex-col items-center gap-1.5 min-w-0">
              <p className="text-xs font-semibold text-slate-700 truncate">
                <span className="font-mono tabular-nums text-emerald-800">
                  {activeSectionDef.code} / 06
                </span>
                <span className="mx-2 text-slate-300">·</span>
                <span>{activeSectionDef.label}</span>
              </p>
              <div className="flex items-center gap-1.5">
                {SECTIONS.map((sec, idx) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => navigateTo(sec.id)}
                    title={`${sec.code}. ${sec.label}`}
                    aria-label={`Pindah ke ${sec.label}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === activeSectionIdx
                        ? "w-7 bg-emerald-700"
                        : "w-2 bg-slate-300 hover:bg-slate-400"
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={nextSlide}
              disabled={activeSectionIdx >= SECTIONS.length - 1}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </footer>
      </div>

      {/* Modals */}
      <ImageLightboxModal image={lightboxImage} onClose={() => setLightboxImage(null)} />
      <NewPeriodModal
        open={newPeriodModalOpen}
        sourcePeriodName={currentPeriod.name}
        onClose={() => setNewPeriodModalOpen(false)}
        onCreate={handleCreatePeriod}
      />
      <PowerPointDriveModal
        open={pptxModalOpen}
        period={currentPeriod}
        googleUser={googleUser}
        googleToken={googleToken}
        onAuthUpdated={(user, token) => {
          setGoogleUser(user);
          setGoogleToken(token);
        }}
        onClose={() => setPptxModalOpen(false)}
        onNotify={showToast}
      />
      <ChangePasswordModal
        open={changePasswordOpen}
        user={authUser}
        onClose={() => setChangePasswordOpen(false)}
        onUserUpdated={(updatedUser) => {
          setAuthUser(updatedUser);
          setAuthInitialized(true);
        }}
        onNotify={showToast}
      />
      <ConfirmModal config={confirmModal} onClose={() => setConfirmModal(null)} />

      {/* Quiet Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16 }}
            className="no-print fixed bottom-20 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl border border-slate-700 shadow-lg"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
