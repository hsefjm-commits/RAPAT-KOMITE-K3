import React from "react";
import { ArrowUp, Camera, Plus, Trash2, Upload } from "lucide-react";
import { HotIssue, PeriodData, PhotoDocItem, SafetyReward, SectionId } from "../../types/p2k3";
import { compressImageFile } from "../../utils/storage";
import { FjmLogo } from "../FjmLogo";
import { PhotoGalleryGrid } from "../PhotoGalleryGrid";
import { SlideHeader } from "../SlideHeader";

interface Slide6SupportProps {
  period: PeriodData;
  isEdit: boolean;
  onUpdatePeriod: (updater: (prev: PeriodData) => PeriodData) => void;
  onNavigate: (section: SectionId) => void;
  onOpenImage: (src: string, caption: string) => void;
  onNotify: (message: string) => void;
}

export const Slide6Support: React.FC<Slide6SupportProps> = ({
  period,
  isEdit,
  onUpdatePeriod,
  onNavigate,
  onOpenImage,
  onNotify,
}) => {
  const updateReward = (idx: number, patch: Partial<SafetyReward>) => {
    onUpdatePeriod((prev) => {
      const next = [...prev.support.rewards];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, support: { ...prev.support, rewards: next } };
    });
  };

  const addReward = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        rewards: [
          ...prev.support.rewards,
          {
            id: `rew-${Date.now()}`,
            worker: "Nama Pekerja Penerima Reward",
            unit: "Unit Kerja / Area",
            reason: "Apresiasi kepatuhan keselamatan dan perilaku aman di tempat kerja.",
            photo: "",
          },
        ],
      },
    }));
    onNotify("Item Safety Reward ditambahkan.");
  };

  const deleteReward = (idx: number) => {
    onUpdatePeriod((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        rewards: prev.support.rewards.filter((_, i) => i !== idx),
      },
    }));
  };

  const handleRewardPhoto = async (
    event: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      updateReward(idx, { photo: dataUrl });
      onNotify("Foto Safety Reward berhasil disisipkan.");
    } catch {
      onNotify("Gagal memproses gambar.");
    }
    event.target.value = "";
  };

  const updateHotIssue = (idx: number, patch: Partial<HotIssue>) => {
    onUpdatePeriod((prev) => {
      const next = [...prev.support.hotIssues];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, support: { ...prev.support, hotIssues: next } };
    });
  };

  const addHotIssue = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        hotIssues: [
          ...prev.support.hotIssues,
          {
            id: `hi-${Date.now()}`,
            severity: "TINGGI",
            title: "Judul Hot Issue Baru",
            desc: "Deskripsi temuan lapangan dan dukungan manajemen yang diharapkan.",
            photo: "",
          },
        ],
      },
    }));
    onNotify("Hot Issue baru ditambahkan.");
  };

  const deleteHotIssue = (idx: number) => {
    onUpdatePeriod((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        hotIssues: prev.support.hotIssues.filter((_, i) => i !== idx),
      },
    }));
  };

  const handleHotIssuePhoto = async (
    event: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      updateHotIssue(idx, { photo: dataUrl });
      onNotify("Foto bukti Hot Issue berhasil disisipkan.");
    } catch {
      onNotify("Gagal memproses gambar.");
    }
    event.target.value = "";
  };

  const updateHotIssueDoc = (idx: number, patch: Partial<PhotoDocItem>) => {
    onUpdatePeriod((prev) => {
      const next = [...prev.support.hotIssueDocs];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, support: { ...prev.support, hotIssueDocs: next } };
    });
  };

  const addHotIssueDoc = () => {
    onUpdatePeriod((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        hotIssueDocs: [
          ...prev.support.hotIssueDocs,
          {
            id: `hidoc-${Date.now()}`,
            title: "Bukti Dokumentasi Hot Issue",
            caption: "Keterangan temuan lapangan / hasil pengukuran",
            photo: "",
          },
        ],
      },
    }));
    onNotify("Slot bukti Hot Issue ditambahkan.");
  };

  const deleteHotIssueDoc = (idx: number) => {
    onUpdatePeriod((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        hotIssueDocs: prev.support.hotIssueDocs.filter((_, i) => i !== idx),
      },
    }));
  };

  return (
    <div className="space-y-8">
      <SlideHeader
        agendaCode="06"
        category="Support Requirement"
        periodName={period.name}
        title="Support Requirement — Reward, Punishment & Hot Issues"
        subtitle="Apresiasi perilaku aman pekerja, catatan pelanggaran K3, serta isu strategis lapangan yang memerlukan dukungan manajemen."
      />

      {/* Safety Reward & Punishment */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Safety Reward */}
        <div className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Safety Reward — Log Penghargaan
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Apresiasi pekerja dengan perilaku (safety action) terbaik
                </p>
              </div>
              {isEdit && (
                <button
                  type="button"
                  onClick={addReward}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Reward</span>
                </button>
              )}
            </div>

            <div className="space-y-5">
              {period.support.rewards.map((rw, idx) => (
                <div
                  key={rw.id}
                  className="pt-4 first:pt-0 border-t first:border-t-0 border-slate-100"
                >
                  {isEdit ? (
                    <div className="space-y-2.5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={rw.worker}
                          onChange={(e) => updateReward(idx, { worker: e.target.value })}
                          placeholder="Nama pekerja"
                          className="font-semibold text-sm border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                        />
                        <input
                          type="text"
                          value={rw.unit}
                          onChange={(e) => updateReward(idx, { unit: e.target.value })}
                          placeholder="Unit kerja"
                          className="text-sm border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={rw.reason}
                        onChange={(e) => updateReward(idx, { reason: e.target.value })}
                        className="w-full text-xs text-slate-700 border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{rw.photo ? "Ganti Foto" : "Sisipkan Foto"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleRewardPhoto(e, idx)}
                            className="hidden"
                          />
                        </label>
                        {rw.photo && (
                          <button
                            type="button"
                            onClick={() => updateReward(idx, { photo: "" })}
                            className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            Kosongkan Foto
                          </button>
                        )}
                        {period.support.rewards.length > 1 && (
                          <button
                            type="button"
                            onClick={() => deleteReward(idx)}
                            className="ml-auto text-xs font-medium text-rose-600 hover:text-rose-800 cursor-pointer"
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {rw.worker}{" "}
                        <span className="font-medium text-emerald-800">· {rw.unit}</span>
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                        {rw.reason}
                      </p>
                    </div>
                  )}

                  {rw.photo ? (
                    <img
                      src={rw.photo}
                      alt={`Safety Reward ${rw.worker}`}
                      referrerPolicy="no-referrer"
                      onClick={() => onOpenImage(rw.photo, `Safety Reward — ${rw.worker}`)}
                      className="mt-3 w-full h-52 object-cover rounded-xl border border-slate-200 cursor-pointer hover:opacity-90 transition-opacity"
                    />
                  ) : (
                    <div className="mt-3 h-36 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-center p-4">
                      <Camera className="w-6 h-6 text-slate-400 mb-1.5" />
                      <span className="text-xs font-semibold text-slate-700">
                        Slot Dokumentasi Penyerahan Safety Reward
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5">
                        {isEdit
                          ? "Klik tombol Sisipkan Foto di atas"
                          : "Aktifkan Mode Edit untuk menyisipkan foto"}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Punishment */}
        <div className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Punishment — Pelanggaran Karyawan
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Catatan pelanggaran aturan keselamatan kerja bulan {period.name}
            </p>
          </div>

          <div className="my-auto py-10 text-center">
            {isEdit ? (
              <input
                type="text"
                value={period.support.punishments}
                onChange={(e) =>
                  onUpdatePeriod((prev) => ({
                    ...prev,
                    support: { ...prev.support, punishments: e.target.value },
                  }))
                }
                className="text-center font-display font-bold text-2xl text-slate-900 border border-slate-300 rounded-xl px-4 py-2 bg-white"
              />
            ) : (
              <>
                <p className="font-display text-4xl font-bold text-emerald-700">
                  {period.support.punishments}
                </p>
                <p className="text-sm text-slate-600 mt-3 max-w-sm mx-auto leading-relaxed">
                  Tidak terdapat pelanggaran berat atau sanksi disipliner K3 pada periode{" "}
                  {period.name}.
                </p>
              </>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 text-center">
            Evaluasi kepatuhan disiplin K3 berdasarkan aturan keselamatan perusahaan
          </div>
        </div>
      </section>

      {/* Hot Issues & Evidence Gallery */}
      <section className="rounded-xl bg-white border border-slate-200 p-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Hot Issues Bulanan &amp; Kebutuhan Dukungan Manajemen
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Isu strategis K3 di lapangan yang memerlukan perhatian dan keputusan manajemen
            </p>
          </div>
          {isEdit && (
            <button
              type="button"
              onClick={addHotIssue}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Hot Issue</span>
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-200 border-t border-slate-200">
          {period.support.hotIssues.map((hi, idx) => (
            <article
              key={hi.id}
              className="py-5 first:pt-5 last:pb-0 flex flex-col lg:flex-row gap-5 items-start"
            >
              <div className="lg:w-32 shrink-0">
                <span className="font-mono text-xs font-bold text-slate-500 block">
                  ISSUE #{idx + 1}
                </span>
                {isEdit ? (
                  <select
                    value={hi.severity}
                    onChange={(e) =>
                      updateHotIssue(idx, {
                        severity: e.target.value as HotIssue["severity"],
                      })
                    }
                    className="mt-1 border border-slate-300 rounded-md px-2 py-1 text-xs font-semibold bg-white"
                  >
                    <option value="KRITIS">KRITIS</option>
                    <option value="TINGGI">TINGGI</option>
                    <option value="SEDANG">SEDANG</option>
                  </select>
                ) : (
                  <span
                    className={`text-xs font-bold mt-0.5 block ${
                      hi.severity === "KRITIS"
                        ? "text-rose-700"
                        : hi.severity === "TINGGI"
                          ? "text-amber-700"
                          : "text-slate-700"
                    }`}
                  >
                    Prioritas {hi.severity}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                {isEdit ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={hi.title}
                      onChange={(e) => updateHotIssue(idx, { title: e.target.value })}
                      className="w-full font-semibold text-sm text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                    />
                    <textarea
                      rows={3}
                      value={hi.desc}
                      onChange={(e) => updateHotIssue(idx, { desc: e.target.value })}
                      className="w-full text-xs text-slate-700 border border-slate-300 rounded-lg p-2.5 bg-white leading-relaxed"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{hi.photo ? "Ganti Bukti Foto" : "Upload Bukti Foto"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleHotIssuePhoto(e, idx)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => deleteHotIssue(idx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Issue</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h4 className="text-base font-bold text-slate-900">{hi.title}</h4>
                    <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{hi.desc}</p>
                  </>
                )}
              </div>

              {hi.photo && (
                <img
                  src={hi.photo}
                  alt={hi.title}
                  referrerPolicy="no-referrer"
                  onClick={() => onOpenImage(hi.photo, hi.title)}
                  className="w-full lg:w-44 h-32 object-cover rounded-lg border border-slate-200 cursor-pointer shrink-0 hover:opacity-90 transition-opacity"
                />
              )}
            </article>
          ))}
        </div>

        {/* Hot Issue Evidence Gallery */}
        <div className="pt-6 border-t border-slate-200 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-rose-700">Dokumentasi Bukti Temuan Lapangan</p>
              <h4 className="text-base font-bold text-slate-900 mt-0.5">
                Foto Bukti Tensimeter (&gt;160 mmHg), Pemeriksaan MCU &amp; Surat Rekomendasi Medis
              </h4>
            </div>
            {isEdit && (
              <button
                type="button"
                onClick={addHotIssueDoc}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Bukti Foto</span>
              </button>
            )}
          </div>
          <PhotoGalleryGrid
            items={period.support.hotIssueDocs}
            isEdit={isEdit}
            categoryLabel="Bukti Hot Issue"
            accent="rose"
            onUpdateItem={updateHotIssueDoc}
            onDeleteItem={deleteHotIssueDoc}
            onOpenImage={onOpenImage}
            onNotify={onNotify}
          />
        </div>
      </section>

      {/* Executive Closing Banner */}
      <section className="rounded-2xl bg-slate-950 text-white border border-slate-800 overflow-hidden">
        <div className="h-1.5 w-full ak3u-hazard-stripe" />
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 p-2 shrink-0">
              <FjmLogo customLogo={period.customLogo} />
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-300">
                Terima Kasih · Rapat Komite K3 {period.name}
              </p>
              <p className="text-lg sm:text-xl font-bold text-white italic mt-0.5">
                {period.cover.quote}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {period.cover.department} · {period.cover.company}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("sec-0")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold shrink-0 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Kembali ke Cover Rapat</span>
          </button>
        </div>
      </section>
    </div>
  );
};
