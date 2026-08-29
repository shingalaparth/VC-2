import { CreateAgentSchema } from '@shared/database/models/agent/agent.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateAgentDto extends createZodDto(CreateAgentSchema) {}
