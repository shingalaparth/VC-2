import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { CallEntity } from '@shared/database/models/call';
import { DataSource } from 'typeorm';
import { CallService } from './call.service';

@Module({
  imports: [TypeOrmModule.forFeature([CallEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(CallEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(CallEntity);
      },
    },
    CallService,
  ],
  exports: [CallService],
})
export class CallServiceModule {}
