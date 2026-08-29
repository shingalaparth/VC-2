import type { ReactNode } from 'react';

import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import type { ButtonProps } from '@mui/material/Button';
import type { SxProps, Theme } from '@mui/material/styles';

import {
  formPageSubmitButtonSx,
  formPageTabsBarButtonSx,
  formPageTabsBarSx,
} from './form-page-form-styles';

type FormPageFormActionsBarProps = {
  children: ReactNode;
  /** Optional leading content (e.g. cancel) aligned to the left of the bar. */
  start?: ReactNode;
};

/** Top action row inside a form — submit aligned top-right like tabbed create pages. */
export function FormPageFormActionsBar({ children, start }: FormPageFormActionsBarProps) {
  return (
    <Box sx={formPageTabsBarSx}>
      {start ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexShrink: 0,
            mb: 1,
          }}
        >
          {start}
        </Box>
      ) : (
        <Box sx={{ flex: 1, minWidth: 0 }} />
      )}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          flexShrink: 0,
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

type FormPageSubmitButtonProps = ButtonProps & {
  children: ReactNode;
};

/** Primary save/create control for dashboard forms — matches agent create tab bar submit. */
export function FormPageSubmitButton({ children, sx, ...props }: FormPageSubmitButtonProps) {
  return (
    <Button
      variant='contained'
      type='submit'
      startIcon={<SaveOutlinedIcon sx={{ fontSize: 18 }} />}
      sx={[formPageSubmitButtonSx, formPageTabsBarButtonSx, ...(sx ? [sx] : [])] as SxProps<Theme>}
      {...props}
    >
      {children}
    </Button>
  );
}
