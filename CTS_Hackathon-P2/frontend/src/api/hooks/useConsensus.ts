import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../client';
import { queryKeys } from '../queryKeys';
import type { Page, ConsensusSummary, Conflict } from '../../types/api';

export function useConsensusScore(planId: number) {
  return useQuery({
    queryKey: queryKeys.consensus.score(planId),
    queryFn: () => apiClient.get<ConsensusSummary>('/api/consensus/score', { planId }),
    staleTime: 20_000,
  });
}

export function useConflicts(planId: number, params?: { status?: string; severity?: string }) {
  return useQuery({
    queryKey: queryKeys.consensus.conflicts(planId, params),
    queryFn: () =>
      apiClient.get<Page<Conflict>>('/api/consensus/conflicts', {
        planId,
        ...(params?.status && { status: params.status }),
        ...(params?.severity && { severity: params.severity }),
      }),
    staleTime: 20_000,
  });
}

export function useApprove() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      sopPlanId: number;
      department: string;
      approvalState: string;
      comment?: string;
    }) => apiClient.post('/api/consensus/approve', payload),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.consensus.score(vars.sopPlanId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.controlTower.summary() });
    },
  });
}

export function useResolveConflict() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ conflictId, resolution }: { conflictId: number; sopPlanId: number; resolution: string }) =>
      apiClient.post(`/api/consensus/conflict/${conflictId}/resolve`, { resolution }),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.consensus.conflicts(vars.sopPlanId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.consensus.score(vars.sopPlanId) });
    },
  });
}
