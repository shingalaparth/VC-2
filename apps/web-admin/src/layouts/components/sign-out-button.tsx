import { useAuth0 } from '@auth0/auth0-react';
import type { ButtonProps } from '@mui/material/Button';
import Button from '@mui/material/Button';
import type { SxProps, Theme } from '@mui/material/styles';
import { useCallback } from 'react';
import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { appConfig } from 'src/provider/app-config/app-config-provider';
import { useRouter } from 'src/routes/hooks';
import { CookieRepository } from 'src/storages';

type Props = ButtonProps & {
  sx?: SxProps<Theme>;
  onClose?: () => void;
};

export function SignOutButton({ onClose, ...other }: Props) {
  const router = useRouter();
  const { logout: signOutAuth0 } = useAuth0();

  const handleLogout = async () => {
    CookieRepository().clearAuthTokens();

    router.refresh();
  };

  const handleLogoutAuth0 = useCallback(async () => {
    try {
      await signOutAuth0();

      onClose?.();
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error('Unable to logout!');
    }
  }, [onClose, router, signOutAuth0]);

  return (
    <Button
      fullWidth
      variant='soft'
      size='large'
      color='error'
      startIcon={
        <Iconify
          icon='solar:logout-2-outline'
          width={20}
        />
      }
      onClick={appConfig.auth.method === 'auth0' ? handleLogoutAuth0 : handleLogout}
      {...other}
    >
      Logout
    </Button>
  );
}
