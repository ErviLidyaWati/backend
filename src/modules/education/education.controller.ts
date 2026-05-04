import { Response } from 'express';
import { AuthRequest } from '../../types';
import { EducationService } from './education.service';
import { asyncHandler } from '../../utils/asyncHandler';

const educationService = new EducationService();

export class EducationController {
  getAllCategories = asyncHandler(async (req: AuthRequest, res: Response) => {
    const categories = await educationService.getAllCategories();
    
    res.status(200).json({
      success: true,
      data: categories,
    });
  });
  
  getCategoryById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const category = await educationService.getCategoryById(req.params.id);
    
    res.status(200).json({
      success: true,
      data: category,
    });
  });
  
  getArticlesByCategory = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await educationService.getArticlesByCategory(
      req.user!.id,
      req.params.categoryId,
      req.query
    );
    
    res.status(200).json({
      success: true,
      data: result.articles,
      pagination: result.pagination,
    });
  });
  
  getAllArticles = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await educationService.getAllArticles(req.user!.id, req.query);
    
    res.status(200).json({
      success: true,
      data: result.articles,
      pagination: result.pagination,
    });
  });
  
  getArticleById = asyncHandler(async (req: AuthRequest, res: Response) => {
    const article = await educationService.getArticleById(req.user!.id, req.params.id);
    
    res.status(200).json({
      success: true,
      data: article,
    });
  });
  
  searchArticles = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await educationService.searchArticles(
      req.user!.id,
      req.query.q as string,
      req.query
    );
    
    res.status(200).json({
      success: true,
      data: result.articles,
      pagination: result.pagination,
    });
  });
  
  toggleBookmark = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await educationService.toggleBookmark(req.user!.id, req.body.article_id);
    
    res.status(200).json({
      success: true,
      message: result.message,
      data: { bookmarked: result.bookmarked },
    });
  });
  
  getBookmarkedArticles = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await educationService.getBookmarkedArticles(req.user!.id, req.query);
    
    res.status(200).json({
      success: true,
      data: result.articles,
      pagination: result.pagination,
    });
  });
}