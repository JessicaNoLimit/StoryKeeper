import { useQuery } from '@tanstack/react-query';
import { getJournalCalendarDays } from '../../services/httpClient.js';

export function useJournalCalendarDaysQuery(filters = {}, enabled = true) {
  return useQuery({
    queryKey: ['journal', 'calendar-days', filters],
    queryFn: () => getJournalCalendarDays(filters),
    enabled,
    staleTime: 0,
  });
}
