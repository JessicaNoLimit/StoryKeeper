import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteJournalEntry } from '../../services/httpClient.js';

export function useJournalDeleteEntryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteJournalEntry,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['journal'] });
    },
  });
}
