import { Router } from 'express';
import { GrowthController } from './growth.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validation.middleware';
import {
  createGrowthEntrySchema,
  updateGrowthEntrySchema,
  getGrowthEntrySchema,
  getGrowthHistorySchema,
  getGrowthChartSchema,
} from './growth.validation';

const router = Router();
const growthController = new GrowthController();

router.post('/', authenticate, validate(createGrowthEntrySchema), growthController.createEntry);
router.get('/history/:childId', authenticate, validate(getGrowthHistorySchema), growthController.getHistory);
router.get('/chart/:childId', authenticate, validate(getGrowthChartSchema), growthController.getChartData);
router.get('/:id', authenticate, validate(getGrowthEntrySchema), growthController.getById);
router.put('/:id', authenticate, validate(updateGrowthEntrySchema), growthController.update);
router.delete('/:id', authenticate, validate(getGrowthEntrySchema), growthController.delete);

export default router;