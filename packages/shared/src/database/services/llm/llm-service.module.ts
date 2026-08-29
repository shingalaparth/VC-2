import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { LlmEntity } from '@shared/database/models/llm';
import { DataSource } from 'typeorm';
import { LlmService } from './llm.service';

@Module({
  imports: [TypeOrmModule.forFeature([LlmEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(LlmEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(LlmEntity);
      },
    },
    LlmService,
  ],
  exports: [LlmService],
})
export class LlmServiceModule {}
