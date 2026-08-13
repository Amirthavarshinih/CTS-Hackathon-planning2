import { Box, Grid, Skeleton } from '@mui/material';

// ─────────────────────────────────────────────────────────────────────────────
// LoadingState — MUI Skeleton grid.
// §24.2: every data component has 4 states — loading, error, empty, data.
// ─────────────────────────────────────────────────────────────────────────────

interface LoadingStateProps {
  variant?: 'table' | 'cards' | 'chart';
  rows?:    number;
  columns?: number;
}

export default function LoadingState({ variant = 'table', rows = 5, columns = 1 }: LoadingStateProps) {
  if (variant === 'cards') {
    return (
      <Grid container spacing={2}>
        {Array.from({ length: rows * columns }).map((_, i) => (
          <Grid item xs={12} sm={6} md={12 / columns} key={i}>
            <Skeleton variant="rounded" height={96} animation="wave" />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (variant === 'chart') {
    return (
      <Box sx={{ p: 2 }}>
        <Skeleton variant="text" width="40%" height={28} sx={{ mb: 1 }} animation="wave" />
        <Skeleton variant="rounded" height={240} animation="wave" />
      </Box>
    );
  }

  // Default: table skeleton
  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', gap: 2, mb: 1, px: 2, pt: 1 }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} variant="text" width={`${[15, 25, 20, 15, 25][i]}%`} height={20} animation="wave" />
        ))}
      </Box>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <Box
          key={i}
          sx={{
            display: 'flex', gap: 2, px: 2, py: 1,
            borderBottom: i < rows - 1 ? '1px solid #F0F2F5' : 'none',
          }}
        >
          {Array.from({ length: 5 }).map((_, j) => (
            <Skeleton key={j} variant="text" width={`${[15, 25, 20, 15, 25][j]}%`} height={20}
                      animation="wave" sx={{ opacity: 1 - i * 0.05 }} />
          ))}
        </Box>
      ))}
    </Box>
  );
}
