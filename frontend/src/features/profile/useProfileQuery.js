import { useQuery } from '@tanstack/react-query';
import { getProfile } from '../../services/httpClient.js';

export function useProfileQuery(enabled = true) {
  return useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
    enabled,
    staleTime: 0,
  });
}
