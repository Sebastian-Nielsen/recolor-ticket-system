import { useQuery } from '@tanstack/vue-query';
import { dashboardKeys } from '../api/queryKeys';
import { fetchDashboard } from '../api/fetchers';

export function useDashboardQuery() {
  return useQuery({
    queryKey: dashboardKeys.all,
    queryFn: fetchDashboard,
  });
}
