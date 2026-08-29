import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tooltip,
  Typography,
} from '@mui/material';
import type { ChipProps } from '@mui/material/Chip';
import { FormPageListLayout } from 'src/components/form-page';
import {
  listPageClasses,
  listPageTableContainerSx,
  listPageTableSx,
} from 'src/components/list-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { TablePaginationCustom } from 'src/components/table/table-pagination-custom';
import { TableSkeleton } from 'src/components/table/table-skeleton';
import { Term } from 'src/components/term/term';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import type { CampaignStatus } from '../shared/campaign-types';
import { useCampaignsListView } from './use-campaigns-list-view';

const statusColor: Record<CampaignStatus, ChipProps['color']> = {
  queued: 'info',
  running: 'warning',
  idle: 'primary',
  paused: 'secondary',
  completed: 'success',
  failed: 'error',
  expired: 'default',
};

const fmt = (value?: number) => (value ? dateTimeHelper().format(value) : '—');

const SKELETON_ROWS = 5;

const columns: { key: string; label: string; sortable: boolean }[] = [
  { key: 'name', label: 'campaign name', sortable: true },
  { key: 'agentName', label: 'agent', sortable: false },
  { key: 'status', label: 'status', sortable: true },
  { key: 'startedAt', label: 'started', sortable: true },
  { key: 'endedAt', label: 'ended', sortable: true },
  { key: 'createdAt', label: 'created', sortable: true },
  { key: 'actions', label: 'actions', sortable: false },
];

export const CampaignsListView = () => {
  const {
    campaigns,
    total,
    page,
    limit,
    setPage,
    setLimit,
    sortBy,
    sortOrder,
    handleSort,
    isFetching,
    deleteConfirmationModal,
    openConfirmForDeletion,
    closeConfirmForDeletion,
    handleDelete,
    handleView,
  } = useCampaignsListView();

  return (
    <>
      <FormPageListLayout
        title={<Term>campaigns</Term>}
        subtitle={
          <Term>
            Outbound call campaigns with batched dialing. View status here and open a campaign for
            call counts; open Recordings for audio.
          </Term>
        }
        info={
          <Term>
            Each row is a campaign with its overall status. Open a campaign to see its call counts.
            Recordings are not listed here — use the Recordings page after calls complete.
          </Term>
        }
      >
        <TableContainer sx={listPageTableContainerSx}>
          <Table
            className={listPageClasses.table}
            size='small'
            sx={listPageTableSx}
          >
            <TableHead>
              <TableRow>
                {columns.map((column) => (
                  <TableCell key={column.key}>
                    {column.sortable ? (
                      <TableSortLabel
                        active={sortBy === column.key}
                        direction={sortBy === column.key ? sortOrder : 'asc'}
                        onClick={() => handleSort(column.key)}
                        disabled={isFetching}
                        sx={{
                          '&.Mui-disabled': {
                            pointerEvents: 'auto',
                            cursor: 'not-allowed',
                            opacity: 0.5,
                          },
                        }}
                      >
                        <Term>{column.label}</Term>
                      </TableSortLabel>
                    ) : (
                      <Term>{column.label}</Term>
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {isFetching ? (
                Array.from({ length: SKELETON_ROWS }).map((_, index) => (
                  <TableSkeleton key={`campaign-skeleton-${index}`} />
                ))
              ) : (
                <>
                  {campaigns.map((campaign) => (
                    <TableRow
                      key={campaign.id}
                      hover
                    >
                      <TableCell>{campaign.name}</TableCell>
                      <TableCell>{campaign.agentName}</TableCell>
                      <TableCell>
                        <Chip
                          size='small'
                          label={campaign.status}
                          color={statusColor[campaign.status]}
                          sx={{ textTransform: 'capitalize' }}
                        />
                      </TableCell>
                      <TableCell>{fmt(campaign.startedAt)}</TableCell>
                      <TableCell>{fmt(campaign.endedAt)}</TableCell>
                      <TableCell>{fmt(campaign.createdAt)}</TableCell>
                      <TableCell>
                        <Tooltip title={<Term>view</Term>}>
                          <IconButton
                            size='small'
                            color='default'
                            onClick={() => handleView(campaign.id)}
                          >
                            <VisibilityOutlinedIcon fontSize='small' />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={<Term>delete</Term>}>
                          <IconButton
                            size='small'
                            color='error'
                            onClick={() => openConfirmForDeletion(campaign.id)}
                          >
                            <DeleteOutlineOutlinedIcon fontSize='small' />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!campaigns.length && (
                    <TableRow>
                      <TableCell
                        colSpan={columns.length}
                        align='center'
                      >
                        <Typography
                          variant='body2'
                          color='text.secondary'
                          sx={{ py: 3 }}
                        >
                          <Term>No campaigns found</Term>
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePaginationCustom
          count={total}
          page={page - 1}
          rowsPerPage={limit}
          rowsPerPageOptions={[10, 25, 50]}
          onPageChange={(_, nextPage) => setPage(nextPage + 1)}
          onRowsPerPageChange={(event) => {
            setLimit(Number(event.target.value));
            setPage(1);
          }}
        />
      </FormPageListLayout>

      <ConfirmModal
        open={deleteConfirmationModal.open}
        handleClose={closeConfirmForDeletion}
        handleConfirm={handleDelete}
      >
        <Term>
          are you sure you want to delete this campaign? this also removes its contacts and call
          records.
        </Term>
      </ConfirmModal>
    </>
  );
};
