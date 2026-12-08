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

function replaceP2k3Text(text: string): string {
  return text
    .replace(/RAPAT P2K3/g, "RAPAT KOMITE K3")
    .replace(/Rapat P2K3/g, "Rapat Komite K3")
    .replace(/rapat P2K3/g, "rapat Komite K3")
    .replace(/P2K3 Bulanan/g, "Komite K3 Bulanan")
    .replace(/P2K3 bulanan/g, "Komite K3 bulanan");
}

const REMOVED_DEFAULT_CAMPAIGNS = new Set([
  "Bahaya Listrik — Cara Kerja Aman Pekerjaan Listrik",
  "Cegah ISPA di Lingkungan Kerja",
]);

function migratePeriodLabels(periods: AppState["periods"]): AppState["periods"] {
  const migrated: AppState["periods"] = {};
  for (const [id, period] of Object.entries(periods)) {
    migrated[id] = {
      ...period,
      cover: {
        ...period.cover,
        title: replaceP2k3Text(period.cover.title),
        agendas: period.cover.agendas.map((ag) => ({
          ...ag,
          desc: replaceP2k3Text(ag.desc),
        })),
      },
      pica: {
        ...period.pica,
        subtitle: replaceP2k3Text(period.pica.subtitle),
        items: period.pica.items.map((item) => ({
          ...item,
          deviasi: replaceP2k3Text(item.deviasi),
        })),
      },
      kpi: {
        ...period.kpi,
        leadingSummary: period.kpi.leadingSummary.map((item) => ({
          ...item,
          desc: replaceP2k3Text(item.desc),
        })),
        leadingPrograms: period.kpi.leadingPrograms.map((item) => ({
          ...item,
          name: replaceP2k3Text(item.name),
        })),
      },
      healthProgram: {
        ...period.healthProgram,
        fitToWorkTrend: {
          ...period.healthProgram.fitToWorkTrend,
          temporaryUnfit:
            Array.isArray(period.healthProgram.fitToWorkTrend?.temporaryUnfit) &&
            period.healthProgram.fitToWorkTrend.temporaryUnfit.length ===
              period.healthProgram.fitToWorkTrend.months.length
              ? period.healthProgram.fitToWorkTrend.temporaryUnfit
              : period.healthProgram.fitToWorkTrend.months.map(
                  (_, i) => period.healthProgram.fitToWorkTrend?.temporaryUnfit?.[i] ?? 0
                ),
        },
        campaigns: (period.healthProgram.campaigns ?? []).filter(
          (cmp) => !REMOVED_DEFAULT_CAMPAIGNS.has(cmp.title)
        ),
      },
    };
  }
  return migrated;
}

export function loadPersistedState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (parsed && parsed.periods && Object.keys(parsed.periods).length > 0) {
      const migratedPeriods = migratePeriodLabels(parsed.periods);
      return {
        mode: parsed.mode === "edit" ? "edit" : "present",
        activeSection: parsed.activeSection || "sec-0",
        activePeriodId:
          parsed.activePeriodId && migratedPeriods[parsed.activePeriodId]
            ? parsed.activePeriodId
            : Object.keys(migratedPeriods)[0],
        periods: migratedPeriods,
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
