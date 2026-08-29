import type { SvgIconComponent } from '@mui/icons-material';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CallOutlinedIcon from '@mui/icons-material/CallOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import DateRangeOutlinedIcon from '@mui/icons-material/DateRangeOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutline';
import PhoneInTalkOutlinedIcon from '@mui/icons-material/PhoneInTalkOutlined';
import PhoneMissedOutlinedIcon from '@mui/icons-material/PhoneMissedOutlined';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import RingVolumeOutlinedIcon from '@mui/icons-material/RingVolumeOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import VoicemailOutlinedIcon from '@mui/icons-material/VoicemailOutlined';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import type { ChipProps } from '@mui/material/Chip';
import {
  FormPage,
  FormPageHeading,
  FormPageSurface,
  formPageTabsBarSx,
  formPageTabsSx,
} from 'src/components/form-page';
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
import {
  CONTACT_STATUSES,
  useCampaignDetailView,
  type ContactStatus,
} from './use-campaign-detail-view';

type StatTone = ChipProps['color'];

const statusColor: Record<CampaignStatus, StatTone> = {
  queued: 'info',
  running: 'warning',
  idle: 'primary',
  paused: 'secondary',
  completed: 'success',
  failed: 'error',
  expired: 'default',
};

const CONTACT_STATUS_META: Record<
  ContactStatus,
  { label: string; color: StatTone; Icon: SvgIconComponent }
> = {
  PENDING: { label: 'pending', color: 'default', Icon: HourglassEmptyOutlinedIcon },
  DIALING: { label: 'dialing', color: 'info', Icon: RingVolumeOutlinedIcon },
  ANSWERED: { label: 'answered', color: 'warning', Icon: PhoneInTalkOutlinedIcon },
  COMPLETED: { label: 'completed', color: 'success', Icon: CheckCircleOutlineIcon },
  VOICEMAIL: { label: 'voicemail', color: 'info', Icon: VoicemailOutlinedIcon },
  NO_ANSWER: { label: 'no answer', color: 'secondary', Icon: PhoneMissedOutlinedIcon },
  FAILED: { label: 'failed', color: 'error', Icon: ErrorOutlineIcon },
};

// Terminal outcomes rendered as colored segments of the overall-progress bar, in display order.
// Open contacts (pending/dialing/answered) stay uncolored as the bar's grey track.
const PROGRESS_OUTCOMES: ContactStatus[] = ['COMPLETED', 'VOICEMAIL', 'NO_ANSWER', 'FAILED'];

// Campaign statuses a user may pause from (a manually paused one is resumed instead).
const PAUSABLE_STATUSES: CampaignStatus[] = ['queued', 'running', 'idle'];

const SKELETON_ROWS = 5;

const fmt = (value?: number) => (value ? dateTimeHelper().format(value) : '—');
const contactStatusLabel = (status: string) => status.replace(/_/g, ' ').toLowerCase();

const isToned = (color?: StatTone) => !!color && color !== 'default';
const toneMain = (color?: StatTone) => (isToned(color) ? `${color}.main` : 'text.secondary');
const toneLighter = (color?: StatTone) => (isToned(color) ? `${color}.lighter` : 'action.hover');

const iconBoxSx = (color?: StatTone, size = 36) => ({
  width: size,
  height: size,
  borderRadius: 1.5,
  flexShrink: 0,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  bgcolor: toneLighter(color),
  color: toneMain(color),
});

const contactColumns = [
  'mobile',
  'name',
  'status',
  'attempts',
  'dialed',
  'ended',
  'duration',
  'last error',
];

const StatCard = ({
  Icon,
  color,
  value,
  label,
  pct,
}: {
  Icon: SvgIconComponent;
  color: StatTone;
  value: number;
  label: string;
  pct: number;
}) => (
  <Box sx={{ flex: '1 0 150px', minWidth: 150, pb: 1 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
      <Box sx={iconBoxSx(color)}>
        <Icon fontSize='small' />
      </Box>
      <Box
        component='span'
        sx={{
          px: 0.75,
          py: 0.25,
          borderRadius: 0.75,
          bgcolor: toneLighter(color),
          color: toneMain(color),
          fontSize: '0.6875rem',
          fontWeight: 700,
        }}
      >
        {pct}%
      </Box>
    </Box>
    <Typography
      variant='h4'
      sx={{ lineHeight: 1.2, color: isToned(color) ? `${color}.main` : 'text.primary' }}
    >
      {value}
    </Typography>
    <Typography
      variant='body2'
      color='text.secondary'
      sx={{ mt: 0.25, textTransform: 'capitalize' }}
    >
      {label}
    </Typography>
  </Box>
);

const DetailField = ({
  Icon,
  label,
  value,
}: {
  Icon: SvgIconComponent;
  label: string;
  value: React.ReactNode;
}) => (
  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
    <Box sx={iconBoxSx('default', 34)}>
      <Icon fontSize='small' />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ display: 'block', textTransform: 'uppercase', letterSpacing: 0.4 }}
      >
        <Term>{label}</Term>
      </Typography>
      <Typography
        variant='body2'
        sx={{ fontWeight: 600 }}
      >
        {value}
      </Typography>
    </Box>
  </Box>
);

