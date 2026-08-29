import { HttpStatus } from '@nestjs/common';
import { BaseModel } from '@shared/database/models/base.schema';
import { LogSchemaType } from '@shared/database/models/log/log.schema';
import { HttpMethod } from '@shared/enums/http-method.enum';
import { Column, Entity } from 'typeorm';

@Entity('logs')
export class LogEntity extends BaseModel<Partial<LogSchemaType>> implements LogSchemaType {
  @Column({
    enum: HttpMethod,
    default: HttpMethod.POST,
    type: 'enum',
  })
  public method: HttpMethod;

  @Column('string')
  public endpoint: string;

  @Column('json')
  public payload: unknown;

  @Column('json')
  public response: unknown;

  @Column({
    enum: HttpStatus,
    default: HttpStatus.OK,
    type: 'enum',
  })
  public status: HttpStatus;
}
