import { BaseModel } from '@shared/database/models/base.schema';
import { CallInfoSchemaType } from '@shared/database/models/call-info/call-info.schema';
import { Column, Entity } from 'typeorm';

@Entity('call-infos')
export class CallInfoEntity
  extends BaseModel<Partial<CallInfoSchemaType>>
  implements CallInfoSchemaType
{
  @Column('string')
  public callId: string;

  @Column('json')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public data: any;
}
