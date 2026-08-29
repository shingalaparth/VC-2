import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { TtsEntity } from '@shared/database/models/tts';
import { DataSource } from 'typeorm';
import { TtsService } from './tts.service';

@Module({
  imports: [TypeOrmModule.forFeature([TtsEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(TtsEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(TtsEntity);
      },
    },
    TtsService,
  ],
  exports: [TtsService],
})
export class TtsServiceModule {}
