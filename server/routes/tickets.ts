import express, { Request, Response, Router } from 'express';
import { supabase } from '../lib/supabase';
import { toTicket, toPartner, toUser } from '../lib/mappers';

const router: Router = express.Router();

// ─── GET /api/tickets — list with optional filters ───────────────────────────
router.get('/', async (req: Request, res: Response) => {
  try {
    let query = supabase.from('tickets').select('*');

    const { status, priority, partnerId } = req.query;
    if (status) query = query.eq('status', status as string);
    if (priority) query = query.eq('priority', priority as string);
    if (partnerId) query = query.eq('partner_id', partnerId as string);

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });

    res.json(data!.map(toTicket));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/tickets/:id — single ticket with partner & creator detail ──────
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { data: ticket, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !ticket) return res.status(404).json({ error: 'Ticket not found' });

    const [partnerRes, creatorRes] = await Promise.all([
      supabase.from('partners').select('*').eq('id', ticket.partner_id).single(),
      supabase.from('users').select('*').eq('id', ticket.created_by).single(),
    ]);

    res.json({
      ...toTicket(ticket),
      partner: partnerRes.data ? toPartner(partnerRes.data) : null,
      creator: creatorRes.data ? toUser(creatorRes.data) : null,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tickets — create a new ticket ────────────────────────────────
router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body;

    const { data: idResult, error: idError } = await supabase.rpc('get_next_ticket_id');
    if (idError) return res.status(500).json({ error: idError.message });

    const row = {
      id: idResult,
      photo_id: body.photoId || `PHOTO-${Date.now()}`,
      title: body.title || 'Untitled Ticket',
      description: body.description || '',
      style: body.style || '',
      priority: body.priority || 'Medium',
      status: 'Pending',
      partner_id: body.partnerId || 'p1',
      partner_status: null,
      created_by: req.userId || 'u1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      images: body.images || [],
      pantone_colors: body.pantoneColors || [],
      aop_pattern: body.aopPattern || '',
      notes: body.notes || '',
    };

    const { data, error } = await supabase.from('tickets').insert(row).select().single();
    if (error) return res.status(500).json({ error: error.message });

    res.status(201).json(toTicket(data));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/tickets/:id — update ticket fields ──────────────────────────
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const body = req.body;
    const updates: Record<string, any> = { updated_at: new Date().toISOString() };

    // Map camelCase body fields to snake_case columns
    const fieldMap: Record<string, string> = {
      photoId: 'photo_id',
      title: 'title',
      description: 'description',
      style: 'style',
      priority: 'priority',
      status: 'status',
      partnerId: 'partner_id',
      partnerStatus: 'partner_status',
      pantoneColors: 'pantone_colors',
      aopPattern: 'aop_pattern',
      notes: 'notes',
      images: 'images',
      rejectionReason: 'rejection_reason',
    };

    for (const [camel, snake] of Object.entries(fieldMap)) {
      if (body[camel] !== undefined) updates[snake] = body[camel];
    }

    const { data, error } = await supabase
      .from('tickets')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(404).json({ error: 'Ticket not found' });

    res.json(toTicket(data));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tickets/:id/send — send to partner ───────────────────────────
router.post('/:id/send', async (req: Request, res: Response) => {
  try {
    const now = new Date().toISOString();

    const { data: ticket, error } = await supabase
      .from('tickets')
      .update({ status: 'Sent', partner_status: 'received', updated_at: now })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !ticket) return res.status(404).json({ error: 'Ticket not found' });

    const { data: partner } = await supabase
      .from('partners')
      .select('*')
      .eq('id', ticket.partner_id)
      .single();

    res.json({
      message: `Ticket ${ticket.id} sent to ${partner?.name || 'partner'}`,
      ticket: toTicket(ticket),
      partnerReceipt: {
        receivedAt: now,
        partnerId: ticket.partner_id,
        partnerName: partner?.name,
        estimatedCompletion: partner?.avg_turnaround,
        confirmationCode: `RCV-${Date.now().toString(36).toUpperCase()}`,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tickets/:id/simulate-progress ────────────────────────────────
router.post('/:id/simulate-progress', async (req: Request, res: Response) => {
  try {
    const { data: ticket, error } = await supabase
      .from('tickets')
      .update({ status: 'In Progress', partner_status: 'in_progress', updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !ticket) return res.status(404).json({ error: 'Ticket not found' });

    res.json({ message: 'Partner started work', ticket: toTicket(ticket) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tickets/:id/simulate-complete ─────────────────────────────────
router.post('/:id/simulate-complete', async (req: Request, res: Response) => {
  try {
    const { data: ticket, error } = await supabase
      .from('tickets')
      .update({ status: 'Completed', partner_status: 'delivered', updated_at: new Date().toISOString() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !ticket) return res.status(404).json({ error: 'Ticket not found' });

    res.json({ message: 'Partner delivered results', ticket: toTicket(ticket) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tickets/:id/approve — manager only ───────────────────────────
router.post('/:id/approve', async (req: Request, res: Response) => {
  try {
    // Fetch ticket first to check status
    const { data: ticket, error: fetchErr } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (fetchErr || !ticket) return res.status(404).json({ error: 'Ticket not found' });
    if (ticket.status !== 'Completed') {
      return res.status(400).json({ error: 'Only completed tickets can be approved' });
    }

    const now = new Date().toISOString();
    const approvedId = `AP-${Date.now().toString(36).toUpperCase()}`;

    const approved = {
      id: approvedId,
      ticket_id: ticket.id,
      title: ticket.title,
      images: ticket.images,
      pantone_colors: ticket.pantone_colors,
      aop_pattern: ticket.aop_pattern,
      approved_by: req.userId,
      approved_at: now,
    };

    const { error: insertErr } = await supabase.from('approved_photos').insert(approved);
    if (insertErr) return res.status(500).json({ error: insertErr.message });

    const { error: updateErr } = await supabase
      .from('tickets')
      .update({ status: 'Approved', updated_at: now })
      .eq('id', req.params.id);

    if (updateErr) return res.status(500).json({ error: updateErr.message });

    res.json({
      message: 'Ticket approved and stored in library',
      approved: {
        id: approvedId,
        ticketId: ticket.id,
        title: ticket.title,
        images: ticket.images,
        pantoneColors: ticket.pantone_colors,
        aopPattern: ticket.aop_pattern,
        approvedBy: req.userId,
        approvedAt: now,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/tickets/:id/reject — manager only ────────────────────────────
router.post('/:id/reject', async (req: Request, res: Response) => {
  try {
    const reason = req.body.reason || 'No reason provided';

    const { data: ticket, error } = await supabase
      .from('tickets')
      .update({
        status: 'Rejected',
        partner_status: 'rejected',
        rejection_reason: reason,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error || !ticket) return res.status(404).json({ error: 'Ticket not found' });

    res.json({ message: 'Ticket rejected and returned to queue', ticket: toTicket(ticket) });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
