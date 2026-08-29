import { DataSources } from '@repo/shared';
import { DataSource, DataSourceOptions } from 'typeorm';

export const TestDbConnectionImportOption = ({ entities = [] }) => ({
  name: DataSources.Main,
  dataSourceFactory: async (dataSourceOptions: DataSourceOptions) => {
    const ds = new DataSource(dataSourceOptions);

    await ds.initialize();

    return ds;
  },
  useFactory: () => {
    const options: DataSourceOptions = {
      name: DataSources.Main,
      type: process.env.DB_TYPE,
      host: process.env.DB_HOST,
      port: +process.env.DB_PORT,
      database: process.env.DB_NAME,
      entities,
      synchronize: true,
      ...(process.env.DB_USERNAME && process.env.DB_PASSWORD
        ? { username: process.env.DB_USERNAME, password: process.env.DB_PASSWORD }
        : {}),
    } as DataSourceOptions;

    return options;
  },
});
