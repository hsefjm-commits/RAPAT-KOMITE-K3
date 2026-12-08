import React from "react";
import { ArrowRight, ArrowUpRight, RotateCcw, Upload } from "lucide-react";
import { PeriodData, SectionId } from "../../types/p2k3";
import { compressImageFile } from "../../utils/storage";
import { FjmLogo } from "../FjmLogo";

interface Slide0CoverProps {
  period: PeriodData;
  isEdit: boolean;
  onUpdatePeriod: (updater: (prev: PeriodData) => PeriodData) => void;
  onNavigate: (section: SectionId) => void;
  onNotify: (message: string) => void;
}

export const Slide0Cover: React.FC<Slide0CoverProps> = ({
  period,
  isEdit,
  onUpdatePeriod,
  onNavigate,
  onNotify,
}) => {
  const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 480, 0.85);
      onUpdatePeriod((prev) => ({ ...prev, customLogo: dataUrl }));
      onNotify("Logo perusahaan berhasil diperbarui.");
    } catch {
      onNotify("Gagal memproses file logo.");
    }
    event.target.value = "";
  };

  const fatalityCount =
    (period.kpi.monthlyStats.counters.find((c) => c.label.toLowerCase().includes("fatality"))
      ?.value ?? 0) +
    (period.kpi.monthlyStats.counters.find((c) => c.label.toLowerCase().includes("lost time"))
      ?.value ?? 0);

  return (
    <div className="space-y-8">
      {/* Executive Hero Cover */}
      <section className="rounded-2xl bg-slate-950 text-white border border-slate-800 overflow-hidden">
        <div className="h-1.5 w-full ak3u-hazard-stripe" />
        <div className="p-6 sm:p-10 lg:p-12">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
            <div className="space-y-6 max-w-3xl">
              {/* Unboxed typographic metadata kicker */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-emerald-300 tracking-wide">
                {isEdit ? (
                  <input
                    type="text"
                    value={period.cover.periodLabel}
                    onChange={(e) =>
                      onUpdatePeriod((prev) => ({
                        ...prev,
                        cover: { ...prev.cover, periodLabel: e.target.value },
                      }))
                    }
                    className="bg-slate-900 text-emerald-300 px-2.5 py-1 rounded-lg border border-slate-700 text-xs focus:outline-none focus:border-emerald-500"
                  />
                ) : (
                  <span>{period.cover.periodLabel}</span>
                )}
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-amber-300">Komite K3 Standar AK3U</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-slate-400">{period.cover.department}</span>
              </div>

              {/* Company Identity Lockup */}
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-slate-900 border border-slate-800 p-2.5 flex items-center justify-center shrink-0">
                  <FjmLogo customLogo={period.customLogo} />
                </div>
                <div className="min-w-0">
                  <p className="text-lg sm:text-xl font-bold text-white tracking-tight">
                    {period.cover.company}
                  </p>
                  <p className="text-sm text-slate-300 mt-0.5">{period.cover.tagline}</p>
                  {isEdit && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium cursor-pointer transition-colors whitespace-nowrap">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="hidden"
                        />
                      </label>
                      {period.customLogo && (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdatePeriod((prev) => ({ ...prev, customLogo: "" }));
                            onNotify("Logo dikembalikan ke logo resmi PT FJM.");
                          }}
                          className="inline-flex items-center gap-1 text-xs text-amber-300 hover:text-amber-200 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset Logo</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Main Presentation Title */}
              <div>
                {isEdit ? (
                  <input
                    type="text"
                    value={period.cover.title}
                    onChange={(e) =>
                      onUpdatePeriod((prev) => ({
                        ...prev,
                        cover: { ...prev.cover, title: e.target.value },
                      }))
                    }
                    className="w-full text-3xl sm:text-5xl font-bold tracking-tight text-white bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                  />
                ) : (
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white text-balance">
                    {period.cover.title}
                  </h1>
                )}

                <div className="mt-4 pt-4 border-t border-slate-800">
                  {isEdit ? (
                    <input
                      type="text"
                      value={period.cover.quote}
                      onChange={(e) =>
                        onUpdatePeriod((prev) => ({
                          ...prev,
                          cover: { ...prev.cover, quote: e.target.value },
                        }))
                      }
                      className="w-full text-sm sm:text-base text-amber-300 italic bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 focus:outline-none focus:border-emerald-500"
                    />
                  ) : (
                    <p className="text-base sm:text-lg text-amber-300/95 italic font-medium">
                      {period.cover.quote}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Primary Presenter CTA */}
            {!isEdit && (
              <div className="shrink-0 lg:pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate("sec-1")}
                  className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Mulai Presentasi</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width 4-Column Executive KPI Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-slate-800 bg-slate-900/60 divide-y lg:divide-y-0 divide-x divide-slate-800">
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-400">Total Manpower Aktif</p>
            <p className="text-2xl sm:text-3xl font-mono font-bold tabular-nums text-white mt-1.5">
              {period.kpi.monthlyStats.manpower}
            </p>
            <p className="text-xs text-emerald-400 mt-1">Personel PT. Fokus Jasa Mitra</p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-400">Safe Manhours</p>
            <p className="text-2xl sm:text-3xl font-mono font-bold tabular-nums text-emerald-400 mt-1.5">
              {period.kpi.monthlyStats.safeManhours}
            </p>
            <p className="text-xs text-slate-400 mt-1">Akumulasi Jam Kerja Aman</p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-400">Fatality &amp; LTI</p>
            <p
              className={`text-2xl sm:text-3xl font-mono font-bold tabular-nums mt-1.5 ${
                fatalityCount === 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {fatalityCount}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {fatalityCount === 0 ? "Nihil · Sesuai Target Zero" : "Perlu Investigasi Segera"}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-400">Monitoring PICA</p>
            <p className="text-2xl sm:text-3xl font-mono font-bold tabular-nums text-amber-400 mt-1.5">
              {period.pica.items.length} Item
            </p>
            <p className="text-xs text-slate-400 mt-1">Tindak Lanjut Notulensi Rapat</p>
          </div>
        </div>
      </section>

      {/* Agenda Grid Section */}
      <section>
        <div className="mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-emerald-800">
              Ruang Lingkup Pembahasan · Standar AK3U
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
              Agenda Rapat Komite K3 — {period.name}
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Pilih agenda untuk melompat langsung ke materi presentasi
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {period.cover.agendas.map((agenda, idx) => (
            <div
              key={agenda.code}
              onClick={() => {
                if (!isEdit) onNavigate(agenda.targetSec);
              }}
              className={`group rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between transition-all duration-150 ${
                isEdit
                  ? ""
                  : "cursor-pointer hover:border-emerald-600 hover:bg-emerald-50/20"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-sm font-bold tabular-nums text-emerald-800">
                    {agenda.code}.
                  </span>
                  {!isEdit && (
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 transition-colors" />
                  )}
                </div>

                {isEdit ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={agenda.title}
                      onChange={(e) =>
                        onUpdatePeriod((prev) => {
                          const next = [...prev.cover.agendas];
                          next[idx] = { ...next[idx], title: e.target.value };
                          return { ...prev, cover: { ...prev.cover, agendas: next } };
                        })
                      }
                      className="w-full font-semibold text-base text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5"
                    />
                    <textarea
                      rows={2}
                      value={agenda.desc}
                      onChange={(e) =>
                        onUpdatePeriod((prev) => {
                          const next = [...prev.cover.agendas];
                          next[idx] = { ...next[idx], desc: e.target.value };
                          return { ...prev, cover: { ...prev.cover, agendas: next } };
                        })
                      }
                      className="w-full text-xs text-slate-600 border border-slate-300 rounded-lg px-2.5 py-1.5"
                    />
                  </div>
                ) : (
                  <>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-900 transition-colors">
                      {agenda.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{agenda.desc}</p>
                  </>
                )}
              </div>

              {!isEdit && (
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-800">
                  <span>Buka Materi {agenda.code}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
