import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { CallInfoEntity } from '@shared/database/models/call-info';
import { DataSource } from 'typeorm';
import { CallInfoService } from './call-info.service';

@Module({
  imports: [TypeOrmModule.forFeature([CallInfoEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(CallInfoEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(CallInfoEntity);
      },
    },
    CallInfoService,
  ],
  exports: [CallInfoService],
})
export class CallInfoServiceModule {}
