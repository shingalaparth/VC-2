import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { SessionEntity } from '@shared/database/models/session';
import { SessionService } from '@shared/database/services/session/session.service';
import { DataSource } from 'typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([SessionEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(SessionEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(SessionEntity);
      },
    },
    SessionService,
  ],
  exports: [SessionService],
})
export class SessionServiceModule {}
