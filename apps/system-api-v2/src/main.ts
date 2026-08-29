import 'dotenv/config';
import { ClassSerializerInterceptor, VersioningType } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { GlobalApiResponseInterceptor, GlobalExceptionFilter } from '@repo/shared';
import { ConfigService } from 'src/config/config.service';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './logging.interceptor';

/**
 * API entry point: serves the HTTP routes and pipecat callbacks, and owns the DB schema (migrations
 * + sync, via `DatabaseModule.forRoot(true)` in AppModule). Binds the API port (SYSTEM_API_APP_PORT
 * / APP_PORT, default 7022). The campaign worker has its own headless entry — see campaign-worker.ts.
 */
async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());
  // Let OnModuleDestroy run on SIGTERM so the BullMQ queue/Redis close cleanly during rolling deploys.
  app.enableShutdownHooks();
  const configService = app.get(ConfigService);

  // Add a handler for the root route [this fixes error log issue when running the app on aws(maybe because of load-balancer or sth)]
  app.getHttpAdapter().get('/', (req, res) => {
    // res.send({ status: 'Server is running and healthy and ready to serve requests' });
    res.status(204).send(); // No content response
  });
  // Add a handler for favicon.ico to prevent 404 errors
  app.getHttpAdapter().get('/favicon.ico', (req, res) => {
    res.status(204).send(); // No content response
  });

  // MY_NEW_BRAND: Swagger no longer exposes the former product name; APP_BRAND_NAME controls the display title.
  const brandName = process.env.APP_BRAND_NAME?.trim() || 'MY_NEW_BRAND';
  const swaggerConfig = new DocumentBuilder()
    .setTitle(`${brandName}: System API`)
    .setDescription('System low-level APIs')
    .setVersion('1.0')
    .addTag('system')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        in: 'header',
        name: 'Authorization',
        description: 'Enter your Bearer token',
      },
      'bearer'
    )
    .addSecurityRequirements('bearer')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup(configService.swagger.root, app, documentFactory);

  app.enableCors();
  app.setGlobalPrefix('api');
  app.enableVersioning({ type: VersioningType.URI });
  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.useGlobalInterceptors(new GlobalApiResponseInterceptor());
  app.useGlobalFilters(new GlobalExceptionFilter());

  await app.listen(
    configService.server.port,
    configService.server.hostname,
    (error: Error | null, address: string) => {
      if (error) {
        console.error(error);
        process.exit(1);
      }

      console.log(`${configService.app.name} Server is running on ${address}`);
      console.log(
        `${configService.app.name} Swagger Server is running on ${address}/${configService.swagger.root}`
      );
    }
  );
}

bootstrap();
