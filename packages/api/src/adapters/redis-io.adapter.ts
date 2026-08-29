import { RedisClient } from '@api/clients/redis-client.class';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import type { RedisOptions } from 'ioredis';
import type { Server, ServerOptions } from 'socket.io';

export class RedisIoAdapter extends IoAdapter {
  private adapterConstructor: ReturnType<typeof createAdapter>;

  public async connectToRedis(options: RedisOptions): Promise<void> {
    const pubClient = new RedisClient({ name: 'PubClient' });

    await pubClient.connect(options);

    const subClient = pubClient.duplicate({ name: 'SubClient' });

    await subClient.connect(options);

    this.adapterConstructor = createAdapter(pubClient.getClient(), subClient.getClient());
  }

  createIOServer(port: number, options?: ServerOptions): Server {
    const server = super.createIOServer(port, options) as Server;

    server.adapter(this.adapterConstructor);

    return server;
  }
}
