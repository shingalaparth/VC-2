import { UserRole } from '@shared/enums/user-role.enum';
import { canDeleteAgentOrUser, canManageUsers, isElevatedRole } from './role-permissions';
import { hasUserPermission, UserPermission } from './user-permissions';

describe('role-permissions', () => {
  describe('isElevatedRole', () => {
    it('returns true for admin and superAdmin', () => {
      expect(isElevatedRole(UserRole.ADMIN)).toBe(true);
      expect(isElevatedRole(UserRole.SUPER_ADMIN)).toBe(true);
    });

    it('returns false for user and missing role', () => {
      expect(isElevatedRole(UserRole.USER)).toBe(false);
      expect(isElevatedRole(undefined)).toBe(false);
      expect(isElevatedRole(null)).toBe(false);
    });
  });

  describe('canManageUsers', () => {
    it('allows elevated roles only', () => {
      expect(canManageUsers(UserRole.ADMIN)).toBe(true);
      expect(canManageUsers(UserRole.SUPER_ADMIN)).toBe(true);
      expect(canManageUsers(UserRole.USER)).toBe(false);
    });
  });

  describe('canDeleteAgentOrUser', () => {
    it('allows elevated roles only', () => {
      expect(canDeleteAgentOrUser(UserRole.ADMIN)).toBe(true);
      expect(canDeleteAgentOrUser(UserRole.SUPER_ADMIN)).toBe(true);
      expect(canDeleteAgentOrUser(UserRole.USER)).toBe(false);
    });
  });

  describe('hasUserPermission', () => {
    it('allows admin and superAdmin unconditionally', () => {
      expect(hasUserPermission(UserRole.ADMIN, [], UserPermission.AGENTS)).toBe(true);
      expect(hasUserPermission(UserRole.SUPER_ADMIN, [], UserPermission.CAMPAIGN)).toBe(true);
    });

    it('checks granted permissions for standard users', () => {
      expect(hasUserPermission(UserRole.USER, ['agents', 'campaign'], UserPermission.AGENTS)).toBe(
        true
      );
      expect(
        hasUserPermission(UserRole.USER, ['agents', 'campaign'], UserPermission.CAMPAIGN)
      ).toBe(true);
      expect(hasUserPermission(UserRole.USER, ['agents', 'campaign'], UserPermission.USERS)).toBe(
        false
      );
    });

    it('handles empty or null permissions safely', () => {
      expect(hasUserPermission(UserRole.USER, [], UserPermission.AGENTS)).toBe(false);
      expect(hasUserPermission(UserRole.USER, null, UserPermission.AGENTS)).toBe(false);
      expect(hasUserPermission(null, ['agents'], UserPermission.AGENTS)).toBe(false);
    });
  });
});
