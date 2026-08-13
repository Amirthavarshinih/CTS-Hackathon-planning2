import { useState } from 'react';
import {
  Box, Grid, Typography, Card, CardContent, Button, Chip,
  CircularProgress, Select, MenuItem, FormControl, InputLabel,
  Divider, LinearProgress,
} from '@mui/material';
import { PlayArrow, TrendingUp, TrendingDown, TrendingFlat } from '@mui/icons-material';
import { useScenarios, useSimulate } from '../../api/hooks/useScenarios';
import { useScenario } from '../../context/ScenarioContext';
import StatusChip from '../../components/common/StatusChip';
import { formatPct, formatCurrency } from '../../utils/format';
import type { ScenarioResult, ImpactMetric } from '../../types/api';

// ── Impact row ───────────────────────────────────────────────
function ImpactCard({ impact }: { impact: ImpactMetric }) {
  const improved = impact.direction === 'IMPROVED';
  const worsened = impact.direction === 'WORSENED';
  const color    = improved ? 'success.main' : worsened ? 'error.main' : 'text.secondary';

  const arrow = improved
    ? <TrendingUp sx={{ fontSize: 18, color }} />
    : worsened
    ? <TrendingDown sx={{ fontSize: 18, color }} />
    : <TrendingFlat sx={{ fontSize: 18, color: 'text.secondary' }} />;

  return (
    <Box sx={{ mb: 1.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.4 }}>
        <Typography variant="body2" sx={{ fontSize: '0.82rem', fontWeight: 500 }}>{impact.label}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {arrow}
          <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', color, fontSize: '0.82rem' }}>
            {impact.deltaPct > 0 ? '+' : ''}{impact.deltaPct.toFixed(1)}%
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>Baseline</Typography>
          <Typography variant="body2" fontWeight={600} sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.82rem' }}>
            {typeof impact.baselineValue === 'number' && impact.unit === '%'
              ? `${impact.baselineValue.toFixed(1)}%`
              : typeof impact.baselineValue === 'number' && impact.unit === '₹'
              ? formatCurrency(impact.baselineValue)
              : impact.baselineValue}
            {impact.unit && impact.unit !== '%' && impact.unit !== '₹' ? ` ${impact.unit}` : ''}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>Scenario</Typography>
          <Typography variant="body2" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.82rem', color }}>
            {typeof impact.scenarioValue === 'number' && impact.unit === '%'
              ? `${impact.scenarioValue.toFixed(1)}%`
              : typeof impact.scenarioValue === 'number' && impact.unit === '₹'
              ? formatCurrency(impact.scenarioValue)
              : impact.scenarioValue}
            {impact.unit && impact.unit !== '%' && impact.unit !== '₹' ? ` ${impact.unit}` : ''}
          </Typography>
        </Box>
      </Box>
      {/* Delta bar */}
      <LinearProgress
        variant="determinate"
        value={Math.min(Math.abs(impact.deltaPct), 100)}
        sx={{
          mt: 0.5, height: 4, borderRadius: 2, backgroundColor: '#F0F2F5',
          '& .MuiLinearProgress-bar': {
            backgroundColor: improved ? '#2E7D5B' : worsened ? '#C1442E' : '#9EA5B4',
            borderRadius: 2,
          },
        }}
      />
    </Box>
  );
}

// ── Allocation diff ──────────────────────────────────────────
function AllocationDiffPanel({ diffs }: { diffs: ScenarioResult['allocationDiff'] }) {
  if (diffs.length === 0) return null;
  return (
    <Box>
      <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.68rem', display: 'block', mb: 1 }}>
        Allocation Changes
      </Typography>
      {diffs.map((d, i) => (
        <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75,
                            px: 1, py: 0.5, backgroundColor: '#F7F8FA', borderRadius: 1 }}>
          <Box>
            <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.74rem' }}>{d.supplierName}</Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ fontSize: '0.68rem' }}>{d.materialName}</Typography>
          </Box>
          <Chip
            label={d.changeType}
            size="small"
            sx={{
              height: 18, fontSize: '0.62rem', fontWeight: 700,
              color: d.changeType === 'ADDED' ? 'success.main' : d.changeType === 'REMOVED' ? 'error.main' : d.changeType === 'DECREASED' ? 'warning.main' : 'text.secondary',
              backgroundColor: d.changeType === 'ADDED' ? 'rgba(46,125,91,0.10)' : d.changeType === 'REMOVED' ? 'rgba(193,68,46,0.10)' : 'rgba(208,138,30,0.10)',
            }}
          />
          <Typography variant="caption" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.74rem',
            color: d.delta > 0 ? 'success.main' : d.delta < 0 ? 'error.main' : 'text.secondary' }}>
            {d.delta > 0 ? '+' : ''}{d.delta.toLocaleString()}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}

// ── Main ─────────────────────────────────────────────────────

