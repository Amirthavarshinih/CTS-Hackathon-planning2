import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../client';
import { queryKeys } from '../queryKeys';
import type { ControlTowerSummary, Page, Alert } from '../../types/api';

export function useControlTowerSummary() {
  return useQuery({
    queryKey: queryKeys.controlTower.summary(),
    queryFn: () => apiClient.get<ControlTowerSummary>('/api/control-tower/summary'),
    staleTime: 30_000,
  });
}

export function useAlerts(params?: { status?: string; limit?: number }) {
  return useQuery({
    queryKey: queryKeys.alerts.list(params),
    queryFn: () =>
      apiClient.get<Page<Alert>>('/api/alerts', {
        ...(params?.status && { status: params.status }),
        ...(params?.limit && { limit: params.limit }),
      }),
    staleTime: 15_000,
  });
}
