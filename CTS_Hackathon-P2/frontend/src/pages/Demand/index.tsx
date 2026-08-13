import { useState } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, Tab, Tabs,
  Chip, MenuItem, Select, FormControl, InputLabel,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  LinearProgress,
} from '@mui/material';
import { TrendingDown, BarChart as BarChartIcon, FilterList } from '@mui/icons-material';
import type { ColumnDef } from '@tanstack/react-table';
import { useDemandForecast, useForecastAccuracy } from '../../api/hooks/useDemand';
import KpiCard from '../../components/common/KpiCard';
import DataTable from '../../components/common/DataTable';
import TrendChart from '../../components/common/TrendChart';
import { formatNumber, formatPct, formatDeltaPct } from '../../utils/format';
import type { DemandForecastRow, ModelScore } from '../../types/api';

// ── Model comparison table ───────────────────────────────────
function ModelComparisonTable({ models, incumbentWape }: { models: ModelScore[]; incumbentWape: number }) {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            {['Model', 'WAPE', 'Bias', 'MAE', 'RMSE', ''].map(h => (
              <TableCell key={h}>{h}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {models.map(m => {
            const beatIncumbent = m.wape < incumbentWape;
            return (
              <TableRow
                key={m.modelName}
                sx={{
                  backgroundColor: m.isSelected ? 'rgba(14,155,138,0.06)' : 'inherit',
                  '&:hover': { backgroundColor: m.isSelected ? 'rgba(14,155,138,0.10)' : '#F7F8FA' },
                }}
              >
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" fontWeight={m.isSelected ? 700 : 400} sx={{ fontSize: '0.82rem' }}>
                      {m.modelName}
                    </Typography>
                    {m.isSelected && <Chip label="Selected" size="small" color="secondary" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }} />}
                    {m.isBaseline && <Chip label="Baseline" size="small" variant="outlined" sx={{ height: 18, fontSize: '0.65rem' }} />}
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', color: beatIncumbent ? 'success.main' : 'text.primary' }}>
                      {formatPct(m.wape)}
                    </Typography>
                    {beatIncumbent && !m.isBaseline && (
                      <TrendingDown sx={{ fontSize: 14, color: 'success.main' }} />
                    )}
                  </Box>
                </TableCell>
                <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatPct(Math.abs(m.bias))} {m.bias > 0 ? '▲' : '▼'}</TableCell>
                <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{m.mae.toFixed(1)}</TableCell>
                <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{m.rmse.toFixed(1)}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <LinearProgress
                      variant="determinate"
                      value={Math.max(0, (1 - m.wape) * 100)}
                      sx={{
                        width: 60, height: 6, borderRadius: 3,
                        backgroundColor: '#F0F2F5',
                        '& .MuiLinearProgress-bar': {
                          backgroundColor: m.isSelected ? '#0E9B8A' : beatIncumbent ? '#2E7D5B' : '#9EA5B4',
                          borderRadius: 3,
                        },
                      }}
                    />
                  </Box>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

// ── Confidence badge ─────────────────────────────────────────
function ConfidenceBadge({ label }: { label: string }) {
  const colors: Record<string, 'success' | 'warning' | 'error'> = { HIGH: 'success', MEDIUM: 'warning', LOW: 'error' };
  return <Chip label={label} color={colors[label] ?? 'default'} size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }} />;
}

// ── Main page ────────────────────────────────────────────────
export default function DemandPage() {
  const [tab, setTab]           = useState(0);
  const [category, setCategory] = useState('');

  const { data: forecastPage, isLoading: fLoading, error: fError, refetch: fRefetch } = useDemandForecast({ category: category || undefined });
  const { data: accuracy,     isLoading: aLoading }  = useForecastAccuracy();

  const forecastRows = forecastPage?.items ?? [];

  // Aggregate stats from loaded rows
  const totalForecast   = forecastRows.reduce((s, r) => s + r.forecastQuantity, 0);
  const overrideCount   = forecastRows.filter(r => r.overrideQuantity !== null).length;
  const highConfCount   = forecastRows.filter(r => r.confidenceLabel === 'HIGH').length;

  const columns: ColumnDef<DemandForecastRow>[] = [
    {
      header: 'SKU / Style',
      accessorKey: 'skuCode',
      cell: ({ row }) => (
        <Box>
          <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.82rem' }}>{row.original.skuCode}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 200, display: 'block', fontSize: '0.72rem' }}>{row.original.styleName}</Typography>
        </Box>
      ),
    },
    { header: 'Category', accessorKey: 'category', cell: ({ getValue }) => <Chip label={getValue<string>()} size="small" variant="outlined" sx={{ fontSize: '0.72rem', height: 20 }} /> },
    { header: 'Region', accessorKey: 'region' },
    {
      header: 'Previous',
      accessorKey: 'previousDemand',
      meta: { align: 'right' },
      cell: ({ getValue }) => <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums', textAlign: 'right', fontSize: '0.82rem' }}>{formatNumber(getValue<number>())}</Typography>,
    },
    {
      header: 'Forecast',
      accessorKey: 'forecastQuantity',
      meta: { align: 'right' },
      cell: ({ row }) => (
        <Box sx={{ textAlign: 'right' }}>
          <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.82rem' }}>
            {formatNumber(row.original.forecastQuantity)}
          </Typography>
          {row.original.overrideQuantity !== null && (
            <Typography variant="caption" color="warning.main" sx={{ fontSize: '0.68rem', fontVariantNumeric: 'tabular-nums' }}>
              Override: {formatNumber(row.original.overrideQuantity)}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      header: 'Growth',
      accessorKey: 'growthPct',
      meta: { align: 'right' },
      cell: ({ getValue }) => {
        const v = getValue<number>();
        return (
          <Typography variant="body2" fontWeight={600} sx={{ color: v >= 0 ? 'success.main' : 'error.main', fontVariantNumeric: 'tabular-nums', textAlign: 'right', fontSize: '0.82rem' }}>
            {formatDeltaPct(v, 1, false)}
          </Typography>
        );
      },
    },
    {
      header: 'Confidence',
      accessorKey: 'confidenceLabel',
      cell: ({ getValue }) => <ConfidenceBadge label={getValue<string>()} />,
    },
    {
      header: 'Season',
      accessorKey: 'season',
      cell: ({ getValue }) => <Typography variant="caption" sx={{ fontWeight: 600 }}>{getValue<string>()}</Typography>,
    },
  ];

  // Build chart data from model comparison
  const chartData = accuracy?.modelComparison.map(m => ({
    name: m.modelName.length > 18 ? m.modelName.slice(0, 18) + '…' : m.modelName,
    wape: +(m.wape * 100).toFixed(2),
  })) ?? [];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom sx={{ mb: 0.25 }}>
          Demand Planning
        </Typography>
        <Typography variant="body2" color="text.secondary">
          S2 · XGBoost forecast vs baselines · WAPE 18.4% vs 23.4% incumbent
        </Typography>
      </Box>

      {/* KPI strip */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <KpiCard
            label="Forecast WAPE"
            value={aLoading ? '—' : formatPct(accuracy?.currentWape ?? 0)}
            delta={aLoading ? '' : `vs ${formatPct(accuracy?.incumbentWape ?? 0)} incumbent`}
            deltaDir="down" deltaGood={false}
            status={accuracy && accuracy.currentWape < accuracy.incumbentWape ? 'success' : 'warning'}
            loading={aLoading}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <KpiCard
            label="Forecast Bias"
            value={aLoading ? '—' : formatPct(Math.abs(accuracy?.currentBias ?? 0))}
            delta={aLoading ? '' : `vs ${formatPct(Math.abs(accuracy?.incumbentBias ?? 0))} incumbent`}
            deltaDir="down" deltaGood={false}
            status={accuracy && Math.abs(accuracy.currentBias) < Math.abs(accuracy.incumbentBias) ? 'success' : 'warning'}
            loading={aLoading}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <KpiCard
            label="Total Forecast Qty"
            value={fLoading ? '—' : formatNumber(totalForecast)}
            unit="units"
            loading={fLoading}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <KpiCard
            label="Overrides Applied"
            value={fLoading ? '—' : overrideCount.toString()}
            status={overrideCount > 0 ? 'warning' : 'success'}
            tooltip={`${overrideCount} SKUs have a manual override on the AI forecast`}
            loading={fLoading}
          />
        </Grid>
      </Grid>

      {/* Tabs */}
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, borderBottom: '1px solid #E3E6EB' }}>
        <Tab label="Forecast Grid" icon={<FilterList fontSize="small" />} iconPosition="start" sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
        <Tab label="Model Accuracy" icon={<BarChartIcon fontSize="small" />} iconPosition="start" sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' }} />
      </Tabs>

      {/* Tab 0 — Forecast grid */}
      {tab === 0 && (
        <Box>
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>Category</InputLabel>
              <Select label="Category" value={category} onChange={e => setCategory(e.target.value)}>
                <MenuItem value="">All categories</MenuItem>
                {['Tops', 'Jeans', 'Dresses', 'Outerwear', 'Sportswear', 'Skirts'].map(c => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Chip
              label={`${highConfCount} of ${forecastRows.length} HIGH confidence`}
              color="success"
              variant="outlined"
              size="small"
              sx={{ alignSelf: 'center', fontWeight: 600, fontSize: '0.75rem' }}
            />
            {overrideCount > 0 && (
              <Chip
                label={`${overrideCount} overrides`}
                color="warning"
                variant="outlined"
                size="small"
                sx={{ alignSelf: 'center', fontWeight: 600, fontSize: '0.75rem' }}
              />
            )}
          </Box>
          <DataTable
            columns={columns}
            data={forecastRows}
            loading={fLoading}
            error={fError as Error | null}
            onRetry={fRefetch}
            emptyTitle="No forecast data"
            emptyMessage="No forecast rows found for the current filter."
          />
        </Box>
      )}

      {/* Tab 1 — Model accuracy */}
      {tab === 1 && (
        <Grid container spacing={2}>
          <Grid item xs={12} md={7}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Typography variant="body2" fontWeight={700}>Model Comparison</Typography>
                  <Chip
                    label={`XGBoost wins — ${formatPct((accuracy?.incumbentWape ?? 0) - (accuracy?.currentWape ?? 0))} WAPE reduction`}
                    color="success" size="small" sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                  />
                </Box>
                {aLoading ? (
                  <Typography variant="body2" color="text.secondary">Loading…</Typography>
                ) : accuracy ? (
                  <ModelComparisonTable
                    models={accuracy.modelComparison}
                    incumbentWape={accuracy.incumbentWape}
                  />
                ) : null}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={5}>
            <Card>
              <CardContent>
                <Typography variant="body2" fontWeight={700} sx={{ mb: 2 }}>WAPE by Model</Typography>
                {!aLoading && accuracy && (
                  <TrendChart
                    data={chartData}
                    series={[{ key: 'wape', label: 'WAPE %', type: 'bar' }]}
                    xKey="name"
                    height={220}
                    formatY={v => `${v}%`}
                    formatTooltip={v => `${v}%`}
                    referenceLines={[{ y: accuracy.incumbentWape * 100, label: 'Incumbent', color: '#C1442E' }]}
                    showLegend={false}
                  />
                )}
                <Box sx={{ mt: 2, p: 1.5, backgroundColor: 'rgba(14,155,138,0.06)', borderRadius: 2, border: '1px solid rgba(14,155,138,0.2)' }}>
                  <Typography variant="caption" fontWeight={700} color="secondary.main" display="block">
                    XGBoost selected model — key metrics
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 3, mt: 0.5 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">WAPE</Typography>
                      <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                        {formatPct(accuracy?.currentWape ?? 0)}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">Bias</Typography>
                      <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                        +{formatPct(accuracy?.currentBias ?? 0)}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">MAE</Typography>
                      <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                        {accuracy?.currentMae.toFixed(1)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
