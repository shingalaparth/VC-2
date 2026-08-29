import 'dotenv/config';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { RedisModule } from '@repo/api';
import { CampaignConsumer } from 'src/campaign/campaign-consumer';
import { CampaignModule } from 'src/campaign/campaign.module';
import { ConfigsModule } from 'src/config/config.module';
import { ConfigService } from 'src/config/config.service';
import { DatabaseModule } from 'src/database/database.module';

/**
 * Module for the campaign worker process. Wires up the BullMQ consumer (CampaignConsumer) that does
 * the dialing — the `fill` jobs added when a call ends, plus the repeatable `backstop` — separate
 * from the API app. The API only adds jobs; this worker is the one that reads them and dials.
 * CampaignModule brings in CampaignService, CampaignQueueProducer, and everything needed to dial
 * (CallModule, RedisModule, contact/agent/did services). `DatabaseModule.forRoot(false)` connects to
 * the same DB but never migrates or syncs — only the API owns the schema.
 */
@Module({
  imports: [ConfigsModule, DatabaseModule.forRoot(false), CampaignModule, RedisModule],
  providers: [CampaignConsumer],
})
class CampaignWorkerModule {}

/**
 * Campaign worker entry point. Runs CampaignWorkerModule as a headless Nest context — no HTTP
 * server, no port, so nothing clashes with the API (which has its own entry, main.ts). The consumer
 * starts in onModuleInit; its Redis connection keeps the process alive, and enableShutdownHooks
 * closes it cleanly (onModuleDestroy) on SIGTERM. Future workers should each get their own entry
 * file next to this one.
 */
async function bootstrap() {
  const app = await NestFactory.createApplicationContext(CampaignWorkerModule);
  app.enableShutdownHooks();

  const configService = app.get(ConfigService);
  console.log(`${configService.app.name} Campaign worker is running (no HTTP server)`);
}

bootstrap();
