import { Module, forwardRef } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { AgentFuncEntity } from '@shared/database/models/agent-func';
import { DataSource } from 'typeorm';
import { AgentFuncService } from './agent-func.service';
import { AgentServiceModule } from '@shared/database/services/agent';
import { FuncServiceModule } from '@shared/database/services/func';

@Module({
  imports: [
    TypeOrmModule.forFeature([AgentFuncEntity], DataSources.Main),
    forwardRef(() => AgentServiceModule),
    forwardRef(() => FuncServiceModule),
  ],
  providers: [
    {
      provide: getRepositoryToken(AgentFuncEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(AgentFuncEntity);
      },
    },
    AgentFuncService,
  ],
  exports: [AgentFuncService],
})
export class AgentFuncServiceModule {}
