import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { LogEntity } from '@shared/database/models/log';
import { DataSource } from 'typeorm';
import { LogService } from './log.service';

@Module({
  imports: [TypeOrmModule.forFeature([LogEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(LogEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(LogEntity);
      },
    },
    LogService,
  ],
  exports: [LogService],
})
export class LogServiceModule {}
