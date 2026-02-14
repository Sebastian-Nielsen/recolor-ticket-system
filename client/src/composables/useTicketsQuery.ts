import { computed, type Ref } from 'vue';
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { ticketKeys, dashboardKeys, approvedKeys } from '../api/queryKeys';
import * as api from '../api/fetchers';

export function useTicketsQuery(filters: Ref<{ status?: string; priority?: string; partnerId?: string }>) {
  return useQuery({
    queryKey: computed(() => ticketKeys.list(filters.value as Record<string, string>)),
    queryFn: () => api.fetchTickets(filters.value),
  });
}

export function useTicketQuery(id: Ref<string>) {
  return useQuery({
    queryKey: computed(() => ticketKeys.detail(id.value)),
    queryFn: () => api.fetchTicket(id.value),
    enabled: computed(() => !!id.value),
  });
}

export function useCreateTicketMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof api.createTicket>[0]) => api.createTicket(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ticketKeys.all });
      qc.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useSendToPartnerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.sendToPartner(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ticketKeys.detail(id) });
      qc.invalidateQueries({ queryKey: ticketKeys.lists() });
      qc.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useSimulateProgressMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.simulateProgress(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ticketKeys.detail(id) });
      qc.invalidateQueries({ queryKey: ticketKeys.lists() });
      qc.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useSimulateCompleteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.simulateComplete(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ticketKeys.detail(id) });
      qc.invalidateQueries({ queryKey: ticketKeys.lists() });
      qc.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useApproveTicketMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.approveTicket(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: ticketKeys.detail(id) });
      qc.invalidateQueries({ queryKey: ticketKeys.lists() });
      qc.invalidateQueries({ queryKey: dashboardKeys.all });
      qc.invalidateQueries({ queryKey: approvedKeys.all });
    },
  });
}

export function useRejectTicketMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => api.rejectTicket(id, reason),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: ticketKeys.detail(id) });
      qc.invalidateQueries({ queryKey: ticketKeys.lists() });
      qc.invalidateQueries({ queryKey: dashboardKeys.all });
    },
  });
}

export function useUploadImagesMutation() {
  return useMutation({
    mutationFn: (files: File[]) => api.uploadImages(files),
  });
}
