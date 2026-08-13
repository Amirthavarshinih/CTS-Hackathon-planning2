import { useState } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, Button, Chip,
  CircularProgress, LinearProgress, Tabs, Tab, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Alert, Select,
  MenuItem, FormControl, InputLabel, Tooltip,
} from '@mui/material';
import { LockOutlined, CheckCircle, Cancel, Science } from '@mui/icons-material';
import type { ColumnDef } from '@tanstack/react-table';
import { useConsensusScore, useConflicts, useApprove, useResolveConflict } from '../../api/hooks/useConsensus';
import { usePlan } from '../../context/PlanContext';
import DataTable from '../../components/common/DataTable';
import StatusChip from '../../components/common/StatusChip';
import { formatNumber, formatPct } from '../../utils/format';
import type { Conflict, DepartmentConsensus } from '../../types/api';
import { useNavigate } from 'react-router-dom';

// ── Department scorecard ─────────────────────────────────────
const DEPT_COLORS: Record<string, string> = {
  SALES: '#1B3A6B', MERCHANDISING: '#6B3A8A', PRODUCTION: '#2A6B4A',
  PROCUREMENT: '#0E9B8A', INVENTORY: '#8A6B1B', LOGISTICS: '#3A5C8A',
};

function DeptCard({ dept, onApprove }: { dept: DepartmentConsensus; onApprove: (d: DepartmentConsensus) => void }) {
  const pct = Math.round(dept.score * 100);
  const barColor = dept.approvalState === 'APPROVED' ? '#2E7D5B'
    : dept.approvalState === 'CONDITIONAL' ? '#D08A1E'
    : dept.approvalState === 'REJECTED' ? '#C1442E' : '#9EA5B4';

  return (
    <Card sx={{ height: '100%', borderTop: `3px solid ${DEPT_COLORS[dept.department] ?? '#E3E6EB'}` }}>
      <CardContent sx={{ pb: '12px !important' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
          <Box>
            <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.82rem', color: DEPT_COLORS[dept.department] }}>
              {dept.department.charAt(0) + dept.department.slice(1).toLowerCase()}
            </Typography>
            {dept.blockingConflicts > 0 && (
              <Chip label={`${dept.blockingConflicts} blocking`} color="error" size="small"
                    sx={{ height: 16, fontSize: '0.62rem', fontWeight: 700, mt: 0.25 }} />
            )}
          </Box>
          <StatusChip variant="approval" value={dept.approvalState} />
        </Box>

        {/* Score */}
        <Box sx={{ mb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
            <Typography variant="caption" color="text.secondary">Consensus</Typography>
            <Typography variant="caption" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', color: barColor }}>{pct}%</Typography>
          </Box>
          <LinearProgress variant="determinate" value={pct}
            sx={{ height: 5, borderRadius: 3, backgroundColor: '#F0F2F5',
                  '& .MuiLinearProgress-bar': { backgroundColor: barColor, borderRadius: 3 } }} />
        </Box>

        {/* Sub-scores */}
        <Box sx={{ display: 'flex', gap: 2, mb: 1 }}>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>Constraints</Typography>
            <Typography variant="body2" fontWeight={600} sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.8rem' }}>{formatPct(dept.constraintSatisfaction)}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>KPI attain.</Typography>
            <Typography variant="body2" fontWeight={600} sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.8rem' }}>{formatPct(dept.kpiAttainment)}</Typography>
          </Box>
        </Box>

        {dept.comment && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.7rem', fontStyle: 'italic', mb: 1 }}>
            "{dept.comment}"
          </Typography>
        )}

        {dept.approvalState !== 'APPROVED' && (
          <Button size="small" variant="outlined" fullWidth sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                  onClick={() => onApprove(dept)}>
            {dept.approvalState === 'PENDING' ? 'Approve / Reject' : 'Update'}
          </Button>
        )}
        {dept.approvalState === 'APPROVED' && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'success.main' }}>
            <CheckCircle sx={{ fontSize: 14 }} />
            <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.72rem' }}>Approved</Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

// ── Approve dialog ───────────────────────────────────────────
interface ApproveDialogProps { dept: DepartmentConsensus | null; open: boolean; onClose: () => void; sopPlanId: number; }

function ApproveDialog({ dept, open, onClose, sopPlanId }: ApproveDialogProps) {
  const [state, setState]     = useState('APPROVED');
  const [comment, setComment] = useState('');
  const approve = useApprove();

  const handleSubmit = () => {
    if (!dept) return;
    approve.mutate({ sopPlanId, department: dept.department, approvalState: state, comment }, {
      onSuccess: () => { onClose(); setState('APPROVED'); setComment(''); },
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle fontWeight={700}>
        {dept?.department.charAt(0)}{dept?.department.slice(1).toLowerCase()} Approval
      </DialogTitle>
      <DialogContent>
        <FormControl fullWidth size="small" sx={{ mt: 1, mb: 2 }}>
          <InputLabel>Decision</InputLabel>
          <Select label="Decision" value={state} onChange={e => setState(e.target.value)}>
            <MenuItem value="APPROVED">Approve</MenuItem>
            <MenuItem value="CONDITIONAL">Conditional</MenuItem>
            <MenuItem value="REJECTED">Reject</MenuItem>
          </Select>
        </FormControl>
        <TextField label="Comment (optional)" multiline rows={3} fullWidth size="small"
                   value={comment} onChange={e => setComment(e.target.value)} />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} sx={{ fontWeight: 600 }}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit}
                disabled={approve.isPending} sx={{ fontWeight: 600 }}>
          {approve.isPending ? 'Saving…' : 'Submit'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Conflict table ───────────────────────────────────────────
export default function ConsensusPage() {
  const navigate       = useNavigate();
  const { sopPlanId } = usePlan();
  const [tab, setTab]  = useState(0);
  const [approvingDept, setApprovingDept] = useState<DepartmentConsensus | null>(null);
  const [severityFilter, setSeverityFilter] = useState('');

  const { data: consensus, isLoading: cLoading } = useConsensusScore(sopPlanId);
  const { data: conflictsPage, isLoading: fLoading, refetch } = useConflicts(sopPlanId, { severity: severityFilter || undefined });
  const resolveConflict = useResolveConflict();

  const conflicts = conflictsPage?.items ?? [];
  const departments = consensus?.departments ?? [];

  const conflictColumns: ColumnDef<Conflict>[] = [
    {
      header: 'Conflict',
      accessorKey: 'affectedEntityName',
      cell: ({ row }) => (
        <Box>
          <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.82rem' }}>{row.original.affectedEntityId}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>{row.original.affectedEntityName}</Typography>
        </Box>
      ),
    },
    { header: 'Type', accessorKey: 'conflictType', cell: ({ getValue }) => (
      <Chip label={getValue<string>().replace(/_/g, ' ')} size="small" variant="outlined" sx={{ fontSize: '0.68rem', height: 18, fontWeight: 600 }} />
    )},
    { header: 'Severity', accessorKey: 'severity', cell: ({ getValue }) => <StatusChip variant="severity" value={getValue<string>()} /> },
    { header: 'Owner', accessorKey: 'owningDepartment', cell: ({ getValue }) => (
      <Typography variant="caption" fontWeight={700} sx={{ color: DEPT_COLORS[getValue<string>()] ?? 'text.primary' }}>{getValue<string>()}</Typography>
    )},
    {
      header: 'Gap',
      accessorKey: 'quantifiedGap',
      meta: { align: 'right' },
      cell: ({ row }) => (
        <Typography variant="body2" fontWeight={700} color="error.main" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>
          {formatNumber(row.original.quantifiedGap)} {row.original.gapUnit}
        </Typography>
      ),
    },
    {
      header: 'Action',
      accessorKey: 'conflictId',
      cell: ({ row }) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {row.original.suggestedScenarioId && (
            <Tooltip title="Run What-If scenario for this conflict" arrow>
              <Button size="small" variant="outlined" startIcon={<Science sx={{ fontSize: 13 }} />}
                      sx={{ fontSize: '0.72rem', py: 0.25, px: 1, fontWeight: 600 }}
                      onClick={() => navigate('/what-if')}>
                Simulate
              </Button>
            </Tooltip>
          )}
          <Button size="small" variant="outlined" color="success" sx={{ fontSize: '0.72rem', py: 0.25, px: 1, fontWeight: 600 }}
                  onClick={() => resolveConflict.mutate({ conflictId: row.original.conflictId, sopPlanId, resolution: 'ACCEPTED' })}>
            Accept
          </Button>
        </Box>
      ),
    },
  ];

  const overallPct = Math.round((consensus?.consensusScore ?? 0) * 100);
  const thresholdPct = Math.round((consensus?.lockThreshold ?? 0.85) * 100);

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} sx={{ mb: 0.25 }}>Consensus & Conflicts</Typography>
          <Typography variant="body2" color="text.secondary">S4 · Department approvals and open conflict resolution</Typography>
        </Box>
        <Tooltip title={consensus?.lockEligible ? 'Proceed to lock plan' : `Need ≥${thresholdPct}% consensus — currently ${overallPct}%`} arrow>
          <span>
            <Button
              variant="contained" startIcon={<LockOutlined />}
              disabled={!consensus?.lockEligible}
              sx={{ fontWeight: 700 }}
              onClick={() => navigate('/reconciliation')}
            >
              {consensus?.lockEligible ? 'Proceed to Lock' : `Lock Gate: ${overallPct}% / ${thresholdPct}%`}
            </Button>
          </span>
        </Tooltip>
      </Box>

      {/* Block reasons */}
      {consensus && !consensus.lockEligible && consensus.blockingReasons.length > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }} icon={<Cancel />}>
          <strong>Plan lock blocked:</strong>
          <ul style={{ margin: '4px 0 0 0', paddingLeft: 20 }}>
            {consensus.blockingReasons.map((r, i) => <li key={i} style={{ fontSize: '0.82rem' }}>{r}</li>)}
          </ul>
        </Alert>
      )}

      {/* Overall gauge */}
      {!cLoading && consensus && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
              <Box sx={{ position: 'relative', display: 'inline-flex' }}>
                <CircularProgress variant="determinate" value={100} size={80} thickness={5} sx={{ color: '#F0F2F5', position: 'absolute' }} />
                <CircularProgress variant="determinate" value={overallPct} size={80} thickness={5}
                  sx={{ color: consensus.lockEligible ? '#2E7D5B' : overallPct >= 80 ? '#D08A1E' : '#C1442E' }} />
                <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body1" fontWeight={800} sx={{ fontVariantNumeric: 'tabular-nums' }}>{overallPct}%</Typography>
                </Box>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body1" fontWeight={700} gutterBottom>
                  Overall Consensus Score
                  {consensus.lockEligible
                    ? <Chip label="Lock eligible" color="success" size="small" sx={{ ml: 1, fontWeight: 700, height: 20, fontSize: '0.68rem' }} />
                    : <Chip label={`Need ${thresholdPct}%`} color="warning" size="small" sx={{ ml: 1, fontWeight: 600, height: 20, fontSize: '0.68rem' }} />}
                </Typography>
                <LinearProgress variant="determinate" value={overallPct}
                  sx={{ height: 8, borderRadius: 4, maxWidth: 400, backgroundColor: '#F0F2F5',
                        '& .MuiLinearProgress-bar': { backgroundColor: consensus.lockEligible ? '#2E7D5B' : '#D08A1E', borderRadius: 4 } }} />
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                  Lock threshold: {thresholdPct}% · {conflicts.filter(c => c.status === 'OPEN').length} open conflicts
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: '1px solid #E3E6EB' }}>
        <Tab label="Department Approvals" sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
        <Tab label={`Open Conflicts (${conflicts.filter(c => c.status === 'OPEN').length})`} sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
      </Tabs>

      {/* Tab 0 — Dept cards */}
      {tab === 0 && (
        cLoading ? <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box> : (
          <Grid container spacing={2}>
            {departments.map(d => (
              <Grid item xs={12} sm={6} md={4} key={d.department}>
                <DeptCard dept={d} onApprove={setApprovingDept} />
              </Grid>
            ))}
          </Grid>
        )
      )}

      {/* Tab 1 — Conflicts */}
      {tab === 1 && (
        <Box>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Severity</InputLabel>
              <Select label="Severity" value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}>
                <MenuItem value="">All severities</MenuItem>
                {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
          <DataTable columns={conflictColumns} data={conflicts} loading={fLoading} onRetry={refetch}
            emptyTitle="No open conflicts" emptyMessage="All conflicts have been resolved or accepted." />
        </Box>
      )}

      <ApproveDialog
        dept={approvingDept}
        open={approvingDept !== null}
        onClose={() => setApprovingDept(null)}
        sopPlanId={sopPlanId}
      />
    </Box>
  );
}
