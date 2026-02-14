import { useAuthStore } from '../stores/auth';
import type { DashboardStats, Partner, Ticket, User, TicketListParams, PaginatedResponse } from '../../../shared/types';

function headers() {
  return useAuthStore().authHeaders();
}

function uploadHeaders() {
  const auth = useAuthStore();
  return {
    'X-User-Id': auth.currentUser?.id || '',
    'X-User-Role': auth.currentUser?.role || 'operator',
  };
}

// ─── Tickets ──────────────────────────────────────────────────────────────────

export async function fetchTickets(params: TicketListParams = {}): Promise<PaginatedResponse<Ticket>> {
  const qs = new URLSearchParams();
  if (params.status) qs.set('status', params.status);
  if (params.priority) qs.set('priority', params.priority);
  if (params.partnerId) qs.set('partnerId', params.partnerId);
  if (params.sortBy) qs.set('sortBy', params.sortBy);
  if (params.sortDirection) qs.set('sortDirection', params.sortDirection);
  if (params.cursor) qs.set('cursor', params.cursor);
  if (params.limit) qs.set('limit', String(params.limit));
  const query = qs.toString() ? `?${qs}` : '';
  const res = await fetch(`/api/tickets${query}`, { headers: headers() });
  return res.json();
}

export async function fetchTicket(id: string): Promise<Ticket> {
  const res = await fetch(`/api/tickets/${id}`, { headers: headers() });
  return res.json();
}

export async function uploadImages(files: File[]): Promise<string[]> {
  const formData = new FormData();
  files.forEach((f) => formData.append('images', f));
  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: uploadHeaders(),
    body: formData,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Upload failed');
  return json.urls;
}

export async function createTicket(data: Partial<Ticket>): Promise<Ticket> {
  const res = await fetch('/api/tickets', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function sendToPartner(id: string) {
  const res = await fetch(`/api/tickets/${id}/send`, { method: 'POST', headers: headers() });
  return res.json();
}

export async function simulateProgress(id: string) {
  const res = await fetch(`/api/tickets/${id}/simulate-progress`, { method: 'POST', headers: headers() });
  return res.json();
}

export async function simulateComplete(id: string) {
  const res = await fetch(`/api/tickets/${id}/simulate-complete`, { method: 'POST', headers: headers() });
  return res.json();
}

export async function approveTicket(id: string) {
  const res = await fetch(`/api/tickets/${id}/approve`, { method: 'POST', headers: headers() });
  return res.json();
}

export async function rejectTicket(id: string, reason: string) {
  const res = await fetch(`/api/tickets/${id}/reject`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ reason }),
  });
  return res.json();
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export async function fetchDashboard(): Promise<DashboardStats> {
  const res = await fetch('/api/dashboard', { headers: headers() });
  return res.json();
}

// ─── Approved ─────────────────────────────────────────────────────────────────

export async function fetchApproved(): Promise<any[]> {
  const res = await fetch('/api/approved', { headers: headers() });
  return res.json();
}

// ─── Partners ─────────────────────────────────────────────────────────────────

export async function fetchPartners(): Promise<Partner[]> {
  const res = await fetch('/api/partners', { headers: headers() });
  return res.json();
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function fetchUsers(): Promise<User[]> {
  const res = await fetch('/api/users');
  return res.json();
}
