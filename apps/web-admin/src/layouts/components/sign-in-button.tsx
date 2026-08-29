import type { ButtonProps } from '@mui/material/Button';

import Button from '@mui/material/Button';

import { RouterLink } from 'src/routes/components';

import { appConfig } from 'src/provider/app-config/app-config-provider';

// ----------------------------------------------------------------------

export function SignInButton({ sx, ...other }: ButtonProps) {
  return (
    <Button
      component={RouterLink}
      href={appConfig.auth.redirectPath}
      variant='outlined'
      sx={sx}
      {...other}
    >
      Sign in
    </Button>
  );
}
