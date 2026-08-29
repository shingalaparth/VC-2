import { CreateCampaignContactSchema } from '@shared/database/models/campaign-contact/campaign-contact.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateCampaignContactDto extends createZodDto(CreateCampaignContactSchema) {}
