import React from "react";
import { Plus } from "lucide-react";
import { PeriodData, PhotoDocItem } from "../../types/p2k3";
import { PhotoGalleryGrid } from "../PhotoGalleryGrid";
import { SlideHeader } from "../SlideHeader";

interface Slide4SafetyProgramProps {
  period: PeriodData;
  isEdit: boolean;
  onUpdatePeriod: (updater: (prev: PeriodData) => PeriodData) => void;
  onOpenImage: (src: string, caption: string) => void;
  onNotify: (message: string) => void;
}

export const Slide4SafetyProgram: React.FC<Slide4SafetyProgramProps> = ({
  period,
  isEdit,
  onUpdatePeriod,
  onOpenImage,
  onNotify,
}) => {
  const updateSupervisorDoc = (idx: number, patch: Partial<PhotoDocItem>) => {
    onUpdatePeriod((prev) => {
      const next = [...prev.safetyProgram.supervisorDocs];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, safetyProgram: { ...prev.safetyProgram, supervisorDocs: next } };
    });
  };

  const addSupervisorDoc = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      safetyProgram: {
        ...prev.safetyProgram,
        supervisorDocs: [
          ...prev.safetyProgram.supervisorDocs,
          {
            id: `supdoc-${Date.now()}`,
            title: "Dokumentasi Safety Briefing Pengawas",
            caption: "Keterangan waktu dan lokasi safety briefing pengawas",
            photo: "",
          },
        ],
      },
    }));
    onNotify("Slot foto briefing pengawas ditambahkan.");
  };

  const deleteSupervisorDoc = (idx: number) => {
    onUpdatePeriod((prev) => ({
      ...prev,
      safetyProgram: {
        ...prev.safetyProgram,
        supervisorDocs: prev.safetyProgram.supervisorDocs.filter((_, i) => i !== idx),
      },
    }));
  };

  const updateSafetyDoc = (idx: number, patch: Partial<PhotoDocItem>) => {
    onUpdatePeriod((prev) => {
      const next = [...prev.safetyProgram.docs];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, safetyProgram: { ...prev.safetyProgram, docs: next } };
    });
  };

  const addSafetyDoc = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      safetyProgram: {
        ...prev.safetyProgram,
        docs: [
          ...prev.safetyProgram.docs,
          {
            id: `sdoc-${Date.now()}`,
            title: "Kegiatan Safety Lapangan Baru",
            caption: "Keterangan waktu, lokasi, dan peserta kegiatan",
            photo: "",
          },
        ],
      },
    }));
    onNotify("Slot dokumentasi safety ditambahkan.");
  };

  const deleteSafetyDoc = (idx: number) => {
    onUpdatePeriod((prev) => ({
      ...prev,
      safetyProgram: {
        ...prev.safetyProgram,
        docs: prev.safetyProgram.docs.filter((_, i) => i !== idx),
      },
    }));
  };

  return (
    <div className="space-y-8">
      <SlideHeader
        agendaCode="04"
        category="Safety Program"
        periodName={period.name}
        title="Safety Program — Realisasi & Dokumentasi"
        subtitle="Realisasi aktivitas Safety Officer dan Pengawas PT. Fokus Jasa Mitra serta dokumentasi kegiatan keselamatan di lapangan."
      />

      {/* Safety Officer & Supervisor Realization */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Safety Officer Reporting */}
        <div className="rounded-xl bg-white border border-slate-200 p-6">
          <h3 className="text-lg font-bold text-slate-900">Pelaporan Safety Officer FJM</h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-5">
            Perbandingan capaian aktual terhadap target bulanan
          </p>

          <div className="divide-y divide-slate-100">
            {period.safetyProgram.safetyOfficerActivities.map((act, idx) => {
              const pct = act.target > 0 ? Math.min(100, Math.round((act.actual / act.target) * 100)) : 0;
              const achieved = act.actual >= act.target;
              return (
                <div key={act.name} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-sm font-semibold text-slate-800">{act.name}</span>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${
                        achieved ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {achieved ? "Tercapai" : "Belum Tercapai"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
                    {isEdit ? (
                      <div className="flex items-center gap-1.5">
                        <span>Aktual:</span>
                        <input
                          type="number"
                          value={act.actual}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            onUpdatePeriod((prev) => {
                              const next = [...prev.safetyProgram.safetyOfficerActivities];
                              next[idx] = { ...next[idx], actual: val };
                              return {
                                ...prev,
                                safetyProgram: {
                                  ...prev.safetyProgram,
                                  safetyOfficerActivities: next,
                                },
                              };
                            });
                          }}
                          className="w-16 border border-slate-300 rounded-md px-2 py-0.5 font-mono font-semibold tabular-nums bg-white"
                        />
                        <span>/ Target:</span>
                        <input
                          type="number"
                          value={act.target}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            onUpdatePeriod((prev) => {
                              const next = [...prev.safetyProgram.safetyOfficerActivities];
                              next[idx] = { ...next[idx], target: val };
                              return {
                                ...prev,
                                safetyProgram: {
                                  ...prev.safetyProgram,
                                  safetyOfficerActivities: next,
                                },
                              };
                            });
                          }}
                          className="w-16 border border-slate-300 rounded-md px-2 py-0.5 font-mono font-semibold tabular-nums bg-white"
                        />
                      </div>
                    ) : (
                      <span>
                        Capaian:{" "}
                        <strong className="font-mono tabular-nums text-slate-900">
                          {act.actual}
                        </strong>{" "}
                        <span className="font-mono tabular-nums text-slate-500">
                          / {act.target}
                        </span>
                      </span>
                    )}
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        achieved ? "text-emerald-700" : "text-amber-700"
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        achieved ? "bg-emerald-600" : "bg-amber-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Supervisor Reporting */}
        <div className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Pelaporan Pengawas FJM — {period.name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-5">
              Keterlibatan Pengawas dalam Safety Briefing dan pelaporan Near Miss / Unsafe Condition
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {period.safetyProgram.supervisorActivities.map((sup, idx) => {
                const pct =
                  sup.target > 0 ? Math.min(100, Math.round((sup.actual / sup.target) * 100)) : 0;
                return (
                  <div
                    key={sup.name}
                    className="rounded-xl p-5 border border-rose-200 bg-rose-50/40"
                  >
                    <p className="text-xs font-semibold text-slate-700">{sup.name}</p>
                    <div className="mt-2.5 flex items-baseline gap-1.5">
                      {isEdit ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={sup.actual}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              onUpdatePeriod((prev) => {
                                const next = [...prev.safetyProgram.supervisorActivities];
                                const target = next[idx].target;
                                const computedPct =
                                  target > 0 ? `${Math.round((val / target) * 100)}%` : "0%";
                                next[idx] = { ...next[idx], actual: val, pctText: computedPct };
                                return {
                                  ...prev,
                                  safetyProgram: {
                                    ...prev.safetyProgram,
                                    supervisorActivities: next,
                                  },
                                };
                              });
                            }}
                            className="w-16 font-mono text-lg font-bold tabular-nums border border-slate-300 rounded-md px-2 py-0.5 bg-white"
                          />
                          <span className="text-sm font-bold text-slate-500">/</span>
                          <input
                            type="number"
                            value={sup.target}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              onUpdatePeriod((prev) => {
                                const next = [...prev.safetyProgram.supervisorActivities];
                                const actual = next[idx].actual;
                                const computedPct =
                                  val > 0 ? `${Math.round((actual / val) * 100)}%` : "0%";
                                next[idx] = { ...next[idx], target: val, pctText: computedPct };
                                return {
                                  ...prev,
                                  safetyProgram: {
                                    ...prev.safetyProgram,
                                    supervisorActivities: next,
                                  },
                                };
                              });
                            }}
                            className="w-16 font-mono text-lg font-bold tabular-nums border border-slate-300 rounded-md px-2 py-0.5 bg-white"
                          />
                        </div>
                      ) : (
                        <>
                          <span className="font-mono text-3xl font-bold tabular-nums text-slate-900">
                            {sup.actual}
                          </span>
                          <span className="font-mono text-sm font-semibold tabular-nums text-slate-500">
                            / {sup.target}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      {isEdit ? (
                        <input
                          type="text"
                          value={sup.pctText}
                          onChange={(e) =>
                            onUpdatePeriod((prev) => {
                              const next = [...prev.safetyProgram.supervisorActivities];
                              next[idx] = { ...next[idx], pctText: e.target.value };
                              return {
                                ...prev,
                                safetyProgram: {
                                  ...prev.safetyProgram,
                                  supervisorActivities: next,
                                },
                              };
                            })
                          }
                          className="w-20 font-mono text-xs font-bold border border-slate-300 rounded px-1.5 py-0.5 bg-white"
                        />
                      ) : (
                        <span className="font-mono font-bold tabular-nums text-rose-700">
                          {sup.pctText}
                        </span>
                      )}
                      <span className="font-semibold text-rose-800">{sup.status}</span>
                    </div>
                    <div className="w-full h-2 bg-rose-100 rounded-full overflow-hidden mt-3">
                      <div
                        className="h-full bg-rose-600 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-slate-950 text-white p-5 border border-slate-800">
            <p className="text-xs font-semibold text-amber-300 mb-1.5">
              Catatan Evaluasi Pengawas
            </p>
            {isEdit ? (
              <textarea
                rows={3}
                value={period.safetyProgram.supervisorNote}
                onChange={(e) =>
                  onUpdatePeriod((prev) => ({
                    ...prev,
                    safetyProgram: { ...prev.safetyProgram, supervisorNote: e.target.value },
                  }))
                }
                className="w-full bg-slate-900 text-slate-100 border border-slate-700 rounded-lg p-2.5 text-xs"
              />
            ) : (
              <p className="text-sm text-slate-200 leading-relaxed">
                {period.safetyProgram.supervisorNote}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Supervisor Briefing Gallery */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-amber-700">Realisasi Aktivitas Pengawas</p>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Dokumentasi Safety Briefing Pengawas
            </h3>
          </div>
          {isEdit && (
            <button
              type="button"
              onClick={addSupervisorDoc}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Slot Briefing</span>
            </button>
          )}
        </div>
        <PhotoGalleryGrid
          items={period.safetyProgram.supervisorDocs}
          isEdit={isEdit}
          categoryLabel="Safety Briefing Pengawas"
          accent="emerald"
          onUpdateItem={updateSupervisorDoc}
          onDeleteItem={deleteSupervisorDoc}
          onOpenImage={onOpenImage}
          onNotify={onNotify}
        />
      </section>

      {/* Field Safety Documentation Gallery */}
      <section className="space-y-4 pt-2 border-t border-slate-200">
        <div className="flex flex-wrap items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-xs font-medium text-emerald-800">Aktivitas Lapangan K3</p>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              Dokumentasi Kegiatan Safety (Training, Briefing, Pengecekan Alat &amp; Rakor)
            </h3>
          </div>
          {isEdit && (
            <button
              type="button"
              onClick={addSafetyDoc}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Dokumentasi Safety</span>
            </button>
          )}
        </div>
        <PhotoGalleryGrid
          items={period.safetyProgram.docs}
          isEdit={isEdit}
          categoryLabel="Dokumentasi Safety"
          accent="emerald"
          onUpdateItem={updateSafetyDoc}
          onDeleteItem={deleteSafetyDoc}
          onOpenImage={onOpenImage}
          onNotify={onNotify}
        />
      </section>
    </div>
  );
};
