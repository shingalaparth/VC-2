import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  AgentFuncServiceModule,
  AgentServiceModule,
  AuthServiceModule,
  CallInfoServiceModule,
  databaseEntities,
  DataSources,
  DidServiceModule,
  FuncServiceModule,
  LlmServiceModule,
  LogServiceModule,
  SttServiceModule,
  TtsServiceModule,
  UserServiceModule,
} from '@repo/shared';
import { AgentFuncController } from 'src/agent-func/agent-func.controller';
import { AgentController } from 'src/agent/agent.controller';
import { AuthController } from 'src/auth/auth.controller';
import { CallInfoController } from 'src/call-info/call-info.controller';
import { ConfigsModule } from 'src/config/config.module';
import { ConfigService } from 'src/config/config.service';
import { DidController } from 'src/did/did.controller';
import { FuncController } from 'src/func/func.controller';
import { LlmController } from 'src/llm/llm.controller';
import { LogController } from 'src/log/log.controller';
import { SttController } from 'src/stt/stt.controller';
import { TtsController } from 'src/tts/tts.controller';
import { UserController } from 'src/user/user.controller';
import { DataSource, DataSourceOptions } from 'typeorm';

export async function createTestModule() {
  const module: TestingModule = await Test.createTestingModule({
    imports: [
      TypeOrmModule.forRootAsync({
        name: DataSources.Main,
        imports: [ConfigsModule],
        inject: [ConfigService],
        dataSourceFactory: async (dataSourceOptions: DataSourceOptions) => {
          const ds = new DataSource(dataSourceOptions);

          await ds.initialize();

          if ((dataSourceOptions as any).runMigrations) {
            await ds.runMigrations();
          }

          return ds;
        },
        useFactory: (configService: ConfigService) => {
          return {
            name: DataSources.Main,
            type: configService.database.main.type,
            runMigrations: configService.database.main.runMigrations,
            host: configService.database.main.host,
            port: configService.database.main.port,
            database: configService.database.main.name,
            ...(configService.database.main.username && configService.database.main.password
              ? {
                  username: configService.database.main.username,
                  password: configService.database.main.password,
                }
              : {}),
            entities: databaseEntities,
            synchronize: true,
          } as DataSourceOptions;
        },
      }),
      AgentServiceModule,
      AgentFuncServiceModule,
      AuthServiceModule,
      CallInfoServiceModule,
      DidServiceModule,
      FuncServiceModule,
      LlmServiceModule,
      LogServiceModule,
      SttServiceModule,
      TtsServiceModule,
      UserServiceModule,
    ],
    controllers: [
      AgentController,
      AgentFuncController,
      AuthController,
      CallInfoController,
      DidController,
      FuncController,
      LlmController,
      LogController,
      SttController,
      TtsController,
      UserController,
    ],
  }).compile();

  return module;
}
