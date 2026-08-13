import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../client';
import { queryKeys } from '../queryKeys';
import type { Page, DemandForecastRow, ForecastAccuracy } from '../../types/api';

export function useDemandForecast(params?: { period?: string; category?: string }) {
  return useQuery({
    queryKey: queryKeys.demand.forecast(params),
    queryFn: () =>
      apiClient.get<Page<DemandForecastRow>>('/api/demand/forecast', {
        ...(params?.period && { period: params.period }),
        ...(params?.category && { category: params.category }),
      }),
    staleTime: 60_000,
  });
}

export function useForecastAccuracy() {
  return useQuery({
    queryKey: queryKeys.demand.accuracy(),
    queryFn: () => apiClient.get<ForecastAccuracy>('/api/demand/accuracy'),
    staleTime: 60_000,
  });
}

export function useDemandOverride() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { skuId: string; region: string; period: string; overrideQuantity: number }) =>
      apiClient.post('/api/demand/override', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.demand.forecast() });
    },
  });
}
