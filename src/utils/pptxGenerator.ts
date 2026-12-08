import PptxGenJS from "pptxgenjs";
import { PeriodData, PhotoDocItem } from "../types/p2k3";

const COLORS = {
  darkBg: "0B1917",
  darkCard: "132723",
  emerald: "047857",
  emeraldLight: "ECFDF5",
  emeraldAccent: "10B981",
  amber: "D97706",
  amberLight: "FFFBEB",
  rose: "DC2626",
  roseLight: "FEF2F2",
  slate900: "0F172A",
  slate700: "334155",
  slate500: "64748B",
  slate200: "E2E8F0",
  slate100: "F1F5F9",
  white: "FFFFFF",
};

const FONT_MAIN = "Calibri";

function addSlideHeaderBar(
  slide: PptxGenJS.Slide,
  agendaLabel: string,
  title: string,
  periodName: string
) {
  // Subtle top bar
  slide.addShape("rect", {
    x: 0,
    y: 0,
    w: 13.33,
    h: 0.1,
    fill: { color: COLORS.emerald },
    line: { color: COLORS.emerald, width: 0 },
  });

  slide.addText(`${agendaLabel}  ·  ${periodName.toUpperCase()}`, {
    x: 0.6,
    y: 0.25,
    w: 9.5,
    h: 0.25,
    fontFace: FONT_MAIN,
    fontSize: 10,
    bold: true,
    color: COLORS.emerald,
  });

  slide.addText("PT. FOKUS JASA MITRA  ·  KOMITE K3 AK3U", {
    x: 9.8,
    y: 0.25,
    w: 2.93,
    h: 0.25,
    align: "right",
    fontFace: FONT_MAIN,
    fontSize: 9,
    bold: true,
    color: COLORS.slate500,
  });

  slide.addText(title, {
    x: 0.6,
    y: 0.5,
    w: 12.13,
    h: 0.45,
    fontFace: FONT_MAIN,
    fontSize: 22,
    bold: true,
    color: COLORS.slate900,
  });

  slide.addShape("line", {
    x: 0.6,
    y: 1.02,
    w: 12.13,
    h: 0,
    line: { color: COLORS.slate200, width: 1 },
  });
}

function addFooter(slide: PptxGenJS.Slide, periodName: string, slideNumber: number) {
  slide.addText(`Rapat Komite K3 — PT. Fokus Jasa Mitra (${periodName})`, {
    x: 0.6,
    y: 7.12,
    w: 8,
    h: 0.25,
    fontFace: FONT_MAIN,
    fontSize: 9,
    color: COLORS.slate500,
  });
  slide.addText(`${slideNumber}`, {
    x: 11.73,
    y: 7.12,
    w: 1.0,
    h: 0.25,
    align: "right",
    fontFace: FONT_MAIN,
    fontSize: 9,
    bold: true,
    color: COLORS.slate500,
  });
}

function addPhotoSlidesIfAny(
  pptx: PptxGenJS,
  photos: PhotoDocItem[],
  agendaLabel: string,
  title: string,
  periodName: string,
  getNextSlideNumber: () => number
) {
  const withPhotos = photos.filter((d) => d.photo && d.photo.startsWith("data:image"));
  if (withPhotos.length === 0) return;

  for (let i = 0; i < withPhotos.length; i += 3) {
    const chunk = withPhotos.slice(i, i + 3);
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(slide, agendaLabel, title, periodName);

    chunk.forEach((doc, idx) => {
      const colW = 3.85;
      const x = 0.6 + idx * 4.14;

      slide.addShape("rect", {
        x,
        y: 1.3,
        w: colW,
        h: 5.3,
        fill: { color: COLORS.white },
        line: { color: COLORS.slate200, width: 1 },
      });

      slide.addImage({
        data: doc.photo,
        x: x + 0.12,
        y: 1.42,
        w: colW - 0.24,
        h: 3.4,
        sizing: { type: "cover", w: colW - 0.24, h: 3.4 },
      });

      slide.addText(doc.title, {
        x: x + 0.16,
        y: 4.95,
        w: colW - 0.32,
        h: 0.55,
        fontFace: FONT_MAIN,
        fontSize: 12,
        bold: true,
        color: COLORS.slate900,
        valign: "top",
      });

      slide.addText(doc.caption || "", {
        x: x + 0.16,
        y: 5.5,
        w: colW - 0.32,
        h: 0.95,
        fontFace: FONT_MAIN,
        fontSize: 10,
        color: COLORS.slate500,
        valign: "top",
      });
    });

    addFooter(slide, periodName, getNextSlideNumber());
  }
}

export interface GeneratedPptxResult {
  blob: Blob;
  fileName: string;
  slideCount: number;
}

