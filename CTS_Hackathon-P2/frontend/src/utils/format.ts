// ─────────────────────────────────────────────────────────────────────────────
// utils/format.ts
// §27.2 rule 2: every number formats through here. Never format inline.
// Indian number system: 1,14,720 (not 114,720)
// ─────────────────────────────────────────────────────────────────────────────

/** Format a number using the Indian numbering system (lakhs, crores). */
export function formatIndian(value: number, decimals = 0): string {
  if (!isFinite(value)) return '—';
  const fixed = value.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  // Indian grouping: last 3 digits, then groups of 2
  const lastThree = intPart.slice(-3);
  const rest      = intPart.slice(0, -3);
  const grouped   = rest
    ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree
    : lastThree;
  return decPart ? `${grouped}.${decPart}` : grouped;
}

/** Format currency in Indian rupees. e.g. ₹7,25,295 */
export function formatCurrency(value: number, decimals = 0): string {
  if (!isFinite(value)) return '—';
  return `₹${formatIndian(value, decimals)}`;
}

/** Format large numbers with a suffix (K, L = lakh, Cr = crore). */
export function formatCompact(value: number): string {
  if (!isFinite(value)) return '—';
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  if (abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toFixed(1)}Cr`;
  if (abs >= 100_000)    return `${sign}₹${(abs / 100_000).toFixed(1)}L`;
  if (abs >= 1_000)      return `${sign}₹${(abs / 1_000).toFixed(1)}K`;
  return `${sign}₹${abs.toFixed(0)}`;
}

/** Format a percentage. value is 0–1 → "18.4%" or value is 0–100 → pass asRatio=false */
export function formatPct(value: number, decimals = 1, asRatio = true): string {
  if (!isFinite(value)) return '—';
  const pct = asRatio ? value * 100 : value;
  return `${pct.toFixed(decimals)}%`;
}

/** Format a delta percentage with sign. */
export function formatDeltaPct(value: number, decimals = 1, asRatio = true): string {
  if (!isFinite(value)) return '—';
  const pct = asRatio ? value * 100 : value;
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(decimals)}%`;
}

/** Format a number as a plain integer with Indian grouping. */
export function formatNumber(value: number): string {
  if (!isFinite(value)) return '—';
  return formatIndian(Math.round(value));
}

/** Format days. */
export function formatDays(days: number): string {
  if (!isFinite(days)) return '—';
  return `${Math.round(days)}d`;
}

/** Format a date string (ISO 8601) to "12 Aug 2026". */
export function formatDate(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return isoString;
  }
}

/** Format a date string to relative label, e.g. "3 days away". */
export function formatDateRelative(isoString: string | null | undefined): string {
  if (!isoString) return '—';
  try {
    const diff = Math.round((new Date(isoString).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
    if (diff > 0) return `${diff}d away`;
    return `${Math.abs(diff)}d ago`;
  } catch {
    return isoString;
  }
}

/** Format a score 0–100 to 1 decimal place. */
export function formatScore(score: number): string {
  if (!isFinite(score)) return '—';
  return score.toFixed(1);
}

/** Format a model metric (0–1 probability/ratio) to 3 decimal places. */
export function formatMetric(value: number): string {
  if (!isFinite(value)) return '—';
  return value.toFixed(3);
}
