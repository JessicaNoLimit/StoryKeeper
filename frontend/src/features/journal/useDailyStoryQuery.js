import { useQuery } from '@tanstack/react-query';
import { getDailyStory } from '../../services/httpClient.js';

export function useDailyStoryQuery(date, enabled = true) {
  return useQuery({
    queryKey: ['journal', 'day', date],
    queryFn: () => getDailyStory(date),
    enabled: enabled && Boolean(date),
    staleTime: 0,
  });
}
