# P2 — Integrated S&OP for TrendWear Apparel
## Architecture & Solution Specification

**CTS NPN Hackathon — P2 (Integrated Sales & Operations Planning)**
Version 2.0 · Independent Project Specification

---

## 1. Executive Summary & Independence Statement

> **INDEPENDENCE STATEMENT**
> **This project (`P2_SOP`) is an independently executable use case.**
> It receives its own dataset, performs demand forecasting and 6-department S&OP capacity balancing, and produces an independent consensus-approved S&OP plan. It has **zero runtime or business dependency** on PR1 Procurement.

### 1.1 Business Situation
TrendWear launches new clothing lines every 6 weeks. Fabric lead times run 4–6 weeks. Procurement and production decisions must be made before demand is fully known — creating a structural fast-fashion squeeze.

### 1.2 The Core Problem
Sales, Merchandising, Production, Inventory, and Logistics each hold locally rational plans built on different assumptions. Without an integrated mechanism forcing agreement under hard capacity constraints, departments work off mismatched numbers.

### 1.3 End-to-End P2 Data Pipeline
```
P2 Dataset (SKUs, Sales, Capacity)
    ↓
Demand Forecasting Engine (Lag-features + baseline)
    ↓
Capacity & Inventory Feasibility Engine
    ↓
6-Department Consensus & Conflict Resolution Engine
    ↓
Markdown & S&OP Recommendation Engine
    ↓
P2 Output (Locked S&OP Plan, Alignment Score, Capacity Feasibility)
```

---

## 2. Dataset & Input Boundary

The P2 project consumes the **P2 Dataset**, which contains:
- **SKU Demand History**: 20 weeks of historical sales across 250 SKUs.
- **Production Capacity Master**: Weekly production limits per plant and line.
- **Department Objectives & Targets**: Sales targets, inventory safety stock floors, margin targets.

---

## 3. P2 Module Architecture & UI Screens

### S1. P2 Control Tower (`/`)
- Displays S&OP KPIs: Demand Forecast Accuracy (MAPE/WAPE), Capacity Utilization, 6-Department Alignment Score, Open Planning Conflicts, Plan Lock Status.
- Feasibility Ribbon: Checks Demand, Production, Inventory, and Consensus feasibility.

### S2. Demand Planning (`/demand`)
- Statistical baseline and ML forecast models.
- SKU-level demand trends, sell-through tracking, and actual vs. forecast error analysis.

### S3. S&OP Workspace (`/sop`)
- 6-department collaborative planning lens (Sales, Merch, Prod, Inv, Logi).
- Interactive production capacity balancing and inventory coverage calculator.
- Rules-based markdown engine for excess stock.

### S4. Consensus & Conflicts (`/consensus`)
- Department approval workflows (Approved, Conditional, Rejected).
- Consensus alignment score calculation.
- Plan lock gate (requires 80%+ consensus score and zero critical blocking conflicts).

### S5. P2 What-If Simulator (`/what-if`)
- Demand surge / demand drop scenarios (+20% demand, -15% demand).
- Plant production capacity shock (-25% plant capacity).
- Real-time impact on consensus scores and capacity bottlenecks.

### S6. P2 Monitoring (`/monitoring`)
- Demand forecast accuracy vs actuals.
- Production adherence and plan drift tracking.
- Replanning triggers and exception alerts.

---

## 4. P2 Outputs

The final output produced by P2 is a **Consensus-Approved S&OP Plan Object**, containing:
- Versioned locked plan ID (`SOP-2026-AUG-V2`).
- Final consensus score (e.g., 92.5%).
- Department approval state records.
- Locked SKU demand numbers and production schedules.
- Exception & constraint log.
