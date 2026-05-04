import { z } from 'zod';

export const getCategorySchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid category ID'),
  }),
});

export const getArticleSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid article ID'),
  }),
});

export const searchArticlesSchema = z.object({
  query: z.object({
    q: z.string().min(1, 'Search query is required'),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
});

export const toggleBookmarkSchema = z.object({
  body: z.object({
    article_id: z.string().uuid('Invalid article ID'),
  }),
});