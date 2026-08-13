import { Box, Typography, Button } from '@mui/material';
import { InboxOutlined } from '@mui/icons-material';
import type { ReactNode } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// EmptyState — invitation to act, never an apology.
// §24.2: the empty state is an opportunity — explain what the user can do next.
// ─────────────────────────────────────────────────────────────────────────────

interface EmptyStateProps {
  title?:       string;
  message?:     string;
  icon?:        ReactNode;
  actionLabel?: string;
  onAction?:    () => void;
}

export default function EmptyState({
  title   = 'Nothing here yet',
  message = `Data will appear here once it's available.`,
  icon    = <InboxOutlined sx={{ fontSize: 48, opacity: 0.35, color: 'text.secondary' }} />,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
        px: 4,
        gap: 1.5,
        textAlign: 'center',
        minHeight: 200,
      }}
    >
      {icon}
      <Typography variant="body1" fontWeight={600} color="text.primary">
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 380 }}>
        {message}
      </Typography>
      {actionLabel && onAction && (
        <Button variant="contained" size="small" onClick={onAction} sx={{ mt: 1 }}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
