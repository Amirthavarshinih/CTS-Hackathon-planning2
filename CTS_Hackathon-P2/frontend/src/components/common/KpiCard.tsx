import { Box, Card, CardContent, Typography, Tooltip, Skeleton } from '@mui/material';
import { TrendingUp, TrendingDown, TrendingFlat } from '@mui/icons-material';
import type { ReactNode } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// KpiCard — §27.1 props: label, value, unit, delta?, trend?, status?, icon?, tooltip?
// ─────────────────────────────────────────────────────────────────────────────

interface KpiCardProps {
  label:     string;
  value:     string | number;
  unit?:     string;
  delta?:    string;
  deltaDir?: 'up' | 'down' | 'neutral';
  deltaGood?: boolean;   // up is good (e.g. fulfilment) vs up is bad (e.g. cost)
  status?:   'success' | 'warning' | 'error' | 'default';
  icon?:     ReactNode;
  tooltip?:  string;
  loading?:  boolean;
  sx?:       object;
}

export default function KpiCard({
  label, value, unit, delta, deltaDir = 'neutral', deltaGood = true,
  status, icon, tooltip, loading = false, sx = {},
}: KpiCardProps) {
  const statusColors = {
    success: { border: '#2E7D5B', bg: 'rgba(46,125,91,0.04)'   },
    warning: { border: '#D08A1E', bg: 'rgba(208,138,30,0.04)'  },
    error:   { border: '#C1442E', bg: 'rgba(193,68,46,0.04)'   },
    default: { border: '#E3E6EB', bg: '#FFFFFF'                 },
  };
  const sc = statusColors[status ?? 'default'];

  const trendIcon = delta
    ? deltaDir === 'up'
      ? <TrendingUp sx={{ fontSize: 14 }} />
      : deltaDir === 'down'
      ? <TrendingDown sx={{ fontSize: 14 }} />
      : <TrendingFlat sx={{ fontSize: 14 }} />
    : null;

  const deltaColor = delta
    ? deltaDir === 'neutral'
      ? 'text.secondary'
      : deltaGood
        ? (deltaDir === 'up' ? 'success.main' : 'error.main')
        : (deltaDir === 'up' ? 'error.main'   : 'success.main')
    : 'text.secondary';

  const card = (
    <Card
      sx={{
        border: `1px solid ${sc.border}`,
        backgroundColor: sc.bg,
        borderRadius: 2,
        height: '100%',
        cursor: tooltip ? 'help' : 'default',
        transition: 'box-shadow 0.15s ease',
        '&:hover': { boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
        ...sx,
      }}
    >
      <CardContent sx={{ p: '16px !important' }}>
        {/* Header row */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, fontSize: '0.72rem', letterSpacing: '0.04em',
                  textTransform: 'uppercase', color: 'text.secondary', lineHeight: 1.3 }}
          >
            {label}
          </Typography>
          {icon && (
            <Box sx={{ color: status === 'default' || !status ? 'primary.main' : `${status}.main`, opacity: 0.7 }}>
              {icon}
            </Box>
          )}
        </Box>

        {/* Value */}
        {loading ? (
          <Skeleton variant="text" width="70%" height={36} />
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
            <Typography
              variant="h5"
              sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1,
                    color: status === 'error' ? 'error.main' : status === 'success' ? 'success.main' : 'text.primary' }}
            >
              {value}
            </Typography>
            {unit && (
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                {unit}
              </Typography>
            )}
          </Box>
        )}

        {/* Delta */}
        {delta && !loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, mt: 0.75, color: deltaColor }}>
            {trendIcon}
            <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.72rem', color: 'inherit',
                                                fontVariantNumeric: 'tabular-nums' }}>
              {delta}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );

  if (tooltip) {
    return <Tooltip title={tooltip} placement="top" arrow>{card}</Tooltip>;
  }
  return card;
}
