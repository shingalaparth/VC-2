import { BadRequestException } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import {
  NotVerifiedUserException,
  UserNotFoundException,
  UserRole,
  UserWrongCredentialsException,
} from '@repo/shared';
import { createTestModule } from 'test/helpers/create-test-module';
import { AuthController } from './auth.controller';

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const module: TestingModule = await createTestModule();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('sign in with email', () => {
    it('should be failed when user does not exist', async () => {
      try {
        await controller.signInWithEmail({
          username: 'wrong_user@nouser.nouser',
          password: '12345@67890',
        });
      } catch (reason) {
        expect(reason).toBeInstanceOf(UserNotFoundException);
      }
    });

    it('should fail when user exists but password is wrong', async () => {
      try {
        await controller.signInWithEmail({
          username: 'admin@MY_DOMAIN',
          password: 'admin$123',
        });
      } catch (reason) {
        expect(reason).toBeInstanceOf(UserWrongCredentialsException);
      }
    });

    it('should fail when user user is not verified', async () => {
      try {
        await controller.signInWithEmail({
          username: 'test-user@MY_DOMAIN',
          password: 'admin@123',
        });
      } catch (reason) {
        expect(reason).toBeInstanceOf(NotVerifiedUserException);
      }
    });

    it('should pass when user exists', async () => {
      const { userId, accessToken, refreshToken, refreshTokenExpiresAt } =
        await controller.signInWithEmail({
          username: 'admin@MY_DOMAIN',
          password: 'admin@123',
        });

      expect(userId).toBeDefined();
      expect(accessToken).toBeDefined();
      expect(refreshToken).toBeDefined();
      expect(refreshTokenExpiresAt).not.toBeNaN();
    });
  });

  describe('sign up with email', () => {
    it('should be failed when email is incorrect', async () => {
      try {
        await controller.signUpWithEmail({
          email: 'wrong-user-name',
          password: '12345@67890',
          firstName: 'John',
          lastName: 'Doe',
          role: UserRole.ADMIN,
        });
      } catch (reason) {
        expect(reason).toBeInstanceOf(BadRequestException);
      }
    });

    it('should be failed when email is duplicate', async () => {
      try {
        await controller.signUpWithEmail({
          email: 'admin@MY_DOMAIN',
          password: 'admin@123',
          firstName: 'Normal',
          lastName: 'Admin',
          role: UserRole.ADMIN,
        });
      } catch (reason) {
        expect(reason.code).toEqual(11000);
      }
    });
  });

  describe('logout user', () => {
    it('should logout user with correct user id and accessToken', async () => {
      const t = await controller.signInWithEmail({
        username: 'admin@MY_DOMAIN',
        password: 'admin@123',
      });
      const r = await controller.logout(t.user, t.accessToken);

      expect(r.sessionStatus).toBe(false);
    });
  });

  describe('refreshAccessToken for authenticated user ', () => {
    it('should update accessToken', async () => {
      const signedUserData = await controller.signInWithEmail({
        username: 'admin@MY_DOMAIN',
        password: 'admin@123',
      });
      const newAccessTokenData = await controller.refreshAccessToken({
        refreshToken: signedUserData.refreshToken,
      });

      expect(newAccessTokenData.accessToken).toBeDefined();
      expect(newAccessTokenData.accessToken).not.toEqual(signedUserData.accessToken);
      expect(newAccessTokenData.refreshTokenExpiresAt).toEqual(
        signedUserData.refreshTokenExpiresAt
      );
    });
  });
});
