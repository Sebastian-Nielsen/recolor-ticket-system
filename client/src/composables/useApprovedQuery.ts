import { useQuery } from '@tanstack/vue-query';
import { approvedKeys } from '../api/queryKeys';
import { fetchApproved } from '../api/fetchers';

export function useApprovedQuery() {
  return useQuery({
    queryKey: approvedKeys.all,
    queryFn: fetchApproved,
  });
}
