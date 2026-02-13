import { Ticket, Partner, User } from '../../shared/types';

export function toTicket(row: any): Ticket {
  return {
    id: row.id,
    photoId: row.photo_id,
    title: row.title,
    description: row.description,
    style: row.style,
    priority: row.priority,
    status: row.status,
    partnerId: row.partner_id,
    partnerStatus: row.partner_status,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    images: row.images,
    pantoneColors: row.pantone_colors,
    aopPattern: row.aop_pattern,
    notes: row.notes,
    rejectionReason: row.rejection_reason,
  };
}

export function toPartner(row: any): Partner {
  return {
    id: row.id,
    name: row.name,
    specialty: row.specialty,
    avgTurnaround: row.avg_turnaround,
  };
}

export function toUser(row: any): User {
  return {
    id: row.id,
    name: row.name,
    role: row.role,
    email: row.email,
  };
}

export function toApprovedPhoto(row: any) {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    title: row.title,
    images: row.images,
    pantoneColors: row.pantone_colors,
    aopPattern: row.aop_pattern,
    approvedBy: row.approved_by,
    approvedAt: row.approved_at,
  };
}
