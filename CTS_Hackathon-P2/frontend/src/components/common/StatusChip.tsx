import { Chip } from '@mui/material';
import type { ChipProps } from '@mui/material';
import type { FeasibilityStatus, RiskCategory, Severity, SolverStatus } from '../../types/api';
import {
  feasibilityToColor, feasibilityToLabel,
  riskToColor,
  severityToColor, severityToLabel,
  solverToColor, solverToLabel,
  supplyToColor, type SupplyStatus,
  capacityToColor, type CapacityStatus,
  delayToColor, delayToLabel, type DelayClass,
  approvalToColor, type ApprovalState,
  mappingToColor, type MappingType,
  bomSourceToColor, bomSourceToLabel, type BomSource,
} from '../../utils/status';

// ─────────────────────────────────────────────────────────────────────────────
// StatusChip — §27.1 variant: 'feasibility' | 'risk' | 'stock' | 'solver'
// All colour decisions go through utils/status.ts — never hardcoded here.
// ─────────────────────────────────────────────────────────────────────────────

type StatusChipVariant =
  | 'feasibility'
  | 'risk'
  | 'severity'
  | 'stock'
  | 'solver'
  | 'capacity'
  | 'delay'
  | 'approval'
  | 'mapping'
  | 'bom';

interface StatusChipProps {
  variant: StatusChipVariant;
  value:   string;
  size?:   ChipProps['size'];
  sx?:     ChipProps['sx'];
}

function getChipConfig(variant: StatusChipVariant, value: string): {
  label: string;
  color: ChipProps['color'];
} {
  switch (variant) {
    case 'feasibility': {
      const s = value as FeasibilityStatus;
      return { label: feasibilityToLabel(s), color: feasibilityToColor(s) };
    }
    case 'risk': {
      const r = value as RiskCategory;
      return { label: r.charAt(0) + r.slice(1).toLowerCase(), color: riskToColor(r) };
    }
    case 'severity': {
      const sv = value as Severity;
      return { label: severityToLabel(sv), color: severityToColor(sv) };
    }
    case 'stock': {
      const ss = value as SupplyStatus;
      return {
        label: ss.charAt(0) + ss.slice(1).toLowerCase(),
        color: supplyToColor(ss),
      };
    }
    case 'solver': {
      const sol = value as SolverStatus;
      return { label: solverToLabel(sol), color: solverToColor(sol) };
    }
    case 'capacity': {
      const cs = value as CapacityStatus;
      const labels: Record<CapacityStatus, string> = { AVAILABLE: 'Available', NEAR_FULL: 'Near Full', OVERLOADED: 'Overloaded' };
      return { label: labels[cs], color: capacityToColor(cs) };
    }
    case 'delay': {
      const dc = value as DelayClass;
      return { label: delayToLabel(dc), color: delayToColor(dc) };
    }
    case 'approval': {
      const ap = value as ApprovalState;
      const labels: Record<ApprovalState, string> = { APPROVED: 'Approved', CONDITIONAL: 'Conditional', PENDING: 'Pending', REJECTED: 'Rejected' };
      return { label: labels[ap], color: approvalToColor(ap) };
    }
    case 'mapping': {
      const mt = value as MappingType;
      const labels: Record<MappingType, string> = { EXACT: 'Exact', GRADE_ROLLUP: 'Grade Rollup', ASSUMED: 'Assumed', SYNTHETIC: 'Synthetic' };
      return { label: labels[mt], color: mappingToColor(mt) as ChipProps['color'] };
    }
    case 'bom': {
      const bs = value as BomSource;
      return { label: bomSourceToLabel(bs), color: bomSourceToColor(bs) };
    }
    default:
      return { label: value, color: 'default' };
  }
}

export default function StatusChip({ variant, value, size = 'small', sx }: StatusChipProps) {
  const { label, color } = getChipConfig(variant, value);
  return (
    <Chip
      label={label}
      color={color}
      size={size}
      variant="filled"
      sx={{
        fontWeight: 600,
        letterSpacing: '0.01em',
        ...sx,
      }}
    />
  );
}
