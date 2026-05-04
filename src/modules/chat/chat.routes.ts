import { Router } from 'express';
import { ChatController } from './chat.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validation.middleware';
import {
  createSessionSchema,
  sendMessageSchema,
  getSessionSchema,
  deleteSessionSchema,
} from './chat.validation';

const router = Router();
const chatController = new ChatController();

router.post('/sessions', authenticate, validate(createSessionSchema), chatController.createSession);
router.get('/sessions', authenticate, chatController.getSessions);
router.get('/sessions/:id', authenticate, validate(getSessionSchema), chatController.getSessionById);
router.get('/sessions/:id/messages', authenticate, validate(getSessionSchema), chatController.getMessages);
router.post('/messages', authenticate, validate(sendMessageSchema), chatController.sendMessage);
router.delete('/sessions/:id', authenticate, validate(deleteSessionSchema), chatController.deleteSession);

export default router;