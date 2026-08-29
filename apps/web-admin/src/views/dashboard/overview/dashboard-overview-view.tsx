import type { SvgIconComponent } from '@mui/icons-material';
import CallMadeOutlinedIcon from '@mui/icons-material/CallMadeOutlined';
import CallReceivedOutlinedIcon from '@mui/icons-material/CallReceivedOutlined';
import CampaignOutlinedIcon from '@mui/icons-material/CampaignOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined';
import PhoneInTalkOutlinedIcon from '@mui/icons-material/PhoneInTalkOutlined';
import PhoneMissedOutlinedIcon from '@mui/icons-material/PhoneMissedOutlined';
import QueueOutlinedIcon from '@mui/icons-material/QueueOutlined';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import TimerOutlinedIcon from '@mui/icons-material/TimerOutlined';
import VoicemailOutlinedIcon from '@mui/icons-material/VoicemailOutlined';
import {
  Box,
  Chip,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import type { ChipProps } from '@mui/material/Chip';
import {
  FormPage,
  FormPageHeading,
  FormPageSurface,
  FormPageSurfaceHeader,
} from 'src/components/form-page';
import {
  listPageClasses,
  listPageTableContainerSx,
  listPageTableSx,
} from 'src/components/list-page';
import { Term } from 'src/components/term/term';
import { dateTimeHelper } from 'src/utils/date-time-helper';
import type { CampaignStatus } from 'src/views/dashboard/campaign/shared/campaign-types';
import { useDashboardOverview } from './use-dashboard-overview';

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

const fmt = (value?: number) => (value ? dateTimeHelper().format(value) : '—');
const fmtDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return `${mins}m ${secs}s`;
};

