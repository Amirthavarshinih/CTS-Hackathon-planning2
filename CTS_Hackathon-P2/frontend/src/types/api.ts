// ── ENVELOPE & SHARED ────────────────────────────────────────
export interface Page<T> { items: T[]; total: number; page: number; pageSize: number; }
export interface ApiError { code: string; message: string; details?: Record<string, unknown>; }

export type FeasibilityStatus = 'FEASIBLE' | 'INFEASIBLE' | 'PARTIAL' | 'PENDING';
export type RiskCategory      = 'LOW' | 'MEDIUM' | 'HIGH';
export type Severity          = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type DepartmentName    = 'SALES' | 'MERCHANDISING' | 'PRODUCTION'
                              | 'PROCUREMENT' | 'INVENTORY' | 'LOGISTICS';
export type SolverStatus      = 'OPTIMAL' | 'PARTIAL' | 'INFEASIBLE' | 'TIME_LIMIT';

// ── S1 CONTROL TOWER ─ GET /api/control-tower/summary ────────
export interface ControlTowerSummary {
  planId: number; planVersion: string; planningPeriod: string;
  planStatus: 'DRAFT' | 'UNDER_REVISION' | 'LOCKED';
  feasibility: FeasibilityStatus;
  feasibilityChecks: FeasibilityCheck[];        // exactly 5
  consensusScore: number;                        // 0–1
  forecastWape: number; forecastBias: number;
  demandFulfilmentPct: number;
  totalSupplyChainCost: number;
  openConflicts: number; criticalConflicts: number;
  capacityUtilisationPct: number;
}
export interface FeasibilityCheck {
  checkName: 'MATERIAL' | 'DELIVERY' | 'PRODUCTION' | 'INVENTORY' | 'RISK';
  passed: boolean; message: string; failingEntities: string[];
}

// ── S2 DEMAND ─ GET /api/demand/forecast ─────────────────────
export interface DemandForecastRow {
  skuId: string; skuCode: string; styleName: string;
  category: string; region: string; period: string;
  previousDemand: number; forecastQuantity: number;
  growthPct: number; confidence: number;
  confidenceLabel: 'HIGH' | 'MEDIUM' | 'LOW';
  season: string; overrideQuantity: number | null;
  modelName: string; modelVersion: string;
}
// GET /api/demand/accuracy
export interface ForecastAccuracy {
  modelComparison: ModelScore[];
  currentWape: number; currentBias: number;
  currentMae: number; currentRmse: number;
  incumbentWape: number;                         // 0.2336 — the baseline to beat
  incumbentBias: number;                         // 0.071
}
export interface ModelScore {
  modelName: string; mae: number; rmse: number;
  wape: number; bias: number; isSelected: boolean; isBaseline: boolean;
}

// ── S3 S&OP ─ GET /api/sop/plan/{id} ─────────────────────────
export interface SopPlan {
  sopPlanId: number; planName: string; planVersion: string;
  planningPeriod: string; status: string;
  totalForecastDemand: number; totalAvailableInventory: number;
  totalPlannedProduction: number; totalSupplyGap: number;
  capacityUtilisationPct: number;
  productsInShortage: number; productsInSurplus: number;
  lockedAt: string | null;
}
export interface SopPlanItem {
  sopPlanItemId: number; skuId: string; skuCode: string;
  styleName: string; category: string; plantId: string;
  forecastDemand: number; currentInventory: number;
  plantCapacity: number; plannedProduction: number;
  availableSupply: number; supplyGap: number;
  status: 'SHORTAGE' | 'SURPLUS' | 'HEALTHY';
  coverageWeeks: number;
}
export interface PlantCapacityRow {
  plantId: string; plantName: string; location: string;
  category: string; maximumCapacity: number; currentLoad: number;
  availableCapacity: number; utilisationPct: number;
  status: 'AVAILABLE' | 'NEAR_FULL' | 'OVERLOADED';
  skillRating: number; specialisationWeight: number;
}
export interface MarkdownRecommendation {
  skuId: string; styleName: string; recommendedDate: string;
  recommendedDepthPct: number; triggerReason: string;
  sellThroughActual: number; sellThroughTarget: number;
  coverageWeeks: number; weeksRemainingInSeason: number;
  projectedMarginImpact: number; ruleVersion: string;
}

