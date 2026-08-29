import { SplashScreen } from 'src/components/loading-screen';
import { RoleBasedGuard } from 'src/auth/guard';
import { useRolePermissions } from 'src/hooks/use-role-permissions';
import { UserCreateView } from 'src/views/dashboard/users/create/user-create-view';
import { ELEVATED_ROLES } from 'src/utils/role-permissions';

export default function UserCreatePage() {
  const { role, isLoading } = useRolePermissions();

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <RoleBasedGuard
      currentRole={role ?? ''}
      acceptRoles={[...ELEVATED_ROLES]}
      hasContent
    >
      <UserCreateView />
    </RoleBasedGuard>
  );
}
