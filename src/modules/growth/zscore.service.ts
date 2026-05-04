import { query } from '../../db/client';
import { ApiError } from '../../utils/ApiError';
import { ZScoreResult, GrowthClassification } from '../../types';
import {
  GROWTH_STANDARDS,
  GROWTH_CLASSIFICATIONS,
  buildDetailedRecommendations,
  CLASSIFICATION_INFO,
} from '../../config/constants';

interface WHOReference {
  l: number;
  m: number;
  s: number;
  sd3neg?: number | null;
  sd2neg?: number | null;
  sd1neg?: number | null;
  sd0?:    number | null;
  sd1?:    number | null;
  sd2?:    number | null;
  sd3?:    number | null;
}

interface WHOChartLines {
  median:    Array<{ age: number; value: number }>;
  minus_2sd: Array<{ age: number; value: number }>;
  plus_2sd:  Array<{ age: number; value: number }>;
  minus_3sd: Array<{ age: number; value: number }>;
  plus_3sd:  Array<{ age: number; value: number }>;
}

interface ClassificationInfo {
  simple:  string;
  meaning: string;
  urgency: 'normal' | 'watch' | 'warning' | 'danger';
  action:  string;
}

export interface GrowthClassificationResult extends GrowthClassification {
  bb_u_info:    ClassificationInfo | null;
  tb_u_info:    ClassificationInfo | null;
  bb_tb_info:   ClassificationInfo | null;
  imt_u_info:   ClassificationInfo | null;
  overall_info: ClassificationInfo | null;
}

export class ZScoreService {

  // ----------------------------------------------------------------
  // Public — hitung semua z-score sekaligus
  // ----------------------------------------------------------------

  async calculateZScores(
    gender: 'male' | 'female',
    ageMonths: number,
    weightKg: number,
    heightCm: number,
  ): Promise<ZScoreResult> {
    this.validateInput(ageMonths, weightKg, heightCm);

    const bmi = weightKg / ((heightCm / 100) ** 2);

    const [wfa, lhfa, wfl, bmiZ] = await Promise.all([
      this.calculateWFA(gender, ageMonths, weightKg),
      this.calculateLHFA(gender, ageMonths, heightCm),
      this.calculateWFL(gender, ageMonths, heightCm, weightKg),
      this.calculateBMI(gender, ageMonths, bmi),
    ]);

    return { wfa, lhfa, wfl, bmi: bmiZ };
  }

  // ----------------------------------------------------------------
  // Validasi input
  // ----------------------------------------------------------------

  private validateInput(age: number, weight: number, height: number): void {
    if (age < 0 || age > 60)
      throw new ApiError(400, 'Usia harus antara 0–60 bulan');
    if (weight < 1.5 || weight > 40)
      throw new ApiError(400, 'Berat badan tidak realistis (1.5–40 kg)');
    if (height < 45 || height > 130)
      throw new ApiError(400, 'Panjang/Tinggi badan tidak realistis (45–130 cm)');

    if (age < 24 && height < 45)
      throw new ApiError(400, 'Panjang badan minimal 45 cm untuk usia 0–23 bulan');
    if (age >= 24 && height < 65)
      throw new ApiError(400, 'Tinggi badan minimal 65 cm untuk usia 24–60 bulan');
  }

  // ----------------------------------------------------------------
  // Perhitungan per indikator
  // ----------------------------------------------------------------

  private async calculateWFA(
    gender: 'male' | 'female',
    ageMonths: number,
    weight: number,
  ): Promise<number> {
    const table = gender === 'male' ? 'who_wfa_boys' : 'who_wfa_girls';
    const ref   = await this.getWHOReference(table, 'age_months', ageMonths);
    return this.computeZScore(weight, ref);
  }

  private async calculateLHFA(
    gender: 'male' | 'female',
    ageMonths: number,
    height: number,
  ): Promise<number> {
    const table = gender === 'male' ? 'who_lhfa_boys' : 'who_lhfa_girls';
    const ref   = await this.getWHOReference(table, 'age_months', ageMonths);
    return this.computeZScore(height, ref);
  }

