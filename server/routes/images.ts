import express, { Request, Response, Router } from 'express';
import path from 'path';
import fs from 'fs';

const router: Router = express.Router();

const DATA_DIR = path.join(__dirname, '..', 'data');
const TICKET_DIRS = ['Ticket 1', 'Ticket 2', 'Ticket 3', 'Ticket 4'];

// ─── GET /api/images/:filename — serve ticket images ─────────────────────────
router.get('/:filename', (req: Request, res: Response) => {
  const filename = decodeURIComponent(req.params.filename as string);

  for (const dir of TICKET_DIRS) {
    const imgPath = path.join(DATA_DIR, dir, filename);
    if (fs.existsSync(imgPath)) {
      return res.sendFile(imgPath);
    }
  }

  res.status(404).json({ error: 'Image not found' });
});

export default router;
