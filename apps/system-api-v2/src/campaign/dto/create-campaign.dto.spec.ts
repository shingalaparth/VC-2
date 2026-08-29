import { CreateCampaignRequestSchema } from './create-campaign.dto';

const base = {
  name: 'Test campaign',
  agentId: 'agent-1',
  rows: [{ mobile: '+15551234567' }],
};

const withWindows = (dailyWindows: { startTime: string; endTime: string }[]) => ({
  ...base,
  schedule: {
    timezone: 'America/New_York',
    startDate: '2026-06-26',
    endDate: '2026-06-28',
    dailyWindows,
  },
});

describe('CreateCampaignRequestSchema — mobile validation', () => {
  const withMobile = (mobile: string) => ({ ...base, rows: [{ mobile }] });

  it('accepts valid international numbers (US, India, UK)', () => {
    for (const mobile of ['+14155552671', '+919876543210', '+442071838750']) {
      expect(CreateCampaignRequestSchema.safeParse(withMobile(mobile)).success).toBe(true);
    }
  });

  it('accepts an international number with spaces', () => {
    expect(CreateCampaignRequestSchema.safeParse(withMobile(' +1 415 555 2671 ')).success).toBe(
      true
    );
  });

  it('rejects a national number missing the country code', () => {
    expect(CreateCampaignRequestSchema.safeParse(withMobile('9876543210')).success).toBe(false);
    expect(CreateCampaignRequestSchema.safeParse(withMobile('14155552671')).success).toBe(false);
  });

  it('rejects too-short and non-numeric values', () => {
    for (const mobile of ['+1234', 'not-a-number', '']) {
      expect(CreateCampaignRequestSchema.safeParse(withMobile(mobile)).success).toBe(false);
    }
  });
});

describe('CreateCampaignRequestSchema — daily windows', () => {
  it('accepts a payload with no schedule (schedule is optional)', () => {
    expect(CreateCampaignRequestSchema.safeParse(base).success).toBe(true);
  });

  it('accepts a single valid window', () => {
    const result = CreateCampaignRequestSchema.safeParse(
      withWindows([{ startTime: '09:00', endTime: '17:00' }])
    );
    expect(result.success).toBe(true);
  });

  it('accepts multiple non-overlapping windows (any order)', () => {
    const result = CreateCampaignRequestSchema.safeParse(
      withWindows([
        { startTime: '21:00', endTime: '23:00' },
        { startTime: '09:00', endTime: '11:00' },
        { startTime: '14:00', endTime: '16:00' },
      ])
    );
    expect(result.success).toBe(true);
  });

  it('rejects an empty window list', () => {
    expect(CreateCampaignRequestSchema.safeParse(withWindows([])).success).toBe(false);
  });

  it('rejects more than six windows', () => {
    const many = Array.from({ length: 7 }, (_, i) => ({
      startTime: `0${i}:00`.slice(-5),
      endTime: `0${i}:30`.slice(-5),
    }));
    expect(CreateCampaignRequestSchema.safeParse(withWindows(many)).success).toBe(false);
  });

  it('rejects a window that does not start before it ends', () => {
    expect(
      CreateCampaignRequestSchema.safeParse(withWindows([{ startTime: '17:00', endTime: '09:00' }]))
        .success
    ).toBe(false);
  });

  it('rejects overlapping windows', () => {
    const result = CreateCampaignRequestSchema.safeParse(
      withWindows([
        { startTime: '09:00', endTime: '12:00' },
        { startTime: '11:00', endTime: '14:00' },
      ])
    );
    expect(result.success).toBe(false);
  });

  it('accepts back-to-back windows that touch but do not overlap', () => {
    const result = CreateCampaignRequestSchema.safeParse(
      withWindows([
        { startTime: '09:00', endTime: '11:00' },
        { startTime: '11:00', endTime: '13:00' },
      ])
    );
    expect(result.success).toBe(true);
  });

  it('rejects a malformed time', () => {
    expect(
      CreateCampaignRequestSchema.safeParse(withWindows([{ startTime: '9:00', endTime: '17:00' }]))
        .success
    ).toBe(false);
  });
});
