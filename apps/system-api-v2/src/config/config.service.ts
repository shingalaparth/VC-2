import { Injectable } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import { EnvironmentType } from 'src/config/types/env.type';
import { ExternalSources } from 'src/config/types/external-sources.type';

// MY_NEW_BRAND: Security-sensitive service credentials are owner-supplied and never have defaults.
const requireEnv = (name: string): string => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required and must not be blank`);
  return value;
};

@Injectable()
export class ConfigService {
  private readonly externalSources: ExternalSources;

  public constructor() {
    const packageJson = JSON.parse(readFileSync(join(__dirname, '../../package.json'), 'utf-8'));

    this.externalSources = {
      appName: packageJson.name,
      appVersion: packageJson.version,
    };
  }

  get env(): EnvironmentType {
    return (process.env.NODE_ENV || 'local') as EnvironmentType;
  }

  get app() {
    return {
      name: process.env.APP_NAME || this.externalSources.appName,
      version: process.env.APP_VERSION || this.externalSources.appVersion,
    };
  }

  get server() {
    const hostname = process.env.SYSTEM_API_APP_HOSTNAME || process.env.APP_HOSTNAME || 'localhost';
    const port = +(process.env.SYSTEM_API_APP_PORT || process.env.APP_PORT || 7022);

    return {
      hostname,
      port,
    };
  }

  get database() {
    return {
      main: {
        type: process.env.DB_TYPE || 'mongodb',
        // database connection URL, if provided, takes precedence over host/port/user/pass
        url: process.env.DB_URL || '',
        runMigrations: [true, 'true'].includes(process.env.DB_RUN_MIGRATIONS),
        host: process.env.DB_HOST || 'localhost',
        port: +(process.env.DB_PORT || 27017),
        name: process.env.DB_NAME || 'main',
        username: process.env.DB_USERNAME || '',
        password: process.env.DB_PASSWORD || '',
        ssl: [true, 'true'].includes(process.env.DB_SSL),
        replicaSet: process.env.DB_REPLICA_SET || '',
        retryWrites: [true, 'true'].includes(process.env.DB_RETRY_WRITES),
        appName: process.env.DB_APP_NAME || '',
      },
    };
  }

  get swagger() {
    return {
      root: process.env.SWAGGER_ROOT || 'docs',
    };
  }

  get livekit() {
    return {
      // MY_NEW_BRAND: LiveKit defaults only to the self-hosted service; owner-generated credentials are required.
      url: process.env.LIVEKIT_URL || 'http://livekit:1124',
      apiKey: requireEnv('LIVEKIT_API_KEY'),
      apiSecret: requireEnv('LIVEKIT_API_SECRET'),
      trunk: process.env.LIVEKIT_SIP_TRUNK || '',
      azureStorageAccount: process.env.AZURE_STORAGE_ACCOUNT || '',
      azureStorageKey: process.env.AZURE_STORAGE_KEY || '',
      azureStorageAuthMode: process.env.AZURE_STORAGE_AUTH_MODE || '',
      azureRecordingsContainer: process.env.AZURE_RECORDINGS_CONTAINER || '',
    };
  }

  get recording() {
    return {
      // MY_NEW_BRAND: Recording defaults to local disk instead of a former cloud account.
      storageDriver: process.env.RECORDING_STORAGE_DRIVER || 'local',
      localDir: process.env.RECORDING_LOCAL_DIR || '/recordings',
      localDeleteEnabled: [true, 'true'].includes(process.env.RECORDING_LOCAL_DELETE_ENABLED),
    };
  }

  get pipecat() {
    // MY_NEW_BRAND: Worker callbacks default only to the standalone Docker service.
    return { baseUrl: process.env.PIPECAT_BASE_URL || 'http://pipecat-workflow:8084' };
  }

  /** Redis connection used to build the BullMQ campaign-dial queue and worker. */
  get redis() {
    return {
      host: process.env.REDIS_HOST ?? 'localhost',
      port: +(process.env.REDIS_PORT ?? 6379),
      username: process.env.REDIS_USERNAME ?? '',
      password: process.env.REDIS_PASSWORD ?? '',
      tls: process.env.REDIS_TLS === 'true',
    };
  }

  get campaign() {
    return {
      /** A contact still dialing past this is treated as a lost callback (also the pipecat call cap). */
      callTimeoutSec: +(process.env.MAX_CALL_DURATION_SECS || 900),
      /** Default live calls per campaign at once (campaign.maxConcurrentCalls overrides it). */
      maxInFlightPerCampaign: +(process.env.CAMPAIGN_MAX_IN_FLIGHT || 5),
      /** Hard limit on live calls across ALL campaigns at once (protects the SIP trunk). */
      maxInFlightGlobal: +(process.env.CAMPAIGN_MAX_IN_FLIGHT_GLOBAL || 50),
      /** How often the backstop runs: clear stuck calls, fix counters, refill, sweep finished. */
      backstopIntervalSec: +(process.env.CAMPAIGN_BACKSTOP_INTERVAL_SECS || 12),
      /** How many fill jobs the worker runs at once (campaigns dialed in parallel). */
      queueConcurrency: +(process.env.CAMPAIGN_QUEUE_CONCURRENCY || 10),
      /** Max dial attempts per contact. Set up but not used yet. */
      maxAttempts: +(process.env.CAMPAIGN_MAX_ATTEMPTS || 1),
    };
  }
}
