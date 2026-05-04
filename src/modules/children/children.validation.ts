import { z } from 'zod';

export const createChildSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    gender: z.enum(['male', 'female'], { 
      message: 'Gender must be male or female'
    }),
    date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    birth_weight: z.number().positive().optional(),
    birth_length: z.number().positive().optional(),
  }),
});

export const updateChildSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid child ID'),
  }),
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').optional(),
    gender: z.enum(['male', 'female']).optional(),
    date_of_birth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    birth_weight: z.number().positive().optional(),
    birth_length: z.number().positive().optional(),
  }),
});

export const getChildSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid child ID'),
  }),
});

export const deleteChildSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid child ID'),
  }),
});