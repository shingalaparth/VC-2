import { ClassSerializerInterceptor, VersioningType } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { ConfigProvider } from '@repo/api';
import { GlobalApiResponseInterceptor, GlobalExceptionFilter } from '@repo/shared';
import { AppModule } from './app.module';

import 'dotenv/config';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());
  const configService = app.get(ConfigProvider);

  app.enableCors();
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI });
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.useGlobalInterceptors(new GlobalApiResponseInterceptor());
  app.useGlobalFilters(new GlobalExceptionFilter());

  await app.listen(
    configService.jobScheduler.port,
    configService.jobScheduler.hostname,
    (error: Error | null, address: string) => {
      if (error) {
        console.error(error);
        process.exit(1);
      }

      console.log(`${configService.jobScheduler.name} Server is running on ${address}`);
    }
  );
}

bootstrap();
