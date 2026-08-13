import React, { createContext, useContext, useState } from 'react';

// §24.1 — active sop_plan_id + version + status.
// Components read this to know which plan they're operating on.

type PlanStatus = 'DRAFT' | 'UNDER_REVISION' | 'LOCKED';

interface PlanContextValue {
  sopPlanId: number;
  planVersion: string;
  planStatus: PlanStatus;
  planningPeriod: string;
  setPlan: (plan: {
    sopPlanId: number;
    planVersion: string;
    planStatus: PlanStatus;
    planningPeriod: string;
  }) => void;
}

const PlanContext = createContext<PlanContextValue | null>(null);

const DEFAULT_PLAN = {
  sopPlanId: 1,
  planVersion: 'v3',
  planStatus: 'UNDER_REVISION' as PlanStatus,
  planningPeriod: 'Aug 2026',
};

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [plan, setPlanState] = useState(DEFAULT_PLAN);

  return (
    <PlanContext.Provider
      value={{
        ...plan,
        setPlan: (next) => setPlanState(next),
      }}
    >
      {children}
    </PlanContext.Provider>
  );
}

export function usePlan(): PlanContextValue {
  const ctx = useContext(PlanContext);
  if (!ctx) {
    throw new Error('usePlan must be used within a PlanProvider');
  }
  return ctx;
}
