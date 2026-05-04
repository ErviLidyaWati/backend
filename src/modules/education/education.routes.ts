import { Router } from 'express';
import { EducationController } from './education.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validation.middleware';
import {
  getCategorySchema,
  getArticleSchema,
  searchArticlesSchema,
  toggleBookmarkSchema,
} from './education.validation';

const router = Router();
const educationController = new EducationController();

router.get('/categories', authenticate, educationController.getAllCategories);
router.get('/categories/:id', authenticate, validate(getCategorySchema), educationController.getCategoryById);
router.get('/categories/:categoryId/articles', authenticate, educationController.getArticlesByCategory);
router.get('/articles', authenticate, educationController.getAllArticles);
router.get('/articles/:id', authenticate, validate(getArticleSchema), educationController.getArticleById);
router.get('/search', authenticate, validate(searchArticlesSchema), educationController.searchArticles);
router.post('/bookmarks', authenticate, validate(toggleBookmarkSchema), educationController.toggleBookmark);
router.get('/bookmarks', authenticate, educationController.getBookmarkedArticles);

export default router;