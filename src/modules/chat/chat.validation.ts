import { z } from 'zod';

export const createSessionSchema = z.object({
  body: z.object({
    title: z.string().optional(),
  }),
});

export const sendMessageSchema = z.object({
  body: z.object({
    session_id: z.string().uuid('Invalid session ID').optional(),
    message: z.string().min(1, 'Message is required'),
  }),
});

export const getSessionSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid session ID'),
  }),
});

export const deleteSessionSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid session ID'),
  }),
});