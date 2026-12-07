import { DEFAULT_PERIODS_DATA } from "../data/defaultPeriods";
import { AppState } from "../types/p2k3";

export const STORAGE_KEY = "FJM_P2K3_AK3U_REACT_V1";

export function createInitialState(): AppState {
  return {
    mode: "present",
    activeSection: "sec-0",
    activePeriodId: "oktober-2026",
    periods: structuredClone(DEFAULT_PERIODS_DATA),
  };
}

export function loadPersistedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (parsed && parsed.periods && Object.keys(parsed.periods).length > 0) {
      return {
        mode: parsed.mode === "edit" ? "edit" : "present",
        activeSection: parsed.activeSection || "sec-0",
        activePeriodId:
          parsed.activePeriodId && parsed.periods[parsed.activePeriodId]
            ? parsed.activePeriodId
            : Object.keys(parsed.periods)[0],
        periods: parsed.periods,
      };
    }
  } catch {
    // Fallback cleanly to default master data
  }
  return createInitialState();
}

export function savePersistedState(state: AppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function compressImageFile(file: File, maxWidth = 960, quality = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar"));
    reader.onload = (event) => {
      const src = event.target?.result;
      if (typeof src !== "string") {
        reject(new Error("Format gambar tidak valid"));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("Gambar tidak dapat dimuat"));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
