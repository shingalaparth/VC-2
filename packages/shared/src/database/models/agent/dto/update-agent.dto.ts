import { UpdateAgentSchema } from '@shared/database/models/agent/agent.schema';
import { createZodDto } from 'nestjs-zod';

export class UpdateAgentDto extends createZodDto(UpdateAgentSchema) {}
