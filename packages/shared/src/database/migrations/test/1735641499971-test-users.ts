import { UserEntity, UserRole } from '@shared/index';
import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TestUsers1735641499971 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const userRepository = queryRunner.manager.getRepository(UserEntity);
    // MY_NEW_BRAND: These are isolated test fixtures, not bootstrap/default accounts; seller domains were removed.

    await Promise.all([
      userRepository.save(
        new UserEntity({
          email: 'test-static-id-user@MY_DOMAIN',
          password: 'test-password',
          firstName: 'test static-id user',
          lastName: 'tu static id',
          role: UserRole.USER,
          isEmailVerified: false,
          id: 'static-id',
        })
      ),

      userRepository.save(
        new UserEntity({
          email: 'test-user@MY_DOMAIN',
          password: 'test-password',
          firstName: 'test user',
          lastName: 'tu #1',
          role: UserRole.USER,
          isEmailVerified: false,
        })
      ),

      userRepository.save(
        new UserEntity({
          email: 'test-user+1@MY_DOMAIN',
          password: 'test-password',
          firstName: 'test user 1',
          lastName: 'tu #2',
          role: UserRole.USER,
          isEmailVerified: false,
        })
      ),
    ]);
  }

  public async down(): Promise<void> {}
}
