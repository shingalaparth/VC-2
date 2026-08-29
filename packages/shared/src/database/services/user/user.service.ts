import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AdminCreateUserSchemaType, UserEntity } from '@shared/database/models/user';
import { BaseService } from '@shared/database/services/base.service';
import { UserRole } from '@shared/enums';
import { Repository } from 'typeorm';

@Injectable()
export class UserService extends BaseService<UserEntity> {
  public constructor(
    @Inject(getRepositoryToken(UserEntity))
    repository: Repository<UserEntity>
  ) {
    super(repository);
  }

  public findByEmail(email: string) {
    return this.repository.findOne({
      where: {
        email,
      },
    });
  }

  public getAllOfRole(role: UserRole) {
    return this.repository.find({
      where: {
        role,
      },
    });
  }

  public async createByAdmin(payload: AdminCreateUserSchemaType) {
    const existingUser = await this.findByEmail(payload.email);

    if (existingUser) {
      throw new BadRequestException('A user with this email already exists');
    }

    return this.create({
      firstName: payload.firstName,
      lastName: payload.lastName ?? '',
      email: payload.email,
      password: payload.password,
      role: payload.role,
      avatar: payload.avatar ?? '',
      permissions: payload.permissions ?? [],
      isEmailVerified: true,
      emailVerificationToken: '',
    });
  }

  protected newInstance(data: Partial<UserEntity>): UserEntity {
    return new UserEntity(data);
  }
}
