import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { CampaignEntity } from '@shared/database/models/campaign';
import { DataSource } from 'typeorm';
import { CampaignService } from './campaign.service';

@Module({
  imports: [TypeOrmModule.forFeature([CampaignEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(CampaignEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(CampaignEntity);
      },
    },
    CampaignService,
  ],
  exports: [CampaignService],
})
export class CampaignServiceModule {}
