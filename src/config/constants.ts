export const GROWTH_STANDARDS = {
  PERMENKES_THRESHOLDS: {
    BB_U: {
      SEVERELY_UNDERWEIGHT: -3,
      UNDERWEIGHT: -2,
      NORMAL_MAX: 1,
    },
    TB_U: {
      SEVERELY_STUNTED: -3,
      STUNTED: -2,
      NORMAL_MAX: 3,
    },
    BB_TB: {
      SEVERELY_WASTED: -3,
      WASTED: -2,
      NORMAL_MAX: 1,
      POSSIBLE_OVERWEIGHT_MAX: 2,
      OVERWEIGHT_MAX: 3,
    },
    IMT_U: {
      SEVERELY_WASTED: -3,
      WASTED: -2,
      NORMAL_MAX: 1,
      POSSIBLE_OVERWEIGHT_MAX: 2,
      OVERWEIGHT_MAX: 3,
    },
  },
};

// ============================================================
// GROWTH CLASSIFICATIONS
// ============================================================

export const GROWTH_CLASSIFICATIONS = {
  BB_U: {
    SEVERELY_UNDERWEIGHT: 'Berat Badan Sangat Kurang',
    UNDERWEIGHT:          'Berat Badan Kurang',
    NORMAL:               'Berat Badan Normal',
    RISK_OVERWEIGHT:      'Berisiko Berat Badan Lebih',
  },
  TB_U: {
    SEVERELY_STUNTED: 'Sangat Pendek',
    STUNTED:          'Pendek',
    NORMAL:           'Normal',
    TALL:             'Tinggi',
  },
  BB_TB: {
    SEVERELY_WASTED:     'Gizi Buruk',
    WASTED:              'Gizi Kurang',
    NORMAL:              'Gizi Baik',
    POSSIBLE_OVERWEIGHT: 'Berisiko Gizi Lebih',
    OVERWEIGHT:          'Gizi Lebih',
    OBESE:               'Obesitas',
  },
  IMT_U: {
    SEVERELY_WASTED:     'Gizi Buruk',
    WASTED:              'Gizi Kurang',
    NORMAL:              'Gizi Baik',
    POSSIBLE_OVERWEIGHT: 'Berisiko Gizi Lebih',
    OVERWEIGHT:          'Gizi Lebih',
    OBESE:               'Obesitas',
  },
  OVERALL: {
    HIGH_RISK:        'Berisiko Tinggi',
    OVERWEIGHT_RISK:  'Berisiko Lebih/Obesitas',
    MEDIUM_RISK:      'Berisiko Sedang',
    GOOD:             'Status Gizi Baik',
    NEEDS_MONITORING: 'Perlu Pemantauan',
  },
};

// ============================================================
// HELPER: kelompok usia & kebutuhan gizi harian (AKG 2019)
// Referensi: Permenkes No. 28 Tahun 2019
// ============================================================

type AgeGroup = '0-5' | '6-8' | '9-11' | '12-23' | '24-60';

function getAgeGroup(ageMonths: number): AgeGroup {
  if (ageMonths <= 5)  return '0-5';
  if (ageMonths <= 8)  return '6-8';
  if (ageMonths <= 11) return '9-11';
  if (ageMonths <= 23) return '12-23';
  return '24-60';
}

const NUTRIENT_NEEDS: Record<AgeGroup, {
  energyKcal: number; proteinG: number; ironMg: number;
  zincMg: number; calciumMg: number;
}> = {
  '0-5':   { energyKcal: 550,  proteinG: 9,  ironMg: 0.3, zincMg: 1.1, calciumMg: 200  },
  '6-8':   { energyKcal: 725,  proteinG: 15, ironMg: 11,  zincMg: 2.5, calciumMg: 270  },
  '9-11':  { energyKcal: 800,  proteinG: 18, ironMg: 11,  zincMg: 2.5, calciumMg: 270  },
  '12-23': { energyKcal: 1000, proteinG: 20, ironMg: 7,   zincMg: 3,   calciumMg: 500  },
  '24-60': { energyKcal: 1350, proteinG: 25, ironMg: 10,  zincMg: 4,   calciumMg: 1000 },
};

// ============================================================
// GUARD: sanitasi ageMonths sebelum dipakai
// Mencegah bug saat controller lupa kirim ageMonths atau
// mengirim nilai undefined/NaN sehingga getAgeGroup() salah
// mengembalikan '24-60' untuk semua usia.
// ============================================================

function sanitizeAgeMonths(ageMonths: unknown): number {
  const n = Number(ageMonths);
  if (!isFinite(n) || n < 0) return 0;
  if (n > 60) return 60;
  return n;
}

// ============================================================
// HELPER: rekomendasi susu formula sebagai item TERPISAH
//
// Selalu kembalikan sebagai string tunggal yang berdiri sendiri
// agar di UI tampil sebagai butir rekomendasi tersendiri —
// bukan disambung ke kalimat lain.
//
// ASI tetap pilihan utama. Teks ini hanya muncul sebagai
// alternatif apabila ASI benar-benar tidak tersedia.
// Referensi: IDAI (2022); WHO (2011); Kemenkes RI (2020)
// ============================================================

