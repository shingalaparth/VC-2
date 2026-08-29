import { CreateAgentFuncSchema } from '@shared/database/models/agent-func/agent-func.schema';
import { createZodDto } from 'nestjs-zod';

export class CreateAgentFuncDto extends createZodDto(CreateAgentFuncSchema) {}
