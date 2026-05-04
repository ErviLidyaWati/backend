//router.ts
import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import childrenRoutes from './modules/children/children.routes';
import growthRoutes from './modules/growth/growth.routes';
import educationRoutes from './modules/education/education.routes';
import chatRoutes from './modules/chat/chat.routes';
import nakesRoutes from './features/nakes/nakes.routes';


const router = Router();

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/children', childrenRoutes);
router.use('/growth', growthRoutes);
router.use('/education', educationRoutes);
router.use('/chat', chatRoutes);
router.use('/nakes', nakesRoutes);


router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'StuntingCare API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;