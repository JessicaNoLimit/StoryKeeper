import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateJournalEntry } from '../../services/httpClient.js';

export function useJournalUpdateEntryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ entryId, entryData }) =>
      updateJournalEntry(entryId, entryData),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['journal'] });
    },
  });
}
