import { useEffect, useState } from 'react';
import { useAuthContext } from 'src/auth/hooks';
import { SplashScreen } from 'src/components/loading-screen';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { useRouter, useSearchParams } from 'src/routes/hooks';

type Props = {
  children: React.ReactNode;
};

export function GuestGuard({ children }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loading, authenticated } = useAuthContext();
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const returnTo = searchParams.get('returnTo') || appConfig.auth.redirectPath;

  const checkPermissions = async (): Promise<void> => {
    if (loading) {
      return;
    }

    if (authenticated) {
      router.replace(returnTo);
      return;
    }

    setIsChecking(false);
  };

  useEffect(() => {
    checkPermissions();
  }, [authenticated, loading]);

  if (isChecking) {
    return <SplashScreen />;
  }

  return children;
}
