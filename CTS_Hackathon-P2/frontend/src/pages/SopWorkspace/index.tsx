import { useState } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, Tab, Tabs, Button,
  Chip, LinearProgress, Tooltip, Alert, CircularProgress,
} from '@mui/material';
import {
  PlayArrow, LockOutlined, WarningAmber,
} from '@mui/icons-material';
import type { ColumnDef } from '@tanstack/react-table';
import { useSopPlan, useSopItems, useSopCapacity, useSopMarkdown, useRunSop, useLockPlan } from '../../api/hooks/useSop';
import { usePlan } from '../../context/PlanContext';
import KpiCard from '../../components/common/KpiCard';
import DataTable from '../../components/common/DataTable';
import TrendChart from '../../components/common/TrendChart';
import StatusChip from '../../components/common/StatusChip';
import { formatNumber, formatPct, formatCurrency } from '../../utils/format';
import type { SopPlanItem, PlantCapacityRow, MarkdownRecommendation } from '../../types/api';

// ── Capacity bar with overflow indicator ─────────────────────
function CapacityBar({ pct, status }: { pct: number; status: string }) {
  const overloaded = status === 'OVERLOADED';
  const barColor   = status === 'AVAILABLE' ? '#2E7D5B' : status === 'NEAR_FULL' ? '#D08A1E' : '#C1442E';
  const display    = Math.min(pct * 100, 110);

  return (
    <Tooltip title={overloaded ? `⚠ Overloaded at ${formatPct(pct)} — exceeds capacity` : `${formatPct(pct)} utilised`} placement="top" arrow>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: 140 }}>
        <Box sx={{ flex: 1 }}>
          <LinearProgress
            variant="determinate"
            value={Math.min(display, 100)}
            sx={{
              height: 8, borderRadius: 4, backgroundColor: '#F0F2F5',
              '& .MuiLinearProgress-bar': { backgroundColor: barColor, borderRadius: 4 },
            }}
          />
        </Box>
        <Typography variant="caption" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', color: barColor, minWidth: 36 }}>
          {formatPct(pct)}
        </Typography>
        {overloaded && <WarningAmber sx={{ fontSize: 14, color: 'error.main' }} />}
      </Box>
    </Tooltip>
  );
}