  private async calculateWFL(
    gender: 'male' | 'female',
    ageMonths: number,
    height: number,
    weight: number,
  ): Promise<number> {
    const roundedHeight = Math.round(height * 2) / 2;

    if (ageMonths < 24) {
      const table = gender === 'male' ? 'who_wfl_boys' : 'who_wfl_girls';
      const ref   = await this.getWHOReference(table, 'length_cm', roundedHeight);
      return this.computeZScore(weight, ref);
    } else {
      const table = gender === 'male' ? 'who_wfh_boys' : 'who_wfh_girls';
      const ref   = await this.getWHOReference(table, 'height_cm', roundedHeight);
      return this.computeZScore(weight, ref);
    }
  }

  private async calculateBMI(
    gender: 'male' | 'female',
    ageMonths: number,
    bmi: number,
  ): Promise<number> {
    const table = gender === 'male' ? 'who_bmi_boys' : 'who_bmi_girls';
    const ref   = await this.getWHOReference(table, 'age_months', ageMonths);
    return this.computeZScore(bmi, ref);
  }

  // ----------------------------------------------------------------
  // Ambil referensi WHO dari DB (exact atau interpolasi linear)
  // ----------------------------------------------------------------

  private async getWHOReference(
    table: string,
    column: string,
    value: number,
  ): Promise<WHOReference> {
    const cols = `l, m, s, sd3neg, sd2neg, sd1neg, sd0, sd1, sd2, sd3`;

    const exact = await query(
      `SELECT ${cols} FROM ${table} WHERE ${column} = $1`,
      [value],
    );
    if (exact.rows.length > 0) return exact.rows[0] as WHOReference;

    const [lowerRes, upperRes] = await Promise.all([
      query(
        `SELECT ${column}, ${cols} FROM ${table}
         WHERE ${column} <= $1 ORDER BY ${column} DESC LIMIT 1`,
        [value],
      ),
      query(
        `SELECT ${column}, ${cols} FROM ${table}
         WHERE ${column} >= $1 ORDER BY ${column} ASC LIMIT 1`,
        [value],
      ),
    ]);

    if (lowerRes.rows.length === 0 && upperRes.rows.length === 0)
      throw new ApiError(
        404,
        `Referensi WHO tidak ditemukan: ${table} ${column}=${value}`,
      );
    if (lowerRes.rows.length === 0) return upperRes.rows[0] as WHOReference;
    if (upperRes.rows.length === 0) return lowerRes.rows[0] as WHOReference;

    const low = lowerRes.rows[0];
    const up  = upperRes.rows[0];

    if (low[column] === up[column]) return low as WHOReference;

    const ratio = (value - low[column]) / (up[column] - low[column]);

    const safeInterp = (
      lowVal:  number | null | undefined,
      upVal:   number | null | undefined,
      fallbackZ: number,
      lLow: number, mLow: number, sLow: number,
      lUp:  number, mUp:  number, sUp:  number,
    ): number => {
      const lo =
        lowVal != null
          ? Number(lowVal)
          : this.computeMeasurement(fallbackZ, lLow, mLow, sLow);
      const hi =
        upVal != null
          ? Number(upVal)
          : this.computeMeasurement(fallbackZ, lUp, mUp, sUp);
      return lo + (hi - lo) * ratio;
    };

    return {
      l: low.l + (up.l - low.l) * ratio,
      m: low.m + (up.m - low.m) * ratio,
      s: low.s + (up.s - low.s) * ratio,
      sd3neg: safeInterp(low.sd3neg, up.sd3neg, -3, low.l, low.m, low.s, up.l, up.m, up.s),
      sd2neg: safeInterp(low.sd2neg, up.sd2neg, -2, low.l, low.m, low.s, up.l, up.m, up.s),
      sd1neg: safeInterp(low.sd1neg, up.sd1neg, -1, low.l, low.m, low.s, up.l, up.m, up.s),
      sd0:    safeInterp(low.sd0,    up.sd0,     0, low.l, low.m, low.s, up.l, up.m, up.s),
      sd1:    safeInterp(low.sd1,    up.sd1,     1, low.l, low.m, low.s, up.l, up.m, up.s),
      sd2:    safeInterp(low.sd2,    up.sd2,     2, low.l, low.m, low.s, up.l, up.m, up.s),
      sd3:    safeInterp(low.sd3,    up.sd3,     3, low.l, low.m, low.s, up.l, up.m, up.s),
    };
  }

  // ----------------------------------------------------------------
  // Rumus LMS standar WHO
  // ----------------------------------------------------------------

