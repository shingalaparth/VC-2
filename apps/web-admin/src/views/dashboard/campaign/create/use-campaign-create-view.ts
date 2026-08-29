import { useToast } from '@repo/ui';
import type { Dayjs } from 'dayjs';
import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import type { CampaignScheduleModel } from 'src/models';
import {
  useCreateCampaign,
  useGetAllAgentsQuery,
  useGetAllDirectInwardDialingQuery,
} from 'src/queries';
import { paths } from 'src/routes/paths';
import { filterAgentsForCampaignDropdown } from 'src/utils/agent-did-filters';
import {
  dedupeCampaignRowsByMobile,
  mergeCampaignCsvRows,
  readFileAsText,
  validateCampaignCsvFiles,
  type CampaignCsvUploadedFile,
} from '../shared/campaign-csv-upload';
import {
  extractMappedCampaignRows,
  parseCsvContent,
  type CsvColumnMapping,
  type CsvParsedData,
} from '../shared/campaign-csv-mapper';
import {
  CAMPAIGN_BATCH_SIZE,
  MAX_CAMPAIGN_CONTACTS,
  MAX_CAMPAIGN_CSV_FILES,
} from '../shared/campaign-types';
import type { CampaignCsvLineError } from '../shared/validate-campaign-csv';

/** A selectable timezone: IANA value (stored/sent) + a friendly label (shown). */
export interface TimezoneOption {
  value: string;
  label: string;
}

/** One editable calling-window row in the form (still nullable while the user fills it in). */
export interface DailyWindowDraft {
  start: Dayjs | null;
  end: Dayjs | null;
}

/** Most daily calling windows a campaign can have. */
export const MAX_DAILY_WINDOWS = 6;

/** US timezones offered in the picker. */
const US_TIMEZONES: TimezoneOption[] = [
  { value: 'America/New_York', label: 'Eastern Time — New York' },
  { value: 'America/Chicago', label: 'Central Time — Chicago' },
  { value: 'America/Denver', label: 'Mountain Time — Denver' },
  { value: 'America/Phoenix', label: 'Mountain Time (no DST) — Phoenix' },
  { value: 'America/Los_Angeles', label: 'Pacific Time — Los Angeles' },
  { value: 'America/Anchorage', label: 'Alaska Time — Anchorage' },
  { value: 'Pacific/Honolulu', label: 'Hawaii Time — Honolulu' },
];

const LOCAL_TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
// Default to the user's own zone when it's a US zone, otherwise Eastern.
const DEFAULT_TIMEZONE = US_TIMEZONES.some((tz) => tz.value === LOCAL_TIMEZONE)
  ? LOCAL_TIMEZONE
  : 'America/New_York';

export const CAMPAIGN_CSV_ACCEPT = {
  'text/csv': ['.csv'],
  'application/vnd.ms-excel': ['.csv'],
} as const;

