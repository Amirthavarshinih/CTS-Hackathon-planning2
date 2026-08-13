import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../client';
import { queryKeys } from '../queryKeys';
import type { Page, PlanVsActual, ModelPerformance, DataQualityReport } from '../../types/api';

export function usePlanVsActual(params?: { period?: string }) {
  return useQuery({
    queryKey: queryKeys.monitoring.planVsActual(params),
    queryFn: () =>
      apiClient.get<Page<PlanVsActual>>('/api/monitoring/plan-vs-actual', {
        ...(params?.period && { period: params.period }),
      }),
    staleTime: 60_000,
  });
}

export function useModelMetrics() {
  return useQuery({
    queryKey: queryKeys.monitoring.modelMetrics(),
    queryFn: () => apiClient.get<Page<ModelPerformance>>('/api/monitoring/model-metrics'),
    staleTime: 300_000,
  });
}

export function useDataQuality() {
  return useQuery({
    queryKey: queryKeys.monitoring.dataQuality(),
    queryFn: () => apiClient.get<DataQualityReport>('/api/monitoring/data-quality'),
    staleTime: 600_000,
  });
}
