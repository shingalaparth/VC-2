import { DataSources, dbCleanRunner } from '@repo/shared';
import { envLoader } from './env-loader';

module.exports = async function () {
  console.info('Global Teardown...');

  const config = envLoader('.env.test');

  await dbCleanRunner({
    name: DataSources.Main,
    type: config.DB_TYPE,
    host: config.DB_HOST,
    port: +config.DB_PORT,
    database: config.DB_NAME,
    username: config.DB_USERNAME,
    password: config.DB_PASSWORD,
  });
};
