import { BaseModel } from '@shared/database/models/base.schema';
import { SessionSchemaType } from '@shared/database/models/session/session.schema';
import { Column, Entity, Index } from 'typeorm';

@Entity('sessions')
export class SessionEntity
  extends BaseModel<Partial<SessionSchemaType>>
  implements SessionSchemaType
{
  @Column('string')
  public user: string;

  @Column('string')
  public accessToken: string;

  @Column('string')
  @Index('rt_', { unique: true })
  public refreshToken: string;

  @Column('number')
  public refreshTokenExpiresAt: number;

  @Column('boolean', {
    default: true,
  })
  public active: boolean;
}
