import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '../client';
import { queryKeys } from '../queryKeys';
import type { Page, ScenarioRequest, ScenarioResult } from '../../types/api';

interface ScenarioPreset {
  scenarioId: number;
  scenarioName: string;
  description: string;
  demandChangePct: number;
  productionCapacityChangePct: number;
  supplierCapacityChangePct: number;
  leadTimeAdjustmentDays: number;
}

export function useScenarios() {
  return useQuery({
    queryKey: queryKeys.scenarios.list(),
    queryFn: () => apiClient.get<Page<ScenarioPreset>>('/api/scenarios'),
    staleTime: 300_000,
  });
}

export function useSimulate() {
  return useMutation({
    mutationFn: (request: ScenarioRequest) =>
      apiClient.post<ScenarioResult>('/api/scenarios/simulate', request),
  });
}