export default function WhatIfPage() {
  const { data: scenarios, isLoading: sLoading } = useScenarios();
  useScenario();  // ScenarioContext — selectedId drives local state
  const [selectedId, setSelectedId] = useState<number>(1);
  const simulateMutation = useSimulate();

  const [result, setResult] = useState<ScenarioResult | null>(null);

  const scenarioList = scenarios?.items ?? [];
  const selected = scenarioList.find(s => s.scenarioId === selectedId);

  const handleSimulate = () => {
    if (!selected) return;
    simulateMutation.mutate(
      {
        sopPlanId: 1,
        scenarioId: selected.scenarioId,
        scenarioName: selected.scenarioName,
        demandChangePct: selected.demandChangePct,
        productionCapacityChangePct: selected.productionCapacityChangePct,
        inventoryChangePct: 0,
        supplierCapacityChangePct: selected.supplierCapacityChangePct,
        leadTimeAdjustmentDays: selected.leadTimeAdjustmentDays,
        unavailableSupplierIds: [],
      },
      { onSuccess: (data: ScenarioResult) => setResult(data) }
    );
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700} sx={{ mb: 0.25 }}>What-If Simulator</Typography>
        <Typography variant="body2" color="text.secondary">S10 · 6 scenarios from Procurement_Scenarios.csv · Impact comparison vs baseline</Typography>
      </Box>

      <Grid container spacing={2}>
        {/* Left — scenario selector */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="body2" fontWeight={700} sx={{ mb: 2 }}>Select Scenario</Typography>

              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                <InputLabel>Scenario</InputLabel>
                <Select
                  label="Scenario"
                  value={selectedId}
                  onChange={e => setSelectedId(Number(e.target.value))}
                >
                  {sLoading ? (
                    <MenuItem disabled>Loading…</MenuItem>
                  ) : scenarioList.map(s => (
                    <MenuItem key={s.scenarioId} value={s.scenarioId}>
                      <Box>
                        <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.82rem' }}>{s.scenarioName}</Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {selected && (
                <Box sx={{ mb: 2, p: 1.5, backgroundColor: '#F7F8FA', borderRadius: 2 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontSize: '0.72rem' }}>
                    {selected.description}
                  </Typography>
                  {[
                    { label: 'Demand change', value: `${selected.demandChangePct >= 0 ? '+' : ''}${selected.demandChangePct}%` },
                    { label: 'Production cap.', value: `${selected.productionCapacityChangePct >= 0 ? '+' : ''}${selected.productionCapacityChangePct}%` },
                    { label: 'Supplier cap.', value: `${selected.supplierCapacityChangePct >= 0 ? '+' : ''}${selected.supplierCapacityChangePct}%` },
                    { label: 'Lead time adj.', value: `${selected.leadTimeAdjustmentDays >= 0 ? '+' : ''}${selected.leadTimeAdjustmentDays}d` },
                  ].map(({ label, value }) => (
                    <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.72rem' }}>{label}</Typography>
                      <Typography variant="caption" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', fontSize: '0.72rem',
                        color: value.startsWith('+0') || value === '+0d' ? 'text.secondary' : value.startsWith('-') ? 'error.main' : 'warning.main' }}>
                        {value}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}

              <Button
                fullWidth
                variant="contained"
                startIcon={simulateMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <PlayArrow />}
                onClick={handleSimulate}
                disabled={simulateMutation.isPending || !selected}
                sx={{ fontWeight: 700 }}
              >
                {simulateMutation.isPending ? 'Simulating…' : 'Run Simulation'}
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Right — results */}
        <Grid item xs={12} md={8}>
          {!result && !simulateMutation.isPending && (
            <Box sx={{ py: 10, textAlign: 'center', color: 'text.disabled' }}>
              <Typography variant="h6" fontWeight={600} gutterBottom>Select a scenario and run simulation</Typography>
              <Typography variant="body2" color="text.secondary">Results will appear here comparing baseline vs scenario KPIs</Typography>
            </Box>
          )}
          {simulateMutation.isPending && (
            <Box sx={{ py: 10, textAlign: 'center' }}>
              <CircularProgress sx={{ mb: 2 }} />
              <Typography variant="body2" color="text.secondary">Simulating scenario… comparing allocation outcomes</Typography>
            </Box>
          )}

          {result && (
            <>
              {/* Result header */}
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                    <Box>
                      <Typography variant="body1" fontWeight={700}>{result.scenarioName}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                        Scenario feasibility: <strong>{result.scenario.feasibility}</strong>
                        {' '}vs Baseline: <strong>{result.baseline.feasibility}</strong>
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <StatusChip variant="feasibility" value={result.baseline.feasibility} />
                      <Typography variant="body2" sx={{ alignSelf: 'center' }}>→</Typography>
                      <StatusChip variant="feasibility" value={result.scenario.feasibility} />
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              {/* Impact grid */}
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} md={7}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography variant="body2" fontWeight={700} sx={{ mb: 2 }}>Impact vs Baseline</Typography>
                      {result.impacts.map(impact => (
                        <ImpactCard key={impact.label} impact={impact} />
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={5}>
                  <Card sx={{ height: '100%' }}>
                    <CardContent>
                      <AllocationDiffPanel diffs={result.allocationDiff} />
                      <Divider sx={{ my: 2 }} />
                      <Typography variant="body2" fontWeight={700} sx={{ mb: 1 }}>Summary</Typography>
                      {[
                        { label: 'Demand fulfilment', base: result.baseline.demandFulfilmentPct, scen: result.scenario.demandFulfilmentPct, format: (v: number) => formatPct(v) },
                        { label: 'Procurement cost', base: result.baseline.totalProcurementCost, scen: result.scenario.totalProcurementCost, format: (v: number) => formatCurrency(v) },
                        { label: 'Open conflicts', base: result.baseline.openConflicts, scen: result.scenario.openConflicts, format: (v: number) => v.toString() },
                      ].map(r => (
                        <Box key={r.label} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.74rem' }}>{r.label}</Typography>
                          <Typography variant="caption" fontWeight={700} sx={{ fontVariantNumeric: 'tabular-nums', color: r.scen > r.base ? 'error.main' : 'success.main' }}>
                            {r.format(r.base)} → {r.format(r.scen)}
                          </Typography>
                        </Box>
                      ))}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
