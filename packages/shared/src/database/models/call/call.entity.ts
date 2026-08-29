import { BaseModel } from '@shared/database/models/base.schema';
import { CallSchemaType } from '@shared/database/models/call/call.schema';
import { Column, Entity } from 'typeorm';

@Entity('calls')
export class CallEntity extends BaseModel<Partial<CallSchemaType>> implements CallSchemaType {
  @Column('string')
  public agentId: string;

  @Column('string')
  public didId: string;

  @Column('string')
  public callId: string;

  @Column('string')
  public inboundCaller?: string;

  @Column('string')
  public inboundChannel: string;
}