  private computeZScore(x: number, ref: WHOReference): number {
    const { l, m, s } = ref;
    let z: number;

    if (Math.abs(l) < 0.00001) {
      z = Math.log(x / m) / s;
    } else {
      z = (Math.pow(x / m, l) - 1) / (l * s);
    }

    return this.adjustExtremeZScore(z, x, ref);
  }

  private adjustExtremeZScore(z: number, x: number, ref: WHOReference): number {
    if (z >= -3 && z <= 3) return z;

    const { l, m, s } = ref;

    if (z > 3) {
      const sd2 = ref.sd2 != null ? Number(ref.sd2) : this.computeMeasurement(2, l, m, s);
      const sd3 = ref.sd3 != null ? Number(ref.sd3) : this.computeMeasurement(3, l, m, s);
      return 3 + (x - sd3) / (sd3 - sd2);
    }

    const sd_2 = ref.sd2neg != null ? Number(ref.sd2neg) : this.computeMeasurement(-2, l, m, s);
    const sd_3 = ref.sd3neg != null ? Number(ref.sd3neg) : this.computeMeasurement(-3, l, m, s);
    return -3 + (x - sd_3) / (sd_2 - sd_3);
  }

  private computeMeasurement(z: number, l: number, m: number, s: number): number {
    if (Math.abs(l) < 0.00001) return m * Math.exp(s * z);
    return m * Math.pow(1 + l * s * z, 1 / l);
  }

  // ----------------------------------------------------------------
  // Klasifikasi & Rekomendasi
  // ----------------------------------------------------------------

  classifyGrowthStatus(zScores: ZScoreResult): GrowthClassificationResult {
    const classifications = {
      bb_u:    this.classifyBBU(zScores.wfa  ?? 0),
      tb_u:    this.classifyTBU(zScores.lhfa ?? 0),
      bb_tb:   this.classifyBBTB(zScores.wfl ?? 0),
      imt_u:   this.classifyIMTU(zScores.bmi ?? 0),
      overall: '',
    };
    classifications.overall = this.determineOverallStatus(classifications);

    return {
      ...classifications,
      bb_u_info:    CLASSIFICATION_INFO[classifications.bb_u]    ?? null,
      tb_u_info:    CLASSIFICATION_INFO[classifications.tb_u]    ?? null,
      bb_tb_info:   CLASSIFICATION_INFO[classifications.bb_tb]   ?? null,
      imt_u_info:   CLASSIFICATION_INFO[classifications.imt_u]   ?? null,
      overall_info: CLASSIFICATION_INFO[classifications.overall] ?? null,
    };
  }

  private classifyBBU(z: number): string {
    const t = GROWTH_STANDARDS.PERMENKES_THRESHOLDS.BB_U;
    const c = GROWTH_CLASSIFICATIONS.BB_U;
    if (z < t.SEVERELY_UNDERWEIGHT) return c.SEVERELY_UNDERWEIGHT;
    if (z < t.UNDERWEIGHT)          return c.UNDERWEIGHT;
    if (z <= t.NORMAL_MAX)          return c.NORMAL;
    return c.RISK_OVERWEIGHT;
  }

  private classifyTBU(z: number): string {
    const t = GROWTH_STANDARDS.PERMENKES_THRESHOLDS.TB_U;
    const c = GROWTH_CLASSIFICATIONS.TB_U;
    if (z < t.SEVERELY_STUNTED) return c.SEVERELY_STUNTED;
    if (z < t.STUNTED)          return c.STUNTED;
    if (z <= t.NORMAL_MAX)      return c.NORMAL;
    return c.TALL;
  }

  private classifyBBTB(z: number): string {
    const t = GROWTH_STANDARDS.PERMENKES_THRESHOLDS.BB_TB;
    const c = GROWTH_CLASSIFICATIONS.BB_TB;
    if (z < t.SEVERELY_WASTED)          return c.SEVERELY_WASTED;
    if (z < t.WASTED)                   return c.WASTED;
    if (z <= t.NORMAL_MAX)              return c.NORMAL;
    if (z <= t.POSSIBLE_OVERWEIGHT_MAX) return c.POSSIBLE_OVERWEIGHT;
    if (z <= t.OVERWEIGHT_MAX)          return c.OVERWEIGHT;
    return c.OBESE;
  }

