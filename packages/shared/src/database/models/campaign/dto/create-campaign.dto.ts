import { CreateCampaignSchema } from '@shared/database/models/campaign/campaign.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateCampaignDto extends createZodDto(CreateCampaignSchema) {}
