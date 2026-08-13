// ─────────────────────────────────────────────────────────────────────────────
// utils/status.ts
// §27.2 rule 3: status colour is semantic, never decorative.
// Single source of truth for status → MUI theme colour mapping.
// Never hardcode a hex in a component — call statusToColor() instead.
// ─────────────────────────────────────────────────────────────────────────────
import type { FeasibilityStatus, RiskCategory, Severity, SolverStatus } from '../types/api';

// ── Feasibility ───────────────────────────────────────────────
export function feasibilityToColor(status: FeasibilityStatus): 'success' | 'warning' | 'error' | 'default' {
  switch (status) {
    case 'FEASIBLE':   return 'success';
    case 'PARTIAL':    return 'warning';
    case 'INFEASIBLE': return 'error';
    case 'PENDING':    return 'default';
  }
}

export function feasibilityToLabel(status: FeasibilityStatus): string {
  switch (status) {
    case 'FEASIBLE':   return 'Feasible';
    case 'PARTIAL':    return 'Partial';
    case 'INFEASIBLE': return 'Infeasible';
    case 'PENDING':    return 'Pending';
  }
}

// ── Risk ──────────────────────────────────────────────────────
export function riskToColor(category: RiskCategory): 'success' | 'warning' | 'error' {
  switch (category) {
    case 'LOW':    return 'success';
    case 'MEDIUM': return 'warning';
    case 'HIGH':   return 'error';
  }
}

// ── Severity ──────────────────────────────────────────────────
export function severityToColor(severity: Severity): 'default' | 'warning' | 'error' {
  switch (severity) {
    case 'LOW':      return 'default';
    case 'MEDIUM':   return 'warning';
    case 'HIGH':     return 'error';
    case 'CRITICAL': return 'error';
  }
}

export function severityToLabel(severity: Severity): string {
  return severity.charAt(0) + severity.slice(1).toLowerCase();
}

// ── Solver status ─────────────────────────────────────────────
export function solverToColor(status: SolverStatus): 'success' | 'warning' | 'error' | 'default' {
  switch (status) {
    case 'OPTIMAL':    return 'success';
    case 'PARTIAL':    return 'warning';
    case 'INFEASIBLE': return 'error';
    case 'TIME_LIMIT': return 'warning';
  }
}

export function solverToLabel(status: SolverStatus): string {
  switch (status) {
    case 'OPTIMAL':    return 'Optimal';
    case 'PARTIAL':    return 'Partial fulfilment';
    case 'INFEASIBLE': return 'Infeasible';
    case 'TIME_LIMIT': return 'Time limit hit';
  }
}

// ── Supply status (SOP items) ─────────────────────────────────
export type SupplyStatus = 'SHORTAGE' | 'SURPLUS' | 'HEALTHY';

export function supplyToColor(status: SupplyStatus): 'error' | 'warning' | 'success' {
  switch (status) {
    case 'SHORTAGE': return 'error';
    case 'SURPLUS':  return 'warning';
    case 'HEALTHY':  return 'success';
  }
}

// ── Capacity status ───────────────────────────────────────────
export type CapacityStatus = 'AVAILABLE' | 'NEAR_FULL' | 'OVERLOADED';

export function capacityToColor(status: CapacityStatus): 'success' | 'warning' | 'error' {
  switch (status) {
    case 'AVAILABLE':  return 'success';
    case 'NEAR_FULL':  return 'warning';
    case 'OVERLOADED': return 'error';
  }
}

// ── Delay class ───────────────────────────────────────────────
export type DelayClass = 'ON_TIME' | 'AT_RISK' | 'LIKELY_LATE';

export function delayToColor(cls: DelayClass): 'success' | 'warning' | 'error' {
  switch (cls) {
    case 'ON_TIME':     return 'success';
    case 'AT_RISK':     return 'warning';
    case 'LIKELY_LATE': return 'error';
  }
}

export function delayToLabel(cls: DelayClass): string {
  switch (cls) {
    case 'ON_TIME':     return 'On Time';
    case 'AT_RISK':     return 'At Risk';
    case 'LIKELY_LATE': return 'Likely Late';
  }
}

// ── Approval state ────────────────────────────────────────────
export type ApprovalState = 'APPROVED' | 'CONDITIONAL' | 'PENDING' | 'REJECTED';

export function approvalToColor(state: ApprovalState): 'success' | 'warning' | 'default' | 'error' {
  switch (state) {
    case 'APPROVED':    return 'success';
    case 'CONDITIONAL': return 'warning';
    case 'PENDING':     return 'default';
    case 'REJECTED':    return 'error';
  }
}

// ── Impact direction ──────────────────────────────────────────
export type ImpactDirection = 'IMPROVED' | 'WORSENED' | 'NEUTRAL';

export function impactToColor(direction: ImpactDirection): 'success' | 'error' | 'default' {
  switch (direction) {
    case 'IMPROVED':  return 'success';
    case 'WORSENED':  return 'error';
    case 'NEUTRAL':   return 'default';
  }
}

// ── Alert status ──────────────────────────────────────────────
export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';

export function alertStatusToColor(status: AlertStatus): 'error' | 'warning' | 'success' {
  switch (status) {
    case 'OPEN':         return 'error';
    case 'ACKNOWLEDGED': return 'warning';
    case 'RESOLVED':     return 'success';
  }
}

// ── Mapping type (crosswalk) ──────────────────────────────────
export type MappingType = 'EXACT' | 'GRADE_ROLLUP' | 'ASSUMED' | 'SYNTHETIC';

export function mappingToColor(type: MappingType): 'success' | 'warning' | 'default' | 'info' {
  switch (type) {
    case 'EXACT':        return 'success';
    case 'GRADE_ROLLUP': return 'warning';
    case 'ASSUMED':      return 'default';
    case 'SYNTHETIC':    return 'info';
  }
}

// ── BOM source ────────────────────────────────────────────────
export type BomSource = 'SOURCE' | 'SYNTHETIC';

export function bomSourceToColor(source: BomSource): 'success' | 'warning' {
  return source === 'SOURCE' ? 'success' : 'warning';
}

export function bomSourceToLabel(source: BomSource): string {
  return source === 'SOURCE' ? 'Data' : 'Synthetic';
}
