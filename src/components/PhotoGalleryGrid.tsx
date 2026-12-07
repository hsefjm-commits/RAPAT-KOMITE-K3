import React from "react";
import { Camera, Maximize2, RotateCcw, Trash2, Upload } from "lucide-react";
import { PhotoDocItem } from "../types/p2k3";
import { compressImageFile } from "../utils/storage";

interface PhotoGalleryGridProps {
  items: PhotoDocItem[];
  isEdit: boolean;
  categoryLabel: string;
  accent?: "emerald" | "teal" | "rose";
  onUpdateItem: (index: number, patch: Partial<PhotoDocItem>) => void;
  onDeleteItem?: (index: number) => void;
  onOpenImage: (src: string, caption: string) => void;
  onNotify: (message: string) => void;
}

export const PhotoGalleryGrid: React.FC<PhotoGalleryGridProps> = ({
  items,
  isEdit,
  categoryLabel,
  accent = "emerald",
  onUpdateItem,
  onDeleteItem,
  onOpenImage,
  onNotify,
}) => {
  const accentBtnClass =
    accent === "rose"
      ? "bg-rose-700 hover:bg-rose-800 text-white"
      : accent === "teal"
        ? "bg-teal-700 hover:bg-teal-800 text-white"
        : "bg-emerald-800 hover:bg-emerald-900 text-white";

  const accentTextClass =
    accent === "rose"
      ? "text-rose-300"
      : accent === "teal"
        ? "text-teal-300"
        : "text-emerald-300";

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      onUpdateItem(index, { photo: dataUrl });
      onNotify("Foto dokumentasi berhasil disisipkan.");
    } catch {
      onNotify("Gagal memproses gambar. Coba file lain.");
    }
    event.target.value = "";
  };

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
        <p className="text-sm font-medium text-slate-600">
          Belum ada slot dokumentasi pada bagian ini.
        </p>
        {isEdit && (
          <p className="text-xs text-slate-500 mt-1">
            Gunakan tombol tambah slot di kanan atas untuk menambahkan foto dokumentasi.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {items.map((doc, idx) => (
        <article
          key={doc.id}
          className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between transition-colors hover:border-slate-300"
        >
          <div>
            {doc.photo ? (
              <div className="relative h-52 bg-slate-900 overflow-hidden group">
                <img
                  src={doc.photo}
                  alt={doc.title}
                  referrerPolicy="no-referrer"
                  onClick={() => onOpenImage(doc.photo, doc.title)}
                  className="w-full h-full object-cover cursor-pointer transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
                <button
                  type="button"
                  onClick={() => onOpenImage(doc.photo, doc.title)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-950/85 text-white text-xs font-medium hover:bg-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Perbesar</span>
                </button>
              </div>
            ) : (
              <label
                className={`h-52 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 flex flex-col items-center justify-center p-5 text-center border-b border-slate-200 ${
                  isEdit ? "cursor-pointer hover:from-slate-800 hover:to-emerald-900 transition-colors" : ""
                }`}
              >
                <span className={`text-[11px] font-medium tracking-wide ${accentTextClass} mb-2`}>
                  {categoryLabel}
                </span>
                <Camera className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-sm font-semibold text-white line-clamp-1 max-w-full">
                  {doc.title}
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  {isEdit ? "Klik untuk menyisipkan foto kegiatan" : "Sisipkan foto melalui Mode Edit"}
                </p>
                {isEdit && (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, idx)}
                    className="hidden"
                  />
                )}
              </label>
            )}

            <div className="p-4">
              {isEdit ? (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Judul Dokumentasi
                    </label>
                    <input
                      type="text"
                      value={doc.title}
                      onChange={(e) => onUpdateItem(idx, { title: e.target.value })}
                      className="w-full text-sm font-semibold text-slate-900 border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Keterangan
                    </label>
                    <textarea
                      rows={2}
                      value={doc.caption}
                      onChange={(e) => onUpdateItem(idx, { caption: e.target.value })}
                      className="w-full text-xs text-slate-700 border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <h4 className="font-semibold text-sm text-slate-900 leading-snug">{doc.title}</h4>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{doc.caption}</p>
                </>
              )}
            </div>
          </div>

          {isEdit && (
            <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <label
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${accentBtnClass}`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{doc.photo ? "Ganti Foto" : "Sisipkan Foto"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, idx)}
                  className="hidden"
                />
              </label>

              {doc.photo && (
                <button
                  type="button"
                  onClick={() => onUpdateItem(idx, { photo: "" })}
                  title="Kosongkan foto"
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}

              {onDeleteItem && (
                <button
                  type="button"
                  onClick={() => onDeleteItem(idx)}
                  title="Hapus slot"
                  className="p-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </article>
      ))}
    </div>
  );
};
