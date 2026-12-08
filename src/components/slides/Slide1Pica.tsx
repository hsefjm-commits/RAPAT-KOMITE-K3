import React, { useState } from "react";
import { Camera, Maximize2, Plus, Trash2, Upload } from "lucide-react";
import { PeriodData, PicaItem, PicaStatus } from "../../types/p2k3";
import { compressImageFile } from "../../utils/storage";
import { SlideHeader } from "../SlideHeader";

interface Slide1PicaProps {
  period: PeriodData;
  isEdit: boolean;
  onUpdatePeriod: (updater: (prev: PeriodData) => PeriodData) => void;
  onOpenImage: (src: string, caption: string) => void;
  onNotify: (message: string) => void;
}

export const Slide1Pica: React.FC<Slide1PicaProps> = ({
  period,
  isEdit,
  onUpdatePeriod,
  onOpenImage,
  onNotify,
}) => {
  const [statusFilter, setStatusFilter] = useState<"ALL" | PicaStatus>("ALL");

  const updateItem = (idx: number, patch: Partial<PicaItem>) => {
    onUpdatePeriod((prev) => {
      const next = [...prev.pica.items];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, pica: { ...prev.pica, items: next } };
    });
  };

  const addPicaRow = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      pica: {
        ...prev.pica,
        items: [
          ...prev.pica.items,
          {
            id: Date.now(),
            deviasi: "Temuan baru hasil rapat Komite K3",
            tindakan: "Rencana tindakan perbaikan",
            pic: "Departemen Operasional / K3",
            tglSelesai: "30/12/2026",
            reInspeksi: "15/12/2026",
            status: "ON PROGRES",
            buktiFoto: "",
            buktiCaption: "",
          },
        ],
      },
    }));
    onNotify("Item PICA baru ditambahkan.");
  };

  const deletePicaRow = (idx: number) => {
    onUpdatePeriod((prev) => ({
      ...prev,
      pica: {
        ...prev.pica,
        items: prev.pica.items.filter((_, i) => i !== idx),
      },
    }));
    onNotify("Item PICA dihapus.");
  };

  const handlePhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      updateItem(idx, { buktiFoto: dataUrl });
      onNotify("Bukti foto perbaikan PICA berhasil disisipkan.");
    } catch {
      onNotify("Gagal memproses foto.");
    }
    event.target.value = "";
  };

  const filteredItems = period.pica.items
    .map((item, originalIndex) => ({ item, originalIndex }))
    .filter(({ item }) => statusFilter === "ALL" || item.status === statusFilter);

  const getStatusTextClass = (status: PicaStatus) => {
    if (status === "CLOSED") return "text-emerald-700 font-semibold";
    if (status === "OVERDUE") return "text-rose-700 font-semibold";
    return "text-amber-700 font-semibold";
  };

  return (
    <div className="space-y-8">
      <SlideHeader
        agendaCode="01"
        category="AK3U PICA"
        periodName={period.name}
        title="Tindak Lanjut PICA — Notulensi Rapat Komite K3"
        subtitle={period.pica.subtitle}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {!isEdit && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
                {(["ALL", "ON PROGRES", "CLOSED", "OVERDUE"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      statusFilter === status
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {status === "ALL" ? "Semua" : status}
                  </button>
                ))}
              </div>
            )}
            {isEdit && (
              <button
                type="button"
                onClick={addPicaRow}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Item PICA</span>
              </button>
            )}
          </div>
        }
      />

      {/* Main Note Panel (Clean 1px bordered highlight, no thick left bar) */}
      <section className="rounded-xl bg-amber-50/70 border border-amber-200 p-5">
        <p className="text-xs font-semibold text-amber-900">Catatan Utama Notulensi</p>
        {isEdit ? (
          <input
            type="text"
            value={period.pica.mainNote}
            onChange={(e) =>
              onUpdatePeriod((prev) => ({
                ...prev,
                pica: { ...prev.pica, mainNote: e.target.value },
              }))
            }
            className="mt-2 w-full bg-white border border-amber-300 rounded-lg px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
          />
        ) : (
          <p className="text-base font-semibold text-slate-900 mt-1">{period.pica.mainNote}</p>
        )}
      </section>

      {/* PICA Action Matrix Table */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white text-xs font-semibold">
                <th className="py-3.5 px-4 w-12 text-center">No</th>
                <th className="py-3.5 px-4">Deviasi / Temuan</th>
                <th className="py-3.5 px-4">Tindakan Perbaikan</th>
                <th className="py-3.5 px-4">Penanggung Jawab</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Tgl Selesai</th>
                <th className="py-3.5 px-4 whitespace-nowrap">Re-Inspeksi</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">Status</th>
                <th className="py-3.5 px-4 text-center whitespace-nowrap">Bukti Perbaikan</th>
                {isEdit && <th className="py-3.5 px-4 text-center">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={isEdit ? 9 : 8}
                    className="py-10 px-4 text-center text-sm text-slate-500"
                  >
                    Tidak ada item PICA untuk filter status ini.
                  </td>
                </tr>
              ) : (
                filteredItems.map(({ item, originalIndex }) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4 text-center font-mono font-semibold tabular-nums text-slate-600">
                      {originalIndex + 1}
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-900 min-w-[200px]">
                      {isEdit ? (
                        <textarea
                          rows={2}
                          value={item.deviasi}
                          onChange={(e) => updateItem(originalIndex, { deviasi: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
                        />
                      ) : (
                        item.deviasi
                      )}
                    </td>
                    <td className="py-4 px-4 text-slate-700 min-w-[200px]">
                      {isEdit ? (
                        <textarea
                          rows={2}
                          value={item.tindakan}
                          onChange={(e) => updateItem(originalIndex, { tindakan: e.target.value })}
                          className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
                        />
                      ) : (
                        item.tindakan
                      )}
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-800 whitespace-nowrap">
                      {isEdit ? (
                        <input
                          type="text"
                          value={item.pic}
                          onChange={(e) => updateItem(originalIndex, { pic: e.target.value })}
                          className="w-full min-w-[150px] border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                        />
                      ) : (
                        item.pic
                      )}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {isEdit ? (
                        <input
                          type="text"
                          value={item.tglSelesai}
                          onChange={(e) =>
                            updateItem(originalIndex, { tglSelesai: e.target.value })
                          }
                          className="w-28 border border-slate-300 rounded-lg px-2 py-1.5 text-xs bg-white"
                        />
                      ) : (
                        item.tglSelesai
                      )}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                      {isEdit ? (
                        <input
                          type="text"
                          value={item.reInspeksi}
                          onChange={(e) =>
                            updateItem(originalIndex, { reInspeksi: e.target.value })
                          }
                          className="w-28 border border-slate-300 rounded-lg px-2 py-1.5 text-xs bg-white"
                        />
                      ) : (
                        item.reInspeksi
                      )}
                    </td>
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      {isEdit ? (
                        <select
                          value={item.status}
                          onChange={(e) =>
                            updateItem(originalIndex, { status: e.target.value as PicaStatus })
                          }
                          className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-white"
                        >
                          <option value="ON PROGRES">ON PROGRES</option>
                          <option value="CLOSED">CLOSED</option>
                          <option value="OVERDUE">OVERDUE</option>
                        </select>
                      ) : (
                        <span className={`text-xs ${getStatusTextClass(item.status)}`}>
                          {item.status}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center">
                      {item.buktiFoto ? (
                        <div className="inline-flex flex-col items-center gap-1.5">
                          <img
                            src={item.buktiFoto}
                            alt={`Bukti Perbaikan PICA #${originalIndex + 1}`}
                            referrerPolicy="no-referrer"
                            onClick={() =>
                              onOpenImage(item.buktiFoto, `Bukti Perbaikan PICA #${originalIndex + 1}`)
                            }
                            className="w-24 h-16 object-cover rounded-lg border border-slate-200 cursor-pointer hover:opacity-85 transition-opacity"
                          />
                          {isEdit ? (
                            <div className="flex items-center gap-2 text-[11px]">
                              <label className="text-emerald-700 font-semibold hover:underline cursor-pointer">
                                Ganti
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => handlePhotoUpload(e, originalIndex)}
                                  className="hidden"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => updateItem(originalIndex, { buktiFoto: "" })}
                                className="text-rose-600 font-semibold hover:underline cursor-pointer"
                              >
                                Hapus
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-500">Klik perbesar</span>
                          )}
                        </div>
                      ) : isEdit ? (
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-800 cursor-pointer transition-colors whitespace-nowrap">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Sisipkan Foto</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handlePhotoUpload(e, originalIndex)}
                            className="hidden"
                          />
                        </label>
                      ) : (
                        <span className="text-xs text-slate-400">Belum diunggah</span>
                      )}
                    </td>
                    {isEdit && (
                      <td className="py-4 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => deletePicaRow(originalIndex)}
                          title="Hapus baris PICA"
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* PICA Visual Evidence Gallery */}
      <section>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900">Galeri Bukti Perbaikan PICA</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Dokumentasi eviden penyelesaian temuan rapat Komite K3 periode {period.name}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {period.pica.items.map((item, idx) => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
            >
              <div>
                {item.buktiFoto ? (
                  <div className="relative h-48 bg-slate-900 group overflow-hidden">
                    <img
                      src={item.buktiFoto}
                      alt={`Bukti Perbaikan PICA #${idx + 1}`}
                      referrerPolicy="no-referrer"
                      onClick={() =>
                        onOpenImage(item.buktiFoto, `Bukti Perbaikan PICA #${idx + 1}`)
                      }
                      className="w-full h-full object-cover cursor-pointer transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onOpenImage(item.buktiFoto, `Bukti Perbaikan PICA #${idx + 1}`)
                      }
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950/85 text-white text-xs font-medium cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Perbesar</span>
                    </button>
                  </div>
                ) : (
                  <label
                    className={`h-48 bg-gradient-to-br from-slate-900 to-emerald-950 flex flex-col items-center justify-center p-5 text-center border-b border-slate-200 ${
                      isEdit ? "cursor-pointer hover:from-slate-800 hover:to-emerald-900" : ""
                    }`}
                  >
                    <span className="text-[11px] font-medium text-amber-300 mb-2">
                      Bukti Perbaikan PICA #{idx + 1}
                    </span>
                    <Camera className="w-7 h-7 text-slate-400 mb-2" />
                    <p className="text-xs font-semibold text-white line-clamp-2">{item.deviasi}</p>
                    <p className="text-[11px] text-slate-300 mt-1">
                      {isEdit ? "Klik untuk unggah foto bukti" : "Belum ada bukti foto"}
                    </p>
                    {isEdit && (
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(e, idx)}
                        className="hidden"
                      />
                    )}
                  </label>
                )}

                <div className="p-4">
                  <p className="text-sm font-semibold text-slate-900">
                    Item #{idx + 1}: {item.tindakan}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1.5">
                    <span>PIC: {item.pic}</span>
                    <span aria-hidden="true">·</span>
                    <span className={getStatusTextClass(item.status)}>{item.status}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
