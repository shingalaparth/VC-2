import {
  buildScheduleFields,
  evaluateDialWindow,
  isValidTimezone,
  type CampaignScheduleView,
} from './campaign-schedule';

const NY = 'America/New_York';

describe('campaign-schedule', () => {
  describe('isValidTimezone', () => {
    it('accepts valid IANA zones and rejects junk', () => {
      expect(isValidTimezone(NY)).toBe(true);
      expect(isValidTimezone('UTC')).toBe(true);
      expect(isValidTimezone('Not/AZone')).toBe(false);
      expect(isValidTimezone('')).toBe(false);
    });
  });

  describe('buildScheduleFields', () => {
    it('maps validated input onto the stored fields verbatim', () => {
      expect(
        buildScheduleFields({
          timezone: NY,
          startDate: '2026-06-26',
          endDate: '2026-06-28',
          dailyWindows: [{ startTime: '09:00', endTime: '17:00' }],
        })
      ).toEqual({
        scheduleTimezone: NY,
        scheduleStartDate: '2026-06-26',
        scheduleEndDate: '2026-06-28',
        dailyWindows: [{ startTime: '09:00', endTime: '17:00' }],
      });
    });

    it('throws on incomplete input', () => {
      expect(() => buildScheduleFields({ timezone: NY })).toThrow();
    });

    it('throws when there are no windows', () => {
      expect(() =>
        buildScheduleFields({
          timezone: NY,
          startDate: '2026-06-26',
          endDate: '2026-06-28',
          dailyWindows: [],
        })
      ).toThrow();
    });
  });

  describe('evaluateDialWindow', () => {
    const open: CampaignScheduleView = {
      scheduleTimezone: NY,
      scheduleStartDate: '2026-01-01',
      scheduleEndDate: '2026-12-31',
      dailyWindows: [{ startTime: '09:00', endTime: '17:00' }],
    };

    it('returns "none" when no schedule is configured', () => {
      expect(evaluateDialWindow({})).toBe('none');
    });

    it('returns "none" when the schedule is only partially set', () => {
      expect(evaluateDialWindow({ scheduleTimezone: NY })).toBe('none');
    });

    it('returns "none" when the window list is empty', () => {
      expect(evaluateDialWindow({ ...open, dailyWindows: [] })).toBe('none');
    });

    it('returns "before" when now is earlier than the range start', () => {
      expect(evaluateDialWindow(open, Date.UTC(2025, 11, 31, 12))).toBe('before');
    });

    it('returns "expired" when now is past the range end', () => {
      expect(evaluateDialWindow(open, Date.UTC(2027, 0, 1, 12))).toBe('expired');
    });

    it('returns "open" inside the range and inside daily hours (summer 12:00 NY)', () => {
      // 12:00 EDT == 16:00 UTC, local minute 720 ∈ [540, 1020).
      expect(evaluateDialWindow(open, Date.UTC(2026, 5, 26, 16))).toBe('open');
    });

    it('returns "paused" before daily hours (summer 08:00 NY)', () => {
      // 08:00 EDT == 12:00 UTC, local minute 480 < 540.
      expect(evaluateDialWindow(open, Date.UTC(2026, 5, 26, 12))).toBe('paused');
    });

    it('returns "paused" at/after the daily close (summer 17:00 NY)', () => {
      // 17:00 EDT == 21:00 UTC, local minute 1020 is exclusive end.
      expect(evaluateDialWindow(open, Date.UTC(2026, 5, 26, 21))).toBe('paused');
    });

    it('evaluates daily hours in the timezone across DST (winter 12:00 NY is open)', () => {
      // 12:00 EST == 17:00 UTC; a frozen summer offset would misjudge this.
      expect(evaluateDialWindow(open, Date.UTC(2026, 0, 15, 17))).toBe('open');
    });

    describe('time-aware start/end boundaries', () => {
      // Single-day campaign whose daily window starts at 20:00 (8pm) and ends at 22:00 (10pm) NY.
      const evening: CampaignScheduleView = {
        scheduleTimezone: NY,
        scheduleStartDate: '2026-06-26',
        scheduleEndDate: '2026-06-26',
        dailyWindows: [{ startTime: '20:00', endTime: '22:00' }],
      };

      it('is "before" at 7pm on the start date when the window opens at 8pm', () => {
        // 19:00 EDT == 23:00 UTC, still on 2026-06-26 locally — before the 8pm first dial moment.
        expect(evaluateDialWindow(evening, Date.UTC(2026, 5, 26, 23))).toBe('before');
      });

      it('is "open" once the 8pm window opens', () => {
        // 20:30 EDT == 00:30 UTC on the 27th.
        expect(evaluateDialWindow(evening, Date.UTC(2026, 5, 27, 0, 30))).toBe('open');
      });

      it('is "expired" after the daily end time on the end date (no remaining windows)', () => {
        // 22:30 EDT == 02:30 UTC on the 27th — past the 10pm last dial moment.
        expect(evaluateDialWindow(evening, Date.UTC(2026, 5, 27, 2, 30))).toBe('expired');
      });

      it('stays "paused" (not expired) after daily close when more days remain', () => {
        const multiDay: CampaignScheduleView = { ...evening, scheduleEndDate: '2026-06-28' };
        // 22:30 EDT on the 26th — window closed for the day, but the 27th/28th are still ahead.
        expect(evaluateDialWindow(multiDay, Date.UTC(2026, 5, 27, 2, 30))).toBe('paused');
      });

      it('stays "before" the first window on a later-starting multi-day campaign', () => {
        const multiDay: CampaignScheduleView = { ...evening, scheduleEndDate: '2026-06-28' };
        // 7pm on the start date, before the first 8pm window — not yet started.
        expect(evaluateDialWindow(multiDay, Date.UTC(2026, 5, 26, 23))).toBe('before');
      });
    });

    describe('multiple daily windows', () => {
      // Two windows a day — 9–11am and 2–4pm NY — repeating across a 3-day range.
      const multi: CampaignScheduleView = {
        scheduleTimezone: NY,
        scheduleStartDate: '2026-06-26',
        scheduleEndDate: '2026-06-28',
        dailyWindows: [
          { startTime: '09:00', endTime: '11:00' },
          { startTime: '14:00', endTime: '16:00' },
        ],
      };

      it('is "open" inside the first window (10:00 NY)', () => {
        // 10:00 EDT == 14:00 UTC.
        expect(evaluateDialWindow(multi, Date.UTC(2026, 5, 26, 14))).toBe('open');
      });

      it('is "open" inside the second window (15:00 NY)', () => {
        // 15:00 EDT == 19:00 UTC.
        expect(evaluateDialWindow(multi, Date.UTC(2026, 5, 26, 19))).toBe('open');
      });

      it('is "paused" in the gap between windows (12:00 NY)', () => {
        // 12:00 EDT == 16:00 UTC — after the morning window, before the afternoon one.
        expect(evaluateDialWindow(multi, Date.UTC(2026, 5, 26, 16))).toBe('paused');
      });

      it('is "before" the earliest window on the start date (08:00 NY)', () => {
        // 08:00 EDT == 12:00 UTC on the 26th — before the 9am first dial moment.
        expect(evaluateDialWindow(multi, Date.UTC(2026, 5, 26, 12))).toBe('before');
      });

      it('is "paused" before the first window on a later day (08:00 NY on the 27th)', () => {
        // 08:00 EDT == 12:00 UTC on the 27th — campaign started, just outside today's windows.
        expect(evaluateDialWindow(multi, Date.UTC(2026, 5, 27, 12))).toBe('paused');
      });

      it('is "expired" after the latest window on the end date (16:30 NY on the 28th)', () => {
        // 16:30 EDT == 20:30 UTC on the 28th — past the 4pm last dial moment.
        expect(evaluateDialWindow(multi, Date.UTC(2026, 5, 28, 20, 30))).toBe('expired');
      });

      it('stays "paused" after the last window when more days remain (16:30 NY on the 27th)', () => {
        // 16:30 EDT == 20:30 UTC on the 27th — done for the day, but the 28th remains.
        expect(evaluateDialWindow(multi, Date.UTC(2026, 5, 27, 20, 30))).toBe('paused');
      });

      it('uses earliest-start / latest-end regardless of window order', () => {
        const unordered: CampaignScheduleView = {
          ...multi,
          dailyWindows: [
            { startTime: '14:00', endTime: '16:00' },
            { startTime: '09:00', endTime: '11:00' },
          ],
        };
        // Still "before" at 08:00 on the start date (earliest start is 09:00, not 14:00).
        expect(evaluateDialWindow(unordered, Date.UTC(2026, 5, 26, 12))).toBe('before');
        // Still "open" at 10:00 inside the morning window.
        expect(evaluateDialWindow(unordered, Date.UTC(2026, 5, 26, 14))).toBe('open');
      });
    });
  });
});