export const useCampaignCreateView = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data: agents = [] } = useGetAllAgentsQuery();
  const { data: dids = [] } = useGetAllDirectInwardDialingQuery();
  const createCampaign = useCreateCampaign();

  const campaignAgents = useMemo(
    () => filterAgentsForCampaignDropdown(agents, dids),
    [agents, dids]
  );

  const [name, setName] = useState('');
  const [agentId, setAgentId] = useState('');
  const [csvFiles, setCsvFiles] = useState<CampaignCsvUploadedFile[]>([]);
  const [csvUploadErrors, setCsvUploadErrors] = useState<CampaignCsvLineError[]>([]);
  const [csvUploading, setCsvUploading] = useState(false);
  const [touched, setTouched] = useState(false);

  // CSV Column Mapping Modal State
  const [mappingModalState, setMappingModalState] = useState<{
    open: boolean;
    file: File | null;
    parsedData: CsvParsedData | null;
  }>({
    open: false,
    file: null,
    parsedData: null,
  });

  // Optional per-campaign concurrency cap. Kept as a string for the input; parsed on submit.
  const [maxConcurrentCalls, setMaxConcurrentCalls] = useState('');

  // Optional dial schedule (date range + daily hours + timezone). All-or-nothing.
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [timezone, setTimezone] = useState(DEFAULT_TIMEZONE);
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  // One or more daily calling windows; the same set repeats every day. Starts with one empty row.
  const [windows, setWindows] = useState<DailyWindowDraft[]>([{ start: null, end: null }]);

  const addWindow = () =>
    setWindows((prev) =>
      prev.length >= MAX_DAILY_WINDOWS ? prev : [...prev, { start: null, end: null }]
    );

  const removeWindow = (index: number) =>
    setWindows((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));

  const updateWindow = (index: number, field: 'start' | 'end', value: Dayjs | null) =>
    setWindows((prev) => prev.map((w, i) => (i === index ? { ...w, [field]: value } : w)));

  const validRows = useMemo(() => mergeCampaignCsvRows(csvFiles), [csvFiles]);
  const totalCsvRows = validRows.length;
  const remainingCsvSlots = MAX_CAMPAIGN_CSV_FILES - csvFiles.length;

  const handleCsvDrop = async (acceptedFiles: File[]) => {
    setTouched(true);
    setCsvUploadErrors([]);

    if (acceptedFiles.length === 0) {
      return;
    }

    if (remainingCsvSlots <= 0) {
      setCsvUploadErrors([
        {
          line: 0,
          message: `You can upload at most ${MAX_CAMPAIGN_CSV_FILES} CSV files per campaign.`,
        },
      ]);

      return;
    }

    const fileToProcess = acceptedFiles[0];
    if (!fileToProcess) {
      return;
    }

    setCsvUploading(true);

    try {
      const content = await readFileAsText(fileToProcess);
      const parsedData = parseCsvContent(content);

      if (parsedData.rows.length === 0) {
        setCsvUploadErrors([
          {
            line: 0,
            fileName: fileToProcess.name,
            message: 'CSV file is empty or has no valid rows.',
          },
        ]);
        return;
      }

      // Open the Column Mapping modal for the user to review/map columns
      setMappingModalState({
        open: true,
        file: fileToProcess,
        parsedData,
      });
    } catch {
      setCsvUploadErrors([
        {
          line: 0,
          message: `Failed to read ${fileToProcess.name}. Please try uploading again.`,
        },
      ]);
    } finally {
      setCsvUploading(false);
    }
  };

  const closeMappingModal = () => {
    setMappingModalState({
      open: false,
      file: null,
      parsedData: null,
    });
  };

  const handleConfirmMapping = (mapping: CsvColumnMapping) => {
    if (!mappingModalState.file || !mappingModalState.parsedData) {
      return;
    }

    const file = mappingModalState.file;
    const result = extractMappedCampaignRows(mappingModalState.parsedData, mapping, file.name);

    if (result.errors.length > 0) {
      setCsvUploadErrors(result.errors);
    }

    if (result.validRows.length > 0) {
      const nextRowCount = totalCsvRows + result.validRows.length;
      if (nextRowCount > MAX_CAMPAIGN_CONTACTS) {
        setCsvUploadErrors((prev) => [
          ...prev,
          {
            fileName: file.name,
            line: 0,
            message: `Adding this file would exceed the ${MAX_CAMPAIGN_CONTACTS} contact limit.`,
          },
        ]);
      } else {
        setCsvFiles((prev) => [...prev, { file, rows: result.validRows }]);
      }
    }

    closeMappingModal();
  };

  const handleRemoveCsvFile = (file: File | string) => {
    setCsvFiles((prev) => prev.filter((entry) => entry.file !== file));
    setCsvUploadErrors([]);
  };

  const handleRemoveAllCsvFiles = () => {
    setCsvFiles([]);
    setCsvUploadErrors([]);
  };

  /** Validate the schedule section and return the API payload, or an error message. */

  const buildSchedule = (): { schedule?: CampaignScheduleModel; error?: string } => {
    if (!scheduleEnabled) {
      return {};
    }

    if (!timezone || !startDate || !endDate) {
      return { error: 'Fill in the schedule timezone and date range.' };
    }

    if (startDate.isAfter(endDate, 'day')) {
      return { error: 'Schedule start date must be on or before the end date.' };
    }

    if (windows.some((w) => !w.start || !w.end)) {
      return { error: 'Fill in a start and end time for every calling window.' };
    }

    // Compare time-of-day only (zero-padded HH:mm sorts lexicographically), ignoring the date part.
    const dailyWindows = windows.map((w) => ({
      startTime: w.start!.format('HH:mm'),
      endTime: w.end!.format('HH:mm'),
    }));

    if (dailyWindows.some((w) => w.startTime >= w.endTime)) {
      return { error: 'Each calling window must start before it ends.' };
    }

    // Reject overlaps: sort by open time, then each window must begin at/after the previous closes.
    const sorted = [...dailyWindows].sort((a, b) => a.startTime.localeCompare(b.startTime));
    let previousEnd: string | null = null;

    for (const w of sorted) {
      if (previousEnd !== null && w.startTime < previousEnd) {
        return { error: 'Calling windows must not overlap.' };
      }

      previousEnd = w.endTime;
    }

    return {
      schedule: {
        timezone,
        startDate: startDate.format('YYYY-MM-DD'),
        endDate: endDate.format('YYYY-MM-DD'),
        dailyWindows,
      },
    };
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);

    const trimmedName = name.trim();

    if (!trimmedName) {
      addToast({ message: 'Campaign name is required.', variant: 'error' });

      return;
    }

    if (!agentId) {
      addToast({ message: 'Select an agent.', variant: 'error' });

      return;
    }

    if (validRows.length === 0) {
      addToast({
        message: 'Upload at least one valid CSV file before submitting.',
        variant: 'error',
      });

      return;
    }

    const { schedule, error: scheduleError } = buildSchedule();

    if (scheduleError) {
      addToast({ message: scheduleError, variant: 'error' });

      return;
    }

    // Optional concurrency cap: blank → use the backend default; otherwise must be a whole 1–100.
    let maxConcurrent: number | undefined;

    if (maxConcurrentCalls.trim()) {
      const parsed = Number(maxConcurrentCalls);

      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
        addToast({
          message: 'Max concurrent calls must be a whole number between 1 and 100.',
          variant: 'error',
        });

        return;
      }

      maxConcurrent = parsed;
    }

    const rowsToSave = dedupeCampaignRowsByMobile(validRows);

    const response = await createCampaign.mutateAsync({
      name: trimmedName,
      agentId,
      rows: rowsToSave,
      ...(schedule ? { schedule } : {}),
      ...(maxConcurrent ? { maxConcurrentCalls: maxConcurrent } : {}),
    });

    if (!response?.ok) {
      return;
    }

    addToast({
      message: `Campaign created. ${rowsToSave.length} calls queued in batches of ${CAMPAIGN_BATCH_SIZE}.`,
      variant: 'success',
    });

    navigate(paths.dashboard.campaign.list);
  };

  return {
    agents: campaignAgents,
    name,
    setName,
    agentId,
    setAgentId,
    csvFiles,
    csvUploadErrors,
    csvUploading,
    handleCsvDrop,
    handleRemoveCsvFile,
    handleRemoveAllCsvFiles,
    mappingModalState,
    closeMappingModal,
    handleConfirmMapping,
    maxConcurrentCalls,
    setMaxConcurrentCalls,
    submitting: createCampaign.isPending,

    touched,
    setTouched,
    totalCsvRows,
    remainingCsvSlots,
    maxCsvFiles: MAX_CAMPAIGN_CSV_FILES,
    maxContacts: MAX_CAMPAIGN_CONTACTS,
    batchSize: CAMPAIGN_BATCH_SIZE,
    handleSubmit,
    // schedule
    scheduleEnabled,
    setScheduleEnabled,
    timezone,
    setTimezone,
    timezones: US_TIMEZONES,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    windows,
    addWindow,
    removeWindow,
    updateWindow,
    maxWindows: MAX_DAILY_WINDOWS,
  };
};
