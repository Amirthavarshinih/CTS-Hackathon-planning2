import {
  Box, Grid, Typography, Chip, Card, CardContent, LinearProgress, Button, CircularProgress,
} from '@mui/material';
import {
  NotificationsActive, CheckCircle, Cancel, Warning,
  TrendingUp, AccountTree, HowToVote,
  OpenInNew, RefreshOutlined,
} from '@mui/icons-material';
import { useControlTowerSummary, useAlerts } from '../../api/hooks/useControlTower';
import { useConsensusScore } from '../../api/hooks/useConsensus';
import { usePlan } from '../../context/PlanContext';
import KpiCard from '../../components/common/KpiCard';
import StatusChip from '../../components/common/StatusChip';
import { formatPct, formatNumber } from '../../utils/format';
import type { Alert, Page } from '../../types/api';
import { useNavigate } from 'react-router-dom';

const SeverityIcon = ({ severity }: { severity: string }) => {
  const props = { fontSize: 'small' as const };
  if (severity === 'CRITICAL') return <Cancel    {...props} color="error"   />;
  if (severity === 'HIGH')     return <Warning   {...props} color="error"   />;
  if (severity === 'MEDIUM')   return <Warning   {...props} color="warning" />;
  return                              <CheckCircle {...props} color="disabled" />;
};

