import { DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseEntities, DataSources, runMigrations } from '@repo/shared';
import { ConfigsModule } from 'src/config/config.module';
import { ConfigService } from 'src/config/config.service';
import { DataSource, DataSourceOptions } from 'typeorm';

/**
 * Sets up the database connection. Both the API app and the campaign worker import this (via
 * `forRoot`), so they talk to the same MongoDB with the same settings.
 *
 * Only the app that **owns the schema** changes the database structure (runs migrations / lets
 * TypeORM sync). The API imports `DatabaseModule.forRoot(true)`; the worker imports `forRoot(false)`,
 * so it reads and writes data but skips those changes — that way two apps never try to change the
 * structure at the same time on startup. Which app owns the schema is set by the entry point that
 * imports this module, not by an env var.
 */
@Module({})
export class DatabaseModule {
  static forRoot(ownsSchema: boolean): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRootAsync({
          name: DataSources.Main,
          imports: [ConfigsModule],
          inject: [ConfigService],
          dataSourceFactory: async (
            dataSourceOptions: DataSourceOptions & { runMigrations?: boolean }
          ) => {
            console.info(`Connecting to ${dataSourceOptions.type} database ...`);

            if (dataSourceOptions.runMigrations) {
              await runMigrations();
            }

            const ds = new DataSource(dataSourceOptions);
            await ds.initialize();

            console.info(`Connected to ${dataSourceOptions.type} database successfully`);

            return ds;
          },
          useFactory: (configService: ConfigService) => {
            const {
              url,
              username,
              password,
              ssl,
              replicaSet,
              retryWrites,
              appName,
              type,
              runMigrations,
              host,
              port,
              name,
            } = configService.database.main;

            // If a Mongo connection URL is set, use it instead of host/port/username/password.
            if (url) {
              return {
                name: DataSources.Main,
                type: type,
                url: url,
                database: name,
                runMigrations: ownsSchema && runMigrations,
                entities: databaseEntities,
                synchronize: ownsSchema,
              } as DataSourceOptions;
            }

            const specialOptions: Record<string, number | string | boolean> = {
              ssl,
              retryWrites,
            };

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

            return {
              name: DataSources.Main,
              type: type,
              runMigrations: ownsSchema && runMigrations,
              host: host,
              port: port,
              database: name,
              ...specialOptions,
              entities: databaseEntities,
              synchronize: ownsSchema,
            } as DataSourceOptions;
          },
        }),
      ],
    };
  }
}
