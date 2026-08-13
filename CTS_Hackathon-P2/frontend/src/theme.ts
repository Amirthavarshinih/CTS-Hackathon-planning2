import { createTheme } from '@mui/material/styles';

// §11.2 — the entire visual identity lives here.
// Three rules that separate this from stock MUI:
//   1. Tabular numerals everywhere numbers align.
//   2. Flat cards (elevation 0, 1px border). No shadow.
//   3. Status colour is semantic, never decorative.

declare module '@mui/material/styles' {
  interface TypographyVariants {
    tabularNum: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    tabularNum?: React.CSSProperties;
  }
}

// Re-export React import needed for module augmentation
import type {} from 'react';

const theme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#F7F8FA',
      paper: '#FFFFFF',
    },
    primary:   { main: '#1B3A6B' },   // deep planning blue
    secondary: { main: '#0E9B8A' },   // teal — "healthy / feasible"
    error:     { main: '#C1442E' },   // shortage / infeasible
    warning:   { main: '#D08A1E' },   // at-risk
    success:   { main: '#2E7D5B' },
    text: {
      primary:   '#1A1D23',
      secondary: '#52586A',
    },
    divider: '#E3E6EB',
  },

  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
    h4: { fontWeight: 650, letterSpacing: '-0.02em' },
    h5: { fontWeight: 620, letterSpacing: '-0.015em' },
    h6: { fontWeight: 600, letterSpacing: '-0.01em' },
    // Tabular numerals are non-negotiable in a planning grid
    body2: { fontVariantNumeric: 'tabular-nums' },
    caption: { fontVariantNumeric: 'tabular-nums', color: '#52586A' },
  },

  shape: { borderRadius: 6 },

  components: {
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: '1px solid #E3E6EB',
          borderRadius: 8,
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { border: '1px solid #E3E6EB' },
        elevation1: { boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 6,
        },
        contained: {
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 2px 8px rgba(27,58,107,0.18)' },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          fontSize: '0.72rem',
          height: 22,
          borderRadius: 4,
          fontVariantNumeric: 'tabular-nums',
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: '#F7F8FA',
            fontWeight: 600,
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: '#52586A',
            borderBottom: '2px solid #E3E6EB',
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': { backgroundColor: '#F7F8FA' },
          '&:last-child td': { borderBottom: 0 },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontVariantNumeric: 'tabular-nums',
          borderBottom: '1px solid #E3E6EB',
          padding: '10px 16px',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#1A1D23',
          fontSize: '0.78rem',
          borderRadius: 6,
          padding: '6px 10px',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          margin: '1px 8px',
          '&.Mui-selected': {
            backgroundColor: 'rgba(27, 58, 107, 0.1)',
            color: '#1B3A6B',
            fontWeight: 600,
            '&:hover': { backgroundColor: 'rgba(27, 58, 107, 0.14)' },
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: '#E3E6EB' } },
    },
    MuiInputBase: {
      styleOverrides: {
        root: { fontSize: '0.875rem' },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: { borderColor: '#D4D8E0' },
      },
    },
  },
});

export default theme;
