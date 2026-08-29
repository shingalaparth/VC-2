import { UserEntity } from '@shared/database/models/user';
import { UserRole } from '@shared/enums';
import { type MigrationInterface, type QueryRunner } from 'typeorm';

export class Initial1735566989838 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const userRepository = queryRunner.manager.getRepository(UserEntity);
    // MY_NEW_BRAND: The former fixed seller administrator accounts were removed; supply one fresh owner account at bootstrap.
    const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim();
    const password = process.env.BOOTSTRAP_ADMIN_PASSWORD?.trim();
    if (!email || !password) {
      throw new Error(
        'BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD are required for a new database'
      );
    }

    await userRepository.save(
      new UserEntity({
        email,
        password,
        firstName: 'Administrator',
        lastName: '',
        role: UserRole.SUPER_ADMIN,
        isEmailVerified: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const userRepository = queryRunner.manager.getRepository(UserEntity);

    // MY_NEW_BRAND: Roll back only the environment-defined bootstrap account, never a fixed seller address.
    const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim();
    if (email) await userRepository.delete({ email });
  }
}