// ── S4 CONSENSUS ─ GET /api/consensus/score ──────────────────
export interface ConsensusSummary {
  sopPlanId: number; consensusScore: number; lockThreshold: number;
  lockEligible: boolean; blockingReasons: string[];
  departments: DepartmentConsensus[];
}
export interface DepartmentConsensus {
  department: DepartmentName; score: number;
  constraintSatisfaction: number; kpiAttainment: number;
  approvalState: 'APPROVED' | 'CONDITIONAL' | 'PENDING' | 'REJECTED';
  blockingConflicts: number; comment: string | null;
}
export interface Conflict {
  conflictId: number; conflictType: string; severity: Severity;
  owningDepartment: DepartmentName;
  affectedEntityType: string; affectedEntityId: string; affectedEntityName: string;
  description: string; quantifiedGap: number; gapUnit: string;
  recommendedAction: string;
  suggestedScenarioId: number | null;             // powers "Simulate fix"
  status: 'OPEN' | 'RESOLVED' | 'ACCEPTED';
}

// ── S5 MATERIALS ─ GET /api/materials/requirements ───────────
export interface MaterialRequirement {
  materialDemandId: number; fabricId: number; fabricName: string;
  supplierMaterialCode: string;                  // crosswalked
  materialCategory: string; uom: string;
  requiredQuantity: number; availableQuantity: number;
  shortageQuantity: number; procurementQuantity: number;
  coveragePct: number; leadTimeDays: number;
  requiredDate: string; needsProcurement: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW'; qualityRequirement: number;
}
export interface BomLine {
  skuId: string; fabricId: number; materialName: string;
  quantityPerUnit: number; uom: string;
  plannedProduction: number; totalRequirement: number;
  bomSource: 'SOURCE' | 'SYNTHETIC';             // honesty flag
}
export interface CrosswalkEntry {
  fabricId: number; fabricName: string;
  sourceMaterialCode: string; supplierMaterialCode: string;
  mappingType: 'EXACT' | 'GRADE_ROLLUP' | 'ASSUMED' | 'SYNTHETIC';
  mappingNote: string;
}

// ── S6 SUPPLIERS ─ GET /api/suppliers ────────────────────────
export interface SupplierRow {
  supplierId: string; supplierName: string; location: string;
  materialId: string; materialName: string; materialCategory: string;
  unitPrice: number; currency: string;
  capacity: number; leadTimeDays: number; leadTimeVariability: number;
  qualityScore: number; otdPercentage: number; defectRate: number;
  capacityUtilisation: number; contractCompliance: number;
  contractMinAllocation: number; contractMaxAllocation: number;
  riskScore: number; riskCategory: RiskCategory;       // COMPUTED
  delayProbability: number;                             // PREDICTED
  delayClass: 'ON_TIME' | 'AT_RISK' | 'LIKELY_LATE';
  isEligible: boolean; ineligibleReason: string | null;
}
// GET /api/suppliers/{id}/risk
export interface RiskBreakdown {
  supplierId: string; riskScore: number; riskCategory: RiskCategory;
  method: 'COMPUTED_FORMULA';                    // never 'PREDICTED'
  terms: RiskTerm[];
}
export interface RiskTerm { label: string; weight: number; rawValue: number; normalised: number; contribution: number; }
// GET /api/suppliers/{id}/delay-prediction
export interface DelayPrediction {
  supplierId: string; materialId: string;
  delayProbability: number; predictedClass: string;
  decisionThreshold: number; confidenceBand: string;
  method: 'ML_XGBOOST';
  modelName: string; modelVersion: string;
  topFactors: ShapFactor[];
}
export interface ShapFactor { feature: string; displayLabel: string; value: number; contribution: number; direction: 'INCREASES' | 'DECREASES'; }
// GET /api/suppliers/model-performance
export interface ModelPerformance {
  modelName: string; modelVersion: string; modelType: string;
  trainedAt: string; datasetSplit: string; nSamples: number;
  accuracy: number; precision: number; recall: number;
  f1Score: number; rocAuc: number;
  confusionMatrix: { tp: number; fp: number; tn: number; fn: number };
  prCurve: { threshold: number; precision: number; recall: number }[];
  featureImportance: { feature: string; importance: number }[];
  baselines: ModelPerformance[];
}

