import { z } from 'zod';

export const createGrowthEntrySchema = z.object({
  body: z.object({
    child_id: z.string().uuid('Invalid child ID'),
    measurement_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    weight_kg: z.number().positive('Weight must be positive'),
    height_cm: z.number().positive('Height must be positive'),
    head_circumference_cm: z.number().positive().optional(),
  }),
});

export const updateGrowthEntrySchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid growth entry ID'),
  }),
  body: z.object({
    measurement_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    weight_kg: z.number().positive('Weight must be positive').optional(),
    height_cm: z.number().positive('Height must be positive').optional(),
    head_circumference_cm: z.number().positive().optional(),
  }),
});

export const getGrowthEntrySchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid growth entry ID'),
  }),
});

export const getGrowthHistorySchema = z.object({
  params: z.object({
    childId: z.string().uuid('Invalid child ID'),
  }),
});

export const getGrowthChartSchema = z.object({
  params: z.object({
    childId: z.string().uuid('Invalid child ID'),
  }),
});