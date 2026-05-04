import { Router } from 'express';
import { ChildrenController } from './children.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validation.middleware';
import {
  createChildSchema,
  updateChildSchema,
  getChildSchema,
  deleteChildSchema,
} from './children.validation';

const router = Router();
const childrenController = new ChildrenController();

router.post('/', authenticate, validate(createChildSchema), childrenController.create);
router.get('/', authenticate, childrenController.getAll);
router.get('/:id', authenticate, validate(getChildSchema), childrenController.getById);
router.put('/:id', authenticate, validate(updateChildSchema), childrenController.update);
router.delete('/:id', authenticate, validate(deleteChildSchema), childrenController.delete);

export default router;