  private classifyIMTU(z: number): string {
    const t = GROWTH_STANDARDS.PERMENKES_THRESHOLDS.IMT_U;
    const c = GROWTH_CLASSIFICATIONS.IMT_U;
    if (z < t.SEVERELY_WASTED)          return c.SEVERELY_WASTED;
    if (z < t.WASTED)                   return c.WASTED;
    if (z <= t.NORMAL_MAX)              return c.NORMAL;
    if (z <= t.POSSIBLE_OVERWEIGHT_MAX) return c.POSSIBLE_OVERWEIGHT;
    if (z <= t.OVERWEIGHT_MAX)          return c.OVERWEIGHT;
    return c.OBESE;
  }

  private determineOverallStatus(
    classifications: Omit<GrowthClassification, 'overall'>,
  ): string {
    const s = [
      classifications.bb_u,
      classifications.tb_u,
      classifications.bb_tb,
      classifications.imt_u,
    ];
    const { BB_U, TB_U, BB_TB, IMT_U, OVERALL } = GROWTH_CLASSIFICATIONS;

    if (
      s.some(v =>
        [BB_U.SEVERELY_UNDERWEIGHT, TB_U.SEVERELY_STUNTED,
         BB_TB.SEVERELY_WASTED,     IMT_U.SEVERELY_WASTED].includes(v),
      )
    ) return OVERALL.HIGH_RISK;

    if (
      s.some(v =>
        [BB_TB.OBESE, BB_TB.OVERWEIGHT, IMT_U.OBESE, IMT_U.OVERWEIGHT].includes(v),
      )
    ) return OVERALL.OVERWEIGHT_RISK;

    if (
      s.some(v =>
        [BB_U.UNDERWEIGHT, BB_U.RISK_OVERWEIGHT, TB_U.STUNTED,
         BB_TB.WASTED,     BB_TB.POSSIBLE_OVERWEIGHT,
         IMT_U.WASTED,     IMT_U.POSSIBLE_OVERWEIGHT].includes(v),
      )
    ) return OVERALL.MEDIUM_RISK;

    if (
      s.every(v =>
        [BB_U.NORMAL, TB_U.NORMAL, TB_U.TALL, BB_TB.NORMAL, IMT_U.NORMAL].includes(v),
      )
    ) return OVERALL.GOOD;

    return OVERALL.NEEDS_MONITORING;
  }

  // ----------------------------------------------------------------
  // WHO Reference Lines untuk Chart
  // ----------------------------------------------------------------

  async getChartData(gender: 'male' | 'female'): Promise<{
    who_standards: {
      weight: WHOChartLines;
      height: WHOChartLines;
      bmi:    WHOChartLines;
    };
  }> {
    const g = gender === 'male' ? 'boys' : 'girls';

    const [wfa, lhfa, bmi] = await Promise.all([
      this.fetchAgeBasedLines(`who_wfa_${g}`,  'age_months'),
      this.fetchAgeBasedLines(`who_lhfa_${g}`, 'age_months'),
      this.fetchAgeBasedLines(`who_bmi_${g}`,  'age_months'),
    ]);

    return { who_standards: { weight: wfa, height: lhfa, bmi } };
  }

  private async fetchAgeBasedLines(
    table: string,
    ageColumn: string,
  ): Promise<WHOChartLines> {
    const result = await query(
      `SELECT ${ageColumn} AS age, l, m, s, sd3neg, sd2neg, sd0, sd2, sd3
       FROM ${table}
       ORDER BY ${ageColumn} ASC`,
    );

    const median:    Array<{ age: number; value: number }> = [];
    const minus_2sd: Array<{ age: number; value: number }> = [];
    const plus_2sd:  Array<{ age: number; value: number }> = [];
    const minus_3sd: Array<{ age: number; value: number }> = [];
    const plus_3sd:  Array<{ age: number; value: number }> = [];

    for (const row of result.rows) {
      const age = Number(row.age);
      const l   = Number(row.l);
      const m   = Number(row.m);
      const s   = Number(row.s);

      const med  = row.sd0    != null ? Number(row.sd0)    : m;
      const neg2 = row.sd2neg != null ? Number(row.sd2neg) : this.computeMeasurement(-2, l, m, s);
      const pos2 = row.sd2    != null ? Number(row.sd2)    : this.computeMeasurement( 2, l, m, s);
      const neg3 = row.sd3neg != null ? Number(row.sd3neg) : this.computeMeasurement(-3, l, m, s);
      const pos3 = row.sd3    != null ? Number(row.sd3)    : this.computeMeasurement( 3, l, m, s);

      median.push(   { age, value: med  });
      minus_2sd.push({ age, value: neg2 });
      plus_2sd.push( { age, value: pos2 });
      minus_3sd.push({ age, value: neg3 });
      plus_3sd.push( { age, value: pos3 });
    }

    return { median, minus_2sd, plus_2sd, minus_3sd, plus_3sd };
  }

