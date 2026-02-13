import express, { Request, Response, Router } from 'express';
import { supabase } from '../lib/supabase';
import { toUser } from '../lib/mappers';

const router: Router = express.Router();

// ─── GET /api/users — list all users ─────────────────────────────────────────
router.get('/', async (req: Request, res: Response) => {
  try {
    const { data, error } = await supabase.from('users').select('*');
    if (error) return res.status(500).json({ error: error.message });

    res.json((data || []).map(toUser));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