// ── Main ────────────────────────────────────────────────────
export default function SopWorkspacePage() {
  const [tab, setTab] = useState(0);
  const { sopPlanId } = usePlan();

  const { data: plan,     isLoading: planLoading }     = useSopPlan(sopPlanId);
  const { data: itemsPage, isLoading: itemsLoading, error: itemsError, refetch: itemsRefetch } = useSopItems(sopPlanId);
  const { data: capPage,  isLoading: capLoading }      = useSopCapacity(sopPlanId);
  const { data: mdPage,   isLoading: mdLoading }       = useSopMarkdown(sopPlanId);

  const runMutation  = useRunSop();
  const lockMutation = useLockPlan();

  const items    = itemsPage?.items ?? [];
  const capacity = capPage?.items ?? [];
  const markdowns = mdPage?.items ?? [];

  const shortageCount = items.filter(i => i.status === 'SHORTAGE').length;
  const overloadedPlants = capacity.filter(c => c.status === 'OVERLOADED').length;

  // Capacity chart data
  const capChartData = capacity.map(p => ({
    name: p.plantId,
    utilisation: +(p.utilisationPct * 100).toFixed(1),
    available: +(p.availableCapacity / p.maximumCapacity * 100).toFixed(1),
  }));

  const sopItemColumns: ColumnDef<SopPlanItem>[] = [
    {
      header: 'SKU / Style',
      accessorKey: 'skuCode',
      cell: ({ row }) => (
        <Box>
          <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.82rem' }}>{row.original.skuCode}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 180, display: 'block', fontSize: '0.7rem' }}>{row.original.styleName}</Typography>
        </Box>
      ),
    },
    { header: 'Category', accessorKey: 'category', cell: ({ getValue }) => <Chip label={getValue<string>()} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 18 }} /> },
    { header: 'Plant', accessorKey: 'plantId', cell: ({ getValue }) => <Typography variant="caption" fontWeight={600}>{getValue<string>()}</Typography> },
    { header: 'Forecast Demand', accessorKey: 'forecastDemand', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{formatNumber(getValue<number>())}</Typography> },
    { header: 'Planned Prod', accessorKey: 'plannedProduction', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{formatNumber(getValue<number>())}</Typography> },
    {
      header: 'Supply Gap',
      accessorKey: 'supplyGap',
      meta: { align: 'right' },
      cell: ({ getValue }) => {
        const v = getValue<number>();
        return (
          <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right', color: v < 0 ? 'error.main' : v > 0 ? 'warning.main' : 'success.main' }}>
            {v > 0 ? '+' : ''}{formatNumber(v)}
          </Typography>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: ({ getValue }) => <StatusChip variant="stock" value={getValue<string>()} />,
    },
    {
      header: 'Coverage',
      accessorKey: 'coverageWeeks',
      meta: { align: 'right' },
      cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{getValue<number>().toFixed(1)}w</Typography>,
    },
  ];

  const capacityColumns: ColumnDef<PlantCapacityRow>[] = [
    { header: 'Plant', accessorKey: 'plantId', cell: ({ row }) => (
      <Box>
        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.82rem' }}>{row.original.plantId}</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>{row.original.plantName}</Typography>
      </Box>
    )},
    { header: 'Category', accessorKey: 'category', cell: ({ getValue }) => <Chip label={getValue<string>()} size="small" variant="outlined" sx={{ fontSize: '0.7rem', height: 18 }} /> },
    { header: 'Max Capacity', accessorKey: 'maximumCapacity', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{formatNumber(getValue<number>())}</Typography> },
    { header: 'Current Load', accessorKey: 'currentLoad', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{formatNumber(getValue<number>())}</Typography> },
    { header: 'Utilisation', accessorKey: 'utilisationPct', cell: ({ row }) => <CapacityBar pct={row.original.utilisationPct} status={row.original.status} /> },
    { header: 'Status', accessorKey: 'status', cell: ({ getValue }) => <StatusChip variant="capacity" value={getValue<string>()} /> },
    { header: 'Skill Rating', accessorKey: 'skillRating', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right', fontWeight: 600 }}>{getValue<number>().toFixed(1)}</Typography> },
  ];

  const markdownColumns: ColumnDef<MarkdownRecommendation>[] = [
    { header: 'SKU / Style', accessorKey: 'skuId', cell: ({ row }) => (
      <Box>
        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.82rem' }}>{row.original.skuId}</Typography>
        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 180, display: 'block', fontSize: '0.7rem' }}>{row.original.styleName}</Typography>
      </Box>
    )},
    { header: 'Rec. Markdown', accessorKey: 'recommendedDepthPct', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" fontWeight={700} color="error.main" sx={{ textAlign: 'right' }}>{getValue<number>()}%</Typography> },
    { header: 'Sell-Through', accessorKey: 'sellThroughActual', meta: { align: 'right' }, cell: ({ row }) => (
      <Box sx={{ textAlign: 'right' }}>
        <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatPct(row.original.sellThroughActual)} / {formatPct(row.original.sellThroughTarget)}</Typography>
        <Typography variant="caption" color="error.main" sx={{ fontSize: '0.68rem' }}>target miss</Typography>
      </Box>
    )},
    { header: 'Coverage Wks', accessorKey: 'coverageWeeks', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{getValue<number>().toFixed(1)}</Typography> },
    { header: 'Margin Impact', accessorKey: 'projectedMarginImpact', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" fontWeight={600} color="warning.main" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{formatCurrency(getValue<number>())}</Typography> },
    { header: 'Trigger', accessorKey: 'triggerReason', cell: ({ getValue }) => <Typography variant="caption" color="text.secondary">{getValue<string>()}</Typography> },
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 0.25 }}>S&OP Workspace</Typography>
          <Typography variant="body2" color="text.secondary">S3 · AW26 Aug Planning Cycle · v3 · UNDER REVISION</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined" size="small"
            startIcon={runMutation.isPending ? <CircularProgress size={16} /> : <PlayArrow />}
            onClick={() => runMutation.mutate(sopPlanId)}
            disabled={runMutation.isPending}
            sx={{ fontWeight: 600 }}
          >
            Run S&OP
          </Button>
          <Tooltip title={plan?.lockedAt ? 'Plan already locked' : 'Requires consensus ≥85%'} placement="bottom" arrow>
            <span>
              <Button
                variant="contained" size="small" startIcon={<LockOutlined />}
                disabled={!!plan?.lockedAt}
                onClick={() => lockMutation.mutate(sopPlanId)}
                sx={{ fontWeight: 600 }}
              >
                Lock Plan
              </Button>
            </span>
          </Tooltip>
        </Box>
      </Box>

      {/* KPI strip */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={4} md={2}>
          <KpiCard label="Forecast Demand" value={planLoading ? '—' : formatNumber(plan?.totalForecastDemand ?? 0)} unit="units" loading={planLoading} />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <KpiCard label="Planned Production" value={planLoading ? '—' : formatNumber(plan?.totalPlannedProduction ?? 0)} unit="units" loading={planLoading} />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <KpiCard label="Supply Gap" value={planLoading ? '—' : formatNumber(Math.abs(plan?.totalSupplyGap ?? 0))} unit="units"
            status={(plan?.totalSupplyGap ?? 0) < 0 ? 'error' : 'success'} loading={planLoading}
            tooltip={`${(plan?.totalSupplyGap ?? 0) < 0 ? 'Shortage' : 'Surplus'} of ${formatNumber(Math.abs(plan?.totalSupplyGap ?? 0))} units`}
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <KpiCard label="Capacity Utilisation" value={planLoading ? '—' : formatPct(plan?.capacityUtilisationPct ?? 0)}
            status={(plan?.capacityUtilisationPct ?? 0) <= 0.90 ? 'success' : (plan?.capacityUtilisationPct ?? 0) <= 0.95 ? 'warning' : 'error'}
            loading={planLoading}
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <KpiCard label="SKUs in Shortage" value={planLoading ? '—' : (plan?.productsInShortage ?? 0).toString()}
            status={(plan?.productsInShortage ?? 0) === 0 ? 'success' : 'error'} loading={planLoading}
          />
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <KpiCard label="SKUs in Surplus" value={planLoading ? '—' : (plan?.productsInSurplus ?? 0).toString()}
            status={(plan?.productsInSurplus ?? 0) === 0 ? 'success' : 'warning'} loading={planLoading}
          />
        </Grid>
      </Grid>

      {/* Run feedback */}
      {runMutation.isPending && (
        <Alert severity="info" sx={{ mb: 2 }} icon={<CircularProgress size={18} />}>
          Running S&OP optimisation… this takes 10–30 seconds.
        </Alert>
      )}
      {runMutation.isSuccess && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => runMutation.reset()}>
          S&OP plan recalculated successfully.
        </Alert>
      )}
      {overloadedPlants > 0 && (
        <Alert severity="error" sx={{ mb: 2 }} icon={<WarningAmber />}>
          {overloadedPlants} plant(s) overloaded — shift production to relieve capacity. See Plant Capacity tab.
        </Alert>
      )}

      {/* Tabs */}
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: '1px solid #E3E6EB' }}>
        <Tab label={`Supply / Demand Grid ${shortageCount > 0 ? `(${shortageCount} shortage)` : ''}`} sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
        <Tab label={`Plant Capacity ${overloadedPlants > 0 ? `(${overloadedPlants} overloaded)` : ''}`} sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
        <Tab label="Markdown Recommendations" sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
      </Tabs>

      {/* Tab 0 — S/D grid */}
      {tab === 0 && (
        <DataTable columns={sopItemColumns} data={items} loading={itemsLoading} error={itemsError as Error | null}
          onRetry={itemsRefetch} emptyTitle="No S&OP items" emptyMessage="Run S&OP to populate the supply/demand grid." />
      )}

      {/* Tab 1 — Plant capacity */}
      {tab === 1 && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={7}>
            <DataTable columns={capacityColumns} data={capacity} loading={capLoading}
              emptyTitle="No capacity data" emptyMessage="No plant capacity rows found." />
          </Grid>
          <Grid item xs={12} md={5}>
            <Card>
              <CardContent>
                <Typography variant="body2" fontWeight={700} sx={{ mb: 2 }}>Utilisation by Plant</Typography>
                <TrendChart
                  data={capChartData}
                  series={[{ key: 'utilisation', label: 'Utilisation %', type: 'bar' }]}
                  xKey="name"
                  height={220}
                  formatY={v => `${v}%`}
                  referenceLines={[{ y: 100, label: '100%', color: '#C1442E' }]}
                  showLegend={false}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tab 2 — Markdown */}
      {tab === 2 && (
        <Box>
          {markdowns.length > 0 && (
            <Alert severity="warning" sx={{ mb: 2 }} icon={<WarningAmber />}>
              {markdowns.length} SKU(s) recommended for markdown — sell-through below target with {'>'}3 weeks stock coverage.
            </Alert>
          )}
          <DataTable columns={markdownColumns} data={markdowns} loading={mdLoading}
            emptyTitle="No markdown recommendations" emptyMessage="All SKUs are tracking on or above sell-through target." />
        </Box>
      )}
    </Box>
  );
}
