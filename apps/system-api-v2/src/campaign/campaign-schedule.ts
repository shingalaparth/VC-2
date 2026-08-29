import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Campaign dial scheduling.
 *
 * The operator picks a date range and daily calling hours in some timezone. We store exactly what
 * they typed — local dates ("YYYY-MM-DD"), local times ("HH:mm"), and the IANA timezone — instead
 * of converting to UTC. A repeating "9am–5pm in New York" window isn't one fixed UTC time (it moves
 * with daylight saving), so keeping the local values plus the timezone is the safe way to store it.
 * At dial time we read the current clock in that timezone and compare it to the stored strings.
 */

/** One daily calling window: local "HH:mm" open/close, repeated every day in the date range. */
export interface DailyWindow {
  /** Local time-of-day "HH:mm". */
  startTime: string;
  /** Local time-of-day "HH:mm". */
  endTime: string;
}

/** Stored shape: local dates/times kept verbatim alongside the timezone. */
export interface CampaignScheduleFields {
  scheduleTimezone: string;
  scheduleStartDate: string;
  scheduleEndDate: string;
  dailyWindows: DailyWindow[];
}

/** Subset of a campaign read back when deciding whether it may dial right now. */
export interface CampaignScheduleView {
  scheduleTimezone?: string;
  scheduleStartDate?: string;
  scheduleEndDate?: string;
  dailyWindows?: DailyWindow[];
}

/**
 * - `none`   — no schedule set; dial anytime (old behavior).
 * - `before` — not started yet (before the start date + daily start time); wait.
 * - `open`   — inside the date range and inside today's hours; dial.
 * - `paused` — inside the date range but outside today's hours; wait for hours to reopen.
 * - `expired`— past the end date + daily end time; the campaign is done.
 *
 * `before` and `expired` look at the full local date *and* time, not just the date. They tie to the
 * earliest window start and the latest window end of the day: with a first window opening at 8pm, 7pm
 * on the start date is still `before` (not started yet); with the last window closing at 5pm, 6pm on
 * the end date is already `expired` (no windows left) instead of sitting in `paused` until midnight
 * rolls the date over. `paused` is any moment inside the date range that falls in none of the windows
 * (before the first, after the last, or in a gap between two).
 */
export type DialWindowState = 'none' | 'before' | 'open' | 'paused' | 'expired';

/** True if the runtime knows this timezone. Uses the built-in Intl, so no extra library. */
export function isValidTimezone(tz: string): boolean {
  try {
    // Throws RangeError for an unknown timezone name.
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/**
 * Loose shape accepted at the DTO boundary. zod's `superRefine` widens every inferred prop to
 * optional — deeply, so the window fields come through optional too. Validation guarantees the
 * values are present; we still check below and narrow to {@link CampaignScheduleFields}.
 */
export interface CampaignScheduleInputDraft {
  timezone?: string;
  startDate?: string;
  endDate?: string;
  dailyWindows?: { startTime?: string; endTime?: string }[];
}

/** Copy the validated schedule input onto the stored fields, as-is (no conversion). */
export function buildScheduleFields(input: CampaignScheduleInputDraft): CampaignScheduleFields {
  const { timezone, startDate, endDate, dailyWindows } = input;
  if (!timezone || !startDate || !endDate || !dailyWindows?.length) {
    throw new Error('Incomplete campaign schedule input.');
  }

  const windows: DailyWindow[] = dailyWindows.map((w) => {
    if (!w.startTime || !w.endTime) {
      throw new Error('Incomplete campaign schedule input.');
    }
    return { startTime: w.startTime, endTime: w.endTime };
  });

  return {
    scheduleTimezone: timezone,
    scheduleStartDate: startDate,
    scheduleEndDate: endDate,
    dailyWindows: windows,
  };
}

/** Decide whether a campaign may dial at `now`. See {@link DialWindowState}. */
export function evaluateDialWindow(
  campaign: CampaignScheduleView,
  now: number = Date.now()
): DialWindowState {
  const { scheduleTimezone, scheduleStartDate, scheduleEndDate, dailyWindows } = campaign;

  // No schedule (or only some fields set) → no limits, same as before.
  if (!scheduleTimezone || !scheduleStartDate || !scheduleEndDate || !dailyWindows?.length) {
    return 'none';
  }

  // The day's first open and last close across all windows. Zero-padded "HH:mm" sorts the same as
  // real time, so plain min/max over the strings is correct.
  const earliestStart = dailyWindows.reduce(
    (min, w) => (w.startTime < min ? w.startTime : min),
    dailyWindows[0].startTime
  );
  const latestEnd = dailyWindows.reduce(
    (max, w) => (w.endTime > max ? w.endTime : max),
    dailyWindows[0].endTime
  );

  // Current clock in the campaign's timezone. These fixed-width strings sort the same as real
  // dates/times, so "YYYY-MM-DD HH:mm" can be compared directly (date first, then time).
  const local = dayjs(now).tz(scheduleTimezone);
  const localTime = local.format('HH:mm');
  const localDateTime = `${local.format('YYYY-MM-DD')} ${localTime}`;

  // Tie the start/end edges to the daily windows: the first dial is the start date at the earliest
  // window open, the last is the end date at the latest window close (exclusive).
  if (localDateTime < `${scheduleStartDate} ${earliestStart}`) return 'before';
  if (localDateTime >= `${scheduleEndDate} ${latestEnd}`) return 'expired';
  // Inside the date range: open only if the local time falls within some window; otherwise paused.
  const insideAnyWindow = dailyWindows.some(
    (w) => localTime >= w.startTime && localTime < w.endTime
  );
  if (!insideAnyWindow) return 'paused';

  return 'open';
}
