import { EnvironmentType } from '@api/modules/config/types/env.type';
import { Injectable } from '@nestjs/common';

// MY_NEW_BRAND: Required secrets no longer fall back to seller-known values; set the named variable at runtime.
const requireEnv = (name: string): string => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required and must not be blank`);
  return value;
};

@Injectable()
export class ConfigProvider {
  get env(): EnvironmentType {
    return (process.env.NODE_ENV ?? 'local') as EnvironmentType;
  }

  get database() {
    return {
      main: {
        type: process.env.DB_TYPE || 'mongodb',
        runMigrations: [true, 'true'].includes(process.env.DB_RUN_MIGRATIONS ?? 'false'),
        host: process.env.DB_HOST || 'localhost',
        port: +(process.env.DB_PORT || 27017),
        name: process.env.DB_NAME || 'main',
        username: process.env.DB_USERNAME || '',
        password: process.env.DB_PASSWORD || '',
        ssl: [true, 'true'].includes(process.env.DB_SSL || ''),
        replicaSet: process.env.DB_REPLICA_SET || '',
        retryWrites: [true, 'true'].includes(process.env.DB_RETRY_WRITES || ''),
        appName: process.env.DB_APP_NAME || '',
      },
    };
  }

  get redis() {
    return {
      host: process.env.REDIS_HOST ?? 'localhost',
      port: +(process.env.REDIS_PORT ?? 6379),
      index: 0,
      username: process.env.REDIS_USERNAME ?? '',
      password: process.env.REDIS_PASSWORD ?? '',
    };
  }

  get swagger() {
    return {
      root: process.env.SWAGGER_ROOT || 'docs',
    };
  }

  get accessPoints() {
    return {
      internal: {
        // MY_NEW_BRAND: Internal defaults resolve only to standalone Docker services; override with the named variables.
        systemApi:
          process.env.SYSTEM_API_INTERNAL_BASE_URL || 'http://system-api-v2:7022',
        openaiServices: process.env.OPENAI_SERVICES_INTERNAL_BASE_URL || 'http://localhost:7023',
        jobScheduler:
          process.env.JOB_SCHEDULER_INTERNAL_BASE_URL ||
          'http://job-scheduler-service:7024',
      },
      external: {
        systemApi: process.env.SYSTEM_API_PUBLIC_BASE_URL || 'http://localhost:7022',
        openaiServices: process.env.OPENAI_SERVICES_PUBLIC_BASE_URL || 'http://localhost:7023',
        jobScheduler: process.env.JOB_SCHEDULER_PUBLIC_BASE_URL || 'http://localhost:7024',
      },
      tokens: {
        // MY_NEW_BRAND: One required runtime token replaces the former hard-coded q123 fallback; set INTERNAL_ACCESS_TOKEN.
        systemApi: requireEnv('INTERNAL_ACCESS_TOKEN'),
        openaiServices: requireEnv('INTERNAL_ACCESS_TOKEN'),
        jobScheduler: requireEnv('INTERNAL_ACCESS_TOKEN'),
      },
    };
  }

  get systemApi() {
    return {
      name: process.env.SYSTEM_API_APP_NAME || 'system-api',
      hostname: process.env.APP_HOSTNAME || '0.0.0.0',
      port: +(process.env.APP_PORT || 7022),
    };
  }

  get openaiServices() {
    return {
      name: process.env.OPENAI_SERVICES_APP_NAME || 'openai-services',
      hostname: process.env.APP_HOSTNAME || '0.0.0.0',
      port: +(process.env.APP_PORT || 7023),
    };
  }

  get jobScheduler() {
    return {
      name: process.env.APP_NAME || 'job-scheduler',
      port: +(process.env.APP_PORT || 7024),
      hostname: process.env.APP_HOSTNAME || '0.0.0.0',
    };
  }

  get e123() {
    const enabled = process.env.E123_ENABLED?.toLowerCase() === 'true';
    return {
      // MY_NEW_BRAND: This third-party integration is disabled unless explicitly enabled and fully configured.
      enabled,
      username: enabled ? requireEnv('E123_USERNAME') : '',
      password: enabled ? requireEnv('E123_PASSWORD') : '',
      adminEndpoint: enabled ? requireEnv('E123_ADMIN_ENDPOINT') : '',
    };
  }
}
