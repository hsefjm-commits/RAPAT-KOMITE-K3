import React, { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Camera, Eye, EyeOff, Plus, Trash2, Upload } from "lucide-react";
import { IncidentCase, PeriodData } from "../../types/p2k3";
import { compressImageFile } from "../../utils/storage";
import { SlideHeader } from "../SlideHeader";

interface Slide3IncidentsProps {
  period: PeriodData;
  isEdit: boolean;
  onUpdatePeriod: (updater: (prev: PeriodData) => PeriodData) => void;
  onOpenImage: (src: string, caption: string) => void;
  onNotify: (message: string) => void;
}

export const Slide3Incidents: React.FC<Slide3IncidentsProps> = ({
  period,
  isEdit,
  onUpdatePeriod,
  onOpenImage,
  onNotify,
}) => {
  const toggleBlurMedical = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      incidents: {
        ...prev.incidents,
        blurMedicalPhotos: !prev.incidents.blurMedicalPhotos,
      },
    }));
    onNotify(
      period.incidents.blurMedicalPhotos
        ? "Foto medis ditampilkan penuh."
        : "Sensor blur foto medis diaktifkan."
    );
  };

  const updateCase = (idx: number, patch: Partial<IncidentCase>) => {
    onUpdatePeriod((prev) => {
      const next = [...prev.incidents.cases];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, incidents: { ...prev.incidents, cases: next } };
    });
  };

  const addIncidentCase = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      incidents: {
        ...prev.incidents,
        cases: [
          ...prev.incidents.cases,
          {
            id: `inc-${Date.now()}`,
            date: "Tanggal & Jam Kejadian",
            victim: "Nama Pekerja / Jabatan",
            unit: "Departemen / Unit Kerja",
            location: "Lokasi Area Kejadian",
            type: "Klasifikasi Insiden (MTI / FAI / PD)",
            chronology:
              "Tuliskan kronologi lengkap kejadian, penyebab langsung, dan tindakan penanganan medis atau evakuasi.",
            photo: "",
            photoLabel: "Foto Kondisi Luka / Lokasi",
            xrayPhoto: "",
            xrayLabel: "Foto Rontgen / Eviden Pendukung",
          },
        ],
      },
    }));
    onNotify("Case insiden baru ditambahkan.");
  };

  const deleteIncidentCase = (idx: number) => {
    onUpdatePeriod((prev) => ({
      ...prev,
      incidents: {
        ...prev.incidents,
        cases: prev.incidents.cases.filter((_, i) => i !== idx),
      },
    }));
    onNotify("Case insiden dihapus.");
  };

  const handlePhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    idx: number,
    field: "photo" | "xrayPhoto"
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      updateCase(idx, { [field]: dataUrl });
      onNotify("Foto dokumentasi insiden berhasil disisipkan.");
    } catch {
      onNotify("Gagal memproses file gambar.");
    }
    event.target.value = "";
  };

  const injuryChartData = useMemo(
    () =>
      period.incidents.trendMonths.map((month, i) => ({
        month,
        MTI: period.incidents.injuryTrends.mti[i] ?? 0,
        "Property Damage": period.incidents.injuryTrends.pd[i] ?? 0,
        LTI: period.incidents.injuryTrends.lti[i] ?? 0,
      })),
    [period.incidents]
  );

  const trafficChartData = useMemo(
    () =>
      period.incidents.trendMonths.map((month, i) => ({
        month,
        "Luar Area": period.incidents.trafficTrends.luarArea[i] ?? 0,
        "Dalam Area": period.incidents.trafficTrends.dalamArea[i] ?? 0,
      })),
    [period.incidents]
  );

  const blurClass = period.incidents.blurMedicalPhotos
    ? "blur-md hover:blur-none transition duration-300"
    : "";

  return (
    <div className="space-y-8">
      <SlideHeader
        agendaCode="03"
        category="Case Insiden"
        periodName={period.name}
        title="Review Case Insiden & Analisa Tren 2026"
        subtitle={`Kronologi kejadian kecelakaan bulan ${period.name} beserta analisa tren statistik sebagai pembelajaran (lesson learned).`}
        actions={
          <>
            <button
              type="button"
              onClick={toggleBlurMedical}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              {period.incidents.blurMedicalPhotos ? (
                <>
                  <Eye className="w-4 h-4 text-slate-600" />
                  <span>Buka Sensor Foto Medis</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-4 h-4 text-slate-600" />
                  <span>Sensor Foto Medis</span>
                </>
              )}
            </button>
            {isEdit && (
              <button
                type="button"
                onClick={addIncidentCase}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Case Insiden</span>
              </button>
            )}
          </>
        }
      />

      {/* Incident Case Records */}
      <section className="space-y-5">
        {period.incidents.cases.length === 0 ? (
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-8 text-center">
            <h3 className="text-lg font-bold text-emerald-950">
              Nihil Case Insiden Kecelakaan Kerja pada Periode {period.name}
            </h3>
            <p className="text-sm text-emerald-800 mt-1">
              Pertahankan kepatuhan SOP, JSA, dan penggunaan APD lengkap di seluruh area kerja.
            </p>
          </div>
        ) : (
          period.incidents.cases.map((inc, idx) => (
            <article
              key={inc.id}
              className="rounded-xl bg-white border border-slate-200 p-6"
            >
              <div className="flex flex-col xl:flex-row gap-6">
                <div className="flex-1 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-rose-700">
                        CASE #{idx + 1}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      {isEdit ? (
                        <input
                          type="text"
                          value={inc.type}
                          onChange={(e) => updateCase(idx, { type: e.target.value })}
                          className="font-semibold text-sm text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1 min-w-[280px]"
                        />
                      ) : (
                        <h3 className="text-base sm:text-lg font-bold text-slate-900">
                          {inc.type}
                        </h3>
                      )}
                    </div>
                    {isEdit && (
                      <button
                        type="button"
                        onClick={() => deleteIncidentCase(idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Case</span>
                      </button>
                    )}
                  </div>

                  {/* Metadata Grid (Clean hairline separation) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-b border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-500 block mb-0.5">Waktu Kejadian</span>
                      {isEdit ? (
                        <input
                          type="text"
                          value={inc.date}
                          onChange={(e) => updateCase(idx, { date: e.target.value })}
                          className="w-full border border-slate-300 rounded-md px-2 py-1 font-semibold text-slate-900"
                        />
                      ) : (
                        <span className="font-semibold text-slate-900">{inc.date}</span>
                      )}
                    </div>
                    <div>
                      <span className="text-slate-500 block mb-0.5">Korban &amp; Unit Kerja</span>
                      {isEdit ? (
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={inc.victim}
                            onChange={(e) => updateCase(idx, { victim: e.target.value })}
                            className="w-full border border-slate-300 rounded-md px-2 py-1 font-semibold text-slate-900"
                          />
                          <input
                            type="text"
                            value={inc.unit}
                            onChange={(e) => updateCase(idx, { unit: e.target.value })}
                            className="w-full border border-slate-300 rounded-md px-2 py-1 text-slate-700"
                          />
                        </div>
                      ) : (
                        <span className="font-semibold text-slate-900">
                          {inc.victim} ({inc.unit})
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-slate-500 block mb-0.5">Lokasi Kejadian</span>
                      {isEdit ? (
                        <input
                          type="text"
                          value={inc.location}
                          onChange={(e) => updateCase(idx, { location: e.target.value })}
                          className="w-full border border-slate-300 rounded-md px-2 py-1 font-semibold text-slate-900"
                        />
                      ) : (
                        <span className="font-semibold text-slate-900">{inc.location}</span>
                      )}
                    </div>
                  </div>

                  {/* Chronology */}
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1.5">
                      Kronologi Kejadian &amp; Penanganan Medis
                    </p>
                    {isEdit ? (
                      <textarea
                        rows={5}
                        value={inc.chronology}
                        onChange={(e) => updateCase(idx, { chronology: e.target.value })}
                        className="w-full border border-slate-300 rounded-lg p-3 text-sm text-slate-800 leading-relaxed"
                      />
                    ) : (
                      <p className="text-sm text-slate-700 leading-relaxed">{inc.chronology}</p>
                    )}
                  </div>
                </div>

                {/* Dual Evidence Slots */}
                <div className="xl:w-[420px] shrink-0 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 xl:pt-0 xl:pl-6 xl:border-l border-t xl:border-t-0 border-slate-200">
                  {/* Wound / Location Photo */}
                  <div className="flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-rose-800 mb-2 truncate">
                        {inc.photoLabel || "Foto Kondisi Luka / TKP"}
                      </p>
                      {inc.photo ? (
                        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-900">
                          <img
                            src={inc.photo}
                            alt={inc.photoLabel || inc.type}
                            referrerPolicy="no-referrer"
                            onClick={() => onOpenImage(inc.photo, inc.photoLabel || inc.type)}
                            className={`w-full h-40 object-cover cursor-pointer ${blurClass}`}
                          />
                        </div>
                      ) : (
                        <div className="h-40 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-center p-3 text-slate-500">
                          <Camera className="w-6 h-6 text-slate-400 mb-1.5" />
                          <span className="text-xs font-medium">Slot Foto Luka / TKP</span>
                          <span className="text-[11px] text-slate-400 mt-0.5">
                            {isEdit ? "Unggah di tombol bawah" : "Unggah di Mode Edit"}
                          </span>
                        </div>
                      )}
                    </div>

                    {isEdit && (
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <label className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{inc.photo ? "Ganti" : "Sisipkan"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handlePhotoUpload(e, idx, "photo")}
                            className="hidden"
                          />
                        </label>
                        {inc.photo && (
                          <button
                            type="button"
                            onClick={() => updateCase(idx, { photo: "" })}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-medium cursor-pointer"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* X-Ray / Secondary Evidence */}
                  <div className="flex flex-col justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-800 mb-2 truncate">
                        {inc.xrayLabel || "Foto Rontgen / X-Ray"}
                      </p>
                      {inc.xrayPhoto ? (
                        <div className="overflow-hidden rounded-lg border border-slate-200 bg-black">
                          <img
                            src={inc.xrayPhoto}
                            alt={inc.xrayLabel || "Rontgen Medis"}
                            referrerPolicy="no-referrer"
                            onClick={() =>
                              onOpenImage(inc.xrayPhoto, inc.xrayLabel || "Rontgen Medis")
                            }
                            className="w-full h-40 object-cover cursor-pointer hover:opacity-90 transition-opacity"
                          />
                        </div>
                      ) : (
                        <div className="h-40 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-center p-3 text-slate-500">
                          <Camera className="w-6 h-6 text-slate-400 mb-1.5" />
                          <span className="text-xs font-medium">Slot Rontgen / Eviden 2</span>
                          <span className="text-[11px] text-slate-400 mt-0.5">
                            {isEdit ? "Unggah di tombol bawah" : "Unggah di Mode Edit"}
                          </span>
                        </div>
                      )}
                    </div>

                    {isEdit && (
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <label className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{inc.xrayPhoto ? "Ganti" : "Sisipkan"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handlePhotoUpload(e, idx, "xrayPhoto")}
                            className="hidden"
                          />
                        </label>
                        {inc.xrayPhoto && (
                          <button
                            type="button"
                            onClick={() => updateCase(idx, { xrayPhoto: "" })}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-medium cursor-pointer"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))
        )}
      </section>

      {/* Side-by-Side 2026 Trend Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Injury Trend Chart */}
        <div className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Statistik Tren Kecelakaan — Injury 2026
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-5">
              Perbandingan MTI, Property Damage, dan LTI per bulan
            </p>

            <div className="h-64 w-full mb-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={injuryChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: "#475569" }}
                    axisLine={{ stroke: "#CBD5E1" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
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
                  <Bar dataKey="MTI" fill="#DC2626" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Property Damage" fill="#D97706" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="LTI" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
            {period.incidents.injuryTrends.summaryNotes.map((note, idx) => (
              <div key={note.title}>
                <p className="text-xs font-bold text-slate-900">{note.title}</p>
                {isEdit ? (
                  <textarea
                    rows={2}
                    value={note.desc}
                    onChange={(e) =>
                      onUpdatePeriod((prev) => {
                        const next = [...prev.incidents.injuryTrends.summaryNotes];
                        next[idx] = { ...next[idx], desc: e.target.value };
                        return {
                          ...prev,
                          incidents: {
                            ...prev.incidents,
                            injuryTrends: { ...prev.incidents.injuryTrends, summaryNotes: next },
                          },
                        };
                      })
                    }
                    className="mt-1 w-full text-xs border border-slate-300 rounded-md p-1.5"
                  />
                ) : (
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{note.desc}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Traffic Trend Chart */}
        <div className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Statistik Tren Kecelakaan Lalu Lintas 2026
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-5">
              Kecelakaan lalu lintas Luar Area vs Dalam Area pabrik
            </p>

            <div className="h-64 w-full mb-5">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trafficChartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="luarAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#DC2626" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#DC2626" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="dalamAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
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
                    allowDecimals={false}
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
                    dataKey="Luar Area"
                    stroke="#DC2626"
                    strokeWidth={2.5}
                    fill="url(#luarAreaGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="Dalam Area"
                    stroke="#059669"
                    strokeWidth={2.5}
                    fill="url(#dalamAreaGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200">
            <p className="text-xs font-bold text-amber-800">Analisa &amp; Rekomendasi</p>
            {isEdit ? (
              <textarea
                rows={3}
                value={period.incidents.trafficTrends.note}
                onChange={(e) =>
                  onUpdatePeriod((prev) => ({
                    ...prev,
                    incidents: {
                      ...prev.incidents,
                      trafficTrends: { ...prev.incidents.trafficTrends, note: e.target.value },
                    },
                  }))
                }
                className="mt-1.5 w-full text-xs border border-slate-300 rounded-lg p-2 bg-white"
              />
            ) : (
              <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
                {period.incidents.trafficTrends.note}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
