import { useMutation, useQueryClient } from '@tanstack/react-query';
import { generateJournalNarrative } from '../../services/httpClient.js';

export function useJournalGenerateNarrativeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateJournalNarrative,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['journal'] });
    },
  });
}
