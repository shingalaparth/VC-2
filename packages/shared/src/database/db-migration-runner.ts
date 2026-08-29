/* eslint-disable turbo/no-undeclared-env-vars,no-console */
import { DataSources } from '@shared/database/data-source';
import { databaseEntities } from '@shared/database/db-entity-loader';
import type { DbOperationConfig } from '@shared/types';
import { join } from 'path';
import type { DataSourceOptions } from 'typeorm';
import { DataSource } from 'typeorm';

export async function runMigrations(migration?: DbOperationConfig) {
  const {
    name = DataSources.Main,
    url = process.env.DB_URL,
    type = process.env.DB_TYPE,
    database = process.env.DB_NAME,
    host = process.env.DB_HOST,
    port = +(process.env.DB_PORT || 0),
    username = process.env.DB_USERNAME,
    password = process.env.DB_PASSWORD,
    ssl = [true, 'true'].includes(process.env.DB_SSL || 'false') || false,
    replicaSet = process.env.DB_REPLICA_SET,
    retryWrites = [true, 'true'].includes(process.env.DB_RETRY_WRITES || 'false') || false,
    appName = process.env.DB_APP_NAME,
  } = migration || {};
  const migrationDirs = [join(__dirname, './migrations/*.js')];

  if (process.env.NODE_ENV === 'test') {
    migrationDirs.push(join(__dirname, './migrations/test/*.js'));
  }

  const baseOptions = {
    name,
    type,
    database,
    entities: databaseEntities,
    synchronize: true,
    migrations: migrationDirs,
    cli: {
      migrationsDir: 'src/database/migrations',
    },
  };
  // A full connection string (e.g. a MongoDB Atlas mongodb+srv URL) takes precedence: the driver
  // reads host(s), credentials, TLS and retryWrites straight from the URL, so we pass nothing else.
  let options: DataSourceOptions;

  if (url) {
    options = { ...baseOptions, url } as DataSourceOptions;
  } else {
    const specialOptions: Record<string, number | string | boolean> = { ssl, retryWrites };

    if (username && password) {
      specialOptions.username = username;
      specialOptions.password = password;
    }

    if (replicaSet) {
      specialOptions.replicaSet = replicaSet;
    }

    if (appName) {
      specialOptions.appName = appName;
    }

    options = { ...baseOptions, host, port, ...specialOptions } as DataSourceOptions;
  }

  const ds = new DataSource(options);

  await ds.initialize();

  console.info('Running migrations...', database);

  const migrations = await ds.runMigrations({ transaction: 'all' });

  migrations.forEach((mig) => {
    console.info(`Migration ${mig.name} has been applied successfully`);
  });

  if (!migrations?.length) {
    console.warn('No migrations were applied');
  }

  await ds.destroy();

  console.info('Migration finished successfully', database);
}
