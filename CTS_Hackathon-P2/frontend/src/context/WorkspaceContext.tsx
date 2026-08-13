import React, { createContext, useContext, useState } from 'react';
import type { DepartmentName } from '../types/api';

// §24.1 — selected department controls which KPIs, constraints and actions
// are surfaced. NOT authentication.

interface WorkspaceContextValue {
  workspace: DepartmentName;
  setWorkspace: (dept: DepartmentName) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export const DEPARTMENT_LABELS: Record<DepartmentName, string> = {
  SALES: 'Sales',
  MERCHANDISING: 'Merchandising',
  PRODUCTION: 'Production',
  PROCUREMENT: 'Procurement',
  INVENTORY: 'Inventory',
  LOGISTICS: 'Logistics',
};

export const DEPARTMENT_ORDER: DepartmentName[] = [
  'SALES',
  'MERCHANDISING',
  'PRODUCTION',
  'PROCUREMENT',
  'INVENTORY',
  'LOGISTICS',
];

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [workspace, setWorkspace] = useState<DepartmentName>('PROCUREMENT');

  return (
    <WorkspaceContext.Provider value={{ workspace, setWorkspace }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return ctx;
}
