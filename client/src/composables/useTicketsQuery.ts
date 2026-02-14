import { computed, type Ref } from 'vue';
import { useMutation, useQuery, useInfiniteQuery, useQueryClient } from '@tanstack/vue-query';
import { ticketKeys, dashboardKeys, approvedKeys } from '../api/queryKeys';
import * as api from '../api/fetchers';
import type { TicketListParams, PaginatedResponse, Ticket } from '../../../shared/types';

export function useTicketsQuery(
  params: Ref<Omit<TicketListParams, 'cursor' | 'limit'>>,
) {
  return useInfiniteQuery<PaginatedResponse<Ticket>, Error, { pages: PaginatedResponse<Ticket>[]; pageParams: (string | null)[] }, readonly unknown[], string | null>({
    queryKey: computed(() => ticketKeys.list(params.value)),
    queryFn: ({ pageParam }) =>
      api.fetchTickets({ ...params.value, cursor: pageParam ?? undefined }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function useAllTicketsQuery(
  params: Ref<Omit<TicketListParams, 'cursor' | 'limit'>>,
) {
  return useQuery<Ticket[]>({
    queryKey: computed(() => ticketKeys.list(params.value)),
    queryFn: async () => {
      const res = await api.fetchTickets({ ...params.value, limit: 1000 });
      return res.data;
    },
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