function formulaRecommendation(ageMonths: number): string {
  if (ageMonths <= 5) {
    return (
      `Alternatif jika ASI tidak tersedia: gunakan susu formula bayi standar (Infant Formula Starter) ` +
      `seperti Bebelac 1, Lactogen 1, SGM Bblac 1, Enfamil Premium, atau Morinaga Chil Mil. ` +
      `Takaran: 1 takar sesuai kemasan per 30 ml air matang hangat — JANGAN diencerkan atau ` +
      `dikentalkkan sendiri. ` +
      `⚠ Riwayat alergi protein susu sapi dalam keluarga → konsultasi dokter untuk formula ` +
      `terhidrolisis parsial (pHF) atau penuh (eHF: Nutramigen, Pregestimil, Bebilon Pepti). ` +
      `⚠ Formula berbasis kedelai (Isomil, SGM Soya) TIDAK dianjurkan untuk usia < 6 bulan.`
    );
  }
  if (ageMonths <= 11) {
    return (
      `Alternatif jika ASI tidak tersedia atau tidak mencukupi: gunakan susu formula lanjutan ` +
      `tahap 2 (Follow-on Formula) seperti Bebelac 2, Lactogen 2, SGM 2, atau Enfamil Follow-on, ` +
      `sekitar 500–700 ml/hari — dikombinasikan dengan MPASI, bukan menggantikannya. ` +
      `⚠ Diare setelah minum susu (intoleransi laktosa) → formula bebas laktosa: ` +
      `Bebelac FL, SGM FL, atau Enfamil Lactofree. ` +
      `⚠ Alergi protein susu sapi yang dikonfirmasi dokter → formula eHF ` +
      `(Nutramigen, Pregestimil) atau formula kedelai (Isomil, SGM Soya) ` +
      `atas rekomendasi dokter.`
    );
  }
  if (ageMonths <= 23) {
    return (
      `Alternatif jika ASI tidak tersedia: gunakan susu formula pertumbuhan tahap 3 ` +
      `(Growing-up Milk) seperti Bebelac 3, Lactogen 3, SGM 3, atau Enfagrow, ` +
      `sekitar 400–600 ml/hari (2–3 gelas). ` +
      `Mulai usia 12 bulan, susu sapi murni full-fat pasteurisasi juga boleh diberikan ` +
      `maksimal 500 ml/hari. ` +
      `⚠ Susu rendah lemak atau skim TIDAK dianjurkan untuk anak < 2 tahun — lemak ` +
      `penting untuk perkembangan otak. ` +
      `⚠ Alergi susu sapi → susu kedelai fortifikasi kalsium (Isomil, SGM Soya) ` +
      `atau susu oat/almond fortifikasi atas saran dokter.`
    );
  }
  // 24–60 bulan
  return (
    `Catatan susu untuk usia ini: makanan bergizi beragam lebih penting dari susu. ` +
    `Jika diberikan, pilih susu pertumbuhan tahap 4 (Bebelac 4, SGM 4, Lactogen 4, Friso 4) ` +
    `atau susu sapi murni 1–2 gelas (250–500 ml)/hari. ` +
    `Batasi di bawah 500 ml/hari agar nafsu makan tidak berkurang. ` +
    `⚠ Alergi susu sapi → susu kedelai fortifikasi kalsium atau susu beras fortifikasi. ` +
    `⚠ Intoleransi laktosa → susu bebas laktosa atau susu nabati fortifikasi kalsium.`
  );
}

// ============================================================
// buildDetailedRecommendations()
//
// Setiap elemen array = satu butir rekomendasi di UI.
// formulaRecommendation() selalu menjadi item TERPISAH
// agar tidak campur dengan topik lain dalam satu paragraf.
// ============================================================

