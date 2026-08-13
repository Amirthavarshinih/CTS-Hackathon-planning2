import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import SideNav from './SideNav';
import TopBar from './TopBar';
import FeasibilityRibbon from './FeasibilityRibbon';

// ─────────────────────────────────────────────────────────────────────────────
// AppShell — root layout wrapping all 11 screens.
// Structure: SideNav (fixed left) | Main (TopBar + FeasibilityRibbon + Outlet)
// ─────────────────────────────────────────────────────────────────────────────

export default function AppShell() {
  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: 'background.default' }}>
      {/* Left sidebar — sticky, full height */}
      <SideNav />

      {/* Main content area */}
      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minWidth: 0,  // prevents flex overflow
        }}
      >
        {/* Sticky header stack: TopBar (56px) + FeasibilityRibbon (44px) = 100px */}
        <TopBar />
        <FeasibilityRibbon />

        {/* Scrollable page content */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            px: 3,
            py: 3,
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
