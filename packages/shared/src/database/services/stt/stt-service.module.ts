import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { SttEntity } from '@shared/database/models/stt/stt.entity';
import { DataSource } from 'typeorm';
import { SttService } from './stt.service';

@Module({
  imports: [TypeOrmModule.forFeature([SttEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(SttEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(SttEntity);
      },
    },
    SttService,
  ],
  exports: [SttService],
})
export class SttServiceModule {}
