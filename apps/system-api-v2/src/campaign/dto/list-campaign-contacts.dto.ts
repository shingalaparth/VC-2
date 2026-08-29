import { CampaignContactStatus } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Columns the client may sort a campaign's contacts by. */
export const CAMPAIGN_CONTACT_SORT_FIELDS = [
  'createdAt',
  'dialedAt',
  'endedAt',
  'status',
  'attempts',
  'durationSecs',
] as const;

export const ListCampaignContactsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(25),
  // Omitted -> all statuses; otherwise filter to a single contact status.
  status: z.nativeEnum(CampaignContactStatus).optional(),
  // Free-text phone-number match (substring, case-insensitive); empty -> no filter.
  search: z.string().trim().default(''),
  sortBy: z.enum(CAMPAIGN_CONTACT_SORT_FIELDS).default('createdAt'),
  sortOrder: z.enum(['ASC', 'DESC']).default('DESC'),
});

export type ListCampaignContactsQuery = z.infer<typeof ListCampaignContactsQuerySchema>;

export class ListCampaignContactsDto extends createZodDto(ListCampaignContactsQuerySchema) {}
