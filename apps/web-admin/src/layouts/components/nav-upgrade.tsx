import type { StackProps } from '@mui/material/Stack';

import { m } from 'framer-motion';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { alpha as hexAlpha } from '@mui/material/styles';

import { appConfig } from 'src/provider/app-config/app-config-provider';
import { bgGradient, varAlpha } from 'src/theme/styles';

import { Label } from 'src/components/label';

import { useGetCurrentUserQuery } from 'src/queries/user-query';

// ----------------------------------------------------------------------

export function NavUpgrade({ sx, ...other }: StackProps) {
  const { data: userData } = useGetCurrentUserQuery();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const currentUser = userData as any;

  return (
    <Stack
      sx={{ px: 2, py: 5, textAlign: 'center', ...sx, display: 'none !important' }}
      {...other}
    >
      <Stack alignItems='center'>
        <Box sx={{ position: 'relative' }}>
          <Avatar
            src={currentUser?.avatar}
            alt={currentUser?.name || currentUser?.email}
            sx={{ width: 48, height: 48 }}
          >
            {currentUser?.name?.substring(0, 1)?.toUpperCase()}
          </Avatar>

          <Label
            color='success'
            variant='filled'
            sx={{
              top: -6,
              px: 0.5,
              left: 40,
              height: 20,
              position: 'absolute',
              borderBottomLeftRadius: 2,
            }}
          >
            <Typography textTransform={'capitalize'}>{currentUser?.role}</Typography>
          </Label>
        </Box>

        <Stack
          spacing={0.5}
          sx={{ mb: 2, mt: 1.5, width: 1 }}
        >
          <Typography
            variant='subtitle2'
            noWrap
            sx={{ color: 'var(--layout-nav-text-primary-color)' }}
          >
            {currentUser?.name}
          </Typography>

          <Typography
            variant='body2'
            noWrap
            sx={{ color: 'var(--layout-nav-text-disabled-color)' }}
          >
            {currentUser?.email}
          </Typography>
        </Stack>
      </Stack>
    </Stack>
  );
}

// ----------------------------------------------------------------------

export function UpgradeBlock({ sx, ...other }: StackProps) {
  return (
    <Stack
      sx={{
        ...bgGradient({
          color: `135deg, ${hexAlpha('#F7BB95', 0.92)}, ${hexAlpha('#5B2FF3', 0.92)}`,
          imgUrl: `${appConfig.assetsDir}/assets/background/background-7.webp`,
        }),
        px: 3,
        py: 4,
        borderRadius: 2,
        position: 'relative',
        ...sx,
      }}
      {...other}
    >
      <Box
        sx={{
          top: 0,
          left: 0,
          width: 1,
          height: 1,
          borderRadius: 2,
          position: 'absolute',
          border: (theme) => `solid 3px ${varAlpha(theme.vars.palette.common.whiteChannel, 0.16)}`,
        }}
      />

      <Box
        component={m.img}
        animate={{ y: [12, -12, 12] }}
        transition={{
          duration: 8,
          ease: 'linear',
          repeat: Infinity,
          repeatDelay: 0,
        }}
        alt='Small Rocket'
        src={`${appConfig.assetsDir}/assets/illustrations/illustration-rocket-small.webp`}
        sx={{ right: 0, width: 112, height: 112, position: 'absolute' }}
      />

      <Stack
        alignItems='flex-start'
        sx={{ position: 'relative' }}
      >
        <Box
          component='span'
          sx={{ typography: 'h5', color: 'common.white' }}
        >
          35% OFF
        </Box>

        <Box
          component='span'
          sx={{ mb: 2, mt: 0.5, color: 'common.white', typography: 'subtitle2' }}
        >
          Power up Productivity!
        </Box>

        <Button
          variant='contained'
          size='small'
          color='warning'
        >
          Upgrade to Pro
        </Button>
      </Stack>
    </Stack>
  );
}
