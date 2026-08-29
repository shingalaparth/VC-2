import type { RedisClientEntry } from '@api/clients/types/redis-client-entry.type';
import { Logger } from '@repo/core';
import type { RedisOptions } from 'ioredis';
import Redis from 'ioredis';

export class RedisClient {
  protected client: Redis;

  public constructor(private readonly entry: RedisClientEntry = { name: 'Redis' }) {}

  public getClient() {
    return this.client;
  }

  public async connect(options: RedisOptions & { index?: number }): Promise<Redis> {
    const { host = '0.0.0.0', port = 6379, index = 0, username, password } = options;

    try {
      const options: RedisOptions = {
        db: +index,
        keepAlive: 30000,
        ...(password ? { password: password } : {}),
        ...(username ? { username: username } : {}),
        ...(process.env.REDIS_TLS === 'true' ? { tls: {} } : {}),
      };

      this.client = new Redis(port, host, options);

      this.addEventsListener(this.client);
    } catch (error) {
      console.error('unable to connect to redis', error);
    }

    return Promise.resolve(this.client);
  }

  public async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.quit();
    }
  }

  public duplicate(params?: RedisClientEntry): RedisClient {
    const newRedis = new RedisClient(params);
    const duplicateClient = this.client.duplicate();

    newRedis.client = duplicateClient;

    return newRedis;
  }

  private addEventsListener(client: Redis) {
    const { name: prefix } = this.entry;
    const logger = Logger.getInstance();

    client.on('connecting', () =>
      logger.log({ message: 'connecting to redis server', type: 'log', prefix })
    );
    client.on('connect', () =>
      logger.log({ message: 'connected to redis server', type: 'log', prefix })
    );
    client.on('close', () =>
      logger.log({ message: 'redis connection is closed', type: 'log', prefix })
    );
    client.on('error', (e: Error) => logger.log({ message: e.message, type: 'error', prefix }));
  }
}