// ── S7 ALLOCATION ─ POST /api/allocation/optimize ────────────
export interface OptimizationRequest {
  materialDemandIds: number[];
  weights: AllocationWeights;
  scenarioId?: number;
  riskTolerance?: number;
  enforceDiversification?: boolean;
}
export interface AllocationWeights {
  cost: number; capacity: number; leadTime: number;
  quality: number; otd: number; risk: number; contract: number;   // sum = 1.0
}
export interface OptimizationResult {
  runId: number; solverStatus: SolverStatus;
  objectiveValue: number; runtimeMs: number;
  linesSolved: number; linesInfeasible: number;
  totalCost: number; weightedAvgPrice: number;
  avgLeadTimeDays: number; portfolioRiskScore: number;
  suppliersUsed: number;
  allocations: AllocationLine[];
  funnel: FunnelStage[];
  relaxations: string[];
}
export interface AllocationLine {
  allocationId: number; materialDemandId: number;
  supplierId: string; supplierName: string;
  materialId: string; materialName: string;
  allocatedQuantity: number; allocationPct: number;
  unitPrice: number; totalCost: number;
  leadTimeDays: number; expectedDeliveryDate: string;
  supplierScore: number;
  costScore: number; capacityScore: number; leadTimeScore: number;
  qualityScore: number; otdScore: number; riskScore: number; contractScore: number;
  delayProbability: number;
  status: 'RECOMMENDED' | 'EXCEPTION' | 'PARTIAL';
  rationale: string;
  constraintsBinding: string[];
}
export interface FunnelStage { label: string; count: number; removedReason: string | null; }

// ── S8 PROCUREMENT ─ GET /api/procurement/plan ───────────────
export interface ProcurementSummary {
  totalQuantity: number; totalCost: number;
  weightedAvgCost: number; expectedLeadTimeDays: number;
  supplierCount: number; materialCount: number;
  leadTimeExceptions: number;
  costSavingVsSingleSourcePct: number;
  lines: ProcurementLine[];
}
export interface ProcurementLine {
  procurementId: number; materialDemandId: number;
  materialId: string; materialName: string;
  requiredQuantity: number; supplierId: string; supplierName: string;
  allocatedQuantity: number; unitCost: number; totalCost: number;
  leadTimeDays: number; orderDate: string; expectedDeliveryDate: string;
  requiredDate: string; delayProbability: number;
  riskLevel: RiskCategory;
  status: 'RECOMMENDED' | 'EXCEPTION' | 'PARTIAL' | 'APPROVED';
  rationale: string;
}

// ── S9 RECONCILIATION ─ GET /api/reconciliation/{id} ─────────
export interface Reconciliation {
  sopPlanId: number; overallStatus: FeasibilityStatus;
  checks: FeasibilityCheck[];
  materialCoveragePct: number;
  onTimeDeliveryPct: number;
  unmetDemandUnits: number;
  portfolioRiskScore: number; riskTolerance: number;
  lockEligible: boolean; lockBlockers: string[];
}

// ── S10 WHAT-IF ─ POST /api/scenarios/simulate ───────────────
export interface ScenarioRequest {
  sopPlanId: number; scenarioId?: number; scenarioName: string;
  demandChangePct: number; productionCapacityChangePct: number;
  inventoryChangePct: number; supplierCapacityChangePct: number;
  leadTimeAdjustmentDays: number;
  unavailableSupplierIds: string[];
}
export interface ScenarioResult {
  scenarioId: number; scenarioName: string;
  baseline: ScenarioSnapshot; scenario: ScenarioSnapshot;
  impacts: ImpactMetric[];
  allocationDiff: AllocationDiff[];
  newConflicts: Conflict[];
}
export interface ScenarioSnapshot {
  demandFulfilmentPct: number; totalProcurementCost: number;
  weightedRiskScore: number; suppliersUsed: number;
  capacityUtilisationPct: number; serviceLevelPct: number;
  openConflicts: number; feasibility: FeasibilityStatus;
}
export interface ImpactMetric {
  label: string; baselineValue: number; scenarioValue: number;
  delta: number; deltaPct: number; unit: string;
  direction: 'IMPROVED' | 'WORSENED' | 'NEUTRAL';
}
export interface AllocationDiff {
  supplierId: string; supplierName: string; materialName: string;
  baselineQuantity: number; scenarioQuantity: number;
  delta: number; changeType: 'ADDED' | 'REMOVED' | 'INCREASED' | 'DECREASED';
}

// ── S11 MONITORING ───────────────────────────────────────────
export interface PlanVsActual {
  period: string; skuId: string; styleName: string;
  plannedDemand: number; actualDemand: number;
  plannedProduction: number; actualProduction: number;
  variancePct: number; breachesThreshold: boolean;
}
export interface DataQualityReport {
  totalRawRows: number; exactDuplicates: number; nullValues: number;
  columnsDropped: number; rowsFlagged: number;
  tables: DataQualityTable[];
}
export interface DataQualityTable {
  tableName: string; rawRows: number; duplicates: number;
  nulls: number; columnsDropped: number; rowsFlagged: number;
  flagReasons: string[]; cleanRows: number;
}

// ── ALERTS ───────────────────────────────────────────────────
export interface Alert {
  alertId: number; alertType: string; severity: Severity;
  title: string; description: string;
  affectedEntityType: string; affectedEntityId: string;
  recommendedAction: string;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
  createdAt: string; deepLink: string;
}
