/* eslint-disable turbo/no-undeclared-env-vars */

import { ObjectId } from 'mongodb';
import {
  BaseEntity,
  BeforeInsert,
  BeforeRemove,
  BeforeUpdate,
  Column,
  Index,
  ObjectIdColumn,
  PrimaryGeneratedColumn,
  VersionColumn,
} from 'typeorm';
import { v4 as uuidV4 } from 'uuid';
import { z } from 'zod';

export const BaseSchema = z.object({
  _id: z.string().optional(), // id field for MongoDB - ObjectID() - should be ignored in all CRUD operations
  id: z.string(), // id field for the entity - uuidV4()
  createdAt: z.number(),
  updatedAt: z.number(),
  deletedAt: z.number(),
  vc: z.number(),
});

export type BaseSchemaType = z.infer<typeof BaseSchema>;

export abstract class BaseModel<T> extends BaseEntity implements Required<BaseSchemaType> {
  private static counter = 100;

  public constructor(initialValue?: T) {
    super();

    if (!process.env.DB_TYPE) {
      throw new Error('Environment variable DB_TYPE is not defined');
    }

    if (initialValue) {
      for (const key in initialValue) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        this[key as any] = initialValue[key];
      }
    }
  }

  @ObjectIdColumn()
  public _id: string;

  @PrimaryGeneratedColumn('uuid')
  @Index('id_', { unique: true })
  public id: string;

  @Column('number')
  @Index('createdAt_')
  public createdAt: number;

  @Column('number')
  @Index('updatedAt_')
  public updatedAt: number;

  @Column('number')
  public deletedAt: number;

  @VersionColumn()
  public vc: number;

  @BeforeInsert()
  protected async beforeInsert() {
    this.id = process.env.NODE_ENV === 'test' && this.id ? this.id : this.generateUniqueUuidV4();

    if (process.env.DB_TYPE !== 'mongodb') {
      this._id = new ObjectId().toString();
    }

    this.vc = 1;
    this.createdAt = new Date().getTime();

    return this;
  }

  @BeforeUpdate()
  protected async beforeUpdate() {
    if (this.vc >= 1) {
      this.vc += 1;
    } else {
      this.vc = 1;
    }

    this.updatedAt = new Date().getTime();

    return this;
  }

  @BeforeRemove()
  protected async beforeRemove() {
    this.deletedAt = new Date().getTime();

    return this;
  }

  private generateUniqueUuidV4() {
    const uuid = uuidV4();
    const increment = Number(BaseModel.counter + 1).toString(16);
    const seed = Number(Math.floor(Math.random() * 10_000_000)).toString(16);
    const timestamp = Number(new Date().getTime()).toString(16);

    if (BaseModel.counter > 1_000_000) {
      BaseModel.counter = 100;
    }

    BaseModel.counter++;

    return `${uuid}-${seed}-${increment}-${timestamp}`;
  }
}