const LiveStatCard = ({
  Icon,
  color,
  value,
  label,
  hint,
}: {
  Icon: SvgIconComponent;
  color: StatTone;
  value: number | string;
  label: string;
  hint?: string;
}) => (
  <Box sx={{ flex: '1 1 160px', minWidth: 150 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1.25 }}>
      <Box sx={iconBoxSx(color)}>
        <Icon fontSize='small' />
      </Box>
      {hint ? (
        <Typography
          variant='caption'
          color='text.secondary'
          sx={{ ml: 'auto' }}
        >
          {hint}
        </Typography>
      ) : null}
    </Box>
    <Typography
      variant='h4'
      sx={{ lineHeight: 1.15, color: isToned(color) ? `${color}.main` : 'text.primary' }}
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

const TodayMiniStat = ({
  Icon,
  color,
  value,
  label,
}: {
  Icon: SvgIconComponent;
  color: StatTone;
  value: number;
  label: string;
}) => (
  <Box sx={{ flex: '1 1 120px', minWidth: 110 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.75 }}>
      <Box sx={iconBoxSx(color, 30)}>
        <Icon sx={{ fontSize: 16 }} />
      </Box>
      <Typography
        variant='h6'
        sx={{ lineHeight: 1.1, color: isToned(color) ? `${color}.main` : 'text.primary' }}
      >
        {value.toLocaleString()}
      </Typography>
    </Box>
    <Typography
      variant='caption'
      color='text.secondary'
      sx={{ textTransform: 'capitalize' }}
    >
      {label}
    </Typography>
  </Box>
);

const SystemTotalField = ({
  Icon,
  label,
  value,
}: {
  Icon: SvgIconComponent;
  label: string;
  value: number;
}) => (
  <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center' }}>
    <Box sx={iconBoxSx('default', 34)}>
      <Icon fontSize='small' />
    </Box>
    <Box>
      <Typography
        variant='caption'
        color='text.secondary'
        sx={{ display: 'block', textTransform: 'uppercase', letterSpacing: 0.4 }}
      >
        <Term>{label}</Term>
      </Typography>
      <Typography
        variant='subtitle1'
        sx={{ fontWeight: 700, lineHeight: 1.2 }}
      >
        {value.toLocaleString()}
      </Typography>
    </Box>
  </Box>
);

export const DashboardOverviewView = () => {
  const { overview, isFetching, isLoading, isError } = useDashboardOverview();

  const live = overview?.live ?? {
    liveCalls: 0,
    outboundNow: 0,
    inboundNow: 0,
    queueWaiting: 0,
    queueActive: 0,
    activeCampaigns: 0,
  };
  const today = overview?.today ?? {
    completed: 0,
    voicemail: 0,
    noAnswer: 0,
    failed: 0,
    recordingsSaved: 0,
    avgDurationSecs: 0,
  };
  const system = overview?.system ?? {
    totalAgents: 0,
    activeAgents: 0,
    totalUsers: 0,
    totalCampaigns: 0,
    totalRecordings: 0,
  };
  const activeCampaigns = overview?.activeCampaigns ?? [];
  const agentUsage = overview?.agentUsage ?? [];
  const recentCalls = overview?.recentCalls ?? [];

  const todayTotal = today.completed + today.voicemail + today.noAnswer + today.failed;
  const pct = (value: number) => (todayTotal ? Math.round((value / todayTotal) * 100) : 0);

  const todaySegments = [
    { key: 'completed', label: 'completed', value: today.completed, color: 'success' as StatTone },
    { key: 'voicemail', label: 'voicemail', value: today.voicemail, color: 'info' as StatTone },
    { key: 'noAnswer', label: 'no answer', value: today.noAnswer, color: 'secondary' as StatTone },
    { key: 'failed', label: 'failed', value: today.failed, color: 'error' as StatTone },
  ];

  return (
    <FormPage>
      <FormPageHeading
        title={<Term>dashboard</Term>}
        subtitle={
          <Term>
            Live call activity, today&apos;s outcomes, and a snapshot of agents and campaigns.
          </Term>
        }
      />

      {isError ? (
        <Typography
          variant='body2'
          color='error'
          sx={{ mb: 2 }}
        >
          <Term>Could not load dashboard data. Retrying automatically.</Term>
        </Typography>
      ) : null}

      <Stack spacing={2.5}>
        <FormPageSurface sx={{ px: 3, py: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Typography variant='subtitle1'>
              <Term transform='capitalize'>live right now</Term>
            </Typography>
            <Chip
              size='small'
              color='success'
              icon={<FiberManualRecordIcon sx={{ fontSize: '14px !important' }} />}
              label='Live'
              sx={{
                'fontWeight': 700,
                '@keyframes liveBreath': {
                  '0%, 100%': { opacity: 1, transform: 'scale(1)' },
                  '50%': { opacity: 0.35, transform: 'scale(0.85)' },
                },
                '& .MuiChip-icon': {
                  animation: 'liveBreath 2.4s ease-in-out infinite',
                },
              }}
            />
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{ ml: 'auto' }}
            >
              <Term>{`${live.activeCampaigns} active campaigns`}</Term>
            </Typography>
          </Box>

          <Stack
            direction='row'
            spacing={2.5}
            divider={
              <Divider
                orientation='vertical'
                flexItem
              />
            }
            sx={{ overflowX: 'auto', pb: 0.5 }}
          >
            <LiveStatCard
              Icon={PhoneInTalkOutlinedIcon}
              color='warning'
              value={isLoading ? '—' : live.liveCalls}
              label='calls in progress'
              hint='campaign outbound'
            />
            <LiveStatCard
              Icon={CallMadeOutlinedIcon}
              color='primary'
              value={isLoading ? '—' : live.outboundNow}
              label='outbound active'
            />
            <LiveStatCard
              Icon={CallReceivedOutlinedIcon}
              color='info'
              value={isLoading ? '—' : live.inboundNow}
              label='inbound active'
            />
            <LiveStatCard
              Icon={QueueOutlinedIcon}
              color='secondary'
              value={isLoading ? '—' : live.queueWaiting}
              label='queue waiting'
              hint={`${live.queueActive} active jobs`}
            />
          </Stack>
        </FormPageSurface>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '1.5fr 1fr' },
            gap: 2.5,
          }}
        >
          <FormPageSurface sx={{ px: 3, py: 2.5 }}>
            <Typography
              variant='subtitle1'
              sx={{ mb: 0.5 }}
            >
              <Term transform='capitalize'>today&apos;s highlights</Term>
            </Typography>
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{ display: 'block', mb: 2 }}
            >
              <Term>Outbound campaign outcomes and recordings saved today</Term>
            </Typography>

            <Stack
              direction='row'
              spacing={2}
              sx={{ flexWrap: 'wrap', rowGap: 2, mb: 2.5 }}
            >
              <TodayMiniStat
                Icon={CheckCircleOutlineIcon}
                color='success'
                value={today.completed}
                label='completed'
              />
              <TodayMiniStat
                Icon={VoicemailOutlinedIcon}
                color='info'
                value={today.voicemail}
                label='voicemail'
              />
              <TodayMiniStat
                Icon={PhoneMissedOutlinedIcon}
                color='secondary'
                value={today.noAnswer}
                label='no answer'
              />
              <TodayMiniStat
                Icon={ErrorOutlineIcon}
                color='error'
                value={today.failed}
                label='failed'
              />
              <TodayMiniStat
                Icon={FiberManualRecordIcon}
                color='primary'
                value={today.recordingsSaved}
                label='recordings saved'
              />
            </Stack>

            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{ textTransform: 'uppercase', letterSpacing: 0.5, flexShrink: 0 }}
              >
                <Term>call outcomes</Term>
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
                {todaySegments.map((segment) => (
                  <Tooltip
                    key={segment.key}
                    title={`${segment.label}: ${segment.value} (${pct(segment.value)}%)`}
                  >
                    <Box
                      sx={{
                        width: todayTotal ? `${(segment.value / todayTotal) * 100}%` : 0,
                        bgcolor: toneMain(segment.color),
                      }}
                    />
                  </Tooltip>
                ))}
              </Box>
              <Typography
                variant='caption'
                sx={{ fontWeight: 700, flexShrink: 0 }}
              >
                {todayTotal.toLocaleString()} <Term>calls</Term>
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5 }}>
              <TimerOutlinedIcon
                fontSize='small'
                color='action'
              />
              <Typography
                variant='caption'
                color='text.secondary'
              >
                <Term>Avg call duration today:</Term>{' '}
                {today.avgDurationSecs ? fmtDuration(today.avgDurationSecs) : '—'}
              </Typography>
            </Box>
          </FormPageSurface>

          <FormPageSurface sx={{ px: 3, py: 2.5 }}>
            <Typography
              variant='subtitle1'
              sx={{ mb: 0.5 }}
            >
              <Term transform='capitalize'>system totals</Term>
            </Typography>
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{ display: 'block', mb: 2 }}
            >
              <Term>Configured resources across the platform</Term>
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                gap: 2.5,
              }}
            >
              <SystemTotalField
                Icon={SupportAgentOutlinedIcon}
                label='total agents'
                value={system.totalAgents}
              />
              <SystemTotalField
                Icon={PhoneInTalkOutlinedIcon}
                label='active agents'
                value={system.activeAgents}
              />
              <SystemTotalField
                Icon={PeopleOutlineOutlinedIcon}
                label='total users'
                value={system.totalUsers}
              />
              <SystemTotalField
                Icon={CampaignOutlinedIcon}
                label='total campaigns'
                value={system.totalCampaigns}
              />
              <SystemTotalField
                Icon={FiberManualRecordIcon}
                label='total recordings'
                value={system.totalRecordings}
              />
            </Box>
          </FormPageSurface>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', xl: '1fr 1fr' },
            gap: 2.5,
          }}
        >
          <FormPageSurface flush>
            <FormPageSurfaceHeader>
              <Term>Active campaigns with live calls or queued dialing</Term>
            </FormPageSurfaceHeader>
            <TableContainer sx={listPageTableContainerSx}>
              <Table
                className={listPageClasses.table}
                size='small'
                sx={listPageTableSx}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <Term>campaign</Term>
                    </TableCell>
                    <TableCell>
                      <Term>agent</Term>
                    </TableCell>
                    <TableCell>
                      <Term>status</Term>
                    </TableCell>
                    <TableCell align='right'>
                      <Term>live</Term>
                    </TableCell>
                    <TableCell>
                      <Term>started</Term>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activeCampaigns.length ? (
                    activeCampaigns.map((campaign) => (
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
                            color={statusColor[campaign.status as CampaignStatus]}
                            sx={{ textTransform: 'capitalize' }}
                          />
                        </TableCell>
                        <TableCell align='right'>
                          <Typography
                            variant='body2'
                            sx={{ fontWeight: campaign.liveCalls ? 700 : 400 }}
                          >
                            {campaign.liveCalls}
                          </Typography>
                        </TableCell>
                        <TableCell>{fmt(campaign.startedAt)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        align='center'
                      >
                        <Typography
                          variant='body2'
                          color='text.secondary'
                          sx={{ py: 2 }}
                        >
                          <Term>No active campaigns</Term>
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </FormPageSurface>

          <FormPageSurface flush>
            <FormPageSurfaceHeader>
              <Term>Agents in use today — outbound and inbound call volume</Term>
            </FormPageSurfaceHeader>
            <TableContainer sx={listPageTableContainerSx}>
              <Table
                className={listPageClasses.table}
                size='small'
                sx={listPageTableSx}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <Term>agent</Term>
                    </TableCell>
                    <TableCell align='right'>
                      <Term>today</Term>
                    </TableCell>
                    <TableCell align='right'>
                      <Term>out</Term>
                    </TableCell>
                    <TableCell align='right'>
                      <Term>in</Term>
                    </TableCell>
                    <TableCell>
                      <Term>last active</Term>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {agentUsage.length ? (
                    agentUsage.map((agent) => (
                      <TableRow
                        key={agent.agentId}
                        hover
                      >
                        <TableCell>{agent.agentName}</TableCell>
                        <TableCell align='right'>{agent.callsToday}</TableCell>
                        <TableCell align='right'>{agent.outboundToday}</TableCell>
                        <TableCell align='right'>{agent.inboundToday}</TableCell>
                        <TableCell>{fmt(agent.lastActiveAt)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        align='center'
                      >
                        <Typography
                          variant='body2'
                          color='text.secondary'
                          sx={{ py: 2 }}
                        >
                          <Term>No agent activity recorded today</Term>
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </FormPageSurface>
        </Box>

        <FormPageSurface flush>
          <FormPageSurfaceHeader>
            <Term>Recent call activity — latest inbound and outbound calls across all agents</Term>
          </FormPageSurfaceHeader>
          <TableContainer sx={listPageTableContainerSx}>
            <Table
              className={listPageClasses.table}
              size='small'
              sx={listPageTableSx}
            >
              <TableHead>
                <TableRow>
                  <TableCell>
                    <Term>call id</Term>
                  </TableCell>
                  <TableCell>
                    <Term>direction</Term>
                  </TableCell>
                  <TableCell>
                    <Term>agent</Term>
                  </TableCell>
                  <TableCell>
                    <Term>customer</Term>
                  </TableCell>
                  <TableCell>
                    <Term>status</Term>
                  </TableCell>
                  <TableCell>
                    <Term>started</Term>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentCalls.length ? (
                  recentCalls.map((call) => (
                    <TableRow
                      key={call.callId}
                      hover
                    >
                      <TableCell>
                        <Typography
                          variant='body2'
                          sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}
                        >
                          {call.callId}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ textTransform: 'capitalize' }}>{call.direction}</TableCell>
                      <TableCell>{call.agentName}</TableCell>
                      <TableCell>{call.customer}</TableCell>
                      <TableCell sx={{ textTransform: 'capitalize' }}>{call.status}</TableCell>
                      <TableCell>{fmt(call.startedAt)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      align='center'
                    >
                      <Typography
                        variant='body2'
                        color='text.secondary'
                        sx={{ py: 2 }}
                      >
                        <Term>No recent call activity</Term>
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </FormPageSurface>
      </Stack>
    </FormPage>
  );
};
