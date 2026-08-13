import {
  ResponsiveContainer,
  LineChart, Line,
  BarChart, Bar,
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts';
import { Box, Typography, useTheme } from '@mui/material';
import type { ReactNode } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// TrendChart — Recharts wrapper with consistent MUI theme colours.
// ─────────────────────────────────────────────────────────────────────────────

interface Series {
  key:       string;
  label:     string;
  color?:    string;
  type?:     'line' | 'bar' | 'area';
  dashed?:   boolean;
  dot?:      boolean;
}

interface ReferenceLine {
  y:      number;
  label?: string;
  color?: string;
}

interface TrendChartProps {
  data:          Record<string, string | number>[];
  series:        Series[];
  xKey:          string;
  title?:        string;
  subtitle?:     string;
  height?:       number;
  referenceLines?: ReferenceLine[];
  formatY?:      (v: number) => string;
  formatTooltip?: (v: number, key: string) => string;
  showLegend?:   boolean;
  children?:     ReactNode;  // for custom overlays
}

export default function TrendChart({
  data, series, xKey, title, subtitle,
  height = 240,
  referenceLines = [],
  formatY,
  formatTooltip,
  showLegend = true,
}: TrendChartProps) {
  const theme = useTheme();

  // Determine chart type from first series (mixed types use different wrappers)
  const hasArea = series.some(s => s.type === 'area');
  const hasBars  = series.some(s => s.type === 'bar');

  const defaultColors = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    '#7B5EA7',
    '#2A7BAD',
  ];

  const tickStyle = {
    fontSize: 11,
    fontFamily: theme.typography.fontFamily,
    fill: theme.palette.text.secondary,
  };

  const commonProps = {
    data,
    margin: { top: 8, right: 16, left: 0, bottom: 0 },
  };

  const axisAndGrid = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
      <XAxis dataKey={xKey} tick={tickStyle} axisLine={false} tickLine={false} />
      <YAxis tick={tickStyle} axisLine={false} tickLine={false} tickFormatter={formatY} width={52} />
      <Tooltip
        formatter={(value: number, name: string) =>
          formatTooltip ? [formatTooltip(value, name), name] : [value, name]
        }
        contentStyle={{
          borderRadius: 6,
          border: `1px solid ${theme.palette.divider}`,
          fontSize: 12,
          fontFamily: theme.typography.fontFamily,
        }}
      />
      {showLegend && <Legend iconType="circle" wrapperStyle={{ fontSize: 12, fontFamily: theme.typography.fontFamily }} />}
      {referenceLines.map((rl, i) => (
        <ReferenceLine
          key={i}
          y={rl.y}
          stroke={rl.color ?? theme.palette.error.main}
          strokeDasharray="6 4"
          label={{ value: rl.label, fill: rl.color ?? theme.palette.error.main, fontSize: 11 }}
        />
      ))}
    </>
  );

  const seriesElements = series.map((s, i) => {
    const color = s.color ?? defaultColors[i % defaultColors.length];
    if (s.type === 'bar') {
      return <Bar key={s.key} dataKey={s.key} name={s.label} fill={color} radius={[3, 3, 0, 0]} maxBarSize={40} />;
    }
    if (s.type === 'area') {
      return (
        <Area
          key={s.key}
          type="monotone"
          dataKey={s.key}
          name={s.label}
          stroke={color}
          fill={color + '22'}
          strokeWidth={2}
          strokeDasharray={s.dashed ? '5 3' : undefined}
          dot={s.dot !== false ? { r: 3, fill: color, strokeWidth: 0 } : false}
          activeDot={{ r: 4, strokeWidth: 0 }}
        />
      );
    }
    // Default: line
    return (
      <Line
        key={s.key}
        type="monotone"
        dataKey={s.key}
        name={s.label}
        stroke={color}
        strokeWidth={2}
        strokeDasharray={s.dashed ? '5 3' : undefined}
        dot={s.dot !== false ? { r: 3, fill: color, strokeWidth: 0 } : false}
        activeDot={{ r: 4, strokeWidth: 0 }}
      />
    );
  });

  const chart = hasArea
    ? <AreaChart {...commonProps}>{axisAndGrid}{seriesElements}</AreaChart>
    : hasBars
    ? <BarChart {...commonProps}>{axisAndGrid}{seriesElements}</BarChart>
    : <LineChart {...commonProps}>{axisAndGrid}{seriesElements}</LineChart>;

  return (
    <Box>
      {title && (
        <Box sx={{ mb: 1.5 }}>
          <Typography variant="body2" fontWeight={600}>{title}</Typography>
          {subtitle && <Typography variant="caption" color="text.secondary">{subtitle}</Typography>}
        </Box>
      )}
      <ResponsiveContainer width="100%" height={height}>
        {chart}
      </ResponsiveContainer>
    </Box>
  );
}
