import { query, getClient } from '../../db/client';
import { ApiError } from '../../utils/ApiError';
import { GrowthEntry } from '../../types';
import { ZScoreService } from './zscore.service';

const zScoreService = new ZScoreService();

export class GrowthService {
  // ============================================================
  // FIX: Format measurement_date ke "YYYY-MM-DD" secara eksplisit
  // agar tidak pernah dikirim sebagai ISO timestamp ke Flutter.
  // ============================================================
  private formatDateOnly(value: string | Date | null | undefined): string | null {
    if (!value) return null;
    if (value instanceof Date) {
      const y = value.getUTCFullYear();
      const m = String(value.getUTCMonth() + 1).padStart(2, '0');
      const d = String(value.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    return (value as string).split('T')[0];
  }

  private formatEntry(entry: any): any {
    return {
      ...entry,
      measurement_date: this.formatDateOnly(entry.measurement_date),
    };
  }

  async createEntry(userId: string, data: {
    child_id: string;
    measurement_date: string;
    weight_kg: number;
    height_cm: number;
    head_circumference_cm?: number;
  }): Promise<GrowthEntry> {
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      const childResult = await client.query(
        'SELECT * FROM children WHERE id = $1 AND user_id = $2',
        [data.child_id, userId]
      );
      
      if (childResult.rows.length === 0) {
        throw new ApiError(404, 'Child not found');
      }
      
      const child = childResult.rows[0];
      
      const measurementDate = this.parseDateUTC(data.measurement_date);
      const birthDate       = this.parseDateUTC(
        child.date_of_birth instanceof Date
          ? this.formatDateOnly(child.date_of_birth)!
          : child.date_of_birth
      );
      const ageMonths = this.calculateAgeInMonths(birthDate, measurementDate);

      // Pastikan gender valid sebelum diteruskan
      const gender = child.gender as 'male' | 'female';

      const zScores = await zScoreService.calculateZScores(
        gender,
        ageMonths,
        data.weight_kg,
        data.height_cm
      );
      
      const classification  = zScoreService.classifyGrowthStatus(zScores);
      // FIX: teruskan ageMonths & gender agar rekomendasi sesuai usia anak
      const recommendations = zScoreService.generateRecommendations(
        classification,
        ageMonths,
        gender,
      );
      
      const result = await client.query(
        `INSERT INTO growth_entries (
          child_id, measurement_date, age_months, weight_kg, height_cm, head_circumference_cm,
          z_score_wfa, z_score_lhfa, z_score_wfl, z_score_bmi, status_gizi, recommendations
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *`,
        [
          data.child_id,
          data.measurement_date,
          ageMonths,
          data.weight_kg,
          data.height_cm,
          data.head_circumference_cm || null,
          zScores.wfa,
          zScores.lhfa,
          zScores.wfl,
          zScores.bmi,
          classification.overall,
          JSON.stringify(recommendations),
        ]
      );
      
      await client.query('COMMIT');
      
      const entry = result.rows[0];
      entry.recommendations = JSON.parse(entry.recommendations);
      entry.classification  = classification;
      
      return this.formatEntry(entry);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  
  async getHistory(userId: string, childId: string): Promise<GrowthEntry[]> {
    const childCheck = await query(
      'SELECT id FROM children WHERE id = $1 AND user_id = $2',
      [childId, userId]
    );
    
    if (childCheck.rows.length === 0) {
      throw new ApiError(404, 'Child not found');
    }
    
    const result = await query(
      `SELECT * FROM growth_entries
       WHERE child_id = $1
       ORDER BY measurement_date DESC`,
      [childId]
    );
    
    return result.rows.map(entry => this.formatEntry({
      ...entry,
      recommendations: typeof entry.recommendations === 'string' 
        ? JSON.parse(entry.recommendations) 
        : entry.recommendations,
    }));
  }
  
  async getById(userId: string, entryId: string): Promise<GrowthEntry> {
    const result = await query(
      `SELECT ge.*, c.user_id
       FROM growth_entries ge
       JOIN children c ON ge.child_id = c.id
       WHERE ge.id = $1 AND c.user_id = $2`,
      [entryId, userId]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(404, 'Growth entry not found');
    }
    
    const entry = result.rows[0];
    entry.recommendations = typeof entry.recommendations === 'string' 
      ? JSON.parse(entry.recommendations) 
      : entry.recommendations;
    
    return this.formatEntry(entry);
  }
  
  async update(userId: string, entryId: string, data: Partial<{
    measurement_date: string;
    weight_kg: number;
    height_cm: number;
    head_circumference_cm: number;
  }>): Promise<GrowthEntry> {
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      const existingEntry = await this.getById(userId, entryId);
      
      const childResult = await client.query(
        'SELECT * FROM children WHERE id = $1',
        [existingEntry.child_id]
      );
      
      const child = childResult.rows[0];
      
      const measurementDate = this.parseDateUTC(
        data.measurement_date ?? existingEntry.measurement_date as unknown as string
      );
      const birthDate = this.parseDateUTC(
        child.date_of_birth instanceof Date
          ? this.formatDateOnly(child.date_of_birth)!
          : child.date_of_birth
      );
      const ageMonths = this.calculateAgeInMonths(birthDate, measurementDate);

      // Pastikan gender valid sebelum diteruskan
      const gender = child.gender as 'male' | 'female';
      
      const weightKg = data.weight_kg || existingEntry.weight_kg;
      const heightCm = data.height_cm || existingEntry.height_cm;
      
      const zScores = await zScoreService.calculateZScores(
        gender,
        ageMonths,
        weightKg,
        heightCm
      );
      
      const classification  = zScoreService.classifyGrowthStatus(zScores);
      // FIX: teruskan ageMonths & gender agar rekomendasi sesuai usia anak
      const recommendations = zScoreService.generateRecommendations(
        classification,
        ageMonths,
        gender,
      );
      
      const updates: string[] = [];
      const values: any[]     = [];
      let paramIndex = 1;
      
      if (data.measurement_date !== undefined) {
        updates.push(`measurement_date = $${paramIndex++}`);
        values.push(data.measurement_date);
      }
      
      if (data.weight_kg !== undefined) {
        updates.push(`weight_kg = $${paramIndex++}`);
        values.push(data.weight_kg);
      }
      
      if (data.height_cm !== undefined) {
        updates.push(`height_cm = $${paramIndex++}`);
        values.push(data.height_cm);
      }
      
      if (data.head_circumference_cm !== undefined) {
        updates.push(`head_circumference_cm = $${paramIndex++}`);
        values.push(data.head_circumference_cm);
      }
      
      updates.push(`age_months = $${paramIndex++}`);
      values.push(ageMonths);
      
      updates.push(`z_score_wfa = $${paramIndex++}`);
      values.push(zScores.wfa);
      
      updates.push(`z_score_lhfa = $${paramIndex++}`);
      values.push(zScores.lhfa);
      
      updates.push(`z_score_wfl = $${paramIndex++}`);
      values.push(zScores.wfl);
      
      updates.push(`z_score_bmi = $${paramIndex++}`);
      values.push(zScores.bmi);
      
      updates.push(`status_gizi = $${paramIndex++}`);
      values.push(classification.overall);
      
      updates.push(`recommendations = $${paramIndex++}`);
      values.push(JSON.stringify(recommendations));
      
      updates.push(`updated_at = NOW()`);
      values.push(entryId);
      
      const result = await client.query(
        `UPDATE growth_entries SET ${updates.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );
      
      await client.query('COMMIT');
      
      const entry = result.rows[0];
      entry.recommendations = JSON.parse(entry.recommendations);
      entry.classification  = classification;
      
      return this.formatEntry(entry);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  
  async delete(userId: string, entryId: string): Promise<void> {
    await this.getById(userId, entryId);
    await query(`DELETE FROM growth_entries WHERE id = $1`, [entryId]);
  }

  async getChartData(userId: string, childId: string) {
    const childResult = await query(
      'SELECT id, gender FROM children WHERE id = $1 AND user_id = $2',
      [childId, userId]
    );

    if (childResult.rows.length === 0) {
      throw new ApiError(404, 'Child not found');
    }

    const gender = childResult.rows[0].gender as 'male' | 'female';

    const [entriesResult, whoStandards] = await Promise.all([
      query(
        `SELECT
          measurement_date,
          age_months,
          weight_kg,
          height_cm,
          z_score_wfa,
          z_score_lhfa,
          z_score_wfl,
          z_score_bmi
         FROM growth_entries
         WHERE child_id = $1
         ORDER BY measurement_date ASC`,
        [childId]
      ),
      zScoreService.getChartData(gender),
    ]);

    return {
      labels:     entriesResult.rows.map(r => this.formatDateOnly(r.measurement_date)),
      weight:     entriesResult.rows.map(r => r.weight_kg),
      height:     entriesResult.rows.map(r => r.height_cm),
      zScoreWFA:  entriesResult.rows.map(r => r.z_score_wfa),
      zScoreLHFA: entriesResult.rows.map(r => r.z_score_lhfa),
      zScoreWFL:  entriesResult.rows.map(r => r.z_score_wfl),
      zScoreBMI:  entriesResult.rows.map(r => r.z_score_bmi),
      ...whoStandards,
    };
  }

  private parseDateUTC(dateStr: string): Date {
    const clean = dateStr.split('T')[0];
    const [year, month, day] = clean.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day));
  }

  private calculateAgeInMonths(birthDate: Date, measurementDate: Date): number {
    const years  = measurementDate.getUTCFullYear() - birthDate.getUTCFullYear();
    const months = measurementDate.getUTCMonth()    - birthDate.getUTCMonth();
    const totalMonths = years * 12 + months;
    return totalMonths >= 0 ? totalMonths : 0;
  }
}