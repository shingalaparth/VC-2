import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { Iconify } from 'src/components/iconify';
import { FormPageListLayout } from 'src/components/form-page';
import { Term } from 'src/components/term/term';
import { type K8sPod, K8sLogService } from 'src/services/k8s-log-service';

const TAIL_OPTIONS = [100, 200, 500, 1000];
const SINCE_OPTIONS = [
  { label: '10 min', seconds: 600 },
  { label: '30 min', seconds: 1800 },
  { label: '1 hour', seconds: 3600 },
  { label: '3 hours', seconds: 10800 },
  { label: '24 hours', seconds: 86400 },
];
const LIVE_POLL_MS = 3000;

const statusColor = (status: string) => {
  if (status === 'Running') return 'success';
  if (status === 'Pending') return 'warning';
  if (status === 'Completed') return 'info';
  return 'error';
};

export const PodLogsView = () => {
  const [pods, setPods] = useState<K8sPod[]>([]);
  const [podsLoading, setPodsLoading] = useState(true);

  const [selectedPod, setSelectedPod] = useState('');
  const [selectedContainer, setSelectedContainer] = useState('');
  const [tail, setTail] = useState(200);
  const [sinceSeconds, setSinceSeconds] = useState(1800);

  const [logs, setLogs] = useState('');
  const [logsLoading, setLogsLoading] = useState(false);
  const [live, setLive] = useState(false);

  const liveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const logBoxRef = useRef<HTMLDivElement>(null);

  const fetchPods = useCallback(async () => {
    setPodsLoading(true);
    try {
      const data = await K8sLogService.getPods();
      setPods(data);
    } catch {
      // ignore
    } finally {
      setPodsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPods();
  }, [fetchPods]);

  const fetchLogs = useCallback(
    async (podName: string, container?: string, since?: number) => {
      if (!podName) return;
      setLogsLoading(true);
      try {
        const text = await K8sLogService.getLogs(podName, {
          tail,
          sinceSeconds: since ?? sinceSeconds,
          container: container || undefined,
        });
        setLogs(text);
        setTimeout(() => {
          if (logBoxRef.current) {
            logBoxRef.current.scrollTop = logBoxRef.current.scrollHeight;
          }
        }, 50);
      } catch {
        setLogs('Error fetching logs.');
      } finally {
        setLogsLoading(false);
      }
    },
    [tail, sinceSeconds]
  );

  const startLive = useCallback(
    (podName: string, container: string) => {
      if (liveIntervalRef.current) clearInterval(liveIntervalRef.current);
      fetchLogs(podName, container, 10);
      liveIntervalRef.current = setInterval(() => {
        fetchLogs(podName, container, 10);
      }, LIVE_POLL_MS);
    },
    [fetchLogs]
  );

  const stopLive = useCallback(() => {
    if (liveIntervalRef.current) {
      clearInterval(liveIntervalRef.current);
      liveIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (live && selectedPod) {
      startLive(selectedPod, selectedContainer);
    } else {
      stopLive();
      if (selectedPod) fetchLogs(selectedPod, selectedContainer);
    }
    return stopLive;
  }, [live, selectedPod, selectedContainer, startLive, stopLive, fetchLogs]);

  const currentPod = pods.find((p) => p.name === selectedPod);
  const containers = currentPod?.containers ?? [];

  return (
    <FormPageListLayout
      title={<Term>Pod Logs</Term>}
      subtitle={<Term>View and tail logs from running Kubernetes pods.</Term>}
      info={<Term>Select a pod to load logs. Toggle Live to poll every 3 seconds.</Term>}
    >
      {/* Controls */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        flexWrap='wrap'
        mb={2}
      >
        {/* Pod selector */}
        <FormControl
          size='small'
          sx={{ minWidth: 260 }}
        >
          <InputLabel>Pod</InputLabel>
          <Select
            value={selectedPod}
            label='Pod'
            onChange={(e) => {
              setSelectedPod(e.target.value);
              setSelectedContainer('');
              setLive(false);
              setLogs('');
            }}
          >
            {podsLoading ? (
              <MenuItem disabled>
                <CircularProgress
                  size={14}
                  sx={{ mr: 1 }}
                />{' '}
                Loading…
              </MenuItem>
            ) : (
              pods.map((pod) => (
                <MenuItem
                  key={pod.name}
                  value={pod.name}
                >
                  <Stack
                    direction='row'
                    alignItems='center'
                    spacing={1}
                  >
                    <Chip
                      label={pod.status}
                      color={statusColor(pod.status)}
                      size='small'
                      sx={{ height: 18, fontSize: 10 }}
                    />
                    <Typography
                      variant='body2'
                      noWrap
                    >
                      {pod.name}
                    </Typography>
                    <Typography
                      variant='caption'
                      color='text.secondary'
                    >
                      {pod.ready} · {pod.age}
                    </Typography>
                  </Stack>
                </MenuItem>
              ))
            )}
          </Select>
        </FormControl>

        {/* Container selector (shown only for multi-container pods) */}
        {containers.length > 1 && (
          <FormControl
            size='small'
            sx={{ minWidth: 180 }}
          >
            <InputLabel>Container</InputLabel>
            <Select
              value={selectedContainer}
              label='Container'
              onChange={(e) => setSelectedContainer(e.target.value)}
            >
              <MenuItem value=''>All</MenuItem>
              {containers.map((c) => (
                <MenuItem
                  key={c}
                  value={c}
                >
                  {c}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {/* Tail lines */}
        <FormControl
          size='small'
          sx={{ minWidth: 120 }}
        >
          <InputLabel>Last lines</InputLabel>
          <Select
            value={tail}
            label='Last lines'
            onChange={(e) => setTail(Number(e.target.value))}
          >
            {TAIL_OPTIONS.map((n) => (
              <MenuItem
                key={n}
                value={n}
              >
                {n}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Since */}
        <FormControl
          size='small'
          sx={{ minWidth: 130 }}
          disabled={live}
        >
          <InputLabel>Since</InputLabel>
          <Select
            value={sinceSeconds}
            label='Since'
            onChange={(e) => setSinceSeconds(Number(e.target.value))}
          >
            {SINCE_OPTIONS.map((o) => (
              <MenuItem
                key={o.seconds}
                value={o.seconds}
              >
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Actions */}
        <Stack
          direction='row'
          spacing={1}
          alignItems='center'
        >
          <Button
            size='small'
            variant='outlined'
            disabled={!selectedPod || logsLoading}
            onClick={() => fetchLogs(selectedPod, selectedContainer)}
            startIcon={<Iconify icon='ic:outline-refresh' />}
          >
            Refresh
          </Button>

          <ToggleButtonGroup
            size='small'
            value={live ? 'live' : null}
            exclusive
            onChange={(_, v) => setLive(v === 'live')}
          >
            <ToggleButton
              value='live'
              disabled={!selectedPod}
              color='success'
            >
              <Iconify
                icon='ic:outline-fiber-manual-record'
                sx={{ mr: 0.5 }}
              />
              Live
            </ToggleButton>
          </ToggleButtonGroup>

          <Button
            size='small'
            variant='text'
            disabled={!selectedPod || podsLoading}
            onClick={fetchPods}
            startIcon={<Iconify icon='ic:outline-sync' />}
          >
            Reload pods
          </Button>
        </Stack>
      </Stack>

      {/* Pod info strip */}
      {currentPod && (
        <Stack
          direction='row'
          spacing={1}
          alignItems='center'
          mb={1}
          flexWrap='wrap'
        >
          <Chip
            label={currentPod.status}
            color={statusColor(currentPod.status)}
            size='small'
          />
          <Typography
            variant='caption'
            color='text.secondary'
          >
            Ready: {currentPod.ready}
          </Typography>
          <Typography
            variant='caption'
            color='text.secondary'
          >
            Restarts: {currentPod.restarts}
          </Typography>
          <Typography
            variant='caption'
            color='text.secondary'
          >
            IP: {currentPod.ip}
          </Typography>
          <Typography
            variant='caption'
            color='text.secondary'
          >
            Node: {currentPod.node}
          </Typography>
          <Typography
            variant='caption'
            color='text.secondary'
          >
            Age: {currentPod.age}
          </Typography>
          {live && (
            <Chip
              label='LIVE'
              color='error'
              size='small'
              icon={<Iconify icon='ic:outline-fiber-manual-record' />}
            />
          )}
        </Stack>
      )}

      {/* Log output */}
      <Box
        ref={logBoxRef}
        sx={{
          position: 'relative',
          bgcolor: '#0d1117',
          color: '#c9d1d9',
          fontFamily: 'monospace',
          fontSize: '0.75rem',
          lineHeight: 1.6,
          p: 2,
          borderRadius: 1,
          minHeight: 400,
          maxHeight: 600,
          overflowY: 'auto',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-all',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        {logsLoading && !logs && (
          <Stack
            alignItems='center'
            justifyContent='center'
            height={200}
          >
            <CircularProgress
              size={24}
              sx={{ color: '#58a6ff' }}
            />
          </Stack>
        )}
        {!selectedPod && !logsLoading && (
          <Typography
            variant='body2'
            color='#8b949e'
            sx={{ fontFamily: 'monospace' }}
          >
            ← Select a pod to load logs
          </Typography>
        )}
        {logs || ''}
        {logsLoading && logs && (
          <Box
            component='span'
            sx={{ color: '#58a6ff' }}
          >
            {' '}
            ⟳
          </Box>
        )}
      </Box>
    </FormPageListLayout>
  );
};
