import type { TicketListParams } from '../../../shared/types';

export const ticketKeys = {
  all: ['tickets'] as const,
  lists: () => [...ticketKeys.all, 'list'] as const,
  list: (params: Omit<TicketListParams, 'cursor' | 'limit'>) =>
    [...ticketKeys.lists(), params] as const,
  details: () => [...ticketKeys.all, 'detail'] as const,
  detail: (id: string) => [...ticketKeys.details(), id] as const,
};

export const dashboardKeys = {
  all: ['dashboard'] as const,
};

export const approvedKeys = {
  all: ['approved'] as const,
};

export const partnerKeys = {
  all: ['partners'] as const,
};

export const userKeys = {
  all: ['users'] as const,
};
