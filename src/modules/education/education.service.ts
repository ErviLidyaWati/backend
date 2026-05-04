import { query } from '../../db/client';
import { ApiError } from '../../utils/ApiError';
import { EducationCategory, EducationArticle } from '../../types';
import { getPaginationParams, getPaginationResult, getOffset } from '../../utils/pagination';

export class EducationService {
  async getAllCategories(): Promise<EducationCategory[]> {
    const result = await query(
      'SELECT * FROM education_categories ORDER BY name ASC'
    );
    
    return result.rows;
  }
  
  async getCategoryById(categoryId: string): Promise<EducationCategory> {
    const result = await query(
      'SELECT * FROM education_categories WHERE id = $1',
      [categoryId]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(404, 'Category not found');
    }
    
    return result.rows[0];
  }
  
  async getArticlesByCategory(userId: string, categoryId: string, queryParams: any) {
    const { page, limit } = getPaginationParams(queryParams);
    const offset = getOffset(page, limit);
    
    const countResult = await query(
      'SELECT COUNT(*) FROM education_articles WHERE category_id = $1',
      [categoryId]
    );
    const total = parseInt(countResult.rows[0].count);
    
    const result = await query(
      `SELECT 
        ea.*,
        CASE WHEN ub.id IS NOT NULL THEN true ELSE false END as is_bookmarked
       FROM education_articles ea
       LEFT JOIN user_bookmarks ub ON ea.id = ub.article_id AND ub.user_id = $1
       WHERE ea.category_id = $2
       ORDER BY ea.created_at DESC
       LIMIT $3 OFFSET $4`,
      [userId, categoryId, limit, offset]
    );
    
    return {
      articles: result.rows,
      pagination: getPaginationResult(page, limit, total),
    };
  }
  
  async getAllArticles(userId: string, queryParams: any) {
    const { page, limit } = getPaginationParams(queryParams);
    const offset = getOffset(page, limit);
    
    const countResult = await query('SELECT COUNT(*) FROM education_articles');
    const total = parseInt(countResult.rows[0].count);
    
    const result = await query(
      `SELECT 
        ea.*,
        ec.name as category_name,
        CASE WHEN ub.id IS NOT NULL THEN true ELSE false END as is_bookmarked
       FROM education_articles ea
       LEFT JOIN education_categories ec ON ea.category_id = ec.id
       LEFT JOIN user_bookmarks ub ON ea.id = ub.article_id AND ub.user_id = $1
       ORDER BY ea.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    
    return {
      articles: result.rows,
      pagination: getPaginationResult(page, limit, total),
    };
  }
  
  async getArticleById(userId: string, articleId: string): Promise<EducationArticle> {
    const result = await query(
      `SELECT 
        ea.*,
        ec.name as category_name,
        CASE WHEN ub.id IS NOT NULL THEN true ELSE false END as is_bookmarked
       FROM education_articles ea
       LEFT JOIN education_categories ec ON ea.category_id = ec.id
       LEFT JOIN user_bookmarks ub ON ea.id = ub.article_id AND ub.user_id = $1
       WHERE ea.id = $2`,
      [userId, articleId]
    );
    
    if (result.rows.length === 0) {
      throw new ApiError(404, 'Article not found');
    }
    
    return result.rows[0];
  }
  
  async searchArticles(userId: string, searchQuery: string, queryParams: any) {
    const { page, limit } = getPaginationParams(queryParams);
    const offset = getOffset(page, limit);
    
    const searchPattern = `%${searchQuery}%`;
    
    const countResult = await query(
      `SELECT COUNT(*) FROM education_articles
       WHERE title ILIKE $1 OR content ILIKE $1`,
      [searchPattern]
    );
    const total = parseInt(countResult.rows[0].count);
    
    const result = await query(
      `SELECT 
        ea.*,
        ec.name as category_name,
        CASE WHEN ub.id IS NOT NULL THEN true ELSE false END as is_bookmarked
       FROM education_articles ea
       LEFT JOIN education_categories ec ON ea.category_id = ec.id
       LEFT JOIN user_bookmarks ub ON ea.id = ub.article_id AND ub.user_id = $1
       WHERE ea.title ILIKE $2 OR ea.content ILIKE $2
       ORDER BY ea.created_at DESC
       LIMIT $3 OFFSET $4`,
      [userId, searchPattern, limit, offset]
    );
    
    return {
      articles: result.rows,
      pagination: getPaginationResult(page, limit, total),
    };
  }
  
  async toggleBookmark(userId: string, articleId: string) {
    const articleCheck = await query(
      'SELECT id FROM education_articles WHERE id = $1',
      [articleId]
    );
    
    if (articleCheck.rows.length === 0) {
      throw new ApiError(404, 'Article not found');
    }
    
    const existingBookmark = await query(
      'SELECT id FROM user_bookmarks WHERE user_id = $1 AND article_id = $2',
      [userId, articleId]
    );
    
    if (existingBookmark.rows.length > 0) {
      await query(
        'DELETE FROM user_bookmarks WHERE user_id = $1 AND article_id = $2',
        [userId, articleId]
      );
      return { bookmarked: false, message: 'Bookmark removed' };
    } else {
      await query(
        'INSERT INTO user_bookmarks (user_id, article_id) VALUES ($1, $2)',
        [userId, articleId]
      );
      return { bookmarked: true, message: 'Article bookmarked' };
    }
  }
  
  async getBookmarkedArticles(userId: string, queryParams: any) {
    const { page, limit } = getPaginationParams(queryParams);
    const offset = getOffset(page, limit);
    
    const countResult = await query(
      'SELECT COUNT(*) FROM user_bookmarks WHERE user_id = $1',
      [userId]
    );
    const total = parseInt(countResult.rows[0].count);
    
    const result = await query(
      `SELECT 
        ea.*,
        ec.name as category_name,
        true as is_bookmarked
       FROM user_bookmarks ub
       JOIN education_articles ea ON ub.article_id = ea.id
       LEFT JOIN education_categories ec ON ea.category_id = ec.id
       WHERE ub.user_id = $1
       ORDER BY ub.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    
    return {
      articles: result.rows,
      pagination: getPaginationResult(page, limit, total),
    };
  }
}