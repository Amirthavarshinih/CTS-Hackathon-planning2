import {
  Box, List, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, Badge,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Dashboard, TrendingUp, AccountTree, HowToVote,
  Science, MonitorHeart,
} from '@mui/icons-material';
import { useControlTowerSummary } from '../../api/hooks/useControlTower';
import { useConsensusScore } from '../../api/hooks/useConsensus';
import { usePlan } from '../../context/PlanContext';

// ─────────────────────────────────────────────────────────────────────────────
// P2 SideNav — Integrated S&OP Navigation Tree
// Grouped into PLAN / DECIDE / MONITOR
// ─────────────────────────────────────────────────────────────────────────────

interface NavItem {
  label: string;
  path:  string;
  icon:  React.ReactNode;
  badge?: number | string;
  badgeColor?: 'error' | 'warning' | 'default';
}

interface NavGroup {
  groupLabel: string;
  items: NavItem[];
}

const SIDENAV_WIDTH = 240;

function NavGroupSection({ group, currentPath, onNavigate }: {
  group: NavGroup;
  currentPath: string;
  onNavigate: (path: string) => void;
}) {
  return (
    <Box>
      <Typography
        variant="caption"
        sx={{
          display: 'block',
          px: 2,
          py: 0.75,
          color: 'text.secondary',
          fontWeight: 700,
          fontSize: '0.68rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
        }}
      >
        {group.groupLabel}
      </Typography>
      <List dense disablePadding>
        {group.items.map((item) => {
          const isActive = currentPath === item.path;
          return (
            <ListItemButton
              key={item.path}
              selected={isActive}
              onClick={() => onNavigate(item.path)}
              sx={{ py: 0.75 }}
            >
              <ListItemIcon sx={{ minWidth: 34, color: isActive ? 'primary.main' : 'text.secondary' }}>
                {item.badge != null ? (
                  <Badge
                    badgeContent={item.badge}
                    color={item.badgeColor ?? 'error'}
                    max={99}
                    sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem', height: 16, minWidth: 16 } }}
                  >
                    {item.icon}
                  </Badge>
                ) : item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  variant: 'body2',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: '0.84rem',
                  color: isActive ? 'primary.main' : 'text.primary',
                }}
              />
            </ListItemButton>
          );
        })}
      </List>
    </Box>
  );
}

export default function SideNav() {
  const navigate     = useNavigate();
  const { pathname } = useLocation();
  const { sopPlanId } = usePlan();

  const { data: tower    } = useControlTowerSummary();
  const { data: consensus } = useConsensusScore(sopPlanId);

  const openConflicts = tower?.openConflicts ?? 0;
  const hasMonitorAlert = tower?.criticalConflicts != null && tower.criticalConflicts > 0;

  const navGroups: NavGroup[] = [
    {
      groupLabel: 'Plan',
      items: [
        { label: 'Demand Planning', path: '/demand', icon: <TrendingUp fontSize="small" /> },
        { label: 'S&OP Workspace',  path: '/sop',    icon: <AccountTree fontSize="small" /> },
        {
          label: 'Consensus & Conflicts', path: '/consensus', icon: <HowToVote fontSize="small" />,
          badge: openConflicts > 0 ? openConflicts : undefined,
          badgeColor: (consensus?.lockEligible === false) ? 'warning' : 'error',
        },
      ],
    },
    {
      groupLabel: 'Decide',
      items: [
        { label: 'S&OP What-If Simulator', path: '/what-if', icon: <Science fontSize="small" /> },
      ],
    },
    {
      groupLabel: 'Monitor',
      items: [
        {
          label: 'S&OP Monitoring', path: '/monitoring', icon: <MonitorHeart fontSize="small" />,
          badge: hasMonitorAlert ? '!' : undefined,
          badgeColor: 'error',
        },
      ],
    },
  ];

  return (
    <Box
      component="nav"
      sx={{
        width: SIDENAV_WIDTH,
        flexShrink: 0,
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid #E3E6EB',
        height: '100vh',
        overflowY: 'auto',
        position: 'sticky',
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        pt: 1,
      }}
    >
      {/* Brand Header */}
      <Box sx={{ px: 2.5, py: 1.5, mb: 0.5 }}>
        <Typography
          variant="h6"
          sx={{ fontWeight: 750, color: 'primary.main', letterSpacing: '-0.02em', lineHeight: 1.2 }}
        >
          P2 — Integrated S&OP
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
          TrendWear Demand & Capacity
        </Typography>
      </Box>

      {/* Control Tower Link */}
      <Box sx={{ px: 1, mb: 1 }}>
        <ListItemButton
          selected={pathname === '/'}
          onClick={() => navigate('/')}
          sx={{ borderRadius: 1.5, py: 0.75 }}
        >
          <ListItemIcon sx={{ minWidth: 34, color: pathname === '/' ? 'primary.main' : 'text.secondary' }}>
            <Dashboard fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="S&OP Control Tower"
            primaryTypographyProps={{
              variant: 'body2',
              fontWeight: pathname === '/' ? 600 : 400,
              fontSize: '0.84rem',
              color: pathname === '/' ? 'primary.main' : 'text.primary',
            }}
          />
        </ListItemButton>
      </Box>

      <Divider sx={{ mx: 2, mb: 0.5 }} />

      {/* Nav groups */}
      {navGroups.map((group, idx) => (
        <Box key={group.groupLabel} sx={{ mb: idx < navGroups.length - 1 ? 0.5 : 0 }}>
          <NavGroupSection
            group={group}
            currentPath={pathname}
            onNavigate={navigate}
          />
          {idx < navGroups.length - 1 && <Divider sx={{ mx: 2, mt: 0.5 }} />}
        </Box>
      ))}

      <Box sx={{ flex: 1 }} />

      {/* Footer */}
      <Box sx={{ px: 2.5, py: 1.5, borderTop: '1px solid #E3E6EB' }}>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', display: 'block' }}>
          CTS Hackathon · Project P2
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
          Independent S&OP Solution
        </Typography>
      </Box>
    </Box>
  );
}
