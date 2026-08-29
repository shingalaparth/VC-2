import { BaseModel } from '@shared/database/models/base.schema';
import { FuncSchemaType } from '@shared/database/models/func/func.schema';
import { FuncType } from '@shared/enums';
import { Column, Entity } from 'typeorm';

@Entity('funcs')
export class FuncEntity extends BaseModel<Partial<FuncSchemaType>> implements FuncSchemaType {
  @Column('string')
  public name: string;

  @Column('string')
  public slug: string;

  @Column('string')
  public description: string;

  @Column('boolean')
  public mapping: boolean;

  @Column('json')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public apiConfig: any;

  @Column('json')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public parameter: any;

  @Column({
    enum: FuncType,
    default: FuncType.API,
    type: 'enum',
  })
  public type: FuncType;
}
