  import express, { Request, Response, Router } from 'express';
import { supabase } from '../lib/supabase';
import { toPartner } from '../lib/mappers';

const router: Router = express.Router();

// ─── GET /api/dashboard — KPI statistics ─────────────────────────────────────
router.get('/', async (req: Request, res: Response) => {
  try {
    const [
      totalRes,
      pendingRes,
      sentRes,
      inProgressRes,
      completedRes,
      rejectedRes,
      approvedPhotosRes,
      highPriorityRes,
      partnersRes,
      ticketsRes,
    ] = await Promise.all([ // Todo: Optimize these queries
      supabase.from('tickets').select('*', { count: 'exact', head: true }),
      supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('status', 'Pending'),
      supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('status', 'Sent'),
      supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('status', 'In Progress'),
      supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('status', 'Completed'),
      supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('status', 'Rejected'),
      supabase.from('approved_photos').select('*', { count: 'exact', head: true }),
      supabase.from('tickets').select('*', { count: 'exact', head: true }).eq('priority', 'High').not('status', 'in', '("Completed","Rejected","Approved")'),
      supabase.from('partners').select('*'),
      supabase.from('tickets').select('partner_id, status'),
    ]);

    const partners = partnersRes.data || [];
    const tickets = ticketsRes.data || [];

    const awaitingApproval = completedRes.count || 0;

    const partnerBreakdown = partners.map((p: any) => {
      const partnerTickets = tickets.filter((t: any) => t.partner_id === p.id);
      return {
        ...toPartner(p),
        activeTickets: partnerTickets.filter(
          (t: any) => !['Completed', 'Rejected', 'Approved'].includes(t.status)
        ).length,
        totalTickets: partnerTickets.length,
      };
    });

    res.json({
      totalTickets: totalRes.count || 0,
      pending: pendingRes.count || 0,
      sent: sentRes.count || 0,
      inProgress: inProgressRes.count || 0,
      completed: completedRes.count || 0,
      rejected: rejectedRes.count || 0,
      awaitingApproval,
      approvedPhotos: approvedPhotosRes.count || 0,
      highPriority: highPriorityRes.count || 0,
      partnerBreakdown,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