function AlertCard({ alert, onNavigate }: { alert: Alert; onNavigate: (path: string) => void }) {
  const borderColors: Record<string, string> = {
    CRITICAL: '#C1442E', HIGH: '#C1442E', MEDIUM: '#D08A1E', LOW: '#E3E6EB',
  };
  return (
    <Card
      sx={{
        mb: 1, borderLeft: `3px solid ${borderColors[alert.severity] ?? '#E3E6EB'}`,
        '&:hover': { boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
        cursor: 'pointer',
        transition: 'box-shadow 0.15s ease',
      }}
      onClick={() => onNavigate(alert.deepLink)}
    >
      <CardContent sx={{ p: '10px 14px !important' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <SeverityIcon severity={alert.severity} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
              <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.82rem' }} noWrap>
                {alert.title}
              </Typography>
              <StatusChip variant="severity" value={alert.severity} />
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.75rem' }}>
              {alert.recommendedAction}
            </Typography>
          </Box>
          <OpenInNew sx={{ fontSize: 14, color: 'text.disabled', flexShrink: 0, mt: 0.25 }} />
        </Box>
      </CardContent>
    </Card>
  );
}

function ConsensusGauge({ score, threshold, lockEligible }: {
  score: number; threshold: number; lockEligible: boolean;
}) {
  const pct = Math.round(score * 100);
  const thresholdPct = Math.round(threshold * 100);
  const color = lockEligible ? '#2E7D5B' : score >= 0.8 ? '#D08A1E' : '#C1442E';

  return (
    <Box sx={{ textAlign: 'center', py: 1 }}>
      <Box sx={{ position: 'relative', display: 'inline-flex', mb: 1 }}>
        <CircularProgress
          variant="determinate"
          value={100}
          size={90}
          thickness={5}
          sx={{ color: '#F0F2F5', position: 'absolute' }}
        />
        <CircularProgress
          variant="determinate"
          value={pct}
          size={90}
          thickness={5}
          sx={{ color }}
        />
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Box>
            <Typography variant="h5" fontWeight={700} sx={{ color, lineHeight: 1 }}>
              {pct}%
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
              consensus
            </Typography>
          </Box>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
        {lockEligible ? (
          <Chip label="Lock Eligible" color="success" size="small" sx={{ fontWeight: 700, fontSize: '0.72rem' }} />
        ) : (
          <Chip label={`${thresholdPct}% threshold not met`} color="warning" size="small" variant="outlined"
                sx={{ fontWeight: 600, fontSize: '0.72rem' }} />
        )}
      </Box>
    </Box>
  );
}

const DEPT_SHORT: Record<string, string> = {
  SALES: 'Sales', MERCHANDISING: 'Merch', PRODUCTION: 'Prod',
  PROCUREMENT: 'Proc', INVENTORY: 'Inv', LOGISTICS: 'Logi',
};

function DeptScoreRow({ dept, score, approvalState }: {
  dept: string; score: number; approvalState: string;
}) {
  const pct = Math.round(score * 100);
  const barColor = approvalState === 'APPROVED' ? '#2E7D5B'
    : approvalState === 'CONDITIONAL' ? '#D08A1E'
    : approvalState === 'REJECTED' ? '#C1442E'
    : '#9EA5B4';

  return (
    <Box sx={{ mb: 1.2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.4 }}>
        <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.75rem' }}>
          {DEPT_SHORT[dept] ?? dept}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Typography variant="caption" fontWeight={700} sx={{ color: barColor }}>
            {pct}%
          </Typography>
          <StatusChip variant="approval" value={approvalState} />
        </Box>
      </Box>
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{ height: 6, borderRadius: 3, backgroundColor: '#F0F2F5', '& .MuiLinearProgress-bar': { backgroundColor: barColor } }}
      />
    </Box>
  );
}

export default function P2ControlTowerPage() {
  const navigate = useNavigate();
  const { sopPlanId } = usePlan();
  const { data: summary, isLoading, refetch } = useControlTowerSummary();
  const { data: consensus }                   = useConsensusScore(sopPlanId);
  const { data: rawAlerts }                   = useAlerts({ status: 'OPEN', limit: 5 });

  const alertList: Alert[] = Array.isArray(rawAlerts)
    ? rawAlerts
    : (rawAlerts as unknown as Page<Alert>)?.items ?? [];

  if (isLoading || !summary) {
    return (
      <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}>
        <Typography variant="body2" color="text.secondary">Loading P2 Control Tower…</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h5" fontWeight={750} sx={{ letterSpacing: '-0.02em', color: 'text.primary' }}>
            P2 Integrated S&OP Control Tower
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Cross-functional demand, production capacity & consensus alignment workspace
          </Typography>
        </Box>
        <Button
          size="small"
          variant="outlined"
          startIcon={<RefreshOutlined />}
          onClick={() => refetch()}
          sx={{ fontSize: '0.78rem' }}
        >
          Refresh Data
        </Button>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            label="Consensus Score"
            value={formatPct(summary.consensusScore)}
            icon={<HowToVote fontSize="small" />}
            tooltip="6-department consensus"
            status="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            label="Forecast WAPE"
            value={formatPct(summary.forecastWape)}
            icon={<TrendingUp fontSize="small" />}
            tooltip="vs. baseline 23.4%"
            status="default"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            label="Plant Capacity Utilisation"
            value={formatPct(summary.capacityUtilisationPct)}
            icon={<AccountTree fontSize="small" />}
            tooltip="Target: 85–92%"
            status="default"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            label="Open S&OP Conflicts"
            value={formatNumber(summary.openConflicts)}
            icon={<NotificationsActive fontSize="small" />}
            tooltip={`${summary.criticalConflicts} blocking lock gate`}
            status={summary.criticalConflicts > 0 ? 'error' : 'warning'}
          />
        </Grid>
      </Grid>

      {/* Grid: Consensus Breakdown & Alerts */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={7}>
          <Card elevation={0} sx={{ border: '1px solid #E3E6EB', height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>
                6-Department Consensus Breakdown
              </Typography>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={5}>
                  {consensus && (
                    <ConsensusGauge
                      score={consensus.consensusScore}
                      threshold={consensus.lockThreshold}
                      lockEligible={consensus.lockEligible}
                    />
                  )}
                </Grid>
                <Grid item xs={12} sm={7}>
                  {consensus?.departments.map(dept => (
                    <DeptScoreRow
                      key={dept.department}
                      dept={dept.department}
                      score={dept.score}
                      approvalState={dept.approvalState}
                    />
                  ))}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card elevation={0} sx={{ border: '1px solid #E3E6EB', height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
                Active Planning Conflicts
              </Typography>
              {alertList.map(alert => (
                <AlertCard key={alert.alertId} alert={alert} onNavigate={navigate} />
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
