import { BaseSchema } from '@shared/database/models/base.schema';
import { CampaignContactStatus } from '@shared/enums/campaign-contact-status.enum';
import { z } from 'zod';

export const CampaignContactSchema = BaseSchema.extend({
  campaignId: z.string().min(1, 'campaign cannot be empty'),
  mobile: z.string().min(1, 'mobile cannot be empty'),
  custName: z.string().optional(),
  agentName: z.string().optional(),
  intro: z.string().optional(),
  status: z.nativeEnum(CampaignContactStatus).default(CampaignContactStatus.PENDING),
  callId: z.string().optional(),
  roomName: z.string().optional(),
  attempts: z.number().default(0),
  dialedAt: z.number().optional(),
  endedAt: z.number().optional(),
  durationSecs: z.number().optional(),
  lastError: z.string().optional(),
});

export const CreateCampaignContactSchema = CampaignContactSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export const UpdateCampaignContactSchema = CampaignContactSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
  vc: true,
});

export type CampaignContactSchemaType = z.infer<typeof CampaignContactSchema>;
export type CreateCampaignContactSchemaType = z.infer<typeof CreateCampaignContactSchema>;
export type UpdateCampaignContactSchemaType = z.infer<typeof UpdateCampaignContactSchema>;
