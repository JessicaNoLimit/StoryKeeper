import { useQuery } from '@tanstack/react-query';
import { getJournalEntry } from '../../services/httpClient.js';

export function useJournalEntryQuery(entryId, enabled = true) {
  return useQuery({
    queryKey: ['journal', 'entry', entryId],
    queryFn: () => getJournalEntry(entryId),
    enabled: enabled && Boolean(entryId),
    staleTime: 0,
  });
}
