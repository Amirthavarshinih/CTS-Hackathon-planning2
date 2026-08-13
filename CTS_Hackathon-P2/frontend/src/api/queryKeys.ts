// Centralised TanStack Query cache key factory for P2 S&OP.

export const queryKeys = {
  // S1 Control Tower
  controlTower: {
    summary: () => ['control-tower', 'summary'] as const,
  },

  // Alerts
  alerts: {
    list: (params?: { status?: string; limit?: number }) =>
      ['alerts', params] as const,
  },

  // S2 Demand
  demand: {
    forecast: (params?: { period?: string; category?: string }) =>
      ['demand', 'forecast', params] as const,
    accuracy: () => ['demand', 'accuracy'] as const,
  },

  // S3 S&OP Workspace
  sop: {
    plan: (id: number) => ['sop', 'plan', id] as const,
    items: (planId: number, params?: { status?: string }) =>
      ['sop', 'items', planId, params] as const,
    capacity: (planId: number) => ['sop', 'capacity', planId] as const,
    inventory: (planId: number) => ['sop', 'inventory', planId] as const,
    markdown: (planId: number) => ['sop', 'markdown', planId] as const,
  },

  // S4 Consensus
  consensus: {
    score: (planId: number) => ['consensus', 'score', planId] as const,
    conflicts: (planId: number, params?: { status?: string; severity?: string }) =>
      ['consensus', 'conflicts', planId, params] as const,
  },

  // S5 What-If Scenarios
  scenarios: {
    list: () => ['scenarios'] as const,
    result: (scenarioId: number) => ['scenarios', 'result', scenarioId] as const,
  },

  // S6 Monitoring
  monitoring: {
    planVsActual: (params?: { period?: string }) =>
      ['monitoring', 'plan-vs-actual', params] as const,
    modelMetrics: () => ['monitoring', 'model-metrics'] as const,
    dataQuality: () => ['monitoring', 'data-quality'] as const,
  },
} as const;
