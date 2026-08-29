import { UpdateAgentFuncSchema } from '@shared/database/models/agent-func/agent-func.schema';
import { createZodDto } from 'nestjs-zod';

export class UpdateAgentFuncDto extends createZodDto(UpdateAgentFuncSchema) {}
