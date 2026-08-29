import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { TerminusModule } from '@nestjs/terminus';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigProvider } from '@repo/api';
import { AccessGuard, databaseEntities, DataSources } from '@repo/shared';
import { ZodValidationPipe } from 'nestjs-zod';
import { SchedulerModule } from 'src/scheduler/scheduler.module';
import { DataSource, DataSourceOptions } from 'typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JobModule } from './job/job.module';

@Module({
  imports: [
    ConfigModule,
    TypeOrmModule.forRootAsync({
      name: DataSources.Main,
      inject: [ConfigProvider],
      dataSourceFactory: async (dataSourceOptions: DataSourceOptions) => {
        console.info(`Connecting to ${dataSourceOptions.type} database...`);
        console.log(`dataSourceOptions: ${JSON.stringify(dataSourceOptions, null, 2)}`);
        const ds = new DataSource(dataSourceOptions);
        await ds.initialize();
        console.info(`Connected to ${dataSourceOptions.type} database successfully.`);
        return ds;
      },
      useFactory: (configService: ConfigProvider) => {
        const {
          username,
          password,
          ssl,
          replicaSet,
          retryWrites,
          appName,
          type,
          host,
          port,
          name,
        } = configService.database.main;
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
          runMigrations: false,
          host: host,
          port: port,
          database: name,
          ...specialOptions,
          entities: databaseEntities.filter((entity) => {
            return entity.name === 'JobEntity';
          }),
          synchronize: true,
        } as DataSourceOptions;
      },
    }),
    HttpModule,
    TerminusModule,
    JobModule,
    SchedulerModule,
  ],
  controllers: [AppController],
  providers: [
    JwtService,
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_GUARD,
      useClass: AccessGuard,
    },
    AppService,
  ],
})
export class AppModule {}