export function buildDetailedRecommendations(
  key: string,
  ageMonths: unknown,
  gender: 'male' | 'female',
): string[] {
  const safeAge = sanitizeAgeMonths(ageMonths);
  const age = getAgeGroup(safeAge);
  const n   = NUTRIENT_NEEDS[age];
  const g   = gender === 'male' ? 'putra' : 'putri';

  switch (key) {

    // ──────────────────────────────────────────────────────
    case 'SEVERELY_UNDERWEIGHT':
      return [
        // 1. Peringatan darurat — selalu muncul di semua usia
        `Segera bawa anak ${g} ke puskesmas atau dokter anak dalam 1×24 jam — berat badan sangat kurang (z-score < −3) adalah kondisi darurat gizi yang memerlukan evaluasi medis untuk menyingkirkan penyakit penyerta (infeksi berulang, TBC anak, atau kelainan metabolik).`,

        // 2. Panduan makan utama sesuai usia
        age === '0-5'
          ? `Pastikan ASI eksklusif diberikan on-demand 8–12× per hari. Jika berat badan tidak naik setelah perbaikan teknik menyusu (posisi & perlekatan), segera konsultasi ke konselor laktasi atau dokter.`
          : `Kebutuhan energi anak usia ${safeAge} bulan minimal ${n.energyKcal} kkal/hari dan ${n.proteinG} g protein/hari. Pada kondisi ini kebutuhan meningkat 50–100%. Berikan makanan 5–6× sehari dalam porsi kecil; jangan menambah porsi terlalu cepat (hindari refeeding syndrome).`,

        // 3. Dukungan nutrisi ibu (usia 0-5) atau protein hewani (usia > 5)
        age === '0-5'
          ? `Ibu menyusui perlu tambahan 500 kkal dan 25 g protein per hari. Konsumsi telur, ikan, daging, tempe, tahu setiap hari — kualitas ASI sangat dipengaruhi asupan ibu.`
          : `Berikan protein hewani setiap hari tanpa terkecuali: hati ayam 25 g, atau telur 1 butir, atau ikan 40 g. Kombinasikan dengan tempe/tahu. ⚠ Alergi telur → tahu/tempe/ikan. Alergi ikan → hati ayam atau daging sapi.`,

        // 4. Fortifikasi kalori (usia > 5)
        age !== '0-5'
          ? `Tingkatkan densitas kalori tanpa menambah volume: tambahkan 1 sdt minyak kelapa atau zaitun (+40 kkal) ke setiap sajian utama, dan 1 sdm santan kental (+50 kkal) ke bubur atau sup. ⚠ Alergi santan → gunakan ½ buah alpukat (+80 kkal).`
          : ``,

        // 5. Suplemen (usia > 5)
        age !== '0-5'
          ? `Suplemen zat besi (3–4 mg/kg/hari), zinc (2 mg/kg/hari maks. 20 mg), dan vitamin A sesuai usia hanya boleh diberikan atas resep dokter. Jangan berikan suplemen besi dan zinc bersamaan — selang minimal 2 jam.`
          : ``,

        // 6. Alternatif susu formula (semua usia) — item terpisah
        formulaRecommendation(safeAge),

        // 7. Target pemantauan berat badan
        `Timbang berat badan setiap minggu. Target kenaikan: usia 0–3 bln = 150–200 g/minggu; 3–6 bln = 100–150 g/minggu; 6–12 bln = 50–100 g/minggu; 1–5 thn = 125–170 g/bulan. Catat di KMS dan laporkan ke petugas gizi.`,
      ].filter(Boolean);

    // ──────────────────────────────────────────────────────
    case 'UNDERWEIGHT':
      return [
        // 1. Panduan makan utama sesuai usia
        age === '0-5'
          ? `Pastikan ASI eksklusif on-demand 8–12× per hari. Periksa perlekatan menyusu — perlekatan tidak tepat adalah penyebab utama bayi kurang mendapat ASI. Tanda ASI cukup: minimal 6 popok basah per hari.`
          : `Anak ${g} usia ${safeAge} bulan membutuhkan ${n.energyKcal} kkal/hari dan ${n.proteinG} g protein/hari. Untuk mengejar pertumbuhan, tambahkan 10–20% dari kebutuhan ini. Bagi menjadi 5–6 kali makan kecil agar lambung tidak terbebani.`,

        // 2. Dukungan nutrisi ibu (usia 0-5) atau protein hewani (usia > 5)
        age === '0-5'
          ? `Ibu menyusui perlu tambahan 500 kkal dan 25 g protein per hari. Konsumsi ikan, telur, daging, tempe, tahu setiap hari untuk mendukung kualitas ASI.`
          : `Berikan protein hewani setiap hari: 1 butir telur (6 g protein), 30–50 g ikan tanpa tulang, atau 30–40 g daging ayam/sapi. Kombinasikan dengan tempe 50 g atau tahu 100 g. ⚠ Alergi telur → tempe/tahu/ikan. Alergi ikan → hati ayam atau daging sapi.`,

        // 3. Fortifikasi kalori (usia > 5)
        age !== '0-5'
          ? `Fortifikasi makanan anak: tambahkan 1 sdt minyak kelapa/zaitun (+40 kkal) atau ½ buah alpukat ke setiap sajian. Gunakan santan dalam sayur atau bubur. ⚠ Alergi kacang-kacangan → gunakan minyak wijen atau minyak zaitun.`
          : ``,

        // 4. Zat besi (usia > 5)
        age !== '0-5'
          ? `Berikan makanan kaya zat besi setiap hari (kebutuhan ${n.ironMg} mg/hari): hati ayam, daging merah, bayam, atau kacang merah. Selalu dampingi dengan sumber vitamin C (jeruk, tomat, paprika) di sajian yang sama — penyerapan besi meningkat 2–3×. Hindari teh dalam 1 jam setelah makan.`
          : ``,

        // 5. Alternatif susu formula — item terpisah
        formulaRecommendation(safeAge),

        // 6. Pantau berat badan
        `Timbang berat badan setiap 2 minggu. Kunjungi posyandu atau puskesmas jika berat badan tidak naik dalam 1 bulan berturut-turut.`,
      ].filter(Boolean);

    // ──────────────────────────────────────────────────────
    case 'SEVERELY_STUNTED':
      return [
        // 1. Rujukan segera
        `Segera rujuk ke dokter spesialis anak. Sangat pendek (TB/U z-score < −3) memerlukan evaluasi penyebab: infeksi kronis (TBC anak), hipotiroid, kelainan genetik, atau kekurangan gizi jangka panjang. Mungkin diperlukan pemeriksaan laboratorium (Hb, albumin, TSH).`,

        // 2. Panduan makan utama sesuai usia
        age === '0-5'
          ? `Lanjutkan ASI eksklusif. ASI mengandung faktor pertumbuhan (IGF-1, EGF) yang mendukung pertumbuhan linier. Pastikan teknik menyusu benar dan frekuensi cukup.`
          : `Prioritaskan protein hewani setiap hari: ikan laut (kembung, tongkol) 3–4×/minggu untuk EPA/DHA; daging merah 2–3×/minggu sebagai sumber zinc terbaik (kebutuhan ${n.zincMg} mg/hari). ⚠ Alergi ikan laut → ikan air tawar (lele, nila, gurame). Alergi daging sapi → ayam kampung.`,

        // 3. Mineral kunci untuk pertumbuhan linier (usia > 5)
        age !== '0-5'
          ? `Zinc adalah nutrisi kunci pencegah stunting: hati ayam, daging merah, biji labu, tempe. Kebutuhan kalsium ${n.calciumMg} mg/hari dari susu/yogurt, ikan teri, tahu keras, brokoli. Paparan sinar matahari pagi 15–20 menit (pukul 07.00–09.00) untuk sintesis vitamin D.`
          : ``,

        // 4. Pola makan terstruktur (usia > 5)
        age !== '0-5'
          ? `Berikan 3 makan utama + 2 snack bergizi per hari. Setiap sajian harus mengandung: (1) karbohidrat kompleks, (2) protein hewani, (3) sayuran berwarna, (4) lemak sehat. Hindari camilan kemasan yang mengenyangkan tanpa nilai gizi.`
          : ``,

        // 5. Alternatif susu formula — item terpisah
        formulaRecommendation(safeAge),

        // 6. Sanitasi
        `Sanitasi wajib diperhatikan: cuci tangan pakai sabun sebelum makan dan menyiapkan makanan, gunakan air matang, pastikan jamban sehat di rumah. Infeksi berulang akibat sanitasi buruk menyumbang 30–40% kasus stunting.`,

        // 7. Stimulasi tumbuh kembang
        `Lakukan stimulasi tumbuh kembang minimal 30 menit per hari: bermain bersama, bercerita, bernyanyi. Konsultasikan ke dokter jika ada keterlambatan bicara atau motorik.`,

        // 8. Target tinggi badan
        `Ukur tinggi badan setiap bulan. Target: usia 6–12 bln = 1,5 cm/bulan; 1–2 thn = 1 cm/bulan; 2–3 thn = 0,67 cm/bulan. Gunakan infantometer (berbaring) untuk anak < 2 tahun, stadiometer (berdiri) untuk ≥ 2 tahun.`,
      ].filter(Boolean);

    // ──────────────────────────────────────────────────────
    case 'STUNTED':
      return [
        // 1. Konsultasi
        `Konsultasikan ke dokter atau bidan untuk evaluasi pola makan dan riwayat penyakit. Periksa apakah anak ${g} sering mengalami diare atau infeksi saluran pernapasan berulang yang menghambat pertumbuhan.`,

        // 2. Panduan makan utama sesuai usia
        age === '0-5'
          ? `Pastikan ASI eksklusif diberikan dengan teknik yang benar. Konsultasi ke konselor laktasi jika produksi ASI terasa kurang.`
          : `Berikan protein hewani setiap hari: ikan 3–4×/minggu, daging/ayam 2–3×/minggu, telur setiap hari. Kebutuhan zinc ${n.zincMg} mg/hari dari hati ayam, daging merah, biji labu, tempe. ⚠ Alergi ikan → ikan air tawar atau hati ayam. Alergi telur → tahu/tempe/daging.`,

        // 3. Kalsium — sumber disesuaikan usia
        // Usia 6-11 bln: kalsium dari ASI/formula + MPASI, bukan dari susu gelas
        // Usia 12+ bln: baru boleh susu sapi / yogurt dalam jumlah gelas
        age === '6-8' || age === '9-11'
          ? `Pastikan kalsium ${n.calciumMg} mg/hari terpenuhi melalui ASI/formula + MPASI: ikan teri, tahu keras, brokoli, dan bayam. Kalsium dari sumber ini sudah cukup tanpa perlu tambahan susu terpisah di usia ini.`
          : age !== '0-5'
          ? `Pastikan kalsium ${n.calciumMg} mg/hari terpenuhi: susu/yogurt 2–3 gelas per hari, ikan teri, tahu keras, brokoli. ⚠ Intoleransi laktosa → susu bebas laktosa atau susu kedelai fortifikasi kalsium.`
          : ``,

        // 4. Alternatif susu formula — item terpisah
        formulaRecommendation(safeAge),

        // 5. Sanitasi
        `Cuci tangan pakai sabun sebelum makan dan menyiapkan makanan. Gunakan air matang untuk MPASI. Pastikan jamban sehat di rumah untuk mencegah infeksi berulang.`,

        // 6. Pantau tinggi badan
        `Pantau tinggi badan setiap bulan di posyandu dengan alat yang tepat. Laporkan ke petugas gizi jika tinggi badan tidak bertambah dalam 2 bulan berturut-turut.`,
      ].filter(Boolean);

    // ──────────────────────────────────────────────────────
    case 'POSSIBLE_OVERWEIGHT':
      return [
        // 1. Evaluasi pola makan/pemberian susu
        age === '0-5'
          ? `Bayi 0–5 bulan: evaluasi cara pemberian susu. ASI on-demand tidak menyebabkan obesitas — hargai sinyal kenyang bayi (berpaling, menutup mulut, mendorong botol). Jika menggunakan formula, pastikan takaran sesuai anjuran kemasan — jangan ditambah atau dikurangi.`
          : `Evaluasi pola makan anak ${g}: identifikasi apakah ada konsumsi minuman bergula (teh manis, jus kemasan, sirup), gorengan, atau camilan kemasan yang frekuensinya tinggi. Targetkan mengganti 1 camilan tidak sehat per hari dengan buah segar atau sayuran.`,

        // 2. Jadwal makan terstruktur (usia > 5)
        age !== '0-5'
          ? `Terapkan jadwal makan terstruktur: 3 makan utama + maksimal 2 snack sehat per hari. Hindari makan sambil menonton TV atau gadget — kebiasaan ini meningkatkan asupan tanpa disadari hingga 20–30%.`
          : ``,

        // 3. Aktivitas fisik sesuai usia
        (() => {
          if (safeAge <= 5)  return `Tummy time terawasi 3–5× per hari. Tidak ada screen time untuk usia ini.`;
          if (safeAge <= 11) return `Dorong bayi bergerak aktif minimal 30 menit per hari. Hindari membatasi gerakan di bouncer/kursi bayi lebih dari 1 jam berturut-turut.`;
          if (safeAge <= 23) return `Batasi screen time: usia < 18 bulan = nol; 18–24 bulan = maks. 1 jam/hari. Perbanyak bermain aktif di luar ruangan.`;
          return `Batasi screen time maks. 1 jam/hari. Minimal 3 jam aktivitas fisik per hari, termasuk bermain aktif di luar ruangan.`;
        })(),

        // 4. Pantau berat badan
        `Pantau berat badan dan IMT setiap bulan. Konsultasi ke posyandu atau bidan jika tren berat badan terus meningkat.`,
      ].filter(Boolean);

    // ──────────────────────────────────────────────────────
    case 'OVERWEIGHT':
      return [
        // 1. Evaluasi pola makan
        age === '0-5'
          ? `Bayi 0–5 bulan: evaluasi cara pemberian susu bersama dokter. ASI on-demand tidak menyebabkan obesitas — hargai sinyal kenyang bayi. Jika menggunakan formula, pastikan takaran sesuai anjuran kemasan, jangan diencerkan atau dikentalkkan sendiri.`
          : `Konsultasi ke ahli gizi untuk evaluasi pola makan. Identifikasi sumber kalori berlebih: minuman bergula, gorengan, makanan ultra-processed (nugget, sosis, keripik, biskuit kemasan). Gula bebas yang dianjurkan WHO < 10% total energi, setara < 25 g/hari untuk usia ini.`,

        // 2. Prinsip Isi Piringku (usia > 5)
        age !== '0-5'
          ? `Terapkan prinsip Isi Piringku setiap makan: ½ piring sayur + buah, ¼ piring protein tanpa lemak (ikan, ayam tanpa kulit, tahu, tempe), ¼ piring karbohidrat kompleks (nasi merah, ubi, jagung). Metode masak yang dianjurkan: kukus, rebus, pepes, panggang — hindari menggoreng.`
          : ``,

        // 3. Aktivitas fisik sesuai usia
        (() => {
          if (safeAge <= 11) return `Dorong bayi bergerak aktif: tummy time, merangkak, berdiri berpegangan. Hindari membatasi gerakan di bouncer/kursi bayi lebih dari 1 jam.`;
          if (safeAge <= 23) return `Minimal 3 jam aktivitas fisik ringan-sedang per hari: berjalan, berlari, bermain bola, berenang. Batasi screen time maks. 1 jam/hari.`;
          return `Minimal 1 jam per hari aktivitas aerobik sedang-tinggi: berlari, lompat, berenang, bersepeda roda tiga. Batasi screen time maks. 1 jam/hari dan jangan makan sambil menonton.`;
        })(),

        // 4. Pantau berat badan
        `Pantau berat badan dan IMT setiap bulan. Pada anak yang masih tumbuh, tujuannya adalah mempertahankan berat badan — bukan menurunkan — sambil tinggi badan terus berkembang.`,
      ].filter(Boolean);

    // ──────────────────────────────────────────────────────
    case 'OBESE':
      return [
        // 1. Rujukan segera
        `Segera konsultasi ke dokter spesialis anak untuk menyingkirkan penyebab sekunder (hipotiroid, sindrom Cushing) dan menilai penyakit penyerta (resistensi insulin, dislipidemia, sleep apnea). Tujuan utama pada anak yang masih tumbuh: pertahankan berat badan — bukan turunkan — sambil tinggi badan terus bertambah.`,

        // 2. Kurangi makanan bermasalah
        age === '0-5'
          ? `Bayi 0–5 bulan: evaluasi cara pemberian makan bersama dokter. ASI eksklusif on-demand masih dianjurkan. Jika formula, pastikan takaran tidak melebihi anjuran kemasan.`
          : `Kurangi drastis: minuman bergula (teh manis, jus kemasan, sirup), gorengan, makanan ultra-processed (nugget, sosis, keripik, biskuit, es krim kemasan). Gula bebas WHO < 5% total energi — setara < ${Math.round(n.energyKcal * 0.05 / 4)} g gula tambahan per hari untuk usia ${safeAge} bulan.`,

        // 3. Program makan terstruktur (usia > 5)
        age !== '0-5'
          ? `Program makan terstruktur bersama ahli gizi. Prinsip Isi Piringku: ½ piring sayur + buah, ¼ protein tanpa lemak, ¼ karbohidrat kompleks. Terapkan Responsive Feeding: jangan paksa anak menghabiskan makanan — hargai sinyal kenyang alami. Makan selalu di meja makan, tanpa gadget atau TV.`
          : ``,

        // 4. Aktivitas fisik sesuai usia
        (() => {
          if (safeAge <= 11) return `Maksimalkan aktivitas aktif: tummy time, merangkak, berdiri berpegangan. Tidak ada screen time untuk usia ini.`;
          if (safeAge <= 23) return `Minimal 3 jam aktivitas fisik per hari. Screen time: nol (< 18 bln) atau maks. 1 jam (18–24 bln). Perbanyak bermain aktif di luar ruangan.`;
          return `Minimal 60 menit per hari aktivitas aerobik sedang-tinggi (berlari, berenang, bersepeda roda tiga). Batasi screen time < 1 jam/hari. Tidak boleh makan sambil menonton.`;
        })(),

        // 5. Libatkan keluarga
        `Libatkan seluruh keluarga dalam perubahan pola makan dan gaya hidup — jangan hanya membatasi anak seorang diri tanpa perubahan kebiasaan keluarga secara keseluruhan.`,

        // 6. Pantau rutin
        `Pantau berat badan dan IMT setiap bulan bersama dokter.`,
      ].filter(Boolean);

    // ──────────────────────────────────────────────────────
    case 'NORMAL':
    default:
      return [
        // 1. Panduan makan utama sesuai usia
        age === '0-5'
          ? `Pertahankan ASI eksklusif on-demand 8–12× per hari. ASI mengandung semua nutrisi yang dibutuhkan bayi 0–6 bulan. Hindari pemberian air, teh, atau makanan lain sebelum usia 6 bulan.`
          : age === '6-8'
          ? `Lanjutkan ASI dan mulai MPASI tepat usia 6 bulan (180 hari). Mulai 2–3× makan per hari, porsi 2–3 sendok makan, tekstur puree halus. Perkenalkan 1 bahan baru setiap 3–5 hari untuk deteksi alergi. Mulai sumber besi (hati ayam, daging) dari minggu pertama MPASI.`
          : age === '9-11'
          ? `Berikan 3–4× makan utama + 1–2× camilan sehat per hari, porsi ½ mangkuk (125–175 ml), tekstur cincang kasar atau finger food lembut. Wajib ada sumber zat besi setiap hari (kebutuhan ${n.ironMg} mg/hari): hati ayam, daging merah, atau ikan — selalu dampingi dengan sumber vitamin C.`
          : age === '12-23'
          ? `Makan 3× utama + 2× snack sehat per hari, porsi ¾ mangkuk. Lanjutkan ASI hingga ≥ 2 tahun.`
          : `Pertahankan pola makan Isi Piringku: ½ piring sayur + buah, ¼ protein, ¼ karbohidrat kompleks. Makan 3× utama + 2× snack bergizi. Kebutuhan energi ${n.energyKcal} kkal/hari dan protein ${n.proteinG} g/hari.`,

        // 2. Protein hewani (usia > 5)
        age !== '0-5'
          ? `Berikan sumber protein hewani setiap hari: ikan, telur, daging, atau ayam — lengkapi dengan tempe/tahu. ⚠ Alergi telur → tahu/tempe/ikan. Alergi ikan laut → ikan air tawar (lele, nila). Alergi susu sapi → susu kedelai fortifikasi kalsium.`
          : ``,

        // 3. Alternatif susu formula — item terpisah
        formulaRecommendation(safeAge),

        // 4. Aktivitas fisik sesuai usia
        (() => {
          if (safeAge <= 5)  return `Aktivitas: tummy time terawasi 3–5× per hari, mulai 1–2 menit dan tingkatkan bertahap. Pijat bayi 15 menit per hari. Tidak ada screen time.`;
          if (safeAge <= 11) return `Dorong bayi bergerak aktif minimal 30 menit per hari dalam berbagai posisi: tengkurap, duduk, merangkak. Hindari membatasi gerakan lebih dari 1 jam berturut-turut. Tidak ada screen time.`;
          if (safeAge <= 23) return `Minimal 3 jam aktivitas fisik ringan-sedang per hari. Screen time maks. 1 jam/hari (usia 18–24 bln). Perbanyak bermain aktif di luar ruangan.`;
          return `Minimal 3 jam aktivitas fisik per hari, termasuk 1 jam intensitas sedang-tinggi (berlari, lompat, berenang). Tidur malam 10–13 jam. Screen time maks. 1 jam/hari.`;
        })(),

        // 5. Jadwal posyandu & imunisasi sesuai usia
        (() => {
          if (safeAge <= 5)  return `Kunjungi posyandu setiap bulan. Lengkapi imunisasi: HBV (lahir), BCG+Polio 1 (1 bln), DPT-HBV-Hib 1+Polio 2 (2 bln), DPT-HBV-Hib 2+Polio 3 (3 bln), DPT-HBV-Hib 3+Polio 4+IPV (4 bln).`;
          if (safeAge <= 11) return `Kunjungi posyandu setiap bulan. Pastikan imunisasi MR diberikan pada usia 9 bulan. Lakukan skrining perkembangan (KPSP) setiap 3 bulan.`;
          if (safeAge <= 23) return `Kunjungi posyandu setiap bulan. Imunisasi booster DPT-HBV-Hib, Polio, dan MR ke-2 pada usia 18 bulan. Periksa gigi pertama saat gigi pertama tumbuh.`;
          return `Kunjungi posyandu atau dokter anak setiap 3 bulan. KPSP setiap 3–6 bulan. Suplemen vitamin A kapsul merah setiap Februari dan Agustus di posyandu.`;
        })(),

        // 6. Sanitasi
        `Cuci tangan pakai sabun 20 detik sebelum menyiapkan makanan dan menyuapi anak. Gunakan air matang untuk MPASI. Simpan makanan matang di lemari es jika tidak langsung dikonsumsi.`,
      ].filter(Boolean);
  }
}

