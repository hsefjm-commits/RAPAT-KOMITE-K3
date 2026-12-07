import { PeriodData, SectionDefinition } from "../types/p2k3";

export const SECTIONS: SectionDefinition[] = [
  { id: "sec-0", code: "00", label: "Cover & Agenda Rapat", shortLabel: "Cover" },
  { id: "sec-1", code: "01", label: "Tindak Lanjut PICA", shortLabel: "PICA" },
  { id: "sec-2", code: "02", label: "Review KPI K3 2026", shortLabel: "KPI K3" },
  { id: "sec-3", code: "03", label: "Review Case Insiden", shortLabel: "Insiden" },
  { id: "sec-4", code: "04", label: "Safety Program", shortLabel: "Safety" },
  { id: "sec-5", code: "05", label: "Health Program", shortLabel: "Health" },
  { id: "sec-6", code: "06", label: "Support Requirement", shortLabel: "Support" },
];

export const DEFAULT_PERIODS_DATA: Record<string, PeriodData> = {
  "oktober-2026": {
    id: "oktober-2026",
    name: "Oktober 2026",
    customLogo: "",
    cover: {
      title: "RAPAT P2K3",
      company: "PT. FOKUS JASA MITRA",
      tagline: "Mitra Alih Daya Profesional",
      periodLabel: "Periode · Oktober 2026",
      department: "Departemen K3 & Operasional · Standar AK3U",
      quote: "“Safety is not just a slogan, it's a way of life.”",
      agendas: [
        {
          code: "01",
          title: "Tindak Lanjut PICA",
          desc: "Corrective action atas notulensi Rapat P2K3 Periode Oktober 2026",
          targetSec: "sec-1",
        },
        {
          code: "02",
          title: "Review KPI K3 2026",
          desc: "Executive summary indikator Leading & Lagging tahun berjalan",
          targetSec: "sec-2",
        },
        {
          code: "03",
          title: "Review Case Insiden",
          desc: "Kronologi kejadian Oktober & analisa tren statistik kecelakaan",
          targetSec: "sec-3",
        },
        {
          code: "04",
          title: "Safety Program",
          desc: "Realisasi aktivitas Safety Officer, Pengawas & dokumentasi lapangan",
          targetSec: "sec-4",
        },
        {
          code: "05",
          title: "Health Program",
          desc: "Kondisi kesehatan pekerja, DCU, evaluasi fatigue & inspeksi P3K",
          targetSec: "sec-5",
        },
        {
          code: "06",
          title: "Support Requirement",
          desc: "Reward, punishment, hot issue & kebutuhan dukungan manajemen",
          targetSec: "sec-6",
        },
      ],
    },
    pica: {
      subtitle:
        "Problem Identifications & Corrective Actions terhadap hasil notulensi Rapat P2K3 Periode Oktober 2026 — memastikan seluruh temuan ditindaklanjuti hingga status closed.",
      mainNote: "Penguatan komitmen safety leadership di level pengawas.",
      items: [
        {
          id: 1,
          deviasi: "Penguatan komitmen safety leadership pengawas",
          tindakan: "Pelaksanaan program Training Safety Leadership",
          pic: "Operasional / Choirul Hamzah",
          tglSelesai: "20/12/2026",
          reInspeksi: "20/11/2026",
          status: "ON PROGRES",
          buktiFoto: "",
          buktiCaption: "Dokumentasi pelaksanaan Training Safety Leadership Pengawas",
        },
      ],
    },
    kpi: {
      leadingSummary: [
        {
          category: "Kesehatan",
          value: "91%",
          desc: "Angka Kepatuhan Pemeriksaan Kesehatan & DCU",
          color: "emerald",
        },
        {
          category: "Operasional",
          value: "98%",
          desc: "Kepatuhan inspeksi area, peralatan & PTW",
          color: "blue",
        },
        {
          category: "Kepemimpinan",
          value: "100%",
          desc: "P2K3 bulanan & closing CAPA tercapai",
          color: "amber",
        },
      ],
      leadingPrograms: [
        { name: "Pemenuhan Matriks Pelatihan K3", pct: 50 },
        { name: "Safety Leadership Training (Pengawas)", pct: 0 },
        { name: "Induksi Karyawan Baru", pct: 0 },
        { name: "Refreshment Training Basic Safety", pct: 0 },
        { name: "Safety Management Walkthrough", pct: 100 },
        { name: "P2K3 Bulanan", pct: 100 },
        { name: "General Safety Talk", pct: 0 },
        { name: "Inspeksi Kotak P3K", pct: 92 },
        { name: "Inspeksi Kepatuhan Izin Kerja (PTW)", pct: 100 },
        { name: "Inspeksi Unit (Vehicle Commissioning)", pct: 100 },
        { name: "Inspeksi Area Kerja", pct: 95 },
        { name: "Inspeksi Peralatan Kerja", pct: 100 },
        { name: "Pemantauan Higiene Industri", pct: 0 },
        { name: "Promotive Health", pct: 100 },
        { name: "Evaluasi Fatigue", pct: 100 },
        { name: "Fatigue Check", pct: 100 },
        { name: "Bugar Sehat", pct: 100 },
        { name: "Daily Check Up (DCU)", pct: 91 },
        { name: "Persentase Penyelesaian CAPA (PICA)", pct: 100 },
        { name: "Emergency Drill", pct: 0 },
        { name: "Safety Campaign", pct: 67 },
        { name: "Safety Reward", pct: 83 },
        { name: "Safety Briefing", pct: 66 },
        { name: "BBS (Behavior Based Safety)", pct: 100 },
        { name: "Pelaporan Near Miss", pct: 41 },
      ],
      laggingHighlights: [
        { label: "TRIR", value: "0,88", target: "Di atas target < 0.5", alert: true },
        { label: "Frequency Rate", value: "4,39", target: "Target 0", alert: true },
        { label: "Kecelakaan Kendaraan (PDC)", value: "3", target: "Target 0", alert: true },
        { label: "Pelanggaran Regulasi", value: "0", target: "Target 0 (Nihil)", alert: false },
      ],
      laggingTable: [
        { group: "A · Insiden", code: "A.1", param: "Lost Time Injury Frequency Rate (LTIFR)", target: "0", actual: "0" },
        { group: "A · Insiden", code: "A.2", param: "Total Recordable Injury Rate (TRIR)", target: "< 0.5", actual: "0,88" },
        { group: "A · Insiden", code: "A.3", param: "Severity Rate (Tingkat Keparahan)", target: "0", actual: "19,04" },
        { group: "A · Insiden", code: "A.4", param: "Frequency Rate (FR)", target: "0", actual: "4,39" },
        { group: "A · Insiden", code: "A.5", param: "Kasus PAK & KAPTK", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.1", param: "Kejadian Kebakaran", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.2", param: "Tumpahan B3 (Environmental Spill)", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.3", param: "Pelanggaran Regulasi / Denda Pemerintah", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.4", param: "Premature Lost", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.5", param: "Kecelakaan Kendaraan (PDC)", target: "0", actual: "3" },
      ],
      monthlyStats: {
        manpower: "3.789",
        safeManhours: "7.016.400",
        counters: [
          { label: "Fatality", value: 0 },
          { label: "Lost Time Injury", value: 0 },
          { label: "Restricted Work", value: 0 },
          { label: "Medical Treatment", value: 3 },
          { label: "First Aid Injury", value: 0 },
          { label: "Property Damage", value: 0 },
          { label: "Kebakaran", value: 0 },
          { label: "Tumpahan B3", value: 0 },
          { label: "Kecelakaan Kendaraan", value: 3 },
          { label: "PAK & KAPTK", value: 0 },
        ],
      },
    },
    incidents: {
      blurMedicalPhotos: true,
      cases: [
        {
          id: "inc-1",
          date: "Rabu, 28 Oktober 2026 · 19.20 WIB",
          victim: "Tn. M. Arif Faturahman / Tukang Sipil",
          unit: "Pemeliharaan IA – Tenaga Sipil",
          location: "Area SP051, Pabrik IA",
          type: "Kecelakaan Kerja — Luka Robek Telapak Tangan Kanan",
          chronology:
            "Pada hari Rabu, 28 Oktober 2026 telah terjadi insiden kecelakaan kerja [Tn. M. Arif Faturahman / Tukang Sipil] di area SP051, Pabrik IA. Insiden bermula ketika sedang pemasangan dinding Ardelon. Dalam proses tersebut, korban bertugas menahan posisi lembaran Ardelon menggunakan tangan secara langsung, sementara rekan kerjanya melakukan pengeboran dari sisi berlawanan. Saat pengeboran berlangsung, kedalaman mata bor melampaui ketebalan material sehingga menembus dan mengenai telapak tangan korban yang berada tepat di jalur titik pengeboran pada pukul 19.20 WIB. Akibat kejadian tersebut, telapak tangan kanan korban mengalami luka robek. Rekan kerja segera melaporkan ke atasan dan korban segera dievakuasi ke IGD untuk mendapatkan penanganan medis lebih lanjut.",
          photo: "",
          photoLabel: "Foto Kondisi Luka Telapak Tangan (IGD)",
          xrayPhoto: "",
          xrayLabel: "Foto Rontgen Manus (RS Petrokimia Gresik)",
        },
        {
          id: "inc-2",
          date: "Rabu, 14 Oktober 2026 · 09.00 WIB",
          victim: "Tn. M. Khoirul Abidin",
          unit: "Pelayanan Umum - Housekeeping",
          location: "Area Bidang Miring Jalur Piperack Pabrik IA",
          type: "Kecelakaan Kerja — Luka Robek Lutut Kanan",
          chronology:
            "Pada Rabu, 14 Oktober 2026 telah terjadi insiden kecelakaan kerja atas nama M. Khoirul Abidin di area bidang miring jalur piperack Pabrik IA berupa tergelincir kemudian terjatuh pada pukul 09.00 WIB, akibat berpijak di atas permukaan pipa yang licin saat hendak melintas di sela pekerjaan pencabutan rumput, sehingga lutut kanannya membentur support penyangga pipa dan mengakibatkan luka robek disertai nyeri hebat pada kaki kanan. Korban melaporkan pada pengawas kemudian segera dievakuasi ke IGD untuk mendapatkan penanganan medis lebih lanjut.",
          photo: "",
          photoLabel: "Foto Kondisi Luka Lutut Kanan (IGD)",
          xrayPhoto: "",
          xrayLabel: "Foto Rontgen Knee Joint (14.10.2026)",
        },
      ],
      trendMonths: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt"],
      injuryTrends: {
        mti: [0, 1, 0, 0, 1, 0, 1, 0, 0, 3],
        lti: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        fai: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        pd: [1, 0, 1, 0, 0, 1, 0, 0, 1, 0],
        summaryNotes: [
          {
            title: "MTI Naik",
            desc: "Medical Treatment Injury dari angka 0 bulan September naik menjadi 3 di bulan Oktober.",
          },
          {
            title: "Property Damage",
            desc: "Property Damage tidak ada kasus di bulan Oktober (Nihil).",
          },
          {
            title: "LTI & Fatality",
            desc: "Nihil (0) sepanjang Januari–Oktober 2026.",
          },
          {
            title: "First Aid Injury",
            desc: "Nihil (0) sepanjang tahun berjalan.",
          },
        ],
      },
      trafficTrends: {
        luarArea: [2, 3, 2, 4, 3, 5, 7, 4, 4, 3],
        dalamArea: [0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
        note: "Lonjakan tertinggi terjadi pada bulan Juli (7 kejadian). Kecelakaan lalu lintas di luar area mengalami penurunan pada Oktober menjadi (3 kejadian) — perlu program defensive driving.",
      },
    },
    safetyProgram: {
      safetyOfficerActivities: [
        { name: "Pelaksanaan Safety Briefing", actual: 61, target: 84 },
        { name: "Temuan Unsafe Condition", actual: 205, target: 252 },
        { name: "Pelaporan Near Miss", actual: 32, target: 42 },
        { name: "Observasi Keselamatan", actual: 363, target: 420 },
        { name: "Inspeksi Peralatan Kerja", actual: 41, target: 40 },
      ],
      supervisorActivities: [
        {
          name: "Safety Briefing Pengawas",
          actual: 74,
          target: 132,
          pctText: "56%",
          status: "Belum Tercapai",
        },
        {
          name: "Laporan Near Miss / UC Pengawas",
          actual: 5,
          target: 66,
          pctText: "7,57%",
          status: "Belum Tercapai",
        },
      ],
      supervisorNote:
        "Partisipasi pengawas dalam safety briefing dan pelaporan near miss masih jauh dari target. Diperlukan penguatan komitmen safety leadership di level pengawas.",
      supervisorDocs: [
        {
          id: "supdoc-1",
          title: "Dokumentasi Safety Briefing Pengawas #1",
          caption: "Pengarahan keselamatan oleh pengawas di area kerja kantor & administrasi",
          photo: "",
        },
        {
          id: "supdoc-2",
          title: "Dokumentasi Safety Briefing Pengawas #2",
          caption: "Briefing pengawas sebelum aktivitas operasional (Lumpur, Kec. Gresik)",
          photo: "",
        },
      ],
      docs: [
        {
          id: "sdoc-1",
          title: "Internal Training Work At Height",
          caption:
            "Pelatihan praktik bekerja di ketinggian menggunakan scaffolding & full body harness",
          photo: "",
        },
        {
          id: "sdoc-2",
          title: "Safety Briefing Safety Officer",
          caption: "Sosialisasi K3 harian oleh Safety Officer di area pabrik",
          photo: "",
        },
        {
          id: "sdoc-3",
          title: "Pengecekan Peralatan Kerja",
          caption: "Inspeksi kelayakan alat kerja (gerinda & pelindung) oleh Safety Officer",
          photo: "",
        },
        {
          id: "sdoc-4",
          title: "Rapat Koordinasi K3",
          caption: "Evaluasi mingguan dan koordinasi bersama jajaran operasional",
          photo: "",
        },
      ],
    },
    healthProgram: {
      totalManpower: "3.786",
      findings: [
        { label: "Hiperurisemia I & II", count: 817, sub: "Asam urat tinggi (Temuan terbanyak)" },
        { label: "Hipertensi II & High Hipertensi", count: 300, sub: "Tekanan darah tinggi" },
        { label: "Hiperglikemia I, II & High", count: 159, sub: "Gula darah tinggi" },
        { label: "Hipercholesterolemia II", count: 66, sub: "Kolesterol / lemak tinggi" },
      ],
      referenceRanges: [
        {
          param: "Uric Acid (Asam Urat)",
          normal: "3,5 – 7,0 mg/dL",
          warning: "Hipo: 2,0–3,4 mg/dL",
          danger: "Hiperurisemia I: 7,1–9,8 | II: 9,9–14",
        },
        {
          param: "Cholesterol Total",
          normal: "40 – 200 mg/dL",
          warning: "Batas Atas: 201 – 260 mg/dL",
          danger: "Hipercholesterolemia I & II: > 260 mg/dL",
        },
        {
          param: "Blood Pressure (Tensi)",
          normal: "95–129 / 41–80 mmHg",
          warning: "Pre: 130–139 | Hipotensi: ≤94/40",
          danger: "Hipertensi I: 140–159 | II: 160–179 | High: ≥180",
        },
        {
          param: "Blood Glucose (Gula Darah)",
          normal: "71 – 140 mg/dL",
          warning: "Pre: 141–199 | Hipoglikemia: 60–70",
          danger: "Hiperglikemia I: 200–380 | II: 381–499 | High: ≥500",
        },
      ],
      dcuBeforeWork: {
        totalCheck: 190,
        fitToWork: 132,
        fitWithNote: 58,
        causes: [
          { name: "Tekanan darah tinggi", count: 45 },
          { name: "Hypercholesterolemia", count: 27 },
          { name: "Hyperglikemia", count: 6 },
          { name: "Hyperurisemia", count: 6 },
        ],
      },
      fatigue: {
        sampleScreening: "55.200",
        highRiskCount: 55,
        fatigueConfirmed: 0,
        followUps: [
          { name: "Cek Tekanan Darah", count: "20 pekerja" },
          { name: "Cek Romberg Test", count: "20 pekerja" },
          { name: "Cek Alcohol Test", count: "20 pekerja" },
        ],
      },
      fitToWorkTrend: {
        months: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt"],
        fit: [145, 160, 152, 180, 165, 140, 138, 125, 110, 73],
        fitNote: [210, 240, 295, 405, 310, 275, 250, 230, 215, 202],
        highlightNote:
          "Oktober 2026: 73 Fit To Work & 202 Fit With Note. Puncak Fit With Note terjadi pada bulan April 2026 dengan populasi 405 pekerja.",
      },
      docs: [
        {
          id: "hdoc-1",
          title: "DCU Bersama Dokter Perusahaan di Plant",
          caption:
            "Pemeriksaan kesehatan berkala tensi darah, gula darah, asam urat & kolesterol di Plant",
          photo: "",
        },
        {
          id: "hdoc-2",
          title: "DCU Bersama Dokter Perusahaan di Office",
          caption: "Pemeriksaan kesehatan berkala karyawan kantor bersama dokter perusahaan",
          photo: "",
        },
        {
          id: "hdoc-3",
          title: "DCU Mandiri",
          caption: "Screening kesehatan mandiri pekerja di area kerja",
          photo: "",
        },
        {
          id: "hdoc-4",
          title: "Romberg Test — Evaluasi Fatigue",
          caption: "Uji keseimbangan & konsentrasi untuk deteksi dini kelelahan kerja",
          photo: "",
        },
        {
          id: "hdoc-5",
          title: "Alcohol Test — Evaluasi Fatigue",
          caption: "Pemeriksaan kadar alkohol pernapasan bagi operator & pengemudi",
          photo: "",
        },
        {
          id: "hdoc-6",
          title: "Safety & Health Briefing",
          caption: "Penyuluhan kesehatan dan keselamatan kerja sebelum shift dimulai",
          photo: "",
        },
      ],
      extraDocs: [
        {
          id: "hxdoc-1",
          title: "Bugar Sehat",
          caption: "Peregangan dan senam kebugaran bersama di area pabrik",
          photo: "",
        },
        {
          id: "hxdoc-2",
          title: "DCU Sebelum Kerja",
          caption:
            "Pemeriksaan tekanan darah sebelum masuk area operasional (Maduran, Roomo, Manyar)",
          photo: "",
        },
        {
          id: "hxdoc-3",
          title: "Inspeksi Kotak P3K (Plant)",
          caption: "Pengecekan kelengkapan obat & perban kotak P3K area pabrik",
          photo: "",
        },
        {
          id: "hxdoc-4",
          title: "Inspeksi Kotak P3K (Office)",
          caption: "Pengecekan berkala kotak P3K area perkantoran",
          photo: "",
        },
        {
          id: "hxdoc-5",
          title: "Poster Campaign: Bahaya Listrik",
          caption: "Materi Cara Kerja Aman Pekerjaan Listrik (Permenaker No. 12 Th 2015 & SNI PUIL)",
          photo: "",
        },
        {
          id: "hxdoc-6",
          title: "Poster Campaign: Cegah ISPA di Lingkungan Kerja",
          caption: "Materi Edukasi Kesehatan Kerja pencegahan ISPA dengan 5 langkah",
          photo: "",
        },
      ],
      campaigns: [
        {
          title: "Bahaya Listrik — Cara Kerja Aman Pekerjaan Listrik",
          ref: "Permenaker No. 12 Tahun 2015 & SNI PUIL",
          points:
            "1. Matikan Aliran Listrik (De-energize) · 2. Terapkan LOTO (Lockout/Tagout) · 3. Tes Tegangan (Test Before Touch) · 4. Gunakan APD Spesialis Listrik · 5. Gunakan Peralatan Terisolasi · 6. Lingkungan Kerja Kering & Aman.",
        },
        {
          title: "Cegah ISPA di Lingkungan Kerja",
          ref: "Materi Edukasi Kesehatan Kerja PT FJM",
          points:
            "1. Gunakan masker/respirator sesuai standar & terpasang rapat · 2. Cuci tangan dengan sabun sebelum makan · 3. Pastikan ventilasi sirkulasi memadai · 4. Jaga daya tahan tubuh · 5. Datang ke Faskes I bila bergejala.",
        },
      ],
    },
    support: {
      rewards: [
        {
          id: "rew-1",
          worker: "Hendrik Bromico & Pekerja Area Pabrik",
          unit: "Operasional Pabrik",
          reason:
            "Apresiasi terhadap pekerja dengan perilaku (safety action) terbaik dan kepatuhan APD lengkap selama bulan Oktober 2026.",
          photo: "",
        },
      ],
      punishments: "Nihil",
      hotIssues: [
        {
          id: "hi-1",
          severity: "KRITIS",
          title: "Temuan Tekanan Darah Sistolik > 160 mmHg saat DCU & MCU",
          desc: "Temuan tekanan darah sistolik >160 mmHg (ditemukan kasus 209/137, 222/136, 230/158, 242/147 hingga 254/150 mmHg) saat DCU sebelum kerja dan pemeriksaan kesehatan berkala. Apabila kondisi ini tetap diizinkan bekerja di ketinggian, mengoperasikan mesin produksi dan alat berat, atau mengoperasikan sarana operasional, sama dengan membiarkan potensi kecelakaan fatal terjadi. Dalam hal ini tenaga kerja wajib mengunjungi Faskes I untuk terapi rutin (Temporary Unfit To Work).",
          photo: "",
        },
        {
          id: "hi-2",
          severity: "TINGGI",
          title: "Rendahnya Kepatuhan Mengikuti Pemeriksaan Kesehatan Berkala",
          desc: "Masih rendahnya kesadaran tenaga kerja untuk patuh mengikuti pemeriksaan kesehatan berkala saat kunjungan ke dalam pabrik bersama dokter perusahaan. Kegiatan ini mutlak untuk diikuti berdasarkan UU No. 1 Tahun 1970 dan Permenakertrans No. 02/Men/1980.",
          photo: "",
        },
        {
          id: "hi-3",
          severity: "TINGGI",
          title: "Perilaku Terburu-buru & Batas Kecepatan Kendaraan Saat Istirahat",
          desc: "Fenomena di lapangan ditemukan tenaga kerja yang keluar area kerja saat istirahat sering terlambat untuk kembali menuju tempat kerja, sehingga tenaga kerja memacu kendaraan dengan tidak mengontrol batas laju kecepatan demi mengejar waktu masuk kerja. Faktor terburu-buru menjadi pemicu utama insiden lalu lintas.",
          photo: "",
        },
      ],
      hotIssueDocs: [
        {
          id: "hidoc-1",
          title: "Bukti Tensimeter #1 (SYS 209 / DIA 137 mmHg)",
          caption: "Temuan hipertensi kritis saat pemeriksaan DCU pekerja",
          photo: "",
        },
        {
          id: "hidoc-2",
          title: "Bukti Tensimeter #2 (SYS 230 / DIA 158 mmHg)",
          caption: "Temuan tekanan darah sangat tinggi saat screening pagi",
          photo: "",
        },
        {
          id: "hidoc-3",
          title: "Bukti Tensimeter #3 (SYS 242 / DIA 147 mmHg)",
          caption: "Temuan tekanan darah tinggi pada pekerja operasional",
          photo: "",
        },
        {
          id: "hidoc-4",
          title: "Bukti Tensimeter #4 (SYS 222 / DIA 136 mmHg)",
          caption: "Dokumentasi tensimeter digital TensiOne pekerja",
          photo: "",
        },
        {
          id: "hidoc-5",
          title: "Pemeriksaan MCU/DCU Tenaga Kerja",
          caption: "Pemeriksaan vital sign dan wawancara medis oleh petugas kesehatan K3",
          photo: "",
        },
        {
          id: "hidoc-6",
          title: "Formulir Hasil MCU (Temporary Unfit To Work)",
          caption: "Surat rekomendasi medis rujukan Faskes I (TD 254/150 mmHg)",
          photo: "",
        },
      ],
    },
  },
  "september-2026": {
    id: "september-2026",
    name: "September 2026",
    customLogo: "",
    cover: {
      title: "RAPAT P2K3",
      company: "PT. FOKUS JASA MITRA",
      tagline: "Mitra Alih Daya Profesional",
      periodLabel: "Periode · September 2026",
      department: "Departemen K3 & Operasional · Standar AK3U",
      quote: "“Safety is not just a slogan, it's a way of life.”",
      agendas: [
        {
          code: "01",
          title: "Tindak Lanjut PICA",
          desc: "Corrective action atas notulensi Rapat P2K3 Periode September 2026",
          targetSec: "sec-1",
        },
        {
          code: "02",
          title: "Review KPI K3 2026",
          desc: "Executive summary indikator Leading & Lagging tahun berjalan",
          targetSec: "sec-2",
        },
        {
          code: "03",
          title: "Review Case Insiden",
          desc: "Kronologi kejadian September & analisa tren statistik kecelakaan",
          targetSec: "sec-3",
        },
        {
          code: "04",
          title: "Safety Program",
          desc: "Realisasi aktivitas Safety Officer, Pengawas & dokumentasi lapangan",
          targetSec: "sec-4",
        },
        {
          code: "05",
          title: "Health Program",
          desc: "Kondisi kesehatan pekerja, DCU, evaluasi fatigue & inspeksi P3K",
          targetSec: "sec-5",
        },
        {
          code: "06",
          title: "Support Requirement",
          desc: "Reward, punishment, hot issue & kebutuhan dukungan manajemen",
          targetSec: "sec-6",
        },
      ],
    },
    pica: {
      subtitle:
        "Problem Identifications & Corrective Actions terhadap hasil notulensi Rapat P2K3 Periode September 2026.",
      mainNote: "Monitoring konsistensi pelaporan unsafe condition & kepatuhan APD.",
      items: [
        {
          id: 1,
          deviasi: "Penguatan komitmen safety leadership pengawas",
          tindakan: "Penyusunan silabus & jadwal Training Safety Leadership",
          pic: "Operasional / Choirul Hamzah",
          tglSelesai: "20/12/2026",
          reInspeksi: "20/11/2026",
          status: "ON PROGRES",
          buktiFoto: "",
          buktiCaption: "",
        },
      ],
    },
    kpi: {
      leadingSummary: [
        {
          category: "Kesehatan",
          value: "93%",
          desc: "Angka Kepatuhan Pemeriksaan Kesehatan & DCU",
          color: "emerald",
        },
        {
          category: "Operasional",
          value: "97%",
          desc: "Kepatuhan inspeksi area, peralatan & PTW",
          color: "blue",
        },
        {
          category: "Kepemimpinan",
          value: "100%",
          desc: "P2K3 bulanan & closing CAPA tercapai",
          color: "amber",
        },
      ],
      leadingPrograms: [
        { name: "Pemenuhan Matriks Pelatihan K3", pct: 48 },
        { name: "Safety Leadership Training (Pengawas)", pct: 0 },
        { name: "Induksi Karyawan Baru", pct: 100 },
        { name: "Refreshment Training Basic Safety", pct: 80 },
        { name: "Safety Management Walkthrough", pct: 100 },
        { name: "P2K3 Bulanan", pct: 100 },
        { name: "General Safety Talk", pct: 75 },
        { name: "Inspeksi Kotak P3K", pct: 95 },
        { name: "Inspeksi Kepatuhan Izin Kerja (PTW)", pct: 100 },
        { name: "Inspeksi Unit (Vehicle Commissioning)", pct: 100 },
        { name: "Inspeksi Area Kerja", pct: 94 },
        { name: "Inspeksi Peralatan Kerja", pct: 100 },
        { name: "Pemantauan Higiene Industri", pct: 50 },
        { name: "Promotive Health", pct: 100 },
        { name: "Evaluasi Fatigue", pct: 100 },
        { name: "Fatigue Check", pct: 100 },
        { name: "Bugar Sehat", pct: 100 },
        { name: "Daily Check Up (DCU)", pct: 93 },
        { name: "Persentase Penyelesaian CAPA (PICA)", pct: 100 },
        { name: "Emergency Drill", pct: 50 },
        { name: "Safety Campaign", pct: 80 },
        { name: "Safety Reward", pct: 85 },
        { name: "Safety Briefing", pct: 72 },
        { name: "BBS (Behavior Based Safety)", pct: 100 },
        { name: "Pelaporan Near Miss", pct: 65 },
      ],
      laggingHighlights: [
        { label: "TRIR", value: "0,48", target: "Target < 0.5 (Tercapai)", alert: false },
        { label: "Frequency Rate", value: "2,10", target: "Target 0", alert: true },
        { label: "Kecelakaan Kendaraan (PDC)", value: "4", target: "Target 0", alert: true },
        { label: "Pelanggaran Regulasi", value: "0", target: "Target 0 (Nihil)", alert: false },
      ],
      laggingTable: [
        { group: "A · Insiden", code: "A.1", param: "Lost Time Injury Frequency Rate (LTIFR)", target: "0", actual: "0" },
        { group: "A · Insiden", code: "A.2", param: "Total Recordable Injury Rate (TRIR)", target: "< 0.5", actual: "0,48" },
        { group: "A · Insiden", code: "A.3", param: "Severity Rate (Tingkat Keparahan)", target: "0", actual: "12,50" },
        { group: "A · Insiden", code: "A.4", param: "Frequency Rate (FR)", target: "0", actual: "2,10" },
        { group: "A · Insiden", code: "A.5", param: "Kasus PAK & KAPTK", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.1", param: "Kejadian Kebakaran", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.2", param: "Tumpahan B3 (Environmental Spill)", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.3", param: "Pelanggaran Regulasi / Denda Pemerintah", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.4", param: "Premature Lost", target: "0", actual: "0" },
        { group: "B · Aset & Hukum", code: "B.5", param: "Kecelakaan Kendaraan (PDC)", target: "0", actual: "4" },
      ],
      monthlyStats: {
        manpower: "3.780",
        safeManhours: "6.320.150",
        counters: [
          { label: "Fatality", value: 0 },
          { label: "Lost Time Injury", value: 0 },
          { label: "Restricted Work", value: 0 },
          { label: "Medical Treatment", value: 0 },
          { label: "First Aid Injury", value: 0 },
          { label: "Property Damage", value: 1 },
          { label: "Kebakaran", value: 0 },
          { label: "Tumpahan B3", value: 0 },
          { label: "Kecelakaan Kendaraan", value: 4 },
          { label: "PAK & KAPTK", value: 0 },
        ],
      },
    },
    incidents: {
      blurMedicalPhotos: true,
      cases: [],
      trendMonths: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep"],
      injuryTrends: {
        mti: [0, 1, 0, 0, 1, 0, 1, 0, 0],
        lti: [0, 0, 0, 0, 0, 0, 0, 0, 0],
        fai: [0, 0, 0, 0, 0, 0, 0, 0, 0],
        pd: [1, 0, 1, 0, 0, 1, 0, 0, 1],
        summaryNotes: [
          {
            title: "Zero MTI September",
            desc: "Tidak terdapat kasus Medical Treatment Injury pada bulan September 2026.",
          },
          {
            title: "Property Damage",
            desc: "Terdapat 1 kasus kerusakan properti ringan di area operasional.",
          },
          {
            title: "LTI & Fatality",
            desc: "Nihil (0) sepanjang Januari–September 2026.",
          },
          {
            title: "First Aid Injury",
            desc: "Nihil (0) sepanjang tahun berjalan.",
          },
        ],
      },
      trafficTrends: {
        luarArea: [2, 3, 2, 4, 3, 5, 7, 4, 4],
        dalamArea: [0, 0, 1, 0, 0, 0, 0, 0, 0],
        note: "Kecelakaan lalu lintas di luar area tercatat 4 kejadian pada September 2026.",
      },
    },
    safetyProgram: {
      safetyOfficerActivities: [
        { name: "Pelaksanaan Safety Briefing", actual: 68, target: 84 },
        { name: "Temuan Unsafe Condition", actual: 220, target: 252 },
        { name: "Pelaporan Near Miss", actual: 36, target: 42 },
        { name: "Observasi Keselamatan", actual: 390, target: 420 },
        { name: "Inspeksi Peralatan Kerja", actual: 42, target: 40 },
      ],
      supervisorActivities: [
        {
          name: "Safety Briefing Pengawas",
          actual: 82,
          target: 132,
          pctText: "62%",
          status: "Belum Tercapai",
        },
        {
          name: "Laporan Near Miss / UC Pengawas",
          actual: 12,
          target: 66,
          pctText: "18,18%",
          status: "Belum Tercapai",
        },
      ],
      supervisorNote:
        "Perlu peningkatan keaktifan pengawas dalam pelaporan Near Miss & Unsafe Condition.",
      supervisorDocs: [
        {
          id: "supdoc-s1",
          title: "Safety Briefing Pengawas September",
          caption: "Pengarahan rutin pengawas sebelum shift dimulai",
          photo: "",
        },
      ],
      docs: [
        {
          id: "sdoc-s1",
          title: "Safety Briefing Area Pabrik",
          caption: "Pengarahan keselamatan sebelum pekerjaan rutin",
          photo: "",
        },
      ],
    },
    healthProgram: {
      totalManpower: "3.780",
      findings: [
        { label: "Hiperurisemia I & II", count: 790, sub: "Asam urat tinggi" },
        { label: "Hipertensi II & High Hipertensi", count: 285, sub: "Tekanan darah tinggi" },
        { label: "Hiperglikemia I, II & High", count: 150, sub: "Gula darah tinggi" },
        { label: "Hipercholesterolemia II", count: 62, sub: "Kolesterol tinggi" },
      ],
      referenceRanges: [
        {
          param: "Uric Acid (Asam Urat)",
          normal: "3,5 – 7,0 mg/dL",
          warning: "Hipo: 2,0–3,4 mg/dL",
          danger: "Hiperurisemia I: 7,1–9,8 | II: 9,9–14",
        },
        {
          param: "Cholesterol Total",
          normal: "40 – 200 mg/dL",
          warning: "Batas Atas: 201 – 260 mg/dL",
          danger: "Hipercholesterolemia I & II: > 260 mg/dL",
        },
        {
          param: "Blood Pressure (Tensi)",
          normal: "95–129 / 41–80 mmHg",
          warning: "Pre: 130–139 | Hipotensi: ≤94/40",
          danger: "Hipertensi I: 140–159 | II: 160–179 | High: ≥180",
        },
        {
          param: "Blood Glucose (Gula Darah)",
          normal: "71 – 140 mg/dL",
          warning: "Pre: 141–199 | Hipoglikemia: 60–70",
          danger: "Hiperglikemia I: 200–380 | II: 381–499 | High: ≥500",
        },
      ],
      dcuBeforeWork: {
        totalCheck: 185,
        fitToWork: 135,
        fitWithNote: 50,
        causes: [
          { name: "Tekanan darah tinggi", count: 38 },
          { name: "Hypercholesterolemia", count: 24 },
          { name: "Hyperglikemia", count: 5 },
          { name: "Hyperurisemia", count: 5 },
        ],
      },
      fatigue: {
        sampleScreening: "51.400",
        highRiskCount: 48,
        fatigueConfirmed: 0,
        followUps: [
          { name: "Cek Tekanan Darah", count: "18 pekerja" },
          { name: "Cek Romberg Test", count: "18 pekerja" },
          { name: "Cek Alcohol Test", count: "18 pekerja" },
        ],
      },
      fitToWorkTrend: {
        months: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep"],
        fit: [145, 160, 152, 180, 165, 140, 138, 125, 110],
        fitNote: [210, 240, 295, 405, 310, 275, 250, 230, 215],
        highlightNote: "September 2026: 110 Fit To Work & 215 Fit With Note.",
      },
      docs: [
        {
          id: "hdoc-s1",
          title: "DCU Bersama Dokter Perusahaan",
          caption: "Monitoring berkala kesehatan pekerja",
          photo: "",
        },
      ],
      extraDocs: [
        {
          id: "hxdoc-s1",
          title: "Inspeksi Kotak P3K",
          caption: "Pengecekan kelengkapan isi kotak P3K",
          photo: "",
        },
      ],
      campaigns: [
        {
          title: "Bahaya Listrik — Cara Kerja Aman Pekerjaan Listrik",
          ref: "Permenaker No. 12 Tahun 2015",
          points:
            "Matikan aliran listrik, terapkan LOTO, tes tegangan & gunakan APD listrik.",
        },
      ],
    },
    support: {
      rewards: [
        {
          id: "rew-s1",
          worker: "Tim Housekeeping Area IA",
          unit: "Pelayanan Umum",
          reason: "Konsistensi menjaga kebersihan jalur evakuasi & area kerja.",
          photo: "",
        },
      ],
      punishments: "Nihil",
      hotIssues: [
        {
          id: "hi-s1",
          severity: "TINGGI",
          title: "Monitoring Hipertensi Pekerja Shift",
          desc: "Pekerja dengan tekanan darah tinggi diarahkan untuk kontrol rutin ke Faskes I sebelum bekerja.",
          photo: "",
        },
      ],
      hotIssueDocs: [],
    },
  },
};
