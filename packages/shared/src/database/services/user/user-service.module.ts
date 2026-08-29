import { Module } from '@nestjs/common';
import { getDataSourceToken, getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { DataSources } from '@shared/database/data-source';
import { UserEntity } from '@shared/database/models/user';
import { DataSource } from 'typeorm';
import { UserService } from './user.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity], DataSources.Main)],
  providers: [
    {
      provide: getRepositoryToken(UserEntity),
      inject: [getDataSourceToken(DataSources.Main)],
      useFactory(ds: DataSource) {
        return ds.getRepository(UserEntity);
      },
    },
    UserService,
  ],
  exports: [UserService],
})
export class UserServiceModule {}
