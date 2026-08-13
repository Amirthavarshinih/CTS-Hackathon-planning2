import { useState } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, Tab, Tabs, Chip,
  Alert, LinearProgress, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tooltip,
} from '@mui/material';
import { CheckCircle, WarningAmber, InfoOutlined } from '@mui/icons-material';
import type { ColumnDef } from '@tanstack/react-table';
import { usePlanVsActual, useModelMetrics, useDataQuality } from '../../api/hooks/useMonitoring';
import KpiCard from '../../components/common/KpiCard';
import DataTable from '../../components/common/DataTable';
import TrendChart from '../../components/common/TrendChart';
import { formatNumber, formatPct, formatMetric } from '../../utils/format';
import type { PlanVsActual, ModelPerformance } from '../../types/api';

// ── Data quality table ───────────────────────────────────────
function DataQualityPanel() {
  const { data: dq, isLoading } = useDataQuality();

  if (isLoading) return <Typography color="text.secondary">Loading data quality…</Typography>;
  if (!dq)       return null;

  return (
    <Box>
      {/* Summary chips */}
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
        {[
          { label: `${formatNumber(dq.totalRawRows)} total rows`, color: 'default' as const },
          { label: `${dq.exactDuplicates} duplicates`, color: 'success' as const },
          { label: `${dq.nullValues} nulls`, color: 'success' as const },
          { label: `${dq.columnsDropped} columns dropped`, color: 'default' as const },
          { label: `${formatNumber(dq.rowsFlagged)} rows flagged`, color: dq.rowsFlagged > 0 ? 'warning' as const : 'success' as const },
        ].map(c => <Chip key={c.label} label={c.label} color={c.color} size="small" sx={{ fontWeight: 600, fontSize: '0.75rem' }} />)}
      </Box>

      {/* Per-table detail */}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {['Table', 'Raw Rows', 'Dupes', 'Nulls', 'Flagged', 'Clean', 'Flag Reasons'].map(h => (
                <TableCell key={h} sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'text.secondary' }}>{h}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {dq.tables.map(t => (
              <TableRow key={t.tableName} hover sx={{ '&:hover': { backgroundColor: '#F7F8FA' } }}>
                <TableCell>
                  <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>{t.tableName}</Typography>
                </TableCell>
                <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatNumber(t.rawRows)}</TableCell>
                <TableCell>
                  {t.duplicates === 0
                    ? <CheckCircle sx={{ fontSize: 14, color: 'success.main' }} />
                    : <Chip label={t.duplicates} color="error" size="small" sx={{ height: 16, fontSize: '0.65rem', fontWeight: 700 }} />}
                </TableCell>
                <TableCell>
                  {t.nulls === 0
                    ? <CheckCircle sx={{ fontSize: 14, color: 'success.main' }} />
                    : <Chip label={t.nulls} color="warning" size="small" sx={{ height: 16, fontSize: '0.65rem', fontWeight: 700 }} />}
                </TableCell>
                <TableCell>
                  {t.rowsFlagged === 0
                    ? <CheckCircle sx={{ fontSize: 14, color: 'success.main' }} />
                    : <Chip label={formatNumber(t.rowsFlagged)} color="warning" size="small" sx={{ height: 16, fontSize: '0.65rem', fontWeight: 700 }} />}
                </TableCell>
                <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatNumber(t.cleanRows)}</TableCell>
                <TableCell>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                    {t.flagReasons.join('; ') || '—'}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

// ── Model metrics panel ──────────────────────────────────────
function MetricsPanel({ model }: { model: ModelPerformance }) {
  const isClassifier = model.modelType === 'classification';
  const metricRows = isClassifier ? [
    { label: 'Accuracy',  value: formatPct(model.accuracy ?? 0)   },
    { label: 'Precision', value: formatPct(model.precision ?? 0)  },
    { label: 'Recall',    value: formatPct(model.recall ?? 0)     },
    { label: 'F1 Score',  value: formatMetric(model.f1Score ?? 0) },
    { label: 'ROC-AUC',   value: formatMetric(model.rocAuc ?? 0)  },
    { label: 'N Samples', value: formatNumber(model.nSamples)     },
  ] : [
    { label: 'N Samples', value: formatNumber(model.nSamples) },
  ];

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Typography variant="body2" fontWeight={700}>{model.modelName}</Typography>
          <Chip label={model.modelVersion} size="small" variant="outlined" sx={{ height: 18, fontSize: '0.62rem' }} />
          <Chip label={model.modelType.toUpperCase()} size="small" color="secondary" sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700 }} />
        </Box>

        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Grid container spacing={1}>
              {metricRows.map(m => (
                <Grid item xs={4} key={m.label}>
                  <Box sx={{ textAlign: 'center', p: 1, backgroundColor: '#F7F8FA', borderRadius: 1 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>{m.label}</Typography>
                    <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>{m.value}</Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>

            {/* Confusion matrix for classifier */}
            {isClassifier && model.confusionMatrix && (
              <Box sx={{ mt: 2, p: 1.5, backgroundColor: '#F7F8FA', borderRadius: 2 }}>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: 'block', mb: 1, fontSize: '0.68rem', textTransform: 'uppercase' }}>
                  Confusion Matrix
                </Typography>
                <Grid container spacing={0.5}>
                  {[
                    { label: 'TP', value: model.confusionMatrix.tp, color: '#2E7D5B' },
                    { label: 'FP', value: model.confusionMatrix.fp, color: '#C1442E' },
                    { label: 'FN', value: model.confusionMatrix.fn, color: '#D08A1E' },
                    { label: 'TN', value: model.confusionMatrix.tn, color: '#2E7D5B' },
                  ].map(({ label, value, color }) => (
                    <Grid item xs={6} key={label}>
                      <Box sx={{ textAlign: 'center', py: 0.75, backgroundColor: color + '12', borderRadius: 1, border: `1px solid ${color}30` }}>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>{label}</Typography>
                        <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', color }}>{formatNumber(value)}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Grid>

          {/* Feature importance */}
          {model.featureImportance.length > 0 && (
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ display: 'block', mb: 1, fontSize: '0.68rem', textTransform: 'uppercase' }}>
                Feature Importance
              </Typography>
              {model.featureImportance.slice(0, 8).map(fi => (
                <Box key={fi.feature} sx={{ mb: 0.75 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.2 }}>
                    <Typography variant="caption" sx={{ fontSize: '0.72rem', fontFamily: 'monospace' }}>{fi.feature}</Typography>
                    <Typography variant="caption" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.72rem' }}>{fi.importance.toFixed(3)}</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={fi.importance * 5 * 100}
                    sx={{ height: 5, borderRadius: 3, backgroundColor: '#F0F2F5',
                          '& .MuiLinearProgress-bar': { backgroundColor: '#1B3A6B', borderRadius: 3 } }} />
                </Box>
              ))}
            </Grid>
          )}
        </Grid>
      </CardContent>
    </Card>
  );
}

// ── Main ─────────────────────────────────────────────────────
export default function MonitoringPage() {
  const [tab, setTab] = useState(0);

  const { data: pvaPage, isLoading: pvaLoading, error: pvaError, refetch } = usePlanVsActual();
  const { data: metrics, isLoading: metricsLoading } = useModelMetrics();
  const pva = pvaPage?.items ?? [];

  const variantBreaches = pva.filter(p => p.breachesThreshold).length;

  const pvaColumns: ColumnDef<PlanVsActual>[] = [
    { header: 'Period', accessorKey: 'period', cell: ({ getValue }) => <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.82rem' }}>{getValue<string>()}</Typography> },
    { header: 'SKU', accessorKey: 'skuId', cell: ({ row }) => (
      <Box>
        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.82rem' }}>{row.original.skuId}</Typography>
        <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 180, display: 'block', fontSize: '0.7rem' }}>{row.original.styleName}</Typography>
      </Box>
    )},
    { header: 'Planned Demand', accessorKey: 'plannedDemand', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{formatNumber(getValue<number>())}</Typography> },
    { header: 'Actual Demand', accessorKey: 'actualDemand', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{formatNumber(getValue<number>())}</Typography> },
    { header: 'Planned Prod.', accessorKey: 'plannedProduction', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{formatNumber(getValue<number>())}</Typography> },
    { header: 'Actual Prod.', accessorKey: 'actualProduction', meta: { align: 'right' }, cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>{formatNumber(getValue<number>())}</Typography> },
    {
      header: 'Variance %',
      accessorKey: 'variancePct',
      meta: { align: 'right' },
      cell: ({ row }) => {
        const v = row.original.variancePct;
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.75 }}>
            <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', color: Math.abs(v) > 10 ? 'error.main' : Math.abs(v) > 5 ? 'warning.main' : 'success.main' }}>
              {v > 0 ? '+' : ''}{v.toFixed(1)}%
            </Typography>
            {row.original.breachesThreshold && (
              <Chip label="⚠ Breach" color="error" size="small" sx={{ height: 16, fontSize: '0.62rem', fontWeight: 700 }} />
            )}
          </Box>
        );
      },
    },
  ];

  // Chart data
  const pvaChartData = pva.map(p => ({
    sku: p.skuId,
    planned: p.plannedDemand,
    actual: p.actualDemand,
    variance: Math.abs(p.variancePct),
  }));

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700} sx={{ mb: 0.25 }}>Monitoring & Reports</Typography>
        <Typography variant="body2" color="text.secondary">S11 · Plan-vs-actual · ML model metrics · Data quality pipeline report</Typography>
      </Box>

      {variantBreaches > 0 && (
        <Alert severity="warning" sx={{ mb: 2 }} icon={<WarningAmber />}>
          {variantBreaches} SKU(s) exceeded variance threshold — review plan accuracy in Plan vs Actual tab.
        </Alert>
      )}

      {/* KPI strip */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <KpiCard label="Variance Breaches" value={pvaLoading ? '—' : variantBreaches.toString()}
            status={variantBreaches > 0 ? 'error' : 'success'} loading={pvaLoading} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <KpiCard label="Delay Model F1"
            value={metricsLoading ? '—' : formatMetric(metrics?.items?.[1]?.f1Score ?? 0)}
            status="success" tooltip="XGBoost delay classifier F1 score vs majority class baseline"
            loading={metricsLoading} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <KpiCard label="Delay Model AUC"
            value={metricsLoading ? '—' : formatMetric(metrics?.items?.[1]?.rocAuc ?? 0)}
            status="success" loading={metricsLoading} />
        </Grid>
        <Grid item xs={6} sm={3}>
          <KpiCard label="Training Samples"
            value={metricsLoading ? '—' : formatNumber(metrics?.items?.[1]?.nSamples ?? 0)}
            loading={metricsLoading} tooltip="Supplier performance history rows used for model training" />
        </Grid>
      </Grid>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: '1px solid #E3E6EB' }}>
        <Tab label="Plan vs Actual" sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
        <Tab label="Model Performance" sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
        <Tab label="Data Quality" sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
      </Tabs>

      {/* Tab 0 — Plan vs Actual */}
      {tab === 0 && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={8}>
            <DataTable columns={pvaColumns} data={pva} loading={pvaLoading}
              error={pvaError as Error | null} onRetry={refetch}
              emptyTitle="No actuals yet" emptyMessage="Plan vs actual data will appear here once the monitoring period closes." />
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="body2" fontWeight={700} sx={{ mb: 2 }}>Planned vs Actual Demand</Typography>
                <TrendChart
                  data={pvaChartData}
                  series={[
                    { key: 'planned', label: 'Planned', type: 'bar', color: '#1B3A6B' },
                    { key: 'actual',  label: 'Actual',  type: 'line', color: '#0E9B8A' },
                  ]}
                  xKey="sku"
                  height={220}
                  formatY={v => formatNumber(v)}
                  showLegend={true}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tab 1 — Model metrics */}
      {tab === 1 && (
        metricsLoading
          ? <Typography color="text.secondary">Loading model metrics…</Typography>
          : (metrics?.items ?? []).map(m => <MetricsPanel key={m.modelName} model={m} />)
      )}

      {/* Tab 2 — Data quality */}
      {tab === 2 && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Typography variant="body2" fontWeight={700}>Data Pipeline Quality Report</Typography>
              <Chip label="11 source tables processed" size="small" variant="outlined" sx={{ fontWeight: 600, height: 20, fontSize: '0.72rem' }} />
              <Tooltip title="0 exact duplicates, 0 null values across all cleaned tables. Flag counts are declared assumptions, not data errors." arrow>
                <InfoOutlined sx={{ fontSize: 16, color: 'text.secondary', cursor: 'help' }} />
              </Tooltip>
            </Box>
            <DataQualityPanel />
          </CardContent>
        </Card>
      )}
    </Box>
  );
}
