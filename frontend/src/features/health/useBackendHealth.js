import { useQuery } from '@tanstack/react-query';
import { getHealth } from '../../services/httpClient.js';

export function useBackendHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: getHealth,
  });
}
