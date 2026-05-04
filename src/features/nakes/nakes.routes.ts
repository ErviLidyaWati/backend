// src/features/nakes/nakes.routes.ts

import { Router } from 'express';
import { NakesController } from './nakes.controller';
import { nakesApiKey } from '../../middlewares/apikey.middleware';

const router = Router();
const nakesController = new NakesController();

// Semua route wajib menyertakan header: X-Nakes-Key: <NAKES_API_KEY>
router.use(nakesApiKey);

// GET /api/nakes/children              → semua anak + data terbaru + info ortu
router.get('/children', nakesController.getAllChildren);

// GET /api/nakes/children/:id/growth   → detail 1 anak + semua riwayat pertumbuhan
router.get('/children/:id/growth', nakesController.getChildDetail);

export default router;