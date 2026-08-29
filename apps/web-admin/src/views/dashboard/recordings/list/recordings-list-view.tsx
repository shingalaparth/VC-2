import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import {
  FormPage,
  FormPageHeading,
  FormPageSurface,
  FormPageSurfaceHeader,
  formPageFormBodySx,
} from 'src/components/form-page';
import { listPageTableActionsSx, listPageTableShellEmbeddedSx } from 'src/components/list-page';
import { ConfirmModal } from 'src/components/mui-modal/modals/confirm-modal';
import { MuiTableGroupActions } from 'src/components/mui-table/actions/mui-table-group-actions';
import { Term } from 'src/components/term/term';
import { varAlpha } from 'src/theme/styles';
import type { RecordingModel } from 'src/models';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import { useRecordingsListView } from './use-recordings-list-view';

const RECORDINGS_FILTER_FIELD_HEIGHT = 40;

/** Compact filter controls — recordings page only. */
const filterFieldSx: SxProps<Theme> = {
  'mt': 0,
  'overflow': 'visible',
  '& .MuiFormControl-root': {
    overflow: 'visible',
  },
  '& .MuiOutlinedInput-root': {
    minHeight: RECORDINGS_FILTER_FIELD_HEIGHT,
    fontSize: 13,
    borderRadius: '10px',
    alignItems: 'center',
    overflow: 'visible',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderRadius: '10px',
  },
  '& .MuiInputLabel-root': {
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: '0.03em',
    lineHeight: 1.25,
    overflow: 'visible',
  },
  '& .MuiInputLabel-root.MuiInputLabel-shrink': {
    fontSize: 12,
    fontWeight: 600,
    lineHeight: 1.25,
    transform: 'translate(14px, -10px) scale(1)',
    px: 0.5,
    bgcolor: 'background.paper',
    zIndex: 1,
  },
  '& .MuiInputBase-input:not(textarea)': {
    fontSize: 13,
    py: 0,
    height: 'auto',
    lineHeight: 1.4,
  },
  '& .MuiSelect-select': {
    minHeight: 'unset !important',
    height: `${RECORDINGS_FILTER_FIELD_HEIGHT}px !important`,
    display: 'flex',
    alignItems: 'center',
    fontSize: 13,
    py: '0 !important',
    boxSizing: 'border-box',
  },
};

const formatBytes = (size: number) => {
  if (!size) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
  const value = size / 1024 ** index;

  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};

const metadataText = (value?: string) => value || '—';

export const RecordingsListView = () => {
  const {
    activeRecording,
    audioUrl,
    closeConfirmForDeletion,
    dateFrom,
    dateTo,
    deleteConfirmationModal,
    download,
    handleDelete,
    isFetching,
    limit,
    loadingRecordingName,
    openConfirmForDeletion,
    page,
    play,
    recordings,
    refetch,
    search,
    setDateFrom,
    setDateTo,
    setLimit,
    setPage,
    setSearch,
    setSortBy,
    setSortOrder,
    sortBy,
    sortOrder,
    total,
  } = useRecordingsListView();

  const sortValue = `${sortBy}:${sortOrder}`;

  const renderActions = (record: RecordingModel) => (
    <Box sx={listPageTableActionsSx}>
      <MuiTableGroupActions
        record={record}
        options={[
          {
            key: 'play',
            label: () => (loadingRecordingName === record.name ? 'loading' : 'play'),
            isDisabled: () => !!loadingRecordingName,
            handler: () => {
              play(record);
            },
          },
          {
            key: 'download',
            label: () => 'download',
            isDisabled: () => !!loadingRecordingName,
            handler: () => {
              download(record);
            },
          },
          {
            key: 'delete',
            label: () => (loadingRecordingName === record.name ? 'deleting' : 'delete'),
            isDisabled: () => !!loadingRecordingName,
            sx: { color: 'error.main' },
            handler: () => {
              openConfirmForDeletion(record);
            },
          },
        ]}
      />
    </Box>
  );

  return (
    <FormPage>
      <FormPageHeading
        title={<Term>recordings</Term>}
        subtitle={<Term>Listen to call recordings and download WAV files from Azure storage.</Term>}
      />

      <ConfirmModal
        open={deleteConfirmationModal.open}
        handleClose={closeConfirmForDeletion}
        handleConfirm={handleDelete}
        title='delete recording'
      >
        <Term>Delete this recording from Azure Blob Storage?</Term>
      </ConfirmModal>

      <FormPageSurface flush>
        <FormPageSurfaceHeader>
          <Term>
            Filter by search or date, play recordings in the player below, and use row actions to
            download or delete files from storage.
          </Term>
        </FormPageSurfaceHeader>

        {audioUrl ? (
          <Box
            sx={{
              px: { xs: 2, sm: 2.5, md: 3 },
              py: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
              bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.04),
            }}
          >
            <audio
              controls
              src={audioUrl}
              style={{ width: '100%', display: 'block' }}
            />
          </Box>
        ) : null}

        <Box
          sx={{
            ...formPageFormBodySx,
            pt: 1.5,
            pb: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
            overflow: 'visible',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'nowrap',
              alignItems: 'flex-end',
              gap: 1.5,
              overflowX: 'auto',
              overflowY: 'visible',
              pt: 1.25,
              pb: 0.25,
            }}
          >
            <TextField
              label={<Term>search</Term>}
              placeholder='Type, name, number, call ID'
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{
                ...filterFieldSx,
                flex: '1 1 220px',
                minWidth: 200,
              }}
            />
            <TextField
              label={<Term>from date</Term>}
              type='date'
              value={dateFrom}
              onChange={(event) => {
                setDateFrom(event.target.value);
                setPage(1);
              }}
              InputLabelProps={{ shrink: true }}
              sx={{
                ...filterFieldSx,
                flex: '0 0 150px',
                width: 150,
              }}
            />
            <TextField
              label={<Term>to date</Term>}
              type='date'
              value={dateTo}
              onChange={(event) => {
                setDateTo(event.target.value);
                setPage(1);
              }}
              InputLabelProps={{ shrink: true }}
              sx={{
                ...filterFieldSx,
                flex: '0 0 150px',
                width: 150,
              }}
            />
            <FormControl
              sx={{
                ...filterFieldSx,
                flex: '0 0 170px',
                width: 170,
              }}
            >
              <InputLabel shrink>
                <Term>sort</Term>
              </InputLabel>
              <Select
                label={<Term>sort</Term>}
                value={sortValue}
                onChange={(event) => {
                  const [nextSortBy, nextSortOrder] = String(event.target.value).split(':');
                  setSortBy(nextSortBy || 'lastModified');
                  setSortOrder(nextSortOrder === 'asc' ? 'asc' : 'desc');
                  setPage(1);
                }}
              >
                <MenuItem value='lastModified:desc'>Newest first</MenuItem>
                <MenuItem value='lastModified:asc'>Oldest first</MenuItem>
                <MenuItem value='callId:asc'>Call ID A–Z</MenuItem>
                <MenuItem value='callId:desc'>Call ID Z–A</MenuItem>
                <MenuItem value='size:desc'>Largest first</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant='contained'
              disabled={isFetching}
              onClick={() => refetch()}
              aria-label={isFetching ? 'Refreshing recordings' : 'Refresh recordings'}
              sx={
                {
                  'flexShrink': 0,
                  'ml': 'auto',
                  'minWidth': RECORDINGS_FILTER_FIELD_HEIGHT,
                  'width': RECORDINGS_FILTER_FIELD_HEIGHT,
                  'minHeight': RECORDINGS_FILTER_FIELD_HEIGHT,
                  'height': RECORDINGS_FILTER_FIELD_HEIGHT,
                  'p': 0,
                  'borderRadius': '10px',
                  'color': 'success.main',
                  'bgcolor': (theme) => varAlpha(theme.vars.palette.success.mainChannel, 0.12),
                  'boxShadow': 'none',
                  '&:hover': {
                    bgcolor: (theme) => varAlpha(theme.vars.palette.success.mainChannel, 0.2),
                    boxShadow: 'none',
                  },
                  '&:active': {
                    bgcolor: (theme) => varAlpha(theme.vars.palette.success.mainChannel, 0.24),
                  },
                  '&.Mui-disabled': {
                    color: 'success.main',
                    bgcolor: (theme) => varAlpha(theme.vars.palette.success.mainChannel, 0.08),
                  },
                } as SxProps<Theme>
              }
            >
              <RefreshOutlinedIcon sx={{ fontSize: 18, color: 'success.main' }} />
            </Button>
          </Box>
        </Box>

        <Box sx={listPageTableShellEmbeddedSx}>
          <TableContainer>
            <Table size='small'>
              <TableHead>
                <TableRow>
                  <TableCell>
                    <Term>call id</Term>
                  </TableCell>
                  <TableCell>
                    <Term>type</Term>
                  </TableCell>
                  <TableCell>
                    <Term>customer</Term>
                  </TableCell>
                  <TableCell>
                    <Term>to</Term>
                  </TableCell>
                  <TableCell>
                    <Term>from</Term>
                  </TableCell>
                  <TableCell>
                    <Term>agent</Term>
                  </TableCell>
                  <TableCell>
                    <Term>created</Term>
                  </TableCell>
                  <TableCell>
                    <Term>size</Term>
                  </TableCell>
                  <TableCell align='right'>
                    <Term>actions</Term>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recordings.map((record) => (
                  <TableRow
                    key={record.name}
                    selected={activeRecording?.name === record.name}
                    hover
                  >
                    <TableCell>
                      <Typography
                        variant='body2'
                        sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}
                      >
                        {record.callId}
                      </Typography>
                    </TableCell>
                    <TableCell>{metadataText(record.direction)}</TableCell>
                    <TableCell>{metadataText(record.custName)}</TableCell>
                    <TableCell>{metadataText(record.toNumber)}</TableCell>
                    <TableCell>{metadataText(record.fromNumber)}</TableCell>
                    <TableCell>{metadataText(record.agentName)}</TableCell>
                    <TableCell>{dateTimeHelper().format(record.lastModified)}</TableCell>
                    <TableCell>{formatBytes(record.size)}</TableCell>
                    <TableCell align='right'>{renderActions(record)}</TableCell>
                  </TableRow>
                ))}
                {!recordings.length && (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      align='center'
                    >
                      <Typography
                        variant='body2'
                        color='text.secondary'
                        sx={{ py: 3 }}
                      >
                        <Term>No recordings found</Term>
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component='div'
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
        </Box>
      </FormPageSurface>
    </FormPage>
  );
};