export async function generateP2k3PowerPoint(
  period: PeriodData
): Promise<GeneratedPptxResult> {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in (16:9)
  pptx.author = "Departemen K3 & Operasional — PT. Fokus Jasa Mitra";
  pptx.company = period.cover.company;
  pptx.subject = `Rapat Komite K3 ${period.name}`;
  pptx.title = `${period.cover.title} — ${period.name}`;

  let slideCount = 0;
  const nextNum = () => {
    slideCount += 1;
    return slideCount;
  };

  // =========================================================================
  // SLIDE 1: COVER
  // =========================================================================
  {
    const slide = pptx.addSlide();
    nextNum();
    slide.background = { color: COLORS.darkBg };

    // Top hazard bar (emerald + amber segments)
    slide.addShape("rect", { x: 0, y: 0, w: 9.0, h: 0.14, fill: { color: COLORS.emerald } });
    slide.addShape("rect", { x: 9.0, y: 0, w: 4.33, h: 0.14, fill: { color: COLORS.amber } });

    slide.addText(`${period.cover.periodLabel.toUpperCase()}   ·   KOMITE K3 STANDAR AK3U`, {
      x: 0.8,
      y: 0.75,
      w: 11.7,
      h: 0.35,
      fontFace: FONT_MAIN,
      fontSize: 12,
      bold: true,
      color: COLORS.emeraldAccent,
    });

    if (period.customLogo && period.customLogo.startsWith("data:image")) {
      slide.addImage({
        data: period.customLogo,
        x: 0.8,
        y: 1.35,
        w: 1.3,
        h: 1.3,
        sizing: { type: "contain", w: 1.3, h: 1.3 },
      });
    } else {
      slide.addShape("rect", {
        x: 0.8,
        y: 1.35,
        w: 1.3,
        h: 1.3,
        fill: { color: COLORS.darkCard },
        line: { color: COLORS.emerald, width: 1.5 },
      });
      slide.addText("FJM", {
        x: 0.8,
        y: 1.68,
        w: 1.3,
        h: 0.65,
        align: "center",
        fontFace: FONT_MAIN,
        fontSize: 26,
        bold: true,
        color: COLORS.white,
      });
    }

    slide.addText(period.cover.company, {
      x: 2.35,
      y: 1.45,
      w: 9.8,
      h: 0.45,
      fontFace: FONT_MAIN,
      fontSize: 22,
      bold: true,
      color: COLORS.white,
    });

    slide.addText(`${period.cover.tagline}  ·  ${period.cover.department}`, {
      x: 2.35,
      y: 1.95,
      w: 9.8,
      h: 0.35,
      fontFace: FONT_MAIN,
      fontSize: 12,
      color: "CBD5E1",
    });

    slide.addText(period.cover.title, {
      x: 0.8,
      y: 3.05,
      w: 11.7,
      h: 0.95,
      fontFace: FONT_MAIN,
      fontSize: 44,
      bold: true,
      color: COLORS.white,
    });

    slide.addText(period.cover.quote, {
      x: 0.8,
      y: 4.1,
      w: 11.7,
      h: 0.45,
      fontFace: FONT_MAIN,
      fontSize: 16,
      italic: true,
      color: "FCD34D",
    });

    // 4 Executive KPI Cards at bottom
    const fatalityLti =
      (period.kpi.monthlyStats.counters.find((c) => c.label.toLowerCase().includes("fatality"))
        ?.value ?? 0) +
      (period.kpi.monthlyStats.counters.find((c) => c.label.toLowerCase().includes("lost time"))
        ?.value ?? 0);

    const coverStats = [
      { label: "TOTAL MANPOWER", value: period.kpi.monthlyStats.manpower, sub: "Personel Aktif FJM", color: COLORS.white },
      { label: "SAFE MANHOURS", value: period.kpi.monthlyStats.safeManhours, sub: "Jam Kerja Aman", color: COLORS.emeraldAccent },
      { label: "FATALITY & LTI", value: String(fatalityLti), sub: fatalityLti === 0 ? "Nihil (Target Zero)" : "Perlu Investigasi", color: fatalityLti === 0 ? COLORS.emeraldAccent : "F87171" },
      { label: "MONITORING PICA", value: `${period.pica.items.length} Item`, sub: "Tindak Lanjut Rapat", color: "FBBF24" },
    ];

    coverStats.forEach((stat, idx) => {
      const x = 0.8 + idx * 3.0;
      slide.addShape("rect", {
        x,
        y: 5.15,
        w: 2.8,
        h: 1.65,
        fill: { color: COLORS.darkCard },
        line: { color: "1E3A34", width: 1 },
      });
      slide.addText(stat.label, {
        x: x + 0.18,
        y: 5.3,
        w: 2.44,
        h: 0.25,
        fontFace: FONT_MAIN,
        fontSize: 9,
        bold: true,
        color: "94A3B8",
      });
      slide.addText(stat.value, {
        x: x + 0.18,
        y: 5.6,
        w: 2.44,
        h: 0.55,
        fontFace: FONT_MAIN,
        fontSize: 24,
        bold: true,
        color: stat.color,
      });
      slide.addText(stat.sub, {
        x: x + 0.18,
        y: 6.25,
        w: 2.44,
        h: 0.3,
        fontFace: FONT_MAIN,
        fontSize: 10,
        color: "CBD5E1",
      });
    });
  }

  // =========================================================================
  // SLIDE 2: AGENDA RAPAT
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA RAPAT KOMITE K3",
      `Ruang Lingkup Pembahasan — ${period.name}`,
      period.name
    );

    period.cover.agendas.forEach((ag, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = 0.6 + col * 4.14;
      const y = 1.35 + row * 2.7;

      slide.addShape("rect", {
        x,
        y,
        w: 3.85,
        h: 2.35,
        fill: { color: COLORS.white },
        line: { color: COLORS.slate200, width: 1 },
      });

      slide.addText(`${ag.code}.`, {
        x: x + 0.22,
        y: y + 0.2,
        w: 1.0,
        h: 0.4,
        fontFace: FONT_MAIN,
        fontSize: 18,
        bold: true,
        color: COLORS.emerald,
      });

      slide.addText(ag.title, {
        x: x + 0.22,
        y: y + 0.68,
        w: 3.4,
        h: 0.45,
        fontFace: FONT_MAIN,
        fontSize: 15,
        bold: true,
        color: COLORS.slate900,
      });

      slide.addText(ag.desc, {
        x: x + 0.22,
        y: y + 1.18,
        w: 3.4,
        h: 0.95,
        fontFace: FONT_MAIN,
        fontSize: 11,
        color: COLORS.slate500,
        valign: "top",
      });
    });

    addFooter(slide, period.name, nextNum());
  }

  // =========================================================================
  // SLIDE 3: AGENDA 01 — TINDAK LANJUT PICA
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA 01 · AK3U PICA",
      "Tindak Lanjut PICA — Notulensi Rapat Komite K3",
      period.name
    );

    // Main note box
    slide.addShape("rect", {
      x: 0.6,
      y: 1.25,
      w: 12.13,
      h: 0.85,
      fill: { color: COLORS.amberLight },
      line: { color: "FDE68A", width: 1 },
    });
    slide.addText("CATATAN UTAMA NOTULENSI", {
      x: 0.8,
      y: 1.33,
      w: 11.7,
      h: 0.22,
      fontFace: FONT_MAIN,
      fontSize: 9,
      bold: true,
      color: COLORS.amber,
    });
    slide.addText(period.pica.mainNote, {
      x: 0.8,
      y: 1.57,
      w: 11.7,
      h: 0.42,
      fontFace: FONT_MAIN,
      fontSize: 13,
      bold: true,
      color: COLORS.slate900,
    });

    const picaRows: PptxGenJS.TableRow[] = [
      [
        { text: "No", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "center" } },
        { text: "Deviasi / Temuan", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Tindakan Perbaikan", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Penanggung Jawab", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Tgl Selesai", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "center" } },
        { text: "Re-Inspeksi", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "center" } },
        { text: "Status", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "center" } },
      ],
      ...period.pica.items.map((item, idx): PptxGenJS.TableRow => {
        const statusColor =
          item.status === "CLOSED"
            ? COLORS.emerald
            : item.status === "OVERDUE"
              ? COLORS.rose
              : COLORS.amber;
        return [
          { text: String(idx + 1), options: { align: "center", bold: true } },
          { text: item.deviasi },
          { text: item.tindakan },
          { text: item.pic, options: { bold: true } },
          { text: item.tglSelesai, options: { align: "center" } },
          { text: item.reInspeksi, options: { align: "center" } },
          { text: item.status, options: { align: "center", bold: true, color: statusColor } },
        ];
      }),
    ];

    slide.addTable(picaRows, {
      x: 0.6,
      y: 2.35,
      w: 12.13,
      colW: [0.55, 3.1, 3.1, 2.08, 1.1, 1.1, 1.1],
      fontFace: FONT_MAIN,
      fontSize: 10.5,
      color: COLORS.slate900,
      fill: { color: COLORS.white },
      border: { pt: 0.75, color: COLORS.slate200 },
      margin: [0.08, 0.1, 0.08, 0.1],
      valign: "middle",
    });

    addFooter(slide, period.name, nextNum());

    // Optional PICA Photo Evidence Slide
    const picaPhotoItems: PhotoDocItem[] = period.pica.items
      .filter((it) => it.buktiFoto && it.buktiFoto.startsWith("data:image"))
      .map((it, i) => ({
        id: `pica-img-${i}`,
        title: `Bukti Perbaikan PICA #${i + 1} (${it.status})`,
        caption: `${it.tindakan} — PIC: ${it.pic}`,
        photo: it.buktiFoto,
      }));
    addPhotoSlidesIfAny(
      pptx,
      picaPhotoItems,
      "AGENDA 01 · BUKTI PERBAIKAN PICA",
      "Dokumentasi Eviden Penyelesaian PICA",
      period.name,
      nextNum
    );
  }

  // =========================================================================
  // SLIDE 4: AGENDA 02A — KPI LEADING K3 2026
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA 02 · KPI K3 2026",
      `Indikator Leading — 25 Program K3 (${period.name})`,
      period.name
    );

    // 3 Leading Summary Cards
    period.kpi.leadingSummary.forEach((card, idx) => {
      const x = 0.6 + idx * 4.14;
      const accentColor =
        card.color === "emerald"
          ? COLORS.emerald
          : card.color === "blue"
            ? "0369A1"
            : COLORS.amber;

      slide.addShape("rect", {
        x,
        y: 1.2,
        w: 3.85,
        h: 1.15,
        fill: { color: COLORS.white },
        line: { color: COLORS.slate200, width: 1 },
      });

      slide.addText(`Kategori ${card.category}`, {
        x: x + 0.18,
        y: 1.28,
        w: 2.2,
        h: 0.25,
        fontFace: FONT_MAIN,
        fontSize: 10,
        bold: true,
        color: COLORS.slate500,
      });

      slide.addText(card.value, {
        x: x + 2.4,
        y: 1.24,
        w: 1.3,
        h: 0.45,
        align: "right",
        fontFace: FONT_MAIN,
        fontSize: 22,
        bold: true,
        color: accentColor,
      });

      slide.addText(card.desc, {
        x: x + 0.18,
        y: 1.72,
        w: 3.5,
        h: 0.55,
        fontFace: FONT_MAIN,
        fontSize: 9.5,
        color: COLORS.slate700,
      });
    });

    // Split 25 Leading Programs into 2 crisp tables side-by-side
    const half = Math.ceil(period.kpi.leadingPrograms.length / 2);
    const leftProgs = period.kpi.leadingPrograms.slice(0, half);
    const rightProgs = period.kpi.leadingPrograms.slice(half);

    const buildProgTable = (items: typeof leftProgs, startIdx: number): PptxGenJS.TableRow[] => [
      [
        { text: "#", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "center" } },
        { text: "Program Leading K3", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Capaian", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "right" } },
      ],
      ...items.map((item, i): PptxGenJS.TableRow => {
        const color =
          item.pct >= 90 ? COLORS.emerald : item.pct >= 40 ? COLORS.amber : COLORS.rose;
        return [
          { text: String(startIdx + i + 1), options: { align: "center", color: COLORS.slate500 } },
          { text: item.name },
          { text: `${item.pct}%`, options: { align: "right", bold: true, color } },
        ];
      }),
    ];

    slide.addTable(buildProgTable(leftProgs, 0), {
      x: 0.6,
      y: 2.52,
      w: 5.9,
      colW: [0.45, 4.45, 1.0],
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      color: COLORS.slate900,
      fill: { color: COLORS.white },
      border: { pt: 0.5, color: COLORS.slate200 },
      margin: [0.04, 0.08, 0.04, 0.08],
    });

    slide.addTable(buildProgTable(rightProgs, half), {
      x: 6.83,
      y: 2.52,
      w: 5.9,
      colW: [0.45, 4.45, 1.0],
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      color: COLORS.slate900,
      fill: { color: COLORS.white },
      border: { pt: 0.5, color: COLORS.slate200 },
      margin: [0.04, 0.08, 0.04, 0.08],
    });

    addFooter(slide, period.name, nextNum());
  }

  // =========================================================================
  // SLIDE 5: AGENDA 02B — KPI LAGGING & STATISTIK KESELAMATAN
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA 02 · KPI LAGGING & STATISTIK",
      `Matriks KPI Lagging & Statistik Keselamatan (${period.name})`,
      period.name
    );

    // 4 Lagging Highlights
    period.kpi.laggingHighlights.forEach((hl, idx) => {
      const x = 0.6 + idx * 3.09;
      slide.addShape("rect", {
        x,
        y: 1.2,
        w: 2.86,
        h: 1.05,
        fill: { color: hl.alert ? COLORS.roseLight : COLORS.emeraldLight },
        line: { color: hl.alert ? "FECACA" : "A7F3D0", width: 1 },
      });
      slide.addText(hl.label, {
        x: x + 0.15,
        y: 1.27,
        w: 2.56,
        h: 0.25,
        fontFace: FONT_MAIN,
        fontSize: 9.5,
        bold: true,
        color: hl.alert ? COLORS.rose : COLORS.emerald,
      });
      slide.addText(hl.value, {
        x: x + 0.15,
        y: 1.5,
        w: 2.56,
        h: 0.42,
        fontFace: FONT_MAIN,
        fontSize: 22,
        bold: true,
        color: hl.alert ? COLORS.rose : COLORS.emerald,
      });
      slide.addText(hl.target, {
        x: x + 0.15,
        y: 1.94,
        w: 2.56,
        h: 0.25,
        fontFace: FONT_MAIN,
        fontSize: 9,
        color: COLORS.slate700,
      });
    });

    // Left: Lagging Table
    const lagRows: PptxGenJS.TableRow[] = [
      [
        { text: "Kode", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Parameter KPI Lagging", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Target", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "right" } },
        { text: "Aktual", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "right" } },
      ],
      ...period.kpi.laggingTable.map((row): PptxGenJS.TableRow => {
        const num = parseFloat(row.actual.replace(",", "."));
        const ok = row.target === "< 0.5" ? num < 0.5 : row.actual === "0" || num === 0;
        return [
          { text: row.code, options: { bold: true, color: COLORS.emerald } },
          { text: row.param },
          { text: row.target, options: { align: "right" } },
          { text: row.actual, options: { align: "right", bold: true, color: ok ? COLORS.emerald : COLORS.rose } },
        ];
      }),
    ];

    slide.addTable(lagRows, {
      x: 0.6,
      y: 2.42,
      w: 7.45,
      colW: [0.7, 4.75, 1.0, 1.0],
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      color: COLORS.slate900,
      fill: { color: COLORS.white },
      border: { pt: 0.5, color: COLORS.slate200 },
      margin: [0.05, 0.08, 0.05, 0.08],
    });

    // Right: Dark Monthly Safety Scorecard
    slide.addShape("rect", {
      x: 8.28,
      y: 2.42,
      w: 4.45,
      h: 4.45,
      fill: { color: COLORS.darkBg },
      line: { color: COLORS.emerald, width: 1 },
    });

    slide.addText(`STATISTIK KESELAMATAN (${period.name.toUpperCase()})`, {
      x: 8.48,
      y: 2.58,
      w: 4.05,
      h: 0.28,
      fontFace: FONT_MAIN,
      fontSize: 10,
      bold: true,
      color: "FCD34D",
    });

    slide.addText(
      `Manpower: ${period.kpi.monthlyStats.manpower}   ·   Safe Manhours: ${period.kpi.monthlyStats.safeManhours}`,
      {
        x: 8.48,
        y: 2.86,
        w: 4.05,
        h: 0.28,
        fontFace: FONT_MAIN,
        fontSize: 9.5,
        color: "CBD5E1",
      }
    );

    period.kpi.monthlyStats.counters.forEach((cnt, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 8.48 + col * 2.08;
      const cy = 3.25 + row * 0.68;
      const zero = cnt.value === 0;

      slide.addShape("rect", {
        x: cx,
        y: cy,
        w: 1.96,
        h: 0.58,
        fill: { color: zero ? "0E2A23" : "3B1219" },
        line: { color: zero ? "14532D" : "991B1B", width: 0.75 },
      });

      slide.addText(cnt.label, {
        x: cx + 0.1,
        y: cy + 0.06,
        w: 1.35,
        h: 0.46,
        fontFace: FONT_MAIN,
        fontSize: 8.5,
        color: "E2E8F0",
        valign: "middle",
      });

      slide.addText(String(cnt.value), {
        x: cx + 1.42,
        y: cy + 0.06,
        w: 0.45,
        h: 0.46,
        align: "right",
        fontFace: FONT_MAIN,
        fontSize: 15,
        bold: true,
        color: zero ? COLORS.emeraldAccent : "F87171",
        valign: "middle",
      });
    });

    addFooter(slide, period.name, nextNum());
  }

  // =========================================================================
  // SLIDE 6+: AGENDA 03A — REVIEW CASE INSIDEN
  // =========================================================================
  if (period.incidents.cases.length === 0) {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA 03 · CASE INSIDEN",
      `Review Case Insiden — ${period.name}`,
      period.name
    );
    slide.addShape("rect", {
      x: 1.5,
      y: 2.4,
      w: 10.33,
      h: 2.4,
      fill: { color: COLORS.emeraldLight },
      line: { color: "A7F3D0", width: 1.5 },
    });
    slide.addText(`Nihil Case Insiden Kecelakaan Kerja — ${period.name}`, {
      x: 1.8,
      y: 2.95,
      w: 9.73,
      h: 0.6,
      align: "center",
      fontFace: FONT_MAIN,
      fontSize: 22,
      bold: true,
      color: COLORS.emerald,
    });
    slide.addText(
      "Pertahankan kepatuhan SOP, JSA, dan penggunaan APD lengkap di seluruh area kerja.",
      {
        x: 1.8,
        y: 3.65,
        w: 9.73,
        h: 0.5,
        align: "center",
        fontFace: FONT_MAIN,
        fontSize: 13,
        color: COLORS.slate700,
      }
    );
    addFooter(slide, period.name, nextNum());
  } else {
    period.incidents.cases.forEach((inc, idx) => {
      const slide = pptx.addSlide();
      slide.background = { color: "F8FAFC" };
      addSlideHeaderBar(
        slide,
        `AGENDA 03 · CASE INSIDEN #${idx + 1}`,
        inc.type,
        period.name
      );

      // Metadata bar
      const metaItems = [
        { k: "WAKTU KEJADIAN", v: inc.date },
        { k: "KORBAN & UNIT KERJA", v: `${inc.victim} (${inc.unit})` },
        { k: "LOKASI KEJADIAN", v: inc.location },
      ];
      metaItems.forEach((m, mi) => {
        const mx = 0.6 + mi * 4.14;
        slide.addShape("rect", {
          x: mx,
          y: 1.25,
          w: 3.85,
          h: 0.85,
          fill: { color: COLORS.white },
          line: { color: COLORS.slate200, width: 1 },
        });
        slide.addText(m.k, {
          x: mx + 0.16,
          y: 1.33,
          w: 3.53,
          h: 0.22,
          fontFace: FONT_MAIN,
          fontSize: 8.5,
          bold: true,
          color: COLORS.slate500,
        });
        slide.addText(m.v, {
          x: mx + 0.16,
          y: 1.56,
          w: 3.53,
          h: 0.45,
          fontFace: FONT_MAIN,
          fontSize: 11,
          bold: true,
          color: COLORS.slate900,
          valign: "top",
        });
      });

      const hasAnyPhoto =
        (inc.photo && inc.photo.startsWith("data:image")) ||
        (inc.xrayPhoto && inc.xrayPhoto.startsWith("data:image"));

      // Chronology box
      slide.addShape("rect", {
        x: 0.6,
        y: 2.32,
        w: hasAnyPhoto ? 7.6 : 12.13,
        h: 4.45,
        fill: { color: COLORS.white },
        line: { color: COLORS.slate200, width: 1 },
      });
      slide.addText("KRONOLOGI KEJADIAN & PENANGANAN MEDIS", {
        x: 0.82,
        y: 2.48,
        w: hasAnyPhoto ? 7.15 : 11.6,
        h: 0.3,
        fontFace: FONT_MAIN,
        fontSize: 10.5,
        bold: true,
        color: COLORS.rose,
      });
      slide.addText(inc.chronology, {
        x: 0.82,
        y: 2.86,
        w: hasAnyPhoto ? 7.15 : 11.6,
        h: 3.7,
        fontFace: FONT_MAIN,
        fontSize: 12.5,
        color: COLORS.slate700,
        valign: "top",
        paraSpaceAfter: 6,
      });

      if (hasAnyPhoto) {
        const photoList = [
          { src: inc.photo, label: inc.photoLabel || "Foto Kondisi Luka / TKP" },
          { src: inc.xrayPhoto, label: inc.xrayLabel || "Foto Rontgen / Eviden" },
        ].filter((p) => p.src && p.src.startsWith("data:image"));

        photoList.forEach((p, pi) => {
          const py = photoList.length === 1 ? 2.32 : 2.32 + pi * 2.3;
          const ph = photoList.length === 1 ? 4.45 : 2.15;
          slide.addShape("rect", {
            x: 8.45,
            y: py,
            w: 4.28,
            h: ph,
            fill: { color: COLORS.white },
            line: { color: COLORS.slate200, width: 1 },
          });
          slide.addImage({
            data: p.src,
            x: 8.57,
            y: py + 0.1,
            w: 4.04,
            h: ph - 0.48,
            sizing: { type: "cover", w: 4.04, h: ph - 0.48 },
          });
          slide.addText(p.label, {
            x: 8.57,
            y: py + ph - 0.34,
            w: 4.04,
            h: 0.28,
            fontFace: FONT_MAIN,
            fontSize: 9,
            bold: true,
            color: COLORS.slate700,
          });
        });
      }

      addFooter(slide, period.name, nextNum());
    });
  }

  // =========================================================================
  // SLIDE: AGENDA 03B — ANALISA TREN KECELAKAAN 2026 (NATIVE CHARTS)
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA 03 · TREN STATISTIK 2026",
      "Statistik Tren Kecelakaan Kerja & Lalu Lintas 2026",
      period.name
    );

    // Left: Injury Bar Chart
    slide.addShape("rect", {
      x: 0.6,
      y: 1.25,
      w: 5.9,
      h: 5.55,
      fill: { color: COLORS.white },
      line: { color: COLORS.slate200, width: 1 },
    });
    slide.addText("Tren Kecelakaan Kerja — Injury 2026", {
      x: 0.8,
      y: 1.38,
      w: 5.5,
      h: 0.32,
      fontFace: FONT_MAIN,
      fontSize: 13,
      bold: true,
      color: COLORS.slate900,
    });

    slide.addChart(
      pptx.ChartType.bar,
      [
        { name: "MTI", labels: period.incidents.trendMonths, values: period.incidents.injuryTrends.mti },
        { name: "Property Damage", labels: period.incidents.trendMonths, values: period.incidents.injuryTrends.pd },
        { name: "LTI", labels: period.incidents.trendMonths, values: period.incidents.injuryTrends.lti },
      ],
      {
        x: 0.75,
        y: 1.78,
        w: 5.6,
        h: 3.15,
        chartColors: [COLORS.rose, COLORS.amber, COLORS.emerald],
        barGrouping: "clustered",
        showLegend: true,
        legendPos: "b",
        valAxisMajorUnit: 1,
        catAxisLabelFontSize: 9,
        valAxisLabelFontSize: 9,
      }
    );

    const injurySummaryText = period.incidents.injuryTrends.summaryNotes
      .map((n) => `• ${n.title}: ${n.desc}`)
      .join("\n");
    slide.addText(injurySummaryText, {
      x: 0.8,
      y: 5.05,
      w: 5.5,
      h: 1.6,
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      color: COLORS.slate700,
      valign: "top",
    });

    // Right: Traffic Line Chart
    slide.addShape("rect", {
      x: 6.83,
      y: 1.25,
      w: 5.9,
      h: 5.55,
      fill: { color: COLORS.white },
      line: { color: COLORS.slate200, width: 1 },
    });
    slide.addText("Tren Kecelakaan Lalu Lintas 2026", {
      x: 7.03,
      y: 1.38,
      w: 5.5,
      h: 0.32,
      fontFace: FONT_MAIN,
      fontSize: 13,
      bold: true,
      color: COLORS.slate900,
    });

    slide.addChart(
      pptx.ChartType.line,
      [
        { name: "Luar Area", labels: period.incidents.trendMonths, values: period.incidents.trafficTrends.luarArea },
        { name: "Dalam Area", labels: period.incidents.trendMonths, values: period.incidents.trafficTrends.dalamArea },
      ],
      {
        x: 6.98,
        y: 1.78,
        w: 5.6,
        h: 3.15,
        chartColors: [COLORS.rose, COLORS.emerald],
        showLegend: true,
        legendPos: "b",
        lineSmooth: true,
        valAxisMajorUnit: 1,
        catAxisLabelFontSize: 9,
        valAxisLabelFontSize: 9,
      }
    );

    slide.addShape("rect", {
      x: 7.03,
      y: 5.1,
      w: 5.5,
      h: 1.45,
      fill: { color: COLORS.amberLight },
      line: { color: "FDE68A", width: 1 },
    });
    slide.addText("ANALISA & REKOMENDASI", {
      x: 7.2,
      y: 5.2,
      w: 5.16,
      h: 0.25,
      fontFace: FONT_MAIN,
      fontSize: 9,
      bold: true,
      color: COLORS.amber,
    });
    slide.addText(period.incidents.trafficTrends.note, {
      x: 7.2,
      y: 5.48,
      w: 5.16,
      h: 0.95,
      fontFace: FONT_MAIN,
      fontSize: 10.5,
      color: COLORS.slate900,
      valign: "top",
    });

    addFooter(slide, period.name, nextNum());
  }

  // =========================================================================
  // SLIDE: AGENDA 04 — SAFETY PROGRAM
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA 04 · SAFETY PROGRAM",
      `Realisasi Aktivitas Safety Officer & Pengawas (${period.name})`,
      period.name
    );

    // Left: Safety Officer Activities
    const soRows: PptxGenJS.TableRow[] = [
      [
        { text: "Aktivitas Safety Officer FJM", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Aktual", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "right" } },
        { text: "Target", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "right" } },
        { text: "Capaian", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "right" } },
      ],
      ...period.safetyProgram.safetyOfficerActivities.map((act): PptxGenJS.TableRow => {
        const pct = act.target > 0 ? Math.min(100, Math.round((act.actual / act.target) * 100)) : 0;
        const ok = act.actual >= act.target;
        return [
          { text: act.name },
          { text: String(act.actual), options: { align: "right", bold: true } },
          { text: String(act.target), options: { align: "right" } },
          { text: `${pct}%`, options: { align: "right", bold: true, color: ok ? COLORS.emerald : COLORS.amber } },
        ];
      }),
    ];

    slide.addTable(soRows, {
      x: 0.6,
      y: 1.35,
      w: 6.45,
      colW: [3.65, 0.9, 0.9, 1.0],
      fontFace: FONT_MAIN,
      fontSize: 11,
      color: COLORS.slate900,
      fill: { color: COLORS.white },
      border: { pt: 0.75, color: COLORS.slate200 },
      margin: [0.1, 0.1, 0.1, 0.1],
    });

    // Right: Supervisor Activities & Note
    slide.addText("Pelaporan Pengawas FJM", {
      x: 7.35,
      y: 1.3,
      w: 5.38,
      h: 0.35,
      fontFace: FONT_MAIN,
      fontSize: 14,
      bold: true,
      color: COLORS.slate900,
    });

    period.safetyProgram.supervisorActivities.forEach((sup, idx) => {
      const sy = 1.78 + idx * 1.45;
      slide.addShape("rect", {
        x: 7.35,
        y: sy,
        w: 5.38,
        h: 1.25,
        fill: { color: COLORS.roseLight },
        line: { color: "FECACA", width: 1 },
      });
      slide.addText(sup.name, {
        x: 7.55,
        y: sy + 0.12,
        w: 4.98,
        h: 0.28,
        fontFace: FONT_MAIN,
        fontSize: 11,
        bold: true,
        color: COLORS.slate900,
      });
      slide.addText(`${sup.actual} / ${sup.target}   (${sup.pctText})`, {
        x: 7.55,
        y: sy + 0.48,
        w: 3.3,
        h: 0.45,
        fontFace: FONT_MAIN,
        fontSize: 19,
        bold: true,
        color: COLORS.rose,
      });
      slide.addText(sup.status.toUpperCase(), {
        x: 10.7,
        y: sy + 0.56,
        w: 1.85,
        h: 0.32,
        align: "right",
        fontFace: FONT_MAIN,
        fontSize: 9.5,
        bold: true,
        color: COLORS.rose,
      });
    });

    slide.addShape("rect", {
      x: 7.35,
      y: 4.82,
      w: 5.38,
      h: 1.85,
      fill: { color: COLORS.darkBg },
      line: { color: COLORS.emerald, width: 1 },
    });
    slide.addText("CATATAN EVALUASI PENGAWAS", {
      x: 7.58,
      y: 4.98,
      w: 4.92,
      h: 0.28,
      fontFace: FONT_MAIN,
      fontSize: 10,
      bold: true,
      color: "FCD34D",
    });
    slide.addText(period.safetyProgram.supervisorNote, {
      x: 7.58,
      y: 5.32,
      w: 4.92,
      h: 1.2,
      fontFace: FONT_MAIN,
      fontSize: 11.5,
      color: "E2E8F0",
      valign: "top",
    });

    addFooter(slide, period.name, nextNum());

    addPhotoSlidesIfAny(
      pptx,
      [...period.safetyProgram.supervisorDocs, ...period.safetyProgram.docs],
      "AGENDA 04 · DOKUMENTASI SAFETY",
      "Dokumentasi Kegiatan Safety & Briefing Pengawas",
      period.name,
      nextNum
    );
  }

  // =========================================================================
  // SLIDE: AGENDA 05A — HEALTH PROGRAM (TEMUAN, DCU & FATIGUE)
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA 05 · HEALTH PROGRAM",
      `Occupational Health, DCU & Fatigue (${period.healthProgram.totalManpower} Manpower)`,
      period.name
    );

    // 4 Clinical Finding Cards
    period.healthProgram.findings.forEach((f, idx) => {
      const x = 0.6 + idx * 3.09;
      slide.addShape("rect", {
        x,
        y: 1.22,
        w: 2.86,
        h: 1.15,
        fill: { color: COLORS.white },
        line: { color: COLORS.slate200, width: 1 },
      });
      slide.addText(f.label, {
        x: x + 0.14,
        y: 1.3,
        w: 2.58,
        h: 0.34,
        fontFace: FONT_MAIN,
        fontSize: 9,
        bold: true,
        color: "0F766E",
      });
      slide.addText(String(f.count), {
        x: x + 0.14,
        y: 1.65,
        w: 2.58,
        h: 0.4,
        fontFace: FONT_MAIN,
        fontSize: 22,
        bold: true,
        color: COLORS.slate900,
      });
      slide.addText(f.sub, {
        x: x + 0.14,
        y: 2.06,
        w: 2.58,
        h: 0.24,
        fontFace: FONT_MAIN,
        fontSize: 8.5,
        color: COLORS.slate500,
      });
    });

    // Left: DCU Before Work
    slide.addShape("rect", {
      x: 0.6,
      y: 2.58,
      w: 5.9,
      h: 4.2,
      fill: { color: COLORS.white },
      line: { color: COLORS.slate200, width: 1 },
    });
    slide.addText("DCU Sebelum Kerja", {
      x: 0.82,
      y: 2.74,
      w: 5.4,
      h: 0.32,
      fontFace: FONT_MAIN,
      fontSize: 13.5,
      bold: true,
      color: COLORS.slate900,
    });
    slide.addText(
      `Total Check: ${period.healthProgram.dcuBeforeWork.totalCheck}   |   Fit To Work: ${period.healthProgram.dcuBeforeWork.fitToWork}   |   Fit With Note: ${period.healthProgram.dcuBeforeWork.fitWithNote}`,
      {
        x: 0.82,
        y: 3.12,
        w: 5.45,
        h: 0.35,
        fontFace: FONT_MAIN,
        fontSize: 11,
        bold: true,
        color: COLORS.emerald,
      }
    );

    const dcuRows: PptxGenJS.TableRow[] = [
      [
        { text: "Penyebab Fit With Note", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Jumlah Pekerja", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "right" } },
      ],
      ...period.healthProgram.dcuBeforeWork.causes.map((c): PptxGenJS.TableRow => [
        { text: c.name },
        { text: `${c.count} pekerja`, options: { align: "right", bold: true, color: COLORS.amber } },
      ]),
    ];

    slide.addTable(dcuRows, {
      x: 0.82,
      y: 3.6,
      w: 5.45,
      colW: [3.95, 1.5],
      fontFace: FONT_MAIN,
      fontSize: 10.5,
      color: COLORS.slate900,
      fill: { color: COLORS.white },
      border: { pt: 0.5, color: COLORS.slate200 },
      margin: [0.08, 0.1, 0.08, 0.1],
    });

    // Right: Fatigue Management
    slide.addShape("rect", {
      x: 6.83,
      y: 2.58,
      w: 5.9,
      h: 4.2,
      fill: { color: COLORS.white },
      line: { color: COLORS.slate200, width: 1 },
    });
    slide.addText("Manajemen Fatigue (FJM Mobile)", {
      x: 7.05,
      y: 2.74,
      w: 5.4,
      h: 0.32,
      fontFace: FONT_MAIN,
      fontSize: 13.5,
      bold: true,
      color: COLORS.slate900,
    });
    slide.addText(
      `Screening: ${period.healthProgram.fatigue.sampleScreening}   |   Risiko Tinggi: ${period.healthProgram.fatigue.highRiskCount}   |   Kasus Fatigue: ${period.healthProgram.fatigue.fatigueConfirmed}`,
      {
        x: 7.05,
        y: 3.12,
        w: 5.45,
        h: 0.35,
        fontFace: FONT_MAIN,
        fontSize: 10.5,
        bold: true,
        color: COLORS.emerald,
      }
    );

    const followUpLines = period.healthProgram.fatigue.followUps
      .map((fu) => `• ${fu.name}: ${fu.count}`)
      .join("\n");
    slide.addText(`Tindak Lanjut Verifikasi Risiko Tinggi:\n${followUpLines}`, {
      x: 7.05,
      y: 3.6,
      w: 5.45,
      h: 1.25,
      fontFace: FONT_MAIN,
      fontSize: 10.5,
      color: COLORS.slate700,
      valign: "top",
    });

    const campaignLines = period.healthProgram.campaigns
      .filter((c) => c.title.trim().length > 0 || c.points.trim().length > 0)
      .map((c) => (c.ref ? `• ${c.title} (${c.ref})` : `• ${c.title}`))
      .join("\n");
    if (campaignLines) {
      slide.addText(`Kampanye Kesehatan & Keselamatan:\n${campaignLines}`, {
        x: 7.05,
        y: 5.0,
        w: 5.45,
        h: 1.55,
        fontFace: FONT_MAIN,
        fontSize: 10,
        color: "0F766E",
        valign: "top",
      });
    }

    addFooter(slide, period.name, nextNum());
  }

  // =========================================================================
  // SLIDE: AGENDA 05B — HEALTH REPORT TREND (FIT TO WORK)
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA 05 · TREN KELAIKAN KERJA",
      "Status Kelaikan Kerja 2026 & Standar Rentang Klinis",
      period.name
    );

    slide.addShape("rect", {
      x: 0.6,
      y: 1.25,
      w: 12.13,
      h: 3.55,
      fill: { color: COLORS.white },
      line: { color: COLORS.slate200, width: 1 },
    });

    slide.addChart(
      pptx.ChartType.line,
      [
        {
          name: "Fit With Note",
          labels: period.healthProgram.fitToWorkTrend.months,
          values: period.healthProgram.fitToWorkTrend.fitNote,
        },
        {
          name: "Fit To Work",
          labels: period.healthProgram.fitToWorkTrend.months,
          values: period.healthProgram.fitToWorkTrend.fit,
        },
        {
          name: "Temporary Unfit To Work",
          labels: period.healthProgram.fitToWorkTrend.months,
          values:
            period.healthProgram.fitToWorkTrend.temporaryUnfit ??
            period.healthProgram.fitToWorkTrend.months.map(() => 0),
        },
      ],
      {
        x: 0.8,
        y: 1.38,
        w: 11.73,
        h: 2.9,
        chartColors: [COLORS.amber, COLORS.emerald, COLORS.rose],
        showLegend: true,
        legendPos: "b",
        lineSmooth: true,
        catAxisLabelFontSize: 9.5,
        valAxisLabelFontSize: 9.5,
      }
    );

    slide.addText(period.healthProgram.fitToWorkTrend.highlightNote, {
      x: 0.8,
      y: 4.38,
      w: 11.73,
      h: 0.32,
      fontFace: FONT_MAIN,
      fontSize: 10.5,
      bold: true,
      color: COLORS.slate900,
    });

    const refRows: PptxGenJS.TableRow[] = [
      [
        { text: "Parameter Klinis", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Normal", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Waspada / Pre / Hipo", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
        { text: "Risiko Tinggi", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
      ],
      ...period.healthProgram.referenceRanges.map((r): PptxGenJS.TableRow => [
        { text: r.param, options: { bold: true } },
        { text: r.normal, options: { color: COLORS.emerald } },
        { text: r.warning, options: { color: COLORS.amber } },
        { text: r.danger, options: { color: COLORS.rose } },
      ]),
    ];

    slide.addTable(refRows, {
      x: 0.6,
      y: 4.98,
      w: 12.13,
      colW: [2.7, 2.5, 3.0, 3.93],
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      color: COLORS.slate900,
      fill: { color: COLORS.white },
      border: { pt: 0.5, color: COLORS.slate200 },
      margin: [0.05, 0.08, 0.05, 0.08],
    });

    addFooter(slide, period.name, nextNum());

    addPhotoSlidesIfAny(
      pptx,
      [...period.healthProgram.docs, ...period.healthProgram.extraDocs],
      "AGENDA 05 · DOKUMENTASI HEALTH",
      "Dokumentasi DCU, Fatigue, P3K & Kampanye Kesehatan",
      period.name,
      nextNum
    );
  }

  // =========================================================================
  // SLIDE: AGENDA 06 — SUPPORT REQUIREMENT
  // =========================================================================
  {
    const slide = pptx.addSlide();
    slide.background = { color: "F8FAFC" };
    addSlideHeaderBar(
      slide,
      "AGENDA 06 · SUPPORT REQUIREMENT",
      "Safety Reward, Punishment & Hot Issues Bulanan",
      period.name
    );

    // Top row: Reward + Punishment
    slide.addShape("rect", {
      x: 0.6,
      y: 1.25,
      w: 7.8,
      h: 1.35,
      fill: { color: COLORS.emeraldLight },
      line: { color: "A7F3D0", width: 1 },
    });
    slide.addText("SAFETY REWARD — PENGHARGAAN PEKERJA", {
      x: 0.8,
      y: 1.35,
      w: 7.4,
      h: 0.25,
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      bold: true,
      color: COLORS.emerald,
    });
    const rewardSummary = period.support.rewards
      .map((r) => `${r.worker} (${r.unit}): ${r.reason}`)
      .join("\n");
    slide.addText(rewardSummary || "Belum ada catatan reward", {
      x: 0.8,
      y: 1.62,
      w: 7.4,
      h: 0.88,
      fontFace: FONT_MAIN,
      fontSize: 10.5,
      color: COLORS.slate900,
      valign: "top",
    });

    slide.addShape("rect", {
      x: 8.65,
      y: 1.25,
      w: 4.08,
      h: 1.35,
      fill: { color: COLORS.white },
      line: { color: COLORS.slate200, width: 1 },
    });
    slide.addText("PUNISHMENT — PELANGGARAN K3", {
      x: 8.85,
      y: 1.35,
      w: 3.68,
      h: 0.25,
      fontFace: FONT_MAIN,
      fontSize: 9.5,
      bold: true,
      color: COLORS.slate500,
    });
    slide.addText(period.support.punishments, {
      x: 8.85,
      y: 1.68,
      w: 3.68,
      h: 0.65,
      fontFace: FONT_MAIN,
      fontSize: 24,
      bold: true,
      color: COLORS.emerald,
    });

    // Hot Issues Table
    const hiRows: PptxGenJS.TableRow[] = [
      [
        { text: "Prioritas", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 }, align: "center" } },
        { text: "Hot Issue & Kebutuhan Dukungan Manajemen", options: { bold: true, color: COLORS.white, fill: { color: COLORS.slate900 } } },
      ],
      ...period.support.hotIssues.map((hi, idx): PptxGenJS.TableRow => [
        {
          text: `#${idx + 1}\n${hi.severity}`,
          options: {
            align: "center",
            bold: true,
            color: hi.severity === "KRITIS" ? COLORS.rose : COLORS.amber,
          },
        },
        {
          text: `${hi.title}\n${hi.desc}`,
          options: { fontSize: 10 },
        },
      ]),
    ];

    slide.addTable(hiRows, {
      x: 0.6,
      y: 2.82,
      w: 12.13,
      colW: [1.35, 10.78],
      fontFace: FONT_MAIN,
      fontSize: 10,
      color: COLORS.slate900,
      fill: { color: COLORS.white },
      border: { pt: 0.75, color: COLORS.slate200 },
      margin: [0.08, 0.1, 0.08, 0.1],
      valign: "top",
    });

    addFooter(slide, period.name, nextNum());

    const supportPhotos: PhotoDocItem[] = [
      ...period.support.rewards
        .filter((r) => r.photo && r.photo.startsWith("data:image"))
        .map((r) => ({
          id: r.id,
          title: `Safety Reward — ${r.worker}`,
          caption: r.reason,
          photo: r.photo,
        })),
      ...period.support.hotIssueDocs,
    ];
    addPhotoSlidesIfAny(
      pptx,
      supportPhotos,
      "AGENDA 06 · DOKUMENTASI SUPPORT",
      "Dokumentasi Safety Reward & Bukti Temuan Hot Issue",
      period.name,
      nextNum
    );
  }

  // =========================================================================
  // CLOSING SLIDE
  // =========================================================================
  {
    const slide = pptx.addSlide();
    nextNum();
    slide.background = { color: COLORS.darkBg };
    slide.addShape("rect", { x: 0, y: 0, w: 9.0, h: 0.14, fill: { color: COLORS.emerald } });
    slide.addShape("rect", { x: 9.0, y: 0, w: 4.33, h: 0.14, fill: { color: COLORS.amber } });

    slide.addText("TERIMA KASIH", {
      x: 1.0,
      y: 2.1,
      w: 11.33,
      h: 0.85,
      align: "center",
      fontFace: FONT_MAIN,
      fontSize: 44,
      bold: true,
      color: COLORS.white,
    });

    slide.addText(period.cover.quote, {
      x: 1.2,
      y: 3.15,
      w: 10.93,
      h: 0.65,
      align: "center",
      fontFace: FONT_MAIN,
      fontSize: 18,
      italic: true,
      color: "FCD34D",
    });

    slide.addText(`${period.cover.company}  ·  ${period.cover.department}`, {
      x: 1.2,
      y: 4.3,
      w: 10.93,
      h: 0.4,
      align: "center",
      fontFace: FONT_MAIN,
      fontSize: 13,
      bold: true,
      color: COLORS.emeraldAccent,
    });

    slide.addText(`Rapat Komite K3 — ${period.name}`, {
      x: 1.2,
      y: 4.75,
      w: 10.93,
      h: 0.35,
      align: "center",
      fontFace: FONT_MAIN,
      fontSize: 11,
      color: "94A3B8",
    });
  }

  const slug = period.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const fileName = `Rapat-Komite-K3-PT-Fokus-Jasa-Mitra-${slug}.pptx`;
  const output = await pptx.write({ outputType: "blob" });
  const blob =
    output instanceof Blob
      ? output
      : new Blob([output as ArrayBuffer], {
          type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        });

  return { blob, fileName, slideCount };
}
