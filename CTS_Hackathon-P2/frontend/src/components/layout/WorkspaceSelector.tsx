import {
  FormControl, Select, MenuItem, Chip, Box, Typography, SelectChangeEvent,
} from '@mui/material';
import { useWorkspace, DEPARTMENT_LABELS, DEPARTMENT_ORDER } from '../../context/WorkspaceContext';
import type { DepartmentName } from '../../types/api';

// ─────────────────────────────────────────────────────────────────────────────
// WorkspaceSelector — 6-department dropdown connected to WorkspaceContext.
// NOT authentication — changes which KPIs, constraints and actions are shown.
// ─────────────────────────────────────────────────────────────────────────────

const DEPT_COLORS: Record<DepartmentName, string> = {
  SALES:        '#1B3A6B',
  MERCHANDISING:'#6B3A8A',
  PRODUCTION:   '#2A6B4A',
  PROCUREMENT:  '#0E9B8A',
  INVENTORY:    '#8A6B1B',
  LOGISTICS:    '#3A5C8A',
};

export default function WorkspaceSelector() {
  const { workspace, setWorkspace } = useWorkspace();

  const handleChange = (e: SelectChangeEvent<DepartmentName>) => {
    setWorkspace(e.target.value as DepartmentName);
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ whiteSpace: 'nowrap' }}>
        Workspace
      </Typography>
      <FormControl size="small" sx={{ minWidth: 148 }}>
        <Select<DepartmentName>
          value={workspace}
          onChange={handleChange}
          displayEmpty
          renderValue={(value) => (
            <Chip
              label={DEPARTMENT_LABELS[value]}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: DEPT_COLORS[value] + '18',
                color: DEPT_COLORS[value],
                border: `1px solid ${DEPT_COLORS[value]}40`,
                '& .MuiChip-label': { px: 1 },
              }}
            />
          )}
          sx={{
            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#E3E6EB' },
            '& .MuiSelect-select': { py: '4px', display: 'flex', alignItems: 'center' },
          }}
        >
          {DEPARTMENT_ORDER.map((dept) => (
            <MenuItem key={dept} value={dept}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{
                  width: 8, height: 8, borderRadius: '50%',
                  backgroundColor: DEPT_COLORS[dept],
                  flexShrink: 0,
                }} />
                <Typography variant="body2" sx={{ fontSize: '0.84rem' }}>
                  {DEPARTMENT_LABELS[dept]}
                </Typography>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}
