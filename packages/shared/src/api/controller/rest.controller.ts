import type { BaseService } from '@shared/database/services/base.service';
import type { FindOptionsWhere, ObjectLiteral } from 'typeorm';

export abstract class RestController<S extends ObjectLiteral = ObjectLiteral> {
  public constructor(private readonly service: BaseService<S>) {}

  protected getService<T extends BaseService<S>>() {
    return this.service as T;
  }

  protected createModel(payload: Partial<S>) {
    return this.service.create(payload);
  }

  protected getModelById(id: string) {
    return this.service.findById(id);
  }

  protected getAllModels() {
    // TODO: need to support query
    return this.service.findAll({});
  }

  protected getAllModelsInPagination() {
    // TODO: need to support both query and pagination params like skip and offset
    return this.service.findAllAndCount({});
  }

  protected updateModel(id: string, payload: Partial<S>) {
    return this.service.update({ id } as unknown as FindOptionsWhere<S>, payload);
  }

  protected removeModelById(id: string) {
    return this.service.removeById(id);
  }
}