export const CampaignDetailView = () => {
  const {
    campaign,
    isCampaignLoading,
    isCampaignError,
    status,
    statusBreakdown,
    agentName,
    contacts,
    contactsTotal,
    isContactsFetching,
    statusFilter,
    handleStatusFilter,
    page,
    setPage,
    limit,
    setLimit,
    searchInput,
    setSearchInput,
    handlePause,
    handleResume,
    isPausing,
    isResuming,
    deleteConfirmationModal,
    openConfirmForDeletion,
    closeConfirmForDeletion,
    handleDelete,
    back,
  } = useCampaignDetailView();

  if (isCampaignLoading) {
    return (
      <FormPage>
        <FormPageHeading title={<Term transform='capitalize'>campaign</Term>} />
        <FormPageSurface>
          <Typography
            variant='body2'
            color='text.secondary'
            sx={{ py: 3 }}
          >
            <Term>Loading campaign…</Term>
          </Typography>
        </FormPageSurface>
      </FormPage>
    );
  }

  if (isCampaignError || !campaign) {
    return (
      <FormPage>
        <FormPageHeading title={<Term transform='capitalize'>campaign</Term>} />
        <FormPageSurface>
          <Stack
            spacing={2}
            sx={{ py: 3 }}
            alignItems='flex-start'
          >
            <Typography
              variant='body2'
              color='text.secondary'
            >
              <Term>Campaign not found.</Term>
            </Typography>
            <Button
              variant='outlined'
              startIcon={<ArrowBackIcon />}
              onClick={back}
            >
              <Term transform='capitalize'>back to campaigns</Term>
            </Button>
          </Stack>
        </FormPageSurface>
      </FormPage>
    );
  }

  const total = campaign.totalCalls || 0;
  const pct = (count: number) => (total ? Math.round((count / total) * 100) : 0);
  const open =
    (statusBreakdown.PENDING ?? 0) +
    (statusBreakdown.DIALING ?? 0) +
    (statusBreakdown.ANSWERED ?? 0);
  const donePct = total ? Math.round(((total - open) / total) * 100) : 0;

  // Colored segments of the overall-progress bar, one per terminal outcome present.
  const progressSegments = PROGRESS_OUTCOMES.map((outcome) => ({
    key: outcome,
    label: CONTACT_STATUS_META[outcome].label,
    color: CONTACT_STATUS_META[outcome].color,
    value: statusBreakdown[outcome] ?? 0,
  })).filter((segment) => segment.value > 0);

  const initials =
    campaign.name
      .split(' ')
      .map((word) => word[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'C';

  const stats: {
    key: string;
    label: string;
    color: StatTone;
    Icon: SvgIconComponent;
    value: number;
    pct: number;
  }[] = [
    {
      key: 'TOTAL',
      label: 'total',
      color: 'primary',
      Icon: GroupsOutlinedIcon,
      value: total,
      pct: total ? 100 : 0,
    },
    ...CONTACT_STATUSES.filter(
      (contactStatus) => contactStatus !== 'DIALING' && contactStatus !== 'ANSWERED'
    ).map((contactStatus) => ({
      key: contactStatus,
      label: CONTACT_STATUS_META[contactStatus].label,
      color: CONTACT_STATUS_META[contactStatus].color,
      Icon: CONTACT_STATUS_META[contactStatus].Icon,
      value: statusBreakdown[contactStatus] ?? 0,
      pct: pct(statusBreakdown[contactStatus] ?? 0),
    })),
  ];

  return (
    <>
      <FormPage>
        <FormPageHeading
          title={campaign.name}
          subtitle={<Term>Campaign details, contact outcomes, and dialing controls.</Term>}
        />

        <Stack
          spacing={2.5}
          sx={{ width: 1 }}
        >
          {/* ---- Header: identity + primary actions ---- */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <IconButton
              onClick={back}
              sx={{ border: '1px solid', borderColor: 'divider' }}
            >
              <ArrowBackIcon fontSize='small' />
            </IconButton>

            <Avatar
              variant='rounded'
              sx={{
                bgcolor: 'primary.lighter',
                color: 'primary.main',
                fontWeight: 700,
                width: 48,
                height: 48,
              }}
            >
              {initials}
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack
                direction='row'
                spacing={1}
                alignItems='center'
                flexWrap='wrap'
              >
                <Typography
                  variant='h5'
                  sx={{ fontWeight: 700 }}
                >
                  {campaign.name}
                </Typography>
                <Chip
                  size='small'
                  label={status}
                  color={statusColor[status]}
                  sx={{ textTransform: 'capitalize', fontWeight: 600 }}
                />
              </Stack>
              <Typography
                variant='body2'
                color='text.secondary'
              >
                {agentName}
              </Typography>
            </Box>

            <Stack
              direction='row'
              spacing={1}
              alignItems='center'
            >
              {PAUSABLE_STATUSES.includes(status) && (
                <Button
                  variant='contained'
                  color='secondary'
                  startIcon={<PauseCircleOutlineIcon />}
                  disabled={isPausing}
                  onClick={handlePause}
                >
                  <Term transform='capitalize'>pause campaign</Term>
                </Button>
              )}
              {status === 'paused' && (
                <Button
                  variant='contained'
                  color='success'
                  startIcon={<PlayCircleOutlineIcon />}
                  disabled={isResuming}
                  onClick={handleResume}
                >
                  <Term transform='capitalize'>resume campaign</Term>
                </Button>
              )}
              <Button
                variant='contained'
                color='error'
                startIcon={<DeleteOutlineOutlinedIcon />}
                onClick={openConfirmForDeletion}
              >
                <Term transform='capitalize'>delete campaign</Term>
              </Button>
            </Stack>
          </Box>

          {/* ---- Stats: per-status breakdown + overall progress ---- */}
          <FormPageSurface sx={{ px: 3, py: 2 }}>
            <Stack
              direction='row'
              spacing={2.5}
              divider={
                <Divider
                  orientation='vertical'
                  flexItem
                />
              }
              sx={{ overflowX: 'auto' }}
            >
              {stats.map((stat) => (
                <StatCard
                  key={stat.key}
                  Icon={stat.Icon}
                  color={stat.color}
                  value={stat.value}
                  label={stat.label}
                  pct={stat.pct}
                />
              ))}
            </Stack>

            <Divider />

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pt: 2 }}>
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ textTransform: 'uppercase', letterSpacing: 0.5, flexShrink: 0 }}
              >
                <Term>overall progress</Term>
              </Typography>
              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  height: 8,
                  borderRadius: 1,
                  overflow: 'hidden',
                  bgcolor: 'action.hover',
                }}
              >
                {progressSegments.map((segment) => (
                  <Tooltip
                    key={segment.key}
                    title={
                      <Box sx={{ textTransform: 'capitalize' }}>
                        {`${segment.label}: ${segment.value} (${pct(segment.value)}%)`}
                      </Box>
                    }
                  >
                    <Box
                      sx={{
                        width: total ? `${(segment.value / total) * 100}%` : 0,
                        bgcolor: toneMain(segment.color),
                      }}
                    />
                  </Tooltip>
                ))}
              </Box>
              <Typography
                variant='caption'
                sx={{ fontWeight: 700, color: 'success.main', flexShrink: 0 }}
              >
                {donePct}% <Term>done</Term>
              </Typography>
            </Box>
          </FormPageSurface>

          {/* ---- Campaign details ---- */}
          <FormPageSurface sx={{ px: 3, py: 2 }}>
            <Box sx={{ mb: 2 }}>
              <Typography variant='subtitle1'>
                <Term transform='capitalize'>campaign details</Term>
              </Typography>
              <Typography
                variant='caption'
                color='text.secondary'
              >
                <Term>Schedule and configuration</Term>
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                rowGap: 3,
                columnGap: 2,
              }}
            >
              <DetailField
                Icon={SupportAgentOutlinedIcon}
                label='agent'
                value={agentName}
              />
              <DetailField
                Icon={CallOutlinedIcon}
                label='max concurrent calls'
                value={campaign.maxConcurrentCalls ?? '—'}
              />
              <DetailField
                Icon={EventOutlinedIcon}
                label='created'
                value={fmt(campaign.createdAt)}
              />
              <DetailField
                Icon={AccessTimeOutlinedIcon}
                label='started'
                value={fmt(campaign.startedAt)}
              />
              <DetailField
                Icon={EventBusyOutlinedIcon}
                label='ended'
                value={fmt(campaign.endedAt)}
              />
              {campaign.scheduleTimezone && (
                <>
                  <DetailField
                    Icon={PublicOutlinedIcon}
                    label='timezone'
                    value={campaign.scheduleTimezone}
                  />
                  <DetailField
                    Icon={DateRangeOutlinedIcon}
                    label='schedule dates'
                    value={`${campaign.scheduleStartDate ?? '—'} → ${campaign.scheduleEndDate ?? '—'}`}
                  />
                  <DetailField
                    Icon={AccessTimeOutlinedIcon}
                    label='daily windows'
                    value={
                      campaign.dailyWindows?.length
                        ? campaign.dailyWindows
                            .map((w) => `${w.startTime} – ${w.endTime}`)
                            .join(', ')
                        : '—'
                    }
                  />
                </>
              )}
            </Box>
          </FormPageSurface>

          {/* ---- Contacts: search + status tabs + table ---- */}
          <FormPageSurface flush>
            <Box
              sx={{
                px: 3,
                pt: 2,
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Stack
                direction='row'
                spacing={1}
                alignItems='center'
              >
                <Typography variant='subtitle1'>
                  <Term transform='capitalize'>campaign contacts</Term>
                </Typography>
                <Chip
                  size='small'
                  label={contactsTotal}
                />
              </Stack>

              <TextField
                size='small'
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder='Search by phone number…'
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <SearchIcon fontSize='small' />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: { xs: 1, sm: 280 } }}
              />
            </Box>

            <Box sx={{ ...formPageTabsBarSx, px: 3 }}>
              <Tabs
                value={statusFilter}
                onChange={(_, next) => handleStatusFilter(next as ContactStatus)}
                variant='scrollable'
                scrollButtons={false}
                sx={formPageTabsSx}
              >
                {CONTACT_STATUSES.map((contactStatus) => {
                  const meta = CONTACT_STATUS_META[contactStatus];

                  return (
                    <Tab
                      key={contactStatus}
                      value={contactStatus}
                      iconPosition='end'
                      label={<Term transform='capitalize'>{meta.label}</Term>}
                      icon={
                        <Box
                          component='span'
                          sx={{
                            minWidth: 20,
                            px: 0.75,
                            py: 0.125,
                            borderRadius: 0.75,
                            bgcolor: toneLighter(meta.color),
                            color: toneMain(meta.color),
                            fontSize: '0.6875rem',
                            fontWeight: 700,
                            lineHeight: 1.5,
                          }}
                        >
                          {statusBreakdown[contactStatus] ?? 0}
                        </Box>
                      }
                    />
                  );
                })}
              </Tabs>
            </Box>

            <Box sx={{ px: 3, py: 2 }}>
              <TableContainer sx={listPageTableContainerSx}>
                <Table
                  className={listPageClasses.table}
                  size='small'
                  sx={listPageTableSx}
                >
                  <TableHead>
                    <TableRow>
                      {contactColumns.map((column) => (
                        <TableCell key={column}>
                          <Term>{column}</Term>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {isContactsFetching ? (
                      Array.from({ length: SKELETON_ROWS }).map((_, index) => (
                        <TableSkeleton key={`contact-skeleton-${index}`} />
                      ))
                    ) : (
                      <>
                        {contacts.map((contact) => (
                          <TableRow
                            key={contact.id}
                            hover
                          >
                            <TableCell>{contact.mobile}</TableCell>
                            <TableCell>{contact.custName || '—'}</TableCell>
                            <TableCell>
                              <Chip
                                size='small'
                                label={contactStatusLabel(contact.status)}
                                color={CONTACT_STATUS_META[contact.status as ContactStatus]?.color}
                                sx={{ textTransform: 'capitalize' }}
                              />
                            </TableCell>
                            <TableCell>{contact.attempts}</TableCell>
                            <TableCell>{fmt(contact.dialedAt)}</TableCell>
                            <TableCell>{fmt(contact.endedAt)}</TableCell>
                            <TableCell>
                              {contact.durationSecs != null ? `${contact.durationSecs}s` : '—'}
                            </TableCell>
                            <TableCell>{contact.lastError || '—'}</TableCell>
                          </TableRow>
                        ))}
                        {!contacts.length && (
                          <TableRow>
                            <TableCell
                              colSpan={contactColumns.length}
                              align='center'
                            >
                              <Typography
                                variant='body2'
                                color='text.secondary'
                                sx={{ py: 3 }}
                              >
                                <Term>No contacts found</Term>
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
                count={contactsTotal}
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
        </Stack>
      </FormPage>

      <ConfirmModal
        open={deleteConfirmationModal}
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
