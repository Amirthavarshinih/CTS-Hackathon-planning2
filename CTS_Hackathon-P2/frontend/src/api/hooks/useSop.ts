import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../client';
import { queryKeys } from '../queryKeys';
import type { Page, SopPlan, SopPlanItem, PlantCapacityRow, MarkdownRecommendation } from '../../types/api';

export function useSopPlan(id: number) {
  return useQuery({
    queryKey: queryKeys.sop.plan(id),
    queryFn: () => apiClient.get<SopPlan>(`/api/sop/plan/${id}`),
    staleTime: 30_000,
  });
}

export function useSopItems(planId: number, params?: { status?: string }) {
  return useQuery({
    queryKey: queryKeys.sop.items(planId, params),
    queryFn: () =>
      apiClient.get<Page<SopPlanItem>>('/api/sop/items', {
        planId,
        ...(params?.status && { status: params.status }),
      }),
    staleTime: 30_000,
  });
}

export function useSopCapacity(planId: number) {
  return useQuery({
    queryKey: queryKeys.sop.capacity(planId),
    queryFn: () => apiClient.get<Page<PlantCapacityRow>>('/api/sop/capacity', { planId }),
    staleTime: 30_000,
  });
}

export function useSopMarkdown(planId: number) {
  return useQuery({
    queryKey: queryKeys.sop.markdown(planId),
    queryFn: () => apiClient.get<Page<MarkdownRecommendation>>('/api/sop/markdown', { planId }),
    staleTime: 60_000,
  });
}

export function useRunSop() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (planId: number) => apiClient.post('/api/sop/run', { planId }),
    onSuccess: (_data, planId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sop.plan(planId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.sop.items(planId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.sop.capacity(planId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.controlTower.summary() });
    },
  });
}

export function useLockPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (planId: number) => apiClient.post('/api/sop/lock', { planId }),
    onSuccess: (_data, planId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sop.plan(planId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.controlTower.summary() });
    },
  });
}
