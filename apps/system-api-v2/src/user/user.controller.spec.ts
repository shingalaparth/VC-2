import { TestingModule } from '@nestjs/testing';
import { UserRole } from '@repo/shared';
import { createTestModule } from 'test/helpers/create-test-module';
import { UserController } from './user.controller';

describe('UserController', () => {
  let controller: UserController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<UserController>(UserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('update user', () => {
    it('should update first name of given user', async () => {
      const user = await controller.getById('static-id');

      const { isUpdated, firstName } = await controller.update(user.id, {
        firstName: 'updated first name',
      });

      expect(isUpdated).toBe(true);
      expect(firstName).toBe('updated first name');
    });
  });

  describe('get user by id', () => {
    it('should get user with given id', async () => {
      const { email } = await controller.getById('static-id');

      // MY_NEW_BRAND: Test fixture domain now uses the requested placeholder.
      expect(email).toBe('test-static-id-user@MY_DOMAIN');
      // expect(password).toBeUndefined();
    });
  });

  describe('get all users', () => {
    it('should get an array of users', async () => {
      const users = await controller.getAll({});

      expect(users?.length).toBeGreaterThan(0);
      users.forEach((user) => {
        expect(user.email).toBeDefined();
        expect(user.id).toBeDefined();
        // expect(user.password).toBeUndefined();
      });
    });

    it('should get an array of users with specific roles', async () => {
      const users = await controller.getAll({ role: UserRole.ADMIN });

      expect(users?.length).toBeGreaterThan(0);
      users.forEach((user) => {
        expect(user.email).toBeDefined();
        expect(user.id).toBeDefined();
        // expect(user.password).toBeUndefined();
      });
    });
  });
});
