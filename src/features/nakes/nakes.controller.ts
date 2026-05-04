// src/features/nakes/nakes.controller.ts

import { Request, Response } from 'express';
import { query } from '../../db/client';
import { asyncHandler } from '../../utils/asyncHandler';

export class NakesController {

  // ── GET /api/nakes/children ─────────────────────────────────────────────
  getAllChildren = asyncHandler(async (_req: Request, res: Response) => {
    const result = await query(
      `SELECT
         c.id,
         c.name,
         c.gender,
         c.date_of_birth,
         c.birth_weight,
         c.birth_length,
         c.created_at,

         u.id          AS parent_id,
         u.full_name   AS parent_name,
         u.email       AS parent_email,
         u.phone       AS parent_phone,
         u.address     AS parent_address,

         latest.measurement_date,
         latest.age_months,
         latest.weight_kg,
         latest.height_cm,
         latest.z_score_wfa,
         latest.z_score_lhfa,
         latest.z_score_wfl,
         latest.z_score_bmi,
         latest.status_gizi,
         latest.recommendations

       FROM children c
       JOIN users u ON c.user_id = u.id
       LEFT JOIN LATERAL (
         SELECT measurement_date, age_months, weight_kg, height_cm,
                z_score_wfa, z_score_lhfa, z_score_wfl, z_score_bmi,
                status_gizi, recommendations
         FROM growth_entries
         WHERE child_id = c.id
         ORDER BY measurement_date DESC
         LIMIT 1
       ) latest ON true
       ORDER BY c.created_at DESC`,
      []
    );

    const children = result.rows.map(row => ({
      id:            row.id,
      name:          row.name,
      gender:        row.gender,
      date_of_birth: fmtDate(row.date_of_birth),
      birth_weight:  row.birth_weight,
      birth_length:  row.birth_length,
      created_at:    row.created_at,

      parent: {
        id:      row.parent_id,
        name:    row.parent_name,
        email:   row.parent_email,
        phone:   row.parent_phone,
        address: row.parent_address,
      },

      latest_growth: row.measurement_date ? {
        measurement_date: fmtDate(row.measurement_date),
        age_months:    row.age_months,
        weight_kg:     row.weight_kg,
        height_cm:     row.height_cm,
        z_score_wfa:   row.z_score_wfa,
        z_score_lhfa:  row.z_score_lhfa,
        z_score_wfl:   row.z_score_wfl,
        z_score_bmi:   row.z_score_bmi,
        status_gizi:   row.status_gizi,
        recommendations: parseRec(row.recommendations),
      } : null,
    }));

    res.status(200).json({ success: true, data: children });
  });

  // ── GET /api/nakes/children/:id/growth ─────────────────────────────────
  getChildDetail = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const childResult = await query(
      `SELECT
         c.*,
         u.id        AS parent_id,
         u.full_name AS parent_name,
         u.email     AS parent_email,
         u.phone     AS parent_phone,
         u.address   AS parent_address
       FROM children c
       JOIN users u ON c.user_id = u.id
       WHERE c.id = $1`,
      [id]
    );

    if (childResult.rows.length === 0) {
      res.status(404).json({ success: false, message: 'Child not found' });
      return;
    }

    const row = childResult.rows[0];

    const growthResult = await query(
      `SELECT * FROM growth_entries
       WHERE child_id = $1
       ORDER BY measurement_date DESC`,
      [id]
    );

    const entries = growthResult.rows.map(e => ({
      ...e,
      measurement_date: fmtDate(e.measurement_date),
      recommendations:  parseRec(e.recommendations),
    }));

    res.status(200).json({
      success: true,
      data: {
        id:            row.id,
        name:          row.name,
        gender:        row.gender,
        date_of_birth: fmtDate(row.date_of_birth),
        birth_weight:  row.birth_weight,
        birth_length:  row.birth_length,
        created_at:    row.created_at,

        parent: {
          id:      row.parent_id,
          name:    row.parent_name,
          email:   row.parent_email,
          phone:   row.parent_phone,
          address: row.parent_address,
        },

        growth_history: entries,
      },
    });
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmtDate(val: any): string | null {
  if (!val) return null;
  const s = val instanceof Date ? val.toISOString() : String(val);
  return s.split('T')[0];
}

function parseRec(val: any): any {
  if (!val) return [];
  if (typeof val === 'string') { try { return JSON.parse(val); } catch { return []; } }
  return val;
}