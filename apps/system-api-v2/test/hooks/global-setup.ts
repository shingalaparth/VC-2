import { DataSources, dbCleanRunner, runMigrations } from '@repo/shared';
import { envLoader } from './env-loader';

module.exports = async function () {
  console.log('Global Setup...');

  const config = envLoader('.env.test');

  process.env.DB_TYPE = config.DB_TYPE;

  await dbCleanRunner({
    name: DataSources.Main,
    type: config.DB_TYPE,
    host: config.DB_HOST,
    port: +config.DB_PORT,
    database: config.DB_NAME,
    username: config.DB_USERNAME,
    password: config.DB_PASSWORD,
  });
  await runMigrations({
    name: DataSources.Main,
    type: config.DB_TYPE,
    host: config.DB_HOST,
    port: +config.DB_PORT,
    database: config.DB_NAME,
    username: config.DB_USERNAME,
    password: config.DB_PASSWORD,
  });
};
