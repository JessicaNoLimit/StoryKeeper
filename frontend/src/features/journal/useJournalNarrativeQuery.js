import { useQuery } from '@tanstack/react-query';
import { getJournalNarrative } from '../../services/httpClient.js';

export function useJournalNarrativeQuery(entryId, enabled = true) {
  return useQuery({
    queryKey: ['journal', 'narrative', entryId],
    queryFn: () => getJournalNarrative(entryId),
    enabled: enabled && Boolean(entryId),
    staleTime: 0,
  });
}