// ============================================================
// RECOMMENDATIONS — DEPRECATED
// @deprecated Gunakan buildDetailedRecommendations(key, ageMonths, gender)
// langsung dengan data anak yang aktif. Objek ini statis dan
// selalu menggunakan usia 12 bulan / laki-laki.
// ============================================================

export const RECOMMENDATIONS: Record<string, string[]> = {
  SEVERELY_UNDERWEIGHT: buildDetailedRecommendations('SEVERELY_UNDERWEIGHT', 12, 'male'),
  UNDERWEIGHT:          buildDetailedRecommendations('UNDERWEIGHT',          12, 'male'),
  NORMAL:               buildDetailedRecommendations('NORMAL',               12, 'male'),
  SEVERELY_STUNTED:     buildDetailedRecommendations('SEVERELY_STUNTED',     12, 'male'),
  STUNTED:              buildDetailedRecommendations('STUNTED',              12, 'male'),
  POSSIBLE_OVERWEIGHT:  buildDetailedRecommendations('POSSIBLE_OVERWEIGHT',  12, 'male'),
  OVERWEIGHT:           buildDetailedRecommendations('OVERWEIGHT',           12, 'male'),
  OBESE:                buildDetailedRecommendations('OBESE',                12, 'male'),
};

// ============================================================
// CLASSIFICATION INFO
// ============================================================

