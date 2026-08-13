import { AppBar, Toolbar, Box, Chip, Typography, Tooltip } from '@mui/material';
import { LockOutlined, EditOutlined, AccessTime } from '@mui/icons-material';
import WorkspaceSelector from './WorkspaceSelector';
import { usePlan } from '../../context/PlanContext';

// ─────────────────────────────────────────────────────────────────────────────
// TopBar — plan name, version, status badge + WorkspaceSelector
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  LOCKED:          { label: 'Locked',         color: 'success' as const, icon: <LockOutlined   sx={{ fontSize: 13 }} /> },
  UNDER_REVISION:  { label: 'Under Revision',  color: 'warning' as const, icon: <EditOutlined   sx={{ fontSize: 13 }} /> },
  DRAFT:           { label: 'Draft',           color: 'default' as const, icon: <AccessTime     sx={{ fontSize: 13 }} /> },
};

export default function TopBar() {
  const { planName, planVersion, planStatus, planningPeriod } = {
    planName:      'AW26 Aug Planning Cycle',
    ...usePlan(),
  };

  const statusCfg = STATUS_CONFIG[planStatus] ?? STATUS_CONFIG.DRAFT;

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #E3E6EB',
        color: 'text.primary',
        zIndex: 1100,
      }}
    >
      <Toolbar sx={{ minHeight: '56px !important', px: 3, gap: 2 }}>
        {/* Plan info */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1 }}>
          <Box>
            <Typography
              variant="body2"
              fontWeight={600}
              sx={{ lineHeight: 1.2, color: 'text.primary', fontSize: '0.875rem' }}
            >
              {planName}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>
              {planningPeriod} · {planVersion}
            </Typography>
          </Box>

          <Tooltip title={`Plan status: ${statusCfg.label}`} placement="bottom" arrow>
            <Chip
              icon={statusCfg.icon}
              label={statusCfg.label}
              color={statusCfg.color}
              size="small"
              variant="outlined"
              sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600, cursor: 'default' }}
            />
          </Tooltip>
        </Box>

        {/* Right side */}
        <WorkspaceSelector />
      </Toolbar>
    </AppBar>
  );
}
