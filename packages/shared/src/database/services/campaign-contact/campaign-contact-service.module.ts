import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { CampaignContactEntity } from '@shared/database/models/campaign-contact';
import { DataSource } from 'typeorm';
import { CampaignContactService } from './campaign-contact.service';

@Module({
  imports: [TypeOrmModule.forFeature([CampaignContactEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(CampaignContactEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(CampaignContactEntity);
      },
    },
    CampaignContactService,
  ],
  exports: [CampaignContactService],
})
export class CampaignContactServiceModule {}
