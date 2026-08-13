import { Box, Typography, Button, Alert } from '@mui/material';
import { ErrorOutline, Refresh } from '@mui/icons-material';
import { ApiClientError } from '../../api/client';

// ─────────────────────────────────────────────────────────────────────────────
// ErrorState — typed error display with retry button.
// §24.2: error state must show what failed, why, and how to recover.
// ─────────────────────────────────────────────────────────────────────────────

interface ErrorStateProps {
  error?:   Error | null | unknown;
  onRetry?: () => void;
  title?:   string;
}

export default function ErrorState({ error, onRetry, title = 'Something went wrong' }: ErrorStateProps) {
  let message = 'An unexpected error occurred. Please try again.';
  let code: string | undefined;

  if (error instanceof ApiClientError) {
    message = error.message;
    code    = error.code;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
        px: 4,
        gap: 2,
        textAlign: 'center',
        minHeight: 200,
      }}
    >
      <ErrorOutline sx={{ fontSize: 44, color: 'error.main', opacity: 0.75 }} />

      <Box>
        <Typography variant="body1" fontWeight={600} color="error.main" gutterBottom>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
          {message}
        </Typography>
        {code && (
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
            Error code: <code>{code}</code>
          </Typography>
        )}
      </Box>

      {error instanceof ApiClientError && error.status === 503 && (
        <Alert severity="warning" sx={{ maxWidth: 420, textAlign: 'left' }}>
          Service temporarily unavailable. Data will appear once the backend is ready.
        </Alert>
      )}

      {onRetry && (
        <Button
          variant="outlined"
          size="small"
          startIcon={<Refresh />}
          onClick={onRetry}
        >
          Try again
        </Button>
      )}
    </Box>
  );
}
