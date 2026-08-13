import React from 'react';
import { Box, Chip, Typography, Tooltip } from '@mui/material';
import { CheckCircle, Warning, Cancel, HourglassEmpty } from '@mui/icons-material';
import { useControlTowerSummary } from '../../api/hooks/useControlTower';
import type { FeasibilityCheck, FeasibilityStatus } from '../../types/api';

// P2 Display Checks: Demand, Production, Inventory, Consensus
const CHECK_LABELS: Record<string, string> = {
  DELIVERY:    'Demand',
  PRODUCTION:  'Production Capacity',
  INVENTORY:   'Inventory Targets',
  RISK:        'S&OP Consensus',
};

const DISPLAY_ORDER = ['DELIVERY', 'PRODUCTION', 'INVENTORY', 'RISK'];

function CheckSegment({ check }: { check: FeasibilityCheck }) {
  const passed = check.passed;
  const label  = CHECK_LABELS[check.checkName] ?? check.checkName;

  const icon = passed
    ? <CheckCircle sx={{ fontSize: 14 }} />
    : <Cancel      sx={{ fontSize: 14 }} />;

  const chip = (
    <Chip
      icon={icon}
      label={label}
      size="small"
      sx={{
        height: 26,
        fontSize: '0.72rem',
        fontWeight: 600,
        letterSpacing: '0.01em',
        borderRadius: '4px',
        backgroundColor: passed ? 'rgba(46,125,91,0.12)'  : 'rgba(193,68,46,0.12)',
        color:           passed ? 'success.main'           : 'error.main',
        border: '1px solid',
        borderColor:     passed ? 'rgba(46,125,91,0.30)'  : 'rgba(193,68,46,0.30)',
        '& .MuiChip-icon': {
          color: passed ? 'success.main' : 'error.main',
          marginLeft: '6px',
        },
        cursor: check.failingEntities.length > 0 ? 'help' : 'default',
        transition: 'all 0.15s ease',
        '&:hover': {
          backgroundColor: passed ? 'rgba(46,125,91,0.18)' : 'rgba(193,68,46,0.18)',
        },
      }}
    />
  );

  return (
    <Tooltip
      title={
        <Box>
          <Typography variant="caption" fontWeight={600}>{check.message}</Typography>
          {check.failingEntities.length > 0 && (
            <Typography variant="caption" display="block" sx={{ mt: 0.5, opacity: 0.85 }}>
              Failing: {check.failingEntities.slice(0, 5).join(', ')}
            </Typography>
          )}
        </Box>
      }
      placement="bottom"
      arrow
    >
      {chip}
    </Tooltip>
  );
}

function OverallBadge({ status }: { status: FeasibilityStatus }) {
  const config = {
    FEASIBLE:   { label: 'FEASIBLE',   color: 'success.main', bg: 'rgba(46,125,91,0.10)',  icon: <CheckCircle  sx={{ fontSize: 14 }} /> },
    PARTIAL:    { label: 'PARTIAL',    color: 'warning.main', bg: 'rgba(208,138,30,0.10)', icon: <Warning      sx={{ fontSize: 14 }} /> },
    INFEASIBLE: { label: 'INFEASIBLE', color: 'error.main',   bg: 'rgba(193,68,46,0.10)',  icon: <Cancel       sx={{ fontSize: 14 }} /> },
    PENDING:    { label: 'PENDING',    color: 'text.secondary',bg: 'rgba(0,0,0,0.06)',     icon: <HourglassEmpty sx={{ fontSize: 14 }} /> },
  }[status];

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1.5, py: 0.25,
               borderRadius: '4px', backgroundColor: config.bg, border: '1px solid',
               borderColor: config.color, color: config.color }}>
      {config.icon}
      <Typography variant="caption" fontWeight={700} letterSpacing="0.06em" sx={{ color: 'inherit' }}>
        {config.label}
      </Typography>
    </Box>
  );
}

export default function P2FeasibilityRibbon() {
  const { data, isLoading } = useControlTowerSummary();

  if (isLoading || !data) {
    return (
      <Box sx={{ height: 40, backgroundColor: '#F7F8FA', borderBottom: '1px solid #E3E6EB',
                 display: 'flex', alignItems: 'center', px: 3 }}>
        <Typography variant="caption" color="text.secondary">Loading S&OP feasibility…</Typography>
      </Box>
    );
  }

  const orderedChecks = DISPLAY_ORDER.map(name =>
    data.feasibilityChecks.find(c => c.checkName === name)
  ).filter((c): c is FeasibilityCheck => !!c);

  return (
    <Box
      sx={{
        height: 44,
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E3E6EB',
        display: 'flex',
        alignItems: 'center',
        px: 3,
        gap: 1.5,
        position: 'sticky',
        top: 56,
        zIndex: 1099,
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      }}
    >
      <Typography
        variant="caption"
        fontWeight={600}
        color="text.secondary"
        sx={{ letterSpacing: '0.06em', textTransform: 'uppercase', mr: 0.5, whiteSpace: 'nowrap' }}
      >
        S&OP Feasibility
      </Typography>

      {orderedChecks.map((check, idx) => (
        <React.Fragment key={check.checkName}>
          <CheckSegment check={check} />
          {idx < orderedChecks.length - 1 && (
            <Box component="span" sx={{ color: '#C8CDD6', fontSize: '0.7rem', userSelect: 'none' }}>
              ▸
            </Box>
          )}
        </React.Fragment>
      ))}

      <Box sx={{ flex: 1 }} />
      <OverallBadge status={data.feasibility} />
    </Box>
  );
}
