import { useQuery } from '@tanstack/vue-query';
import { userKeys } from '../api/queryKeys';
import { fetchUsers } from '../api/fetchers';

export function useUsersQuery() {
  return useQuery({
    queryKey: userKeys.all,
    queryFn: fetchUsers,
  });
}
