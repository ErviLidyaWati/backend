//baru

// src/middlewares/apikey.middleware.ts
// File BARU — middleware penjaga route tenaga kesehatan menggunakan API key,
// bukan JWT. Web dashboard cukup kirim header:
//   X-Nakes-Key: <nilai NAKES_API_KEY di .env>

import { Request, Response, NextFunction } from 'express';

export function nakesApiKey(req: Request, res: Response, next: NextFunction): void {
  const key = req.headers['x-nakes-key'] as string | undefined;

  const validKey = process.env.NAKES_API_KEY;

  if (!validKey) {
    // Jika env belum di-set, tolak semua request agar tidak bocor secara diam-diam
    res.status(500).json({ success: false, message: 'NAKES_API_KEY belum dikonfigurasi di server.' });
    return;
  }

  if (!key || key !== validKey) {
    res.status(401).json({ success: false, message: 'API key tidak valid atau tidak disertakan.' });
    return;
  }

  next();
}