import { defineStore } from 'pinia';
import { ref } from 'vue';
import { useAuthStore } from './auth';
import type {DashboardStats, Partner, Ticket} from "../../../shared/types.ts";

export const useTicketStore = defineStore('tickets', () => {
  const tickets = ref<Ticket[]>([]);
  const currentTicket = ref<Ticket | null>(null);
  const dashboard = ref<DashboardStats | null>(null);
  const approvedPhotos = ref<any[]>([]); // Using any for approved photos as their type isn't fully defined yet
  const partners = ref<Partner[]>([]);
  const loading = ref(false);

  function headers() {
    return useAuthStore().authHeaders();
  }

  // ─── Tickets ─────────────────────────────────────────────────────────────────
  async function fetchTickets(filters: { status?: string; priority?: string; partnerId?: string } = {}) {
    loading.value = true;
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.priority) params.set('priority', filters.priority);
    if (filters.partnerId) params.set('partnerId', filters.partnerId);
    const qs = params.toString() ? `?${params}` : '';
    const res = await fetch(`/api/tickets${qs}`, { headers: headers() });
    tickets.value = await res.json();
    loading.value = false;
  }

  async function fetchTicket(id: string) {
    loading.value = true;
    const res = await fetch(`/api/tickets/${id}`, { headers: headers() });
    currentTicket.value = await res.json();
    loading.value = false;
  }

  async function createTicket(data: Partial<Ticket>) {
    const res = await fetch('/api/tickets', {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(data),
    });
    return res.json();
  }

  async function sendToPartner(id: string) {
    const res = await fetch(`/api/tickets/${id}/send`, { method: 'POST', headers: headers() });
    return res.json();
  }

  async function simulateProgress(id: string) {
    const res = await fetch(`/api/tickets/${id}/simulate-progress`, { method: 'POST', headers: headers() });
    return res.json();
  }

  async function simulateComplete(id: string) {
    const res = await fetch(`/api/tickets/${id}/simulate-complete`, { method: 'POST', headers: headers() });
    return res.json();
  }

  async function approveTicket(id: string) {
    const res = await fetch(`/api/tickets/${id}/approve`, { method: 'POST', headers: headers() });
    return res.json();
  }

  async function rejectTicket(id: string, reason: string) {
    const res = await fetch(`/api/tickets/${id}/reject`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ reason }),
    });
    return res.json();
  }

  // ─── Dashboard ───────────────────────────────────────────────────────────────
  async function fetchDashboard() {
    const res = await fetch('/api/dashboard', { headers: headers() });
    dashboard.value = await res.json();
  }

  // ─── Approved Photos ─────────────────────────────────────────────────────────
  async function fetchApproved() {
    const res = await fetch('/api/approved', { headers: headers() });
    approvedPhotos.value = await res.json();
  }

  // ─── Partners ────────────────────────────────────────────────────────────────
  async function fetchPartners() {
    const res = await fetch('/api/partners', { headers: headers() });
    partners.value = await res.json();
  }

  return {
    tickets,
    currentTicket,
    dashboard,
    approvedPhotos,
    partners,
    loading,
    fetchTickets,
    fetchTicket,
    createTicket,
    sendToPartner,
    simulateProgress,
    simulateComplete,
    approveTicket,
    rejectTicket,
    fetchDashboard,
    fetchApproved,
    fetchPartners,
  };
});
