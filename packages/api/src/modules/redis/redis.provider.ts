import { RedisClient } from '@api/clients/redis-client.class';
import { ConfigProvider } from '@api/modules/config/config.provider';
import {
  RedisProviderGetParams,
  RedisProviderSetParams,
} from '@api/modules/redis/types/redis.types';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

@Injectable()
export class RedisProvider extends RedisClient implements OnModuleInit, OnModuleDestroy {
  public constructor(private readonly configProvider: ConfigProvider) {
    super();
  }

  async onModuleDestroy() {
    await super.disconnect();
  }

  async onModuleInit() {
    await super.connect(this.configProvider.redis);
  }

  public async set({ key, value, ttl }: RedisProviderSetParams) {
    const uniqueKey = this.generateUniqueKey(key);

    if (ttl !== undefined) {
      await this.client.set(uniqueKey, value, 'EX', ttl);
    } else {
      await this.client.set(uniqueKey, value);
    }
  }

  public async get({ key }: RedisProviderGetParams): Promise<string | number | Buffer | undefined> {
    const uniqueKey = this.generateUniqueKey(key);
    const value = await this.client.get(uniqueKey);

    if (!value) {
      return undefined;
    }

    if (!isNaN(Number(value))) {
      return +value;
    }

    if (Buffer.isBuffer(value)) {
      return Buffer.from(value);
    }

    return value;
  }

  protected generateUniqueKey(key: string) {
    return `app:${key}`; // rp stands for RedisProvider
    // return `rp_${this.configProvider.env}_${key}`; // rp stands for RedisProvider
  }
}