export const CLASSIFICATION_INFO: Record<string, {
  simple:  string;
  meaning: string;
  urgency: 'normal' | 'watch' | 'warning' | 'danger';
  action:  string;
}> = {
  'Berat Badan Sangat Kurang': {
    simple:  'Berat badan anak jauh di bawah standar anak seusianya.',
    meaning: 'Anak kekurangan gizi serius yang dapat menghambat tumbuh kembangnya.',
    urgency: 'danger',
    action:  'Segera bawa anak ke dokter atau puskesmas terdekat.',
  },
  'Berat Badan Kurang': {
    simple:  'Berat badan anak sedikit di bawah standar anak seusianya.',
    meaning: 'Anak kurang mendapat asupan gizi yang cukup.',
    urgency: 'warning',
    action:  'Tingkatkan frekuensi dan kualitas makan anak, konsultasi ke posyandu.',
  },
  'Berat Badan Normal': {
    simple:  'Berat badan anak sesuai standar anak seusianya.',
    meaning: 'Anak tumbuh dengan baik dari sisi berat badan.',
    urgency: 'normal',
    action:  'Pertahankan pola makan bergizi dan lakukan pemeriksaan rutin.',
  },
  'Berisiko Berat Badan Lebih': {
    simple:  'Berat badan anak mulai melebihi standar anak seusianya.',
    meaning: 'Anak berisiko kelebihan berat badan jika pola makan tidak dijaga.',
    urgency: 'watch',
    action:  'Perhatikan jenis dan porsi makan anak, hindari makanan tinggi gula dan lemak.',
  },
  'Sangat Pendek': {
    simple:  'Tinggi badan anak jauh di bawah standar anak seusianya.',
    meaning: 'Anak mengalami gangguan pertumbuhan serius (stunting berat) akibat kurang gizi dalam waktu lama.',
    urgency: 'danger',
    action:  'Segera konsultasi ke dokter spesialis anak untuk evaluasi dan penanganan.',
  },
  'Pendek': {
    simple:  'Tinggi badan anak sedikit di bawah standar anak seusianya.',
    meaning: 'Anak mengalami keterlambatan pertumbuhan tinggi badan (stunting) akibat kurang gizi berkepanjangan.',
    urgency: 'warning',
    action:  'Pastikan asupan gizi lengkap setiap hari dan konsultasi ke tenaga kesehatan.',
  },
  'Normal': {
    simple:  'Tinggi badan anak sesuai standar anak seusianya.',
    meaning: 'Anak tumbuh dengan baik dari sisi tinggi badan.',
    urgency: 'normal',
    action:  'Pertahankan pola makan bergizi dan lakukan pemeriksaan rutin.',
  },
  'Tinggi': {
    simple:  'Tinggi badan anak di atas rata-rata anak seusianya.',
    meaning: 'Pertumbuhan tinggi badan anak sangat baik.',
    urgency: 'normal',
    action:  'Tidak ada tindakan khusus, lanjutkan pola hidup sehat.',
  },
  'Gizi Buruk': {
    simple:  'Berat badan anak sangat tidak sebanding dengan tingginya — anak sangat kurus.',
    meaning: 'Anak kekurangan gizi akut yang serius dan perlu penanganan medis segera.',
    urgency: 'danger',
    action:  'Segera bawa ke dokter atau puskesmas. Kondisi ini memerlukan penanganan medis segera.',
  },
  'Gizi Kurang': {
    simple:  'Berat badan anak kurang dibandingkan tingginya — anak tampak kurus.',
    meaning: 'Anak tidak mendapat cukup makanan bergizi sehingga berat badan tidak ideal.',
    urgency: 'warning',
    action:  'Tingkatkan asupan makanan bergizi, konsultasi ke posyandu atau puskesmas.',
  },
  'Gizi Baik': {
    simple:  'Berat badan anak ideal dibandingkan tingginya.',
    meaning: 'Anak mendapat asupan gizi yang cukup dan tumbuh proporsional.',
    urgency: 'normal',
    action:  'Pertahankan pola makan bergizi seimbang.',
  },
  'Berisiko Gizi Lebih': {
    simple:  'Berat badan anak mulai tidak sebanding dengan tingginya — anak mulai gemuk.',
    meaning: 'Anak berisiko kegemukan jika pola makan tidak diperbaiki sejak dini.',
    urgency: 'watch',
    action:  'Kurangi makanan manis dan berlemak, perbanyak sayur, buah, dan aktivitas bermain aktif.',
  },
  'Gizi Lebih': {
    simple:  'Berat badan anak melebihi standar untuk tingginya — anak kelebihan berat badan.',
    meaning: 'Anak mengonsumsi lebih banyak kalori daripada yang dibutuhkan tubuhnya.',
    urgency: 'warning',
    action:  'Konsultasi ke ahli gizi, atur pola makan dan tingkatkan aktivitas fisik anak.',
  },
  'Obesitas': {
    simple:  'Berat badan anak jauh melebihi standar untuk tingginya — anak kegemukan berlebih.',
    meaning: 'Anak berisiko gangguan kesehatan jangka panjang seperti diabetes dan tekanan darah tinggi.',
    urgency: 'danger',
    action:  'Segera konsultasi ke dokter spesialis anak dan ahli gizi untuk program penanganan.',
  },
  'Berisiko Tinggi': {
    simple:  'Kondisi gizi anak memerlukan perhatian medis segera.',
    meaning: 'Satu atau lebih indikator pertumbuhan anak berada pada kondisi sangat buruk.',
    urgency: 'danger',
    action:  'Segera bawa anak ke dokter atau fasilitas kesehatan terdekat hari ini.',
  },
  'Berisiko Lebih/Obesitas': {
    simple:  'Anak mengalami kelebihan berat badan yang perlu segera ditangani.',
    meaning: 'Kondisi kelebihan gizi dapat berdampak buruk pada kesehatan anak jangka panjang.',
    urgency: 'danger',
    action:  'Konsultasi ke dokter dan ahli gizi untuk program diet dan aktivitas fisik yang aman.',
  },
  'Berisiko Sedang': {
    simple:  'Ada tanda-tanda yang perlu diperhatikan pada pertumbuhan anak.',
    meaning: 'Kondisi gizi anak belum ideal dan perlu diperbaiki sebelum menjadi lebih serius.',
    urgency: 'warning',
    action:  'Kunjungi posyandu atau puskesmas untuk konsultasi dan pemantauan rutin.',
  },
  'Status Gizi Baik': {
    simple:  'Semua indikator pertumbuhan anak berada dalam kondisi normal.',
    meaning: 'Anak tumbuh dan berkembang dengan baik sesuai usianya.',
    urgency: 'normal',
    action:  'Pertahankan pola makan dan gaya hidup sehat. Pemeriksaan rutin setiap 3 bulan.',
  },
  'Perlu Pemantauan': {
    simple:  'Beberapa indikator pertumbuhan anak perlu diperhatikan lebih lanjut.',
    meaning: 'Kondisi gizi anak beragam dan perlu penilaian lebih lanjut oleh tenaga kesehatan.',
    urgency: 'watch',
    action:  'Konsultasikan hasil ini ke bidan, perawat, atau dokter untuk penilaian lebih lanjut.',
  },
};