import type { IconButtonProps } from '@mui/material/IconButton';

import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { CustomPopover, usePopover } from 'src/components/custom-popover';
import { Iconify } from 'src/components/iconify';

import { useGetCurrentUserQuery } from 'src/queries/user-query';
import { SignOutButton } from './sign-out-button';

// ----------------------------------------------------------------------

export type AccountDrawerProps = IconButtonProps & {
  data?: {
    label: string;
    href: string;
    icon?: React.ReactNode;
    info?: React.ReactNode;
  }[];
};

export function AccountDrawer({ data = [], sx, ...other }: AccountDrawerProps) {
  const theme = useTheme();
  const router = useRouter();
  const popover = usePopover();

  const { data: userData } = useGetCurrentUserQuery();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const currentUser = userData as any;

  const handleClickItem = (path: string) => {
    popover.onClose();
    router.push(path);
  };

  const signedInAs =
    currentUser?.email ||
    currentUser?.username ||
    currentUser?.name ||
    [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ') ||
    null;

  return (
    <>
      <IconButton
        aria-label='Open menu'
        onClick={popover.onOpen}
        sx={{
          'width': 36,
          'height': 36,
          'color': 'text.secondary',
          '&:hover': {
            bgcolor: alpha(theme.palette.grey[500], 0.12),
            color: 'text.primary',
          },
          ...sx,
        }}
        {...other}
      >
        <Iconify
          icon='solar:settings-linear'
          width={20}
        />
      </IconButton>

      <CustomPopover
        open={popover.open}
        anchorEl={popover.anchorEl}
        onClose={popover.onClose}
        slotProps={{
          arrow: { hide: true },
          paper: {
            sx: {
              p: 0,
              width: 240,
              mt: 0.75,
              border: `1px solid ${theme.vars.palette.divider}`,
              boxShadow: theme.customShadows?.dropdown,
            },
          },
        }}
      >
        {signedInAs && (
          <>
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography
                variant='caption'
                sx={{ color: 'text.secondary', display: 'block' }}
              >
                Signed in as
              </Typography>
              <Typography
                variant='body2'
                noWrap
                sx={{ color: 'text.primary', fontWeight: 500, mt: 0.25 }}
              >
                {signedInAs}
              </Typography>
            </Box>
            <Divider />
          </>
        )}

        {data.length > 0 && (
          <MenuList sx={{ p: 1 }}>
            {data.map((option) => {
              const rootLabel = 'Dashboard';
              const rootHref = paths.dashboard.root;

              return (
                <MenuItem
                  key={option.label}
                  onClick={() => handleClickItem(option.label === 'Home' ? rootHref : option.href)}
                  sx={{
                    'py': 0.75,
                    'px': 1.25,
                    'gap': 1.25,
                    'borderRadius': 1,
                    'typography': 'body2',
                    'color': 'text.secondary',
                    '& svg': { width: 20, height: 20, color: 'text.disabled' },
                    '&:hover': {
                      color: 'text.primary',
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  {option.icon}
                  {option.label === 'Home' ? rootLabel : option.label}
                </MenuItem>
              );
            })}
          </MenuList>
        )}

        <Divider />

        <Box sx={{ p: 1 }}>
          <SignOutButton
            size='medium'
            variant='text'
            color='error'
            onClose={popover.onClose}
            sx={{
              'justifyContent': 'flex-start',
              'px': 1.25,
              'py': 0.75,
              'color': 'error.main',
              'typography': 'body2',
              '& .MuiButton-startIcon': { mr: 0.75, color: 'error.main' },
              '&:hover': {
                color: 'error.dark',
                bgcolor: (muiTheme) => alpha(muiTheme.palette.error.main, 0.08),
              },
            }}
          />
        </Box>
      </CustomPopover>
    </>
  );
}
