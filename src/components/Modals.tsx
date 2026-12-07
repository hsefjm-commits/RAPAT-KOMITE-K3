import React, { useState } from "react";
import { X } from "lucide-react";

interface ImageLightboxModalProps {
  image: { src: string; caption: string } | null;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({ image, onClose }) => {
  if (!image) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.caption}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-5xl w-full bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800">
          <p className="text-sm font-semibold text-white truncate">{image.caption}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau gambar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="bg-black flex items-center justify-center max-h-[80vh] overflow-auto p-3">
          <img
            src={image.src}
            alt={image.caption}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[74vh] object-contain rounded-lg"
          />
        </div>
      </div>
    </div>
  );
};

interface NewPeriodModalProps {
  open: boolean;
  sourcePeriodName: string;
  onClose: () => void;
  onCreate: (name: string, clearPhotos: boolean) => void;
}

export const NewPeriodModal: React.FC<NewPeriodModalProps> = ({
  open,
  sourcePeriodName,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState("");
  const [clearPhotos, setClearPhotos] = useState(true);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate(trimmed, clearPhotos);
    setName("");
    setClearPhotos(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Buat Periode Rapat Baru"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Buat Periode Rapat Baru</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Struktur data akan diduplikasi dari periode {sourcePeriodName}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="new-period-input"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nama Periode (contoh: November 2026)
            </label>
            <input
              id="new-period-input"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="November 2026"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={clearPhotos}
              onChange={(e) => setClearPhotos(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span>
              Kosongkan foto dokumentasi lama agar siap diisi foto periode baru
            </span>
          </label>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold cursor-pointer"
            >
              Buat &amp; Edit Periode
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  config: {
    title: string;
    message: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
  } | null;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ config, onClose }) => {
  if (!config) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={config.title}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-xl"
      >
        <h3 className="text-lg font-bold text-slate-900">{config.title}</h3>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{config.message}</p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              config.onConfirm();
              onClose();
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold text-white cursor-pointer ${
              config.destructive
                ? "bg-rose-700 hover:bg-rose-800"
                : "bg-emerald-800 hover:bg-emerald-900"
            }`}
          >
            {config.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
