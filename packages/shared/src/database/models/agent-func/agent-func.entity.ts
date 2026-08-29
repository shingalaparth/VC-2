import { AgentFuncSchemaType } from '@shared/database/models/agent-func/agent-func.schema';
import { BaseModel } from '@shared/database/models/base.schema';
import { Column, Entity } from 'typeorm';

@Entity('agent_funcs')
export class AgentFuncEntity
  extends BaseModel<Partial<AgentFuncSchemaType>>
  implements AgentFuncSchemaType
{
  @Column('string')
  public agentId: string;

  @Column('string')
  public funcId: string;
}
