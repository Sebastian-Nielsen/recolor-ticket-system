import express, { Request, Response, Router } from 'express';
import { supabase } from '../lib/supabase';
import { toApprovedPhoto } from '../lib/mappers';

const router: Router = express.Router();

// ─── GET /api/approved — list all approved photos ────────────────────────────
router.get('/', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('approved_photos').select('*');
    if (error) return res.status(500).json({ error: error.message });

    res.json((data || []).map(toApprovedPhoto));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
