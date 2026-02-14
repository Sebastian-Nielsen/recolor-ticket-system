import { useQuery } from '@tanstack/vue-query';
import { partnerKeys } from '../api/queryKeys';
import { fetchPartners } from '../api/fetchers';

export function usePartnersQuery() {
  return useQuery({
    queryKey: partnerKeys.all,
    queryFn: fetchPartners,
    staleTime: 5 * 60 * 1000, // 5 minutes — partners rarely change
  });
}
