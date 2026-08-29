import type {
  FindManyOptions,
  FindOperator,
  FindOptionsWhere,
  ObjectLiteral,
  Repository,
} from 'typeorm';
import { In, LessThan, LessThanOrEqual, MoreThan, MoreThanOrEqual } from 'typeorm';

// TODO: we can use this point to get type of db =>
// const isMongoDB = this.repository.metadata.connection.options.type === 'mongodb';

export abstract class BaseService<T extends ObjectLiteral> {
  protected abstract newInstance(data: Partial<T>): T;
  protected isMongoDB: boolean;

  public constructor(protected readonly repository: Repository<T>) {
    this.isMongoDB = this.repository.metadata.connection.options.type === 'mongodb';
  }

  public create(data: Partial<T>) {
    const entity = this.newInstance(data);

    return this.repository.save(entity);
  }

  public findOne(query: FindManyOptions<T>) {
    return this.repository.findOne(query);
  }

  public findById(id: string) {
    return this.repository.findOne({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      where: { id } as any,
    });
  }

  public findAll(query: FindManyOptions<T>) {
    return this.repository.find(query);
  }

  public findAllAndCount(query: FindManyOptions<T>) {
    return this.repository.findAndCount(query);
  }

  public count(query: FindManyOptions<T>) {
    return this.repository.count(query);
  }

  public async update(
    query: FindOptionsWhere<T>,
    update: Partial<T>
  ): Promise<{ isUpdated: boolean; updatedModel?: T }> {
    const updateResult = await this.repository.update(query, update);
    const isUpdated = +(updateResult?.affected || 0) > 0;
    let updatedModel: undefined | T = undefined;

    if (isUpdated) {
      updatedModel = (await this.repository.findOne({ where: query })) as T;
    }

    return { isUpdated, updatedModel };
  }

  public async updateById(
    id: string,
    update: Partial<T>
  ): Promise<{ isUpdated: boolean; updatedModel?: T }> {
    const query: FindOptionsWhere<T> = { id } as unknown as FindOptionsWhere<T>;
    const result = await this.update(query, update);

    return result;
  }

  public async removeById(id: string) {
    const result = await this.repository.delete({ id } as unknown as FindOptionsWhere<T>);

    return { isDeleted: +(result.affected || 0) > 0 };
  }

  // Helper methods for functions with no support for MongoDB
  protected handleInOperation<T = string>(values: T[]): FindOperator<T> {
    if (this.isMongoDB) {
      return { $in: values } as unknown as FindOperator<T>;
    } else {
      return In(values);
    }
  }

  protected handleLessThanOperation<T = string>(values: T): FindOperator<T> {
    if (this.isMongoDB) {
      return { $lt: values } as unknown as FindOperator<T>;
    } else {
      return LessThan(values);
    }
  }

  protected handleLessThanOrEqualOperation<T = string>(values: T): FindOperator<T> {
    if (this.isMongoDB) {
      return { $lte: values } as unknown as FindOperator<T>;
    } else {
      return LessThanOrEqual(values);
    }
  }

  protected handleGreaterThanOperation<T = string>(values: T): FindOperator<T> {
    if (this.isMongoDB) {
      return { $gt: values } as unknown as FindOperator<T>;
    } else {
      return MoreThan(values);
    }
  }

  protected handleGreaterThanOrEqualOperation<T = string>(values: T): FindOperator<T> {
    if (this.isMongoDB) {
      return { $gte: values } as unknown as FindOperator<T>;
    } else {
      return MoreThanOrEqual(values);
    }
  }
}
