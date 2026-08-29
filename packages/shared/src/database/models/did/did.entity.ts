import { BaseModel } from '@shared/database/models/base.schema';
import { DidSchemaType } from '@shared/database/models/did/did.schema';
import { DidType } from '@shared/enums';
import { Column, Entity } from 'typeorm';

@Entity('dids')
export class DidEntity extends BaseModel<Partial<DidSchemaType>> implements DidSchemaType {
  @Column('string')
  public audioSocket: string;

  @Column('string')
  public didNumber: string;

  @Column({
    type: 'enum',
    enum: DidType,
    default: DidType.INBOUND,
  })
  public didType: DidType;
}
