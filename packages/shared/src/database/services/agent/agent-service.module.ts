import { Module, forwardRef } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { AgentEntity } from '@shared/database/models/agent';
import { AgentFuncServiceModule } from '@shared/database/services/agent-func';
import { FuncServiceModule } from '@shared/database/services/func';
import { DataSource } from 'typeorm';
import { AgentService } from './agent.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([AgentEntity], DataSources.Main),
    forwardRef(() => AgentFuncServiceModule),
    FuncServiceModule,
  ],
  providers: [
    {
      provide: getRepositoryToken(AgentEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(AgentEntity);
      },
    },
    AgentService,
  ],
  exports: [AgentService],
})
export class AgentServiceModule {}
