import { Outlet } from 'react-router-dom';
import { SplashScreen } from 'src/components/loading-screen';
import { RoleBasedGuard } from 'src/auth/guard/role-based-guard';
import { useRolePermissions } from 'src/hooks/use-role-permissions';
import { ELEVATED_ROLES } from 'src/utils/role-permissions';

export type AdminGuardProps = {
  children?: React.ReactNode;
};

export function AdminGuard({ children }: AdminGuardProps) {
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
      {children ? children : <Outlet />}
    </RoleBasedGuard>
  );
}
