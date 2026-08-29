import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule, getRepositoryToken, getDataSourceToken } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { FuncEntity } from '@shared/database/models/func';
import { AgentFuncServiceModule } from '@shared/database/services/agent-func';
import { DataSource } from 'typeorm';
import { FuncService } from './func.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([FuncEntity], DataSources.Main),
    forwardRef(() => AgentFuncServiceModule),
  ],
  providers: [
    {
      provide: getRepositoryToken(FuncEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(FuncEntity);
      },
    },
    FuncService,
  ],
  exports: [FuncService],
})
export class FuncServiceModule {}
