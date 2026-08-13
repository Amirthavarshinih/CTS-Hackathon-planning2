import { http, HttpResponse } from 'msw';

import towerSummary       from './fixtures/control-tower-summary.json';
import alerts             from './fixtures/alerts.json';
import demandForecast     from './fixtures/demand-forecast.json';
import demandAccuracy     from './fixtures/demand-accuracy.json';
import sopPlan            from './fixtures/sop-plan.json';
import sopItems           from './fixtures/sop-items.json';
import sopCapacity        from './fixtures/sop-capacity.json';
import consensusScore     from './fixtures/consensus-score.json';
import consensusConflicts   from './fixtures/consensus-conflicts.json';
import scenarios          from './fixtures/scenarios.json';
import monitoringMetrics  from './fixtures/monitoring-metrics.json';

const mockSimulateResult = {
  scenarioId: 1,
  scenarioName: 'Demand Surge +20%',
  baselineSnapshot: {
    demandFulfilmentPct: 0.942,
    totalProcurementCost: 650000,
    weightedRiskScore: 0.12,
    suppliersUsed: 35,
    capacityUtilisationPct: 0.88,
    serviceLevelPct: 0.95,
    openConflicts: 2,
    feasibility: 'FEASIBLE',
  },
  scenarioSnapshot: {
    demandFulfilmentPct: 0.885,
    totalProcurementCost: 780000,
    weightedRiskScore: 0.22,
    suppliersUsed: 42,
    capacityUtilisationPct: 0.98,
    serviceLevelPct: 0.89,
    openConflicts: 5,
    feasibility: 'PARTIAL',
  },
  impacts: [
    { label: 'Demand Fulfilment Rate', baselineValue: 94.2, scenarioValue: 88.5, delta: -5.7, deltaPct: -6.1, unit: '%', direction: 'WORSENED' },
    { label: 'Plant Capacity Utilisation', baselineValue: 88.0, scenarioValue: 98.0, delta: 10.0, deltaPct: 11.4, unit: '%', direction: 'WORSENED' },
    { label: 'S&OP Consensus Score', baselineValue: 92.5, scenarioValue: 81.0, delta: -11.5, deltaPct: -12.4, unit: '%', direction: 'WORSENED' },
  ],
  allocationDiff: [],
  newConflicts: [],
};

const mockDataQuality = {
  totalRawRows: 26619,
  exactDuplicates: 0,
  nullValues: 0,
  columnsDropped: 0,
  rowsFlagged: 0,
  tables: [
    { tableName: 'Material_Master', rawRows: 250, duplicates: 0, nulls: 0, columnsDropped: 0, rowsFlagged: 0, flagReasons: [], cleanRows: 250 },
    { tableName: 'Production_Capacity', rawRows: 520, duplicates: 0, nulls: 0, columnsDropped: 0, rowsFlagged: 0, flagReasons: [], cleanRows: 520 },
  ],
};

export const handlers = [
  // S1 Control Tower & Alerts
  http.get('/api/control-tower/summary',    () => HttpResponse.json(towerSummary)),
  http.get('/api/v1/control-tower/summary', () => HttpResponse.json(towerSummary)),
  http.get('/api/alerts',                   () => HttpResponse.json(alerts)),
  http.get('/api/v1/control-tower/alerts',  () => HttpResponse.json(alerts)),

  // S2 Demand
  http.get('/api/demand/forecast',          () => HttpResponse.json(demandForecast)),
  http.get('/api/v1/demand/forecast',       () => HttpResponse.json(demandForecast)),
  http.get('/api/demand/accuracy',          () => HttpResponse.json(demandAccuracy)),
  http.get('/api/v1/demand/accuracy',       () => HttpResponse.json(demandAccuracy)),
  http.post('/api/demand/override',         () => HttpResponse.json({ success: true })),

  // S3 S&OP Workspace
  http.get('/api/sop/plan/:id',             () => HttpResponse.json(sopPlan)),
  http.get('/api/v1/sop/plans/:id',         () => HttpResponse.json(sopPlan)),
  http.get('/api/sop/items',                () => HttpResponse.json(sopItems)),
  http.get('/api/v1/sop/plans/:id/items',     () => HttpResponse.json(sopItems)),
  http.get('/api/sop/capacity',             () => HttpResponse.json(sopCapacity)),
  http.get('/api/v1/sop/plans/:id/capacity',  () => HttpResponse.json(sopCapacity)),
  http.get('/api/sop/markdown',             () => HttpResponse.json({ items: [], total: 0 })),
  http.post('/api/sop/run',                 () => HttpResponse.json({ success: true, status: 'CALCULATED' })),
  http.post('/api/sop/lock',                () => HttpResponse.json({ success: true, status: 'LOCKED' })),
  http.patch('/api/sop/plans/:id/items/:itemId', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ success: true, updated: body });
  }),

  // S4 Consensus
  http.get('/api/sop/plans/:id/consensus-score', () => HttpResponse.json(consensusScore)),
  http.get('/api/consensus/score',                () => HttpResponse.json(consensusScore)),
  http.get('/api/sop/plans/:id/conflicts',       () => HttpResponse.json(consensusConflicts)),
  http.get('/api/consensus/conflicts',           () => HttpResponse.json(consensusConflicts)),
  http.post('/api/consensus/approve',             () => HttpResponse.json({ success: true, status: 'APPROVED' })),
  http.post('/api/consensus/conflict/:id/resolve',() => HttpResponse.json({ success: true, status: 'RESOLVED' })),
  http.post('/api/sop/plans/:id/lock',           () => HttpResponse.json({ success: true, status: 'LOCKED' })),

  // S5 Scenarios
  http.get('/api/scenarios',                    () => HttpResponse.json(scenarios)),
  http.get('/api/v1/scenarios',                 () => HttpResponse.json(scenarios)),
  http.post('/api/scenarios/simulate',          () => HttpResponse.json(mockSimulateResult)),

  // S6 Monitoring
  http.get('/api/monitoring/plan-vs-actual',   () => HttpResponse.json(monitoringMetrics)),
  http.get('/api/monitoring/model-metrics',    () => HttpResponse.json({ items: [demandAccuracy.modelComparison], total: 1, page: 1, pageSize: 50 })),
  http.get('/api/monitoring/data-quality',     () => HttpResponse.json(mockDataQuality)),
  http.get('/api/v1/monitoring/metrics',       () => HttpResponse.json(monitoringMetrics)),
];
