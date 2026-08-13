import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, Paper, Box, Typography, TableSortLabel,
} from '@mui/material';
import {
  useReactTable, getCoreRowModel, getSortedRowModel, getPaginationRowModel,
  flexRender,
  type ColumnDef, type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import LoadingState from './LoadingState';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';

// ─────────────────────────────────────────────────────────────────────────────
// DataTable — §27.2 rule 4: TanStack Table headless + MUI <Table> presentation.
// No DataGrid — it fights custom cell rendering.
// ─────────────────────────────────────────────────────────────────────────────

interface DataTableProps<T> {
  columns:      ColumnDef<T>[];
  data:         T[];
  loading?:     boolean;
  error?:       Error | null;
  onRetry?:     () => void;
  onRowClick?:  (row: T) => void;
  emptyTitle?:  string;
  emptyMessage?: string;
  emptyAction?: { label: string; onClick: () => void };
  paginate?:    boolean;
  pageSize?:    number;
  stickyHeader?: boolean;
  maxHeight?:   number | string;
}

export default function DataTable<T>({
  columns, data, loading, error, onRetry, onRowClick,
  emptyTitle = 'No data',
  emptyMessage = 'No records found for the current filters.',
  emptyAction,
  paginate = true,
  pageSize: initialPageSize = 25,
  stickyHeader = true,
  maxHeight = 520,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination: { pageIndex, pageSize } },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: false,
  });

  if (loading) return <LoadingState rows={6} />;
  if (error)   return <ErrorState error={error} onRetry={onRetry} />;
  if (!data.length) {
    return (
      <EmptyState
        title={emptyTitle}
        message={emptyMessage}
        actionLabel={emptyAction?.label}
        onAction={emptyAction?.onClick}
      />
    );
  }

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      <TableContainer sx={{ maxHeight: stickyHeader ? maxHeight : undefined }}>
        <Table stickyHeader={stickyHeader} size="small">
          <TableHead>
            {table.getHeaderGroups().map(hg => (
              <TableRow key={hg.id}>
                {hg.headers.map(header => (
                  <TableCell
                    key={header.id}
                    align={(header.column.columnDef.meta as { align?: 'right' | 'center' })?.align ?? 'left'}
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <TableSortLabel
                        active={!!header.column.getIsSorted()}
                        direction={header.column.getIsSorted() || 'asc'}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <Typography variant="caption" fontWeight={600} sx={{ letterSpacing: '0.04em', textTransform: 'uppercase', fontSize: '0.72rem', color: 'text.secondary' }}>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </Typography>
                      </TableSortLabel>
                    ) : (
                      <Typography variant="caption" fontWeight={600} sx={{ letterSpacing: '0.04em', textTransform: 'uppercase', fontSize: '0.72rem', color: 'text.secondary' }}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </Typography>
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>
          <TableBody>
            {table.getRowModel().rows.map(row => (
              <TableRow
                key={row.id}
                hover={!!onRowClick}
                onClick={() => onRowClick?.(row.original)}
                sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
              >
                {row.getVisibleCells().map(cell => (
                  <TableCell
                    key={cell.id}
                    align={(cell.column.columnDef.meta as { align?: 'right' | 'center' })?.align ?? 'left'}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {paginate && (
        <TablePagination
          component="div"
          count={data.length}
          page={pageIndex}
          onPageChange={(_, p) => setPageIndex(p)}
          rowsPerPage={pageSize}
          onRowsPerPageChange={e => { setPageSizeState(Number(e.target.value)); setPageIndex(0); }}
          rowsPerPageOptions={[10, 25, 50, 100]}
          sx={{ borderTop: '1px solid #E3E6EB', '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': { fontSize: '0.78rem' } }}
        />
      )}

      <Box sx={{ display: 'none' }}>
        {/* Reserve space for bottom border */}
      </Box>
    </Paper>
  );
}
