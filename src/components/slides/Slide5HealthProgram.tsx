import React, { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Plus } from "lucide-react";
import { PeriodData, PhotoDocItem } from "../../types/p2k3";
import { PhotoGalleryGrid } from "../PhotoGalleryGrid";
import { SlideHeader } from "../SlideHeader";

interface Slide5HealthProgramProps {
  period: PeriodData;
  isEdit: boolean;
  onUpdatePeriod: (updater: (prev: PeriodData) => PeriodData) => void;
  onOpenImage: (src: string, caption: string) => void;
  onNotify: (message: string) => void;
}

export const Slide5HealthProgram: React.FC<Slide5HealthProgramProps> = ({
  period,
  isEdit,
  onUpdatePeriod,
  onOpenImage,
  onNotify,
}) => {
  const fitTrendData = useMemo(
    () =>
      period.healthProgram.fitToWorkTrend.months.map((month, idx) => ({
        month,
        "Fit With Note": period.healthProgram.fitToWorkTrend.fitNote[idx] ?? 0,
        "Fit To Work": period.healthProgram.fitToWorkTrend.fit[idx] ?? 0,
        "Temporary Unfit To Work": period.healthProgram.fitToWorkTrend.temporaryUnfit?.[idx] ?? 0,
      })),
    [period.healthProgram.fitToWorkTrend]
  );

  const updateFitTrendValue = (
    field: "fit" | "fitNote" | "temporaryUnfit",
    monthIdx: number,
    value: number
  ) => {
    onUpdatePeriod((prev) => {
      const monthsLen = prev.healthProgram.fitToWorkTrend.months.length;
      const existing = prev.healthProgram.fitToWorkTrend[field] ?? [];
      const nextSeries = Array.from({ length: monthsLen }, (_, i) => existing[i] ?? 0);
      nextSeries[monthIdx] = Math.max(0, value);
      return {
        ...prev,
        healthProgram: {
          ...prev.healthProgram,
          fitToWorkTrend: {
            ...prev.healthProgram.fitToWorkTrend,
            [field]: nextSeries,
          },
        },
      };
    });
  };

  const updateHealthDoc = (idx: number, patch: Partial<PhotoDocItem>) => {
    onUpdatePeriod((prev) => {
      const next = [...prev.healthProgram.docs];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, healthProgram: { ...prev.healthProgram, docs: next } };
    });
  };

  const addHealthDoc = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      healthProgram: {
        ...prev.healthProgram,
        docs: [
          ...prev.healthProgram.docs,
          {
            id: `hdoc-${Date.now()}`,
            title: "Dokumentasi Kegiatan Health Baru",
            caption: "Keterangan pemeriksaan kesehatan / fatigue",
            photo: "",
          },
        ],
      },
    }));
    onNotify("Slot foto Health ditambahkan.");
  };

  const deleteHealthDoc = (idx: number) => {
    onUpdatePeriod((prev) => ({
      ...prev,
      healthProgram: {
        ...prev.healthProgram,
        docs: prev.healthProgram.docs.filter((_, i) => i !== idx),
      },
    }));
  };

  const updateExtraDoc = (idx: number, patch: Partial<PhotoDocItem>) => {
    onUpdatePeriod((prev) => {
      const next = [...prev.healthProgram.extraDocs];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, healthProgram: { ...prev.healthProgram, extraDocs: next } };
    });
  };

  const addExtraDoc = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      healthProgram: {
        ...prev.healthProgram,
        extraDocs: [
          ...prev.healthProgram.extraDocs,
          {
            id: `hxdoc-${Date.now()}`,
            title: "Dokumentasi Bugar Sehat / P3K / Poster",
            caption: "Keterangan kegiatan kesehatan atau poster kampanye K3",
            photo: "",
          },
        ],
      },
    }));
    onNotify("Slot foto P3K / Campaign ditambahkan.");
  };

  const deleteExtraDoc = (idx: number) => {
    onUpdatePeriod((prev) => ({
      ...prev,
      healthProgram: {
        ...prev.healthProgram,
        extraDocs: prev.healthProgram.extraDocs.filter((_, i) => i !== idx),
      },
    }));
  };

  return (
    <div className="space-y-8">
      <SlideHeader
        agendaCode="05"
        category="Health Program"
        periodName={period.name}
        title="Health Program — Occupational Health & Fatigue"
        subtitle={`Profil kondisi kesehatan pekerja (${period.healthProgram.totalManpower} Manpower FJM), DCU sebelum kerja, evaluasi fatigue, dan inspeksi kotak P3K.`}
      />

      {/* 4-Column Clinical Findings Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white rounded-xl border border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 overflow-hidden">
        {period.healthProgram.findings.map((finding, idx) => (
          <div key={finding.label} className="p-5">
            <p className="text-xs font-semibold text-teal-800">{finding.label}</p>
            <div className="mt-2.5">
              {isEdit ? (
                <input
                  type="number"
                  value={finding.count}
                  onChange={(e) => {
                    const val = Number(e.target.value) || 0;
                    onUpdatePeriod((prev) => {
                      const next = [...prev.healthProgram.findings];
                      next[idx] = { ...next[idx], count: val };
                      return { ...prev, healthProgram: { ...prev.healthProgram, findings: next } };
                    });
                  }}
                  className="w-28 font-mono text-2xl font-bold tabular-nums border border-slate-300 rounded-lg px-2.5 py-1"
                />
              ) : (
                <p className="font-mono text-3xl font-bold tabular-nums text-slate-900">
                  {finding.count}
                </p>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1.5">{finding.sub}</p>
          </div>
        ))}
      </section>

      {/* Clinical Reference Ranges Table */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">
            Standar Rentang Nilai Pemeriksaan Kesehatan (Occupational Health FJM)
          </h3>
          <span className="text-xs text-slate-300">Acuan Klinis DCU &amp; MCU</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-3 px-4">Parameter</th>
                <th className="py-3 px-4 text-emerald-800">Normal</th>
                <th className="py-3 px-4 text-amber-800">Waspada / Pre / Hipo</th>
                <th className="py-3 px-4 text-rose-800">Risiko Tinggi (Hiper / High)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {period.healthProgram.referenceRanges.map((ref) => (
                <tr key={ref.param} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-semibold text-slate-900">{ref.param}</td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-emerald-700 font-medium">
                    {ref.normal}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-amber-700 font-medium">
                    {ref.warning}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs tabular-nums text-rose-700 font-medium">
                    {ref.danger}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* DCU Before Work & Fatigue Management */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* DCU Before Work */}
        <div className="rounded-xl bg-white border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-900">
            Pemeriksaan Kesehatan Dasar (DCU Sebelum Kerja)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-5">
            Hasil screening kesehatan pekerja sebelum memulai aktivitas kerja
          </p>

          <div className="grid grid-cols-3 border border-slate-200 rounded-xl divide-x divide-slate-200 overflow-hidden mb-6 text-center">
            <div className="p-4 bg-slate-50">
              <span className="text-xs text-slate-600 block">Total Check</span>
              {isEdit ? (
                <input
                  type="number"
                  value={period.healthProgram.dcuBeforeWork.totalCheck}
                  onChange={(e) =>
                    onUpdatePeriod((prev) => ({
                      ...prev,
                      healthProgram: {
                        ...prev.healthProgram,
                        dcuBeforeWork: {
                          ...prev.healthProgram.dcuBeforeWork,
                          totalCheck: Number(e.target.value) || 0,
                        },
                      },
                    }))
                  }
                  className="mt-1.5 w-20 text-center font-mono text-lg font-bold tabular-nums border border-slate-300 rounded-md bg-white"
                />
              ) : (
                <span className="font-mono text-2xl font-bold tabular-nums text-slate-900 mt-1 block">
                  {period.healthProgram.dcuBeforeWork.totalCheck}
                </span>
              )}
            </div>

            <div className="p-4 bg-emerald-50/50">
              <span className="text-xs text-emerald-800 font-medium block">Fit To Work</span>
              {isEdit ? (
                <input
                  type="number"
                  value={period.healthProgram.dcuBeforeWork.fitToWork}
                  onChange={(e) =>
                    onUpdatePeriod((prev) => ({
                      ...prev,
                      healthProgram: {
                        ...prev.healthProgram,
                        dcuBeforeWork: {
                          ...prev.healthProgram.dcuBeforeWork,
                          fitToWork: Number(e.target.value) || 0,
                        },
                      },
                    }))
                  }
                  className="mt-1.5 w-20 text-center font-mono text-lg font-bold tabular-nums border border-slate-300 rounded-md bg-white"
                />
              ) : (
                <span className="font-mono text-2xl font-bold tabular-nums text-emerald-700 mt-1 block">
                  {period.healthProgram.dcuBeforeWork.fitToWork}
                </span>
              )}
            </div>

            <div className="p-4 bg-amber-50/50">
              <span className="text-xs text-amber-800 font-medium block">Fit With Note</span>
              {isEdit ? (
                <input
                  type="number"
                  value={period.healthProgram.dcuBeforeWork.fitWithNote}
                  onChange={(e) =>
                    onUpdatePeriod((prev) => ({
                      ...prev,
                      healthProgram: {
                        ...prev.healthProgram,
                        dcuBeforeWork: {
                          ...prev.healthProgram.dcuBeforeWork,
                          fitWithNote: Number(e.target.value) || 0,
                        },
                      },
                    }))
                  }
                  className="mt-1.5 w-20 text-center font-mono text-lg font-bold tabular-nums border border-slate-300 rounded-md bg-white"
                />
              ) : (
                <span className="font-mono text-2xl font-bold tabular-nums text-amber-700 mt-1 block">
                  {period.healthProgram.dcuBeforeWork.fitWithNote}
                </span>
              )}
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-500 mb-3">
            Rincian Penyebab Fit With Note
          </p>
          <div className="divide-y divide-slate-100 border-t border-slate-100">
            {period.healthProgram.dcuBeforeWork.causes.map((cause, idx) => (
              <div
                key={cause.name}
                className="py-2.5 flex items-center justify-between text-sm"
              >
                <span className="font-medium text-slate-800">{cause.name}</span>
                {isEdit ? (
                  <input
                    type="number"
                    value={cause.count}
                    onChange={(e) => {
                      const val = Number(e.target.value) || 0;
                      onUpdatePeriod((prev) => {
                        const next = [...prev.healthProgram.dcuBeforeWork.causes];
                        next[idx] = { ...next[idx], count: val };
                        return {
                          ...prev,
                          healthProgram: {
                            ...prev.healthProgram,
                            dcuBeforeWork: {
                              ...prev.healthProgram.dcuBeforeWork,
                              causes: next,
                            },
                          },
                        };
                      });
                    }}
                    className="w-16 text-right font-mono font-bold tabular-nums text-xs border border-slate-300 rounded-md px-2 py-1"
                  />
                ) : (
                  <span className="font-mono text-xs font-bold tabular-nums text-amber-800">
                    {cause.count} pekerja
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Fatigue Management & Campaigns */}
        <div className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Manajemen Fatigue (Kelelahan Kerja)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-5">
              Pemantauan melalui Assessment Fatigue FJM Mobile
            </p>

            <div className="grid grid-cols-3 border border-slate-200 rounded-xl divide-x divide-slate-200 overflow-hidden mb-6 text-center">
              <div className="p-4 bg-slate-50">
                <span className="text-xs text-slate-600 block">Sample Screening</span>
                {isEdit ? (
                  <input
                    type="text"
                    value={period.healthProgram.fatigue.sampleScreening}
                    onChange={(e) =>
                      onUpdatePeriod((prev) => ({
                        ...prev,
                        healthProgram: {
                          ...prev.healthProgram,
                          fatigue: { ...prev.healthProgram.fatigue, sampleScreening: e.target.value },
                        },
                      }))
                    }
                    className="mt-1.5 w-24 text-center font-mono text-base font-bold tabular-nums border border-slate-300 rounded-md bg-white"
                  />
                ) : (
                  <span className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900 mt-1 block">
                    {period.healthProgram.fatigue.sampleScreening}
                  </span>
                )}
              </div>

              <div className="p-4 bg-amber-50/50">
                <span className="text-xs text-amber-800 font-medium block">Risiko Tinggi</span>
                {isEdit ? (
                  <input
                    type="number"
                    value={period.healthProgram.fatigue.highRiskCount}
                    onChange={(e) =>
                      onUpdatePeriod((prev) => ({
                        ...prev,
                        healthProgram: {
                          ...prev.healthProgram,
                          fatigue: {
                            ...prev.healthProgram.fatigue,
                            highRiskCount: Number(e.target.value) || 0,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-20 text-center font-mono text-lg font-bold tabular-nums border border-slate-300 rounded-md bg-white"
                  />
                ) : (
                  <span className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-amber-700 mt-1 block">
                    {period.healthProgram.fatigue.highRiskCount}
                  </span>
                )}
              </div>

              <div className="p-4 bg-emerald-50/50">
                <span className="text-xs text-emerald-800 font-medium block">Kasus Fatigue</span>
                {isEdit ? (
                  <input
                    type="number"
                    value={period.healthProgram.fatigue.fatigueConfirmed}
                    onChange={(e) =>
                      onUpdatePeriod((prev) => ({
                        ...prev,
                        healthProgram: {
                          ...prev.healthProgram,
                          fatigue: {
                            ...prev.healthProgram.fatigue,
                            fatigueConfirmed: Number(e.target.value) || 0,
                          },
                        },
                      }))
                    }
                    className="mt-1.5 w-20 text-center font-mono text-lg font-bold tabular-nums border border-slate-300 rounded-md bg-white"
                  />
                ) : (
                  <span className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-emerald-700 mt-1 block">
                    {period.healthProgram.fatigue.fatigueConfirmed}
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs font-semibold text-slate-500 mb-3">
              Tindak Lanjut Verifikasi Risiko Tinggi
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              {period.healthProgram.fatigue.followUps.map((fu, idx) => (
                <div
                  key={fu.name}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center"
                >
                  <p className="text-xs font-medium text-slate-600">{fu.name}</p>
                  {isEdit ? (
                    <input
                      type="text"
                      value={fu.count}
                      onChange={(e) =>
                        onUpdatePeriod((prev) => {
                          const next = [...prev.healthProgram.fatigue.followUps];
                          next[idx] = { ...next[idx], count: e.target.value };
                          return {
                            ...prev,
                            healthProgram: {
                              ...prev.healthProgram,
                              fatigue: { ...prev.healthProgram.fatigue, followUps: next },
                            },
                          };
                        })
                      }
                      className="mt-1 w-full text-center font-mono text-xs font-bold border border-slate-300 rounded px-1.5 py-0.5 bg-white"
                    />
                  ) : (
                    <p className="font-mono text-sm font-bold text-emerald-800 mt-1">{fu.count}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {(period.healthProgram.campaigns.length > 0 || isEdit) && (
            <div className="space-y-3 pt-4 border-t border-slate-200">
              {period.healthProgram.campaigns.map((cmp, idx) => (
                <div key={`${cmp.title}-${idx}`} className="text-xs">
                  {isEdit ? (
                    <div className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={cmp.title}
                          placeholder="Judul catatan / kampanye"
                          onChange={(e) =>
                            onUpdatePeriod((prev) => {
                              const next = [...prev.healthProgram.campaigns];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return {
                                ...prev,
                                healthProgram: { ...prev.healthProgram, campaigns: next },
                              };
                            })
                          }
                          className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-teal-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdatePeriod((prev) => ({
                              ...prev,
                              healthProgram: {
                                ...prev.healthProgram,
                                campaigns: prev.healthProgram.campaigns.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                          className="text-xs font-medium text-rose-600 hover:text-rose-800 cursor-pointer px-1.5"
                        >
                          Hapus
                        </button>
                      </div>
                      <input
                        type="text"
                        value={cmp.ref}
                        placeholder="Referensi / subjudul (opsional)"
                        onChange={(e) =>
                          onUpdatePeriod((prev) => {
                            const next = [...prev.healthProgram.campaigns];
                            next[idx] = { ...next[idx], ref: e.target.value };
                            return {
                              ...prev,
                              healthProgram: { ...prev.healthProgram, campaigns: next },
                            };
                          })
                        }
                        className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-600"
                      />
                      <textarea
                        rows={2}
                        value={cmp.points}
                        placeholder="Isi catatan / poin edukasi..."
                        onChange={(e) =>
                          onUpdatePeriod((prev) => {
                            const next = [...prev.healthProgram.campaigns];
                            next[idx] = { ...next[idx], points: e.target.value };
                            return {
                              ...prev,
                              healthProgram: { ...prev.healthProgram, campaigns: next },
                            };
                          })
                        }
                        className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
                      />
                    </div>
                  ) : (
                    <>
                      <p className="font-bold text-teal-900">
                        {cmp.title}
                        {cmp.ref && (
                          <span className="font-normal text-slate-500"> · {cmp.ref}</span>
                        )}
                      </p>
                      <p className="text-slate-600 mt-0.5 leading-relaxed">{cmp.points}</p>
                    </>
                  )}
                </div>
              ))}
              {isEdit && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdatePeriod((prev) => ({
                      ...prev,
                      healthProgram: {
                        ...prev.healthProgram,
                        campaigns: [
                          ...prev.healthProgram.campaigns,
                          { title: "", ref: "", points: "" },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-950 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Catatan Kampanye K3</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Fit To Work vs Fit With Note vs Temporary Unfit To Work Trend Chart */}
      <section className="rounded-xl bg-white border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Health Report Dashboard — Status Kelaikan Kerja 2026
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Perbandingan tren bulanan Fit To Work, Fit With Note, dan Temporary Unfit To Work
            </p>
          </div>
          <span className="text-xs font-medium text-teal-800">Monitoring Berkala</span>
        </div>

        <div className="h-64 w-full mb-5">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={fitTrendData} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="fitNoteGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D97706" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#D97706" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fitWorkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="tempUnfitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E11D48" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#E11D48" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "#475569" }}
                axisLine={{ stroke: "#CBD5E1" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#475569", fontFamily: "JetBrains Mono, monospace" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #CBD5E1",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              <Area
                type="monotone"
                dataKey="Fit With Note"
                stroke="#D97706"
                strokeWidth={2.5}
                fill="url(#fitNoteGrad)"
              />
              <Area
                type="monotone"
                dataKey="Fit To Work"
                stroke="#059669"
                strokeWidth={2.5}
                fill="url(#fitWorkGrad)"
              />
              <Area
                type="monotone"
                dataKey="Temporary Unfit To Work"
                stroke="#E11D48"
                strokeWidth={2.5}
                fill="url(#tempUnfitGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Editable Monthly Input Grid for Fit To Work, Fit With Note & Temporary Unfit To Work */}
        {isEdit && (
          <div className="mb-5 pt-4 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-800">
                Input Data Grafik Bulanan (Fit To Work, Fit With Note &amp; Temporary Unfit To Work)
              </p>
              <span className="text-[11px] text-slate-500">Perubahan langsung memperbarui grafik</span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2 px-3 font-semibold whitespace-nowrap min-w-[175px]">
                      Kategori Status
                    </th>
                    {period.healthProgram.fitToWorkTrend.months.map((m) => (
                      <th key={m} className="py-2 px-2 text-center font-semibold whitespace-nowrap">
                        {m}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="py-2 px-3 font-semibold text-emerald-800 whitespace-nowrap">
                      Fit To Work
                    </td>
                    {period.healthProgram.fitToWorkTrend.months.map((m, idx) => (
                      <td key={`fit-${m}`} className="py-1.5 px-1.5 text-center">
                        <input
                          type="number"
                          min={0}
                          aria-label={`Fit To Work bulan ${m}`}
                          value={period.healthProgram.fitToWorkTrend.fit[idx] ?? 0}
                          onChange={(e) =>
                            updateFitTrendValue("fit", idx, Number(e.target.value) || 0)
                          }
                          className="w-16 text-center font-mono text-xs font-semibold border border-slate-300 rounded px-1.5 py-1 bg-white focus:outline-none focus:border-emerald-600"
                        />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-amber-800 whitespace-nowrap">
                      Fit With Note
                    </td>
                    {period.healthProgram.fitToWorkTrend.months.map((m, idx) => (
                      <td key={`fitNote-${m}`} className="py-1.5 px-1.5 text-center">
                        <input
                          type="number"
                          min={0}
                          aria-label={`Fit With Note bulan ${m}`}
                          value={period.healthProgram.fitToWorkTrend.fitNote[idx] ?? 0}
                          onChange={(e) =>
                            updateFitTrendValue("fitNote", idx, Number(e.target.value) || 0)
                          }
                          className="w-16 text-center font-mono text-xs font-semibold border border-slate-300 rounded px-1.5 py-1 bg-white focus:outline-none focus:border-amber-600"
                        />
                      </td>
                    ))}
                  </tr>
                  <tr className="bg-rose-50/40">
                    <td className="py-2 px-3 font-semibold text-rose-700 whitespace-nowrap">
                      Temporary Unfit To Work
                    </td>
                    {period.healthProgram.fitToWorkTrend.months.map((m, idx) => (
                      <td key={`tempUnfit-${m}`} className="py-1.5 px-1.5 text-center">
                        <input
                          type="number"
                          min={0}
                          aria-label={`Temporary Unfit To Work bulan ${m}`}
                          value={period.healthProgram.fitToWorkTrend.temporaryUnfit?.[idx] ?? 0}
                          onChange={(e) =>
                            updateFitTrendValue("temporaryUnfit", idx, Number(e.target.value) || 0)
                          }
                          className="w-16 text-center font-mono text-xs font-semibold border border-rose-300 rounded px-1.5 py-1 bg-white text-rose-900 focus:outline-none focus:border-rose-600"
                        />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 text-sm text-slate-700 font-medium">
          {isEdit ? (
            <input
              type="text"
              value={period.healthProgram.fitToWorkTrend.highlightNote}
              onChange={(e) =>
                onUpdatePeriod((prev) => ({
                  ...prev,
                  healthProgram: {
                    ...prev.healthProgram,
                    fitToWorkTrend: {
                      ...prev.healthProgram.fitToWorkTrend,
                      highlightNote: e.target.value,
                    },
                  },
                }))
              }
              className="w-full border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white"
            />
          ) : (
            period.healthProgram.fitToWorkTrend.highlightNote
          )}
        </div>
      </section>

      {/* Health & Fatigue Documentation Gallery */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-teal-800">Occupational Health &amp; Fatigue</p>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Dokumentasi Kegiatan Health (DCU Dokter, DCU Mandiri, Romberg &amp; Alcohol Test)
            </h3>
          </div>
          {isEdit && (
            <button
              type="button"
              onClick={addHealthDoc}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Foto Health</span>
            </button>
          )}
        </div>
        <PhotoGalleryGrid
          items={period.healthProgram.docs}
          isEdit={isEdit}
          categoryLabel="Health & Fatigue"
          accent="teal"
          onUpdateItem={updateHealthDoc}
          onDeleteItem={deleteHealthDoc}
          onOpenImage={onOpenImage}
          onNotify={onNotify}
        />
      </section>

      {/* Promotive Health, P3K & Campaign Posters Gallery */}
      <section className="space-y-4 pt-2 border-t border-slate-200">
        <div className="flex flex-wrap items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-xs font-medium text-emerald-800">Promotive &amp; Preventive Health</p>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Dokumentasi Bugar Sehat, Inspeksi Kotak P3K &amp; Poster Safety/Health Campaign
            </h3>
          </div>
          {isEdit && (
            <button
              type="button"
              onClick={addExtraDoc}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Foto / Poster</span>
            </button>
          )}
        </div>
        <PhotoGalleryGrid
          items={period.healthProgram.extraDocs}
          isEdit={isEdit}
          categoryLabel="P3K & Campaign"
          accent="emerald"
          onUpdateItem={updateExtraDoc}
          onDeleteItem={deleteExtraDoc}
          onOpenImage={onOpenImage}
          onNotify={onNotify}
        />
      </section>
    </div>
  );
};
