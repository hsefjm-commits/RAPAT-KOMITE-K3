import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PeriodData } from "../../types/p2k3";
import { SlideHeader } from "../SlideHeader";

interface Slide2KpiProps {
  period: PeriodData;
  isEdit: boolean;
  onUpdatePeriod: (updater: (prev: PeriodData) => PeriodData) => void;
}

type LeadingFilter = "all" | "achieved" | "warning" | "critical";

export const Slide2Kpi: React.FC<Slide2KpiProps> = ({ period, isEdit, onUpdatePeriod }) => {
  const [leadingFilter, setLeadingFilter] = useState<LeadingFilter>("all");

  const filteredPrograms = useMemo(() => {
    return period.kpi.leadingPrograms.filter((prog) => {
      if (leadingFilter === "achieved") return prog.pct >= 90;
      if (leadingFilter === "warning") return prog.pct >= 40 && prog.pct < 90;
      if (leadingFilter === "critical") return prog.pct < 40;
      return true;
    });
  }, [period.kpi.leadingPrograms, leadingFilter]);

  const counts = useMemo(() => {
    const all = period.kpi.leadingPrograms.length;
    const achieved = period.kpi.leadingPrograms.filter((p) => p.pct >= 90).length;
    const warning = period.kpi.leadingPrograms.filter((p) => p.pct >= 40 && p.pct < 90).length;
    const critical = period.kpi.leadingPrograms.filter((p) => p.pct < 40).length;
    return { all, achieved, warning, critical };
  }, [period.kpi.leadingPrograms]);

  const chartHeight = Math.max(240, filteredPrograms.length * 30 + 48);

  return (
    <div className="space-y-8">
      <SlideHeader
        agendaCode="02"
        category="KPI K3 2026"
        periodName={period.name}
        title="Executive Summary — Indikator Leading & Lagging"
        subtitle={`Evaluasi capaian program proaktif (Leading) dan kinerja keselamatan reaktif (Lagging) Periode ${period.name}.`}
      />

      {/* 3-Column Leading Summary Strip */}
      <section className="grid grid-cols-1 md:grid-cols-3 bg-white rounded-xl border border-slate-200 divide-y md:divide-y-0 md:divide-x divide-slate-200 overflow-hidden">
        {period.kpi.leadingSummary.map((card, idx) => {
          const accentValueClass =
            card.color === "emerald"
              ? "text-emerald-700"
              : card.color === "blue"
                ? "text-sky-700"
                : "text-amber-600";
          return (
            <div key={card.category} className="p-6">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-slate-700">Kategori {card.category}</span>
                <span>Leading KPI</span>
              </div>
              <div className="mt-3">
                {isEdit ? (
                  <input
                    type="text"
                    value={card.value}
                    onChange={(e) =>
                      onUpdatePeriod((prev) => {
                        const next = [...prev.kpi.leadingSummary];
                        next[idx] = { ...next[idx], value: e.target.value };
                        return { ...prev, kpi: { ...prev.kpi, leadingSummary: next } };
                      })
                    }
                    className={`text-3xl font-mono font-bold tabular-nums ${accentValueClass} border border-slate-300 rounded-lg px-2.5 py-1 w-28`}
                  />
                ) : (
                  <p className={`text-4xl font-mono font-bold tabular-nums ${accentValueClass}`}>
                    {card.value}
                  </p>
                )}
              </div>
              {isEdit ? (
                <input
                  type="text"
                  value={card.desc}
                  onChange={(e) =>
                    onUpdatePeriod((prev) => {
                      const next = [...prev.kpi.leadingSummary];
                      next[idx] = { ...next[idx], desc: e.target.value };
                      return { ...prev, kpi: { ...prev.kpi, leadingSummary: next } };
                    })
                  }
                  className="mt-2.5 w-full text-xs text-slate-600 border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
              ) : (
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{card.desc}</p>
              )}
            </div>
          );
        })}
      </section>

      {/* 25 Leading Programs Chart */}
      <section className="rounded-xl bg-white border border-slate-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Capaian per Program Leading ({period.name})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              25 Program Keselamatan &amp; Kesehatan Kerja PT. Fokus Jasa Mitra
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setLeadingFilter("all")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                leadingFilter === "all"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Semua ({counts.all})
            </button>
            <button
              type="button"
              onClick={() => setLeadingFilter("achieved")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                leadingFilter === "achieved"
                  ? "bg-white text-emerald-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Tercapai ≥90% ({counts.achieved})
            </button>
            <button
              type="button"
              onClick={() => setLeadingFilter("warning")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                leadingFilter === "warning"
                  ? "bg-white text-amber-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Perhatian ({counts.warning})
            </button>
            <button
              type="button"
              onClick={() => setLeadingFilter("critical")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                leadingFilter === "critical"
                  ? "bg-white text-rose-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Belum &lt;40% ({counts.critical})
            </button>
          </div>
        </div>

        {isEdit && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200 max-h-80 overflow-y-auto">
            {period.kpi.leadingPrograms.map((prog, idx) => (
              <div
                key={prog.name}
                className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200"
              >
                <span className="text-xs font-medium text-slate-700 leading-tight">
                  {prog.name}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={prog.pct}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                      onUpdatePeriod((prev) => {
                        const next = [...prev.kpi.leadingPrograms];
                        next[idx] = { ...next[idx], pct: val };
                        return { ...prev, kpi: { ...prev.kpi, leadingPrograms: next } };
                      });
                    }}
                    className="w-16 text-right font-mono font-semibold tabular-nums text-xs border border-slate-300 rounded-md px-2 py-1"
                  />
                  <span className="text-xs text-slate-500">%</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="w-full" style={{ height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={filteredPrograms}
              layout="vertical"
              margin={{ top: 4, right: 32, left: 12, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: "#475569", fontFamily: "JetBrains Mono, monospace" }}
                axisLine={{ stroke: "#CBD5E1" }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={230}
                tick={{ fontSize: 12, fill: "#1E293B", fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#F1F5F9" }}
                formatter={(value) => [`${value}%`, "Capaian"]}
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #CBD5E1",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              />
              <Bar dataKey="pct" radius={[0, 5, 5, 0]} barSize={16}>
                {filteredPrograms.map((entry) => {
                  const fill =
                    entry.pct >= 90 ? "#059669" : entry.pct >= 40 ? "#D97706" : "#DC2626";
                  return <Cell key={entry.name} fill={fill} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Lagging KPI Highlights + Table */}
      <section className="space-y-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Executive Summary — KPI Lagging (Insiden, Aset &amp; Hukum)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Sorotan indikator reaktif dan matriks pencapaian target K3 tahun berjalan
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {period.kpi.laggingHighlights.map((hl, idx) => (
            <div
              key={hl.label}
              className={`rounded-xl p-5 border ${
                hl.alert
                  ? "bg-rose-50/60 border-rose-200"
                  : "bg-emerald-50/60 border-emerald-200"
              }`}
            >
              <p
                className={`text-xs font-semibold ${
                  hl.alert ? "text-rose-800" : "text-emerald-800"
                }`}
              >
                {hl.label}
              </p>
              {isEdit ? (
                <input
                  type="text"
                  value={hl.value}
                  onChange={(e) =>
                    onUpdatePeriod((prev) => {
                      const next = [...prev.kpi.laggingHighlights];
                      next[idx] = { ...next[idx], value: e.target.value };
                      return { ...prev, kpi: { ...prev.kpi, laggingHighlights: next } };
                    })
                  }
                  className="mt-2 w-full font-mono text-2xl font-bold tabular-nums border border-slate-300 rounded-lg px-2.5 py-1 bg-white"
                />
              ) : (
                <p
                  className={`text-3xl font-mono font-bold tabular-nums mt-2 ${
                    hl.alert ? "text-rose-700" : "text-emerald-700"
                  }`}
                >
                  {hl.value}
                </p>
              )}
              <p className="text-xs text-slate-600 mt-1.5">{hl.target}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white text-xs font-semibold">
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4 w-20">Kode</th>
                  <th className="py-3 px-4">Parameter KPI Lagging</th>
                  <th className="py-3 px-4 text-right">Target</th>
                  <th className="py-3 px-4 text-right">Pencapaian</th>
                  <th className="py-3 px-4 text-right">Evaluasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {period.kpi.laggingTable.map((row, idx) => {
                  const numericActual = parseFloat(row.actual.replace(",", "."));
                  const isZero = row.actual === "0" || numericActual === 0;
                  const targetMet =
                    row.target === "< 0.5" ? numericActual < 0.5 : isZero;
                  return (
                    <tr key={row.code} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 text-xs font-medium text-slate-500 whitespace-nowrap">
                        {row.group}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-emerald-800">
                        {row.code}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">{row.param}</td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-slate-700">
                        {isEdit ? (
                          <input
                            type="text"
                            value={row.target}
                            onChange={(e) =>
                              onUpdatePeriod((prev) => {
                                const next = [...prev.kpi.laggingTable];
                                next[idx] = { ...next[idx], target: e.target.value };
                                return { ...prev, kpi: { ...prev.kpi, laggingTable: next } };
                              })
                            }
                            className="w-20 text-right border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                          />
                        ) : (
                          row.target
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold tabular-nums">
                        {isEdit ? (
                          <input
                            type="text"
                            value={row.actual}
                            onChange={(e) =>
                              onUpdatePeriod((prev) => {
                                const next = [...prev.kpi.laggingTable];
                                next[idx] = { ...next[idx], actual: e.target.value };
                                return { ...prev, kpi: { ...prev.kpi, laggingTable: next } };
                              })
                            }
                            className="w-20 text-right border border-slate-300 rounded px-2 py-1 text-xs bg-white"
                          />
                        ) : (
                          <span className={targetMet ? "text-emerald-700" : "text-rose-700"}>
                            {row.actual}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-semibold whitespace-nowrap">
                        <span className={targetMet ? "text-emerald-700" : "text-rose-700"}>
                          {targetMet ? "Tercapai" : "Melebihi Target"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Monthly Safety Statistics Scorecard */}
      <section className="rounded-2xl bg-slate-950 text-white border border-slate-800 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-slate-800">
          <div>
            <h3 className="text-xl font-bold text-white">
              Statistik Keselamatan — {period.name}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Status Nihil menandakan sesuai target Zero Accident; nilai &gt; 0 memerlukan tindak lanjut investigasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-6">
            <div>
              <span className="text-xs text-slate-400 block">Total Manpower</span>
              {isEdit ? (
                <input
                  type="text"
                  value={period.kpi.monthlyStats.manpower}
                  onChange={(e) =>
                    onUpdatePeriod((prev) => ({
                      ...prev,
                      kpi: {
                        ...prev.kpi,
                        monthlyStats: { ...prev.kpi.monthlyStats, manpower: e.target.value },
                      },
                    }))
                  }
                  className="mt-1 font-mono text-lg font-bold text-white bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 w-28"
                />
              ) : (
                <span className="font-mono text-2xl font-bold tabular-nums text-white mt-0.5 block">
                  {period.kpi.monthlyStats.manpower}
                </span>
              )}
            </div>
            <div className="border-l border-slate-800 pl-6">
              <span className="text-xs text-slate-400 block">Safe Manhours</span>
              {isEdit ? (
                <input
                  type="text"
                  value={period.kpi.monthlyStats.safeManhours}
                  onChange={(e) =>
                    onUpdatePeriod((prev) => ({
                      ...prev,
                      kpi: {
                        ...prev.kpi,
                        monthlyStats: {
                          ...prev.kpi.monthlyStats,
                          safeManhours: e.target.value,
                        },
                      },
                    }))
                  }
                  className="mt-1 font-mono text-lg font-bold text-emerald-400 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 w-36"
                />
              ) : (
                <span className="font-mono text-2xl font-bold tabular-nums text-emerald-400 mt-0.5 block">
                  {period.kpi.monthlyStats.safeManhours}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 mt-6">
          {period.kpi.monthlyStats.counters.map((cnt, idx) => {
            const zero = Number(cnt.value) === 0;
            return (
              <div
                key={cnt.label}
                className={`rounded-xl p-4 border text-center ${
                  zero
                    ? "bg-emerald-950/35 border-emerald-800/60"
                    : "bg-rose-950/50 border-rose-700/70"
                }`}
              >
                {isEdit ? (
                  <input
                    type="number"
                    min={0}
                    value={cnt.value}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      onUpdatePeriod((prev) => {
                        const next = [...prev.kpi.monthlyStats.counters];
                        next[idx] = { ...next[idx], value: val };
                        return {
                          ...prev,
                          kpi: {
                            ...prev.kpi,
                            monthlyStats: { ...prev.kpi.monthlyStats, counters: next },
                          },
                        };
                      });
                    }}
                    className="w-16 text-center font-mono text-2xl font-bold tabular-nums bg-slate-900 text-white border border-slate-700 rounded-lg py-1"
                  />
                ) : (
                  <p
                    className={`font-mono text-3xl font-bold tabular-nums ${
                      zero ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {cnt.value}
                  </p>
                )}
                <p className="text-xs font-medium text-slate-200 mt-1.5">{cnt.label}</p>
                <p className={`text-[11px] mt-0.5 ${zero ? "text-emerald-400/80" : "text-rose-300"}`}>
                  {zero ? "Nihil" : "Terdapat Kasus"}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
