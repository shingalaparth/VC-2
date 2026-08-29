import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/**
 * Columns the client is allowed to sort the list by. Per-call counts aren't sortable — they aren't
 * stored on the campaign, and the list no longer shows them.
 */
export const CAMPAIGN_SORT_FIELDS = [
  'createdAt',
  'name',
  'status',
  'startedAt',
  'endedAt',
] as const;

export const ListCampaignsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(25),
  sortBy: z.enum(CAMPAIGN_SORT_FIELDS).default('createdAt'),
  sortOrder: z.enum(['ASC', 'DESC']).default('DESC'),
  search: z.string().trim().default(''),
});

export type ListCampaignsQuery = z.infer<typeof ListCampaignsQuerySchema>;

export class ListCampaignsDto extends createZodDto(ListCampaignsQuerySchema) {}
