import { AgentSchemaType } from '@shared/database/models/agent/agent.schema';
import { BaseModel } from '@shared/database/models/base.schema';
import { Gender } from '@shared/enums';
import { Column, Entity } from 'typeorm';

@Entity('agents')
export class AgentEntity extends BaseModel<Partial<AgentSchemaType>> implements AgentSchemaType {
  @Column('string')
  public agentName: string;

  @Column('string')
  public agentType: string;

  @Column('string')
  public context: string;

  @Column('string')
  public introLine: string;

  @Column('string')
  public didId: string;

  @Column('string')
  public sttId: string;

  @Column('string')
  public ttsId: string;

  @Column('string')
  public llmId: string;

  @Column({
    enum: Gender,
    default: Gender.MALE,
    type: 'enum',
  })
  public gender: Gender;

  @Column('boolean')
  public status: boolean;
}
