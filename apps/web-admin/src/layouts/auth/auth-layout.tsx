import { ReactOnlyChildrenProps } from '@repo/ui';
import { Outlet } from 'react-router-dom';
import { GuestGuard } from 'src/guard';
import { AuthSplitLayout } from 'src/layouts/auth/split/auth-split-layout';

type AuthLayoutProps = ReactOnlyChildrenProps;

export const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <GuestGuard>
      <AuthSplitLayout>
        <Outlet />
      </AuthSplitLayout>
    </GuestGuard>
  );
};
