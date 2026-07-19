import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createJournalEntry } from '../../services/httpClient.js';

export function useJournalCreateEntryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createJournalEntry,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['journal'] });
    },
  });
}
