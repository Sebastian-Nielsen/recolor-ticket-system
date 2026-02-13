import express, { Request, Response, Router } from 'express';
import { supabase } from '../lib/supabase';
import { toPartner } from '../lib/mappers';

const router: Router = express.Router();

// ─── GET /api/partners — list partners with workload stats ───────────────────
router.get('/', async (req: Request, res: Response) => {
  try {
    const [partnersRes, ticketsRes] = await Promise.all([
      supabase.from('partners').select('*'),
      supabase.from('tickets').select('partner_id, status'),
    ]);

    if (partnersRes.error) return res.status(500).json({ error: partnersRes.error.message });

    const tickets = ticketsRes.data || [];
    const enriched = (partnersRes.data || []).map((p: any) => {
      const partnerTickets = tickets.filter((t: any) => t.partner_id === p.id);
      return {
        ...toPartner(p),
        activeTickets: partnerTickets.filter(
          (t: any) => !['Completed', 'Rejected', 'Approved'].includes(t.status)
        ).length,
        totalTickets: partnerTickets.length,
        completedTickets: partnerTickets.filter(
          (t: any) => ['Completed', 'Approved'].includes(t.status)
        ).length,
      };
    });

    res.json(enriched);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
