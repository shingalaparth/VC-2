import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { DidEntity } from '@shared/database/models/did';
import { AgentServiceModule } from '@shared/database/services/agent';
import { CallServiceModule } from '@shared/database/services/call';
import { DidService } from '@shared/database/services/did/did.service';
import { LlmServiceModule } from '@shared/database/services/llm';
import { SttServiceModule } from '@shared/database/services/stt';
import { TtsServiceModule } from '@shared/database/services/tts';
import { DataSource } from 'typeorm';

@Module({
  imports: [
    TypeOrmModule.forFeature([DidEntity], DataSources.Main),
    AgentServiceModule,
    SttServiceModule,
    TtsServiceModule,
    LlmServiceModule,
    CallServiceModule,
  ],
  providers: [
    {
      provide: getRepositoryToken(DidEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(DidEntity);
      },
    },
    DidService,
  ],
  exports: [DidService],
})
export class DidServiceModule {}
