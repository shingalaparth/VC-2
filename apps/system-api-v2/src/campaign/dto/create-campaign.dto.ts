import { isValidPhoneNumber } from 'libphonenumber-js';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { isValidTimezone } from '../campaign-schedule';

const CampaignContactRowSchema = z.object({
  // Defense-in-depth alongside the web-admin CSV validation: require a full international number
  // (must include the country code, e.g. +14155552671). Same libphonenumber-js engine as the UI.
  mobile: z
    .string()
    .min(1, 'mobile is required')
    .refine(
      (value) => isValidPhoneNumber(value.trim()),
      'mobile must be a valid international number (e.g. +14155552671)'
    ),
  custName: z.string().optional(),
  agentName: z.string().optional(),
  // Ignored on create — intro is copied from the selected agent's introLine at save time.
  intro: z.string().optional(),
});

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
// 24-hour HH:mm, checking real ranges (00–23 : 00–59), not just the shape.
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

// A single daily calling window. Kept as a plain object (no per-schema refine) so its inferred type
// has required props; the open-before-close and non-overlap rules are enforced in the parent below.
const DailyWindowSchema = z.object({
  startTime: z.string().regex(TIME_RE, 'startTime must be "HH:mm"'),
  endTime: z.string().regex(TIME_RE, 'endTime must be "HH:mm"'),
});

/**
 * Optional dial schedule: a date range plus one or more daily calling windows in a timezone. The
 * same windows repeat every day in the range. The local values are stored as-is next to the
 * timezone. Send the whole thing or leave it out entirely.
 */
const CampaignScheduleSchema = z
  .object({
    timezone: z.string().refine(isValidTimezone, 'invalid IANA timezone'),
    startDate: z.string().regex(DATE_RE, 'startDate must be "YYYY-MM-DD"'),
    endDate: z.string().regex(DATE_RE, 'endDate must be "YYYY-MM-DD"'),
    dailyWindows: z
      .array(DailyWindowSchema)
      .min(1, 'at least one daily window is required')
      .max(6, 'a campaign can have at most 6 daily windows'),
  })
  .superRefine((schedule, ctx) => {
    if (schedule.startDate > schedule.endDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'startDate must be on or before endDate',
        path: ['endDate'],
      });
    }
    // Each window must open before it closes (zero-padded HH:mm compares lexicographically).
    schedule.dailyWindows.forEach((window, i) => {
      if (window.startTime >= window.endTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'startTime must be earlier than endTime',
          path: ['dailyWindows', i, 'endTime'],
        });
      }
    });
    // Windows must not overlap. Sort a copy by open time, then each window must start at or after the
    // previous one closes.
    const sorted = [...schedule.dailyWindows].sort((a, b) =>
      a.startTime.localeCompare(b.startTime)
    );
    for (let i = 1; i < sorted.length; i += 1) {
      if (sorted[i].startTime < sorted[i - 1].endTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'daily windows must not overlap',
          path: ['dailyWindows'],
        });
        break;
      }
    }
  });

export const CreateCampaignRequestSchema = z.object({
  name: z.string().min(1, 'name is required'),
  agentId: z.string().min(1, 'agentId is required'),
  rows: z
    .array(CampaignContactRowSchema)
    .min(1, 'at least one contact row is required')
    .max(5000, 'a campaign can have at most 5000 contacts'),
  schedule: CampaignScheduleSchema.optional(),
  // Optional cap on calls running at once for this campaign; left out → global default is used.
  maxConcurrentCalls: z.number().int().positive().max(100).optional(),
});

export type CreateCampaignRequest = z.infer<typeof CreateCampaignRequestSchema>;
export type CampaignContactRow = z.infer<typeof CampaignContactRowSchema>;

export class CreateCampaignDto extends createZodDto(CreateCampaignRequestSchema) {}