  // ----------------------------------------------------------------
  // Rekomendasi — spesifik per usia & jenis kelamin
  //
  // ageMonths dan gender WAJIB diambil dari data anak yang aktif.
  // Fungsi ini akan melempar ApiError 400 jika ageMonths tidak valid
  // sehingga controller mengetahui data yang dikirim tidak lengkap.
  // ----------------------------------------------------------------

  generateRecommendations(
    classification: GrowthClassification,
    ageMonths: number,
    gender: 'male' | 'female',
  ): string[] {

    // Guard: pastikan ageMonths valid sebelum diteruskan ke
    // buildDetailedRecommendations(). Tanpa guard ini, nilai
    // undefined/NaN akan lolos ke getAgeGroup() dan selalu
    // dikembalikan sebagai '24-60' (karena semua perbandingan
    // dengan undefined bernilai false di JavaScript).
    if (
      typeof ageMonths !== 'number' ||
      !isFinite(ageMonths)          ||
      ageMonths < 0                 ||
      ageMonths > 60
    ) {
      throw new ApiError(
        400,
        `ageMonths tidak valid untuk generateRecommendations (diterima: ${ageMonths}). ` +
        `Pastikan controller mengirim ageMonths dari data anak yang aktif.`,
      );
    }

    // Guard: gender harus salah satu dari dua nilai yang diizinkan
    if (gender !== 'male' && gender !== 'female') {
      throw new ApiError(
        400,
        `gender tidak valid untuk generateRecommendations (diterima: ${gender}). ` +
        `Nilai yang diizinkan: 'male' atau 'female'.`,
      );
    }

    const recs = new Set<string>();
    const { BB_U, TB_U, BB_TB, IMT_U } = GROWTH_CLASSIFICATIONS;

    // BB/U
    if (classification.bb_u === BB_U.SEVERELY_UNDERWEIGHT) {
      buildDetailedRecommendations('SEVERELY_UNDERWEIGHT', ageMonths, gender)
        .forEach(r => recs.add(r));
    } else if (classification.bb_u === BB_U.UNDERWEIGHT) {
      buildDetailedRecommendations('UNDERWEIGHT', ageMonths, gender)
        .forEach(r => recs.add(r));
    } else if (classification.bb_u === BB_U.NORMAL) {
      buildDetailedRecommendations('NORMAL', ageMonths, gender)
        .forEach(r => recs.add(r));
    } else if (classification.bb_u === BB_U.RISK_OVERWEIGHT) {
      buildDetailedRecommendations('POSSIBLE_OVERWEIGHT', ageMonths, gender)
        .forEach(r => recs.add(r));
    }

    // TB/U
    if (classification.tb_u === TB_U.SEVERELY_STUNTED) {
      buildDetailedRecommendations('SEVERELY_STUNTED', ageMonths, gender)
        .forEach(r => recs.add(r));
    } else if (classification.tb_u === TB_U.STUNTED) {
      buildDetailedRecommendations('STUNTED', ageMonths, gender)
        .forEach(r => recs.add(r));
    }

    // BB/TB & IMT/U — ambil yang paling serius
    const overCols = [classification.bb_tb, classification.imt_u];
    if (overCols.some(v => v === BB_TB.OBESE || v === IMT_U.OBESE)) {
      buildDetailedRecommendations('OBESE', ageMonths, gender)
        .forEach(r => recs.add(r));
    } else if (overCols.some(v => v === BB_TB.OVERWEIGHT || v === IMT_U.OVERWEIGHT)) {
      buildDetailedRecommendations('OVERWEIGHT', ageMonths, gender)
        .forEach(r => recs.add(r));
    } else if (
      overCols.some(
        v => v === BB_TB.POSSIBLE_OVERWEIGHT || v === IMT_U.POSSIBLE_OVERWEIGHT,
      )
    ) {
      buildDetailedRecommendations('POSSIBLE_OVERWEIGHT', ageMonths, gender)
        .forEach(r => recs.add(r));
    }

    return Array.from(recs);
  }
}