import { useQuery } from '@tanstack/react-query';
import { getJournalEntries } from '../../services/httpClient.js';

export function useJournalEntriesQuery(filters = {}, enabled = true) {
  return useQuery({
    queryKey: ['journal', 'entries', filters],
    queryFn: () => getJournalEntries(filters),
    enabled,
    staleTime: 0,
  });
}
