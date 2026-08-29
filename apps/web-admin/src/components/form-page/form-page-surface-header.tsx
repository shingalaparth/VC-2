import type { ReactNode } from 'react';

import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { formPageSurfaceHeaderSx } from './form-page-form-styles';

type FormPageSurfaceHeaderProps = {
  children: ReactNode;
};

/** Primary-tinted header bar inside a flush form surface — matches list table head styling. */
export function FormPageSurfaceHeader({ children }: FormPageSurfaceHeaderProps) {
  return (
    <Box
      component='div'
      sx={formPageSurfaceHeaderSx}
    >
      <InfoOutlinedIcon
        sx={{
          fontSize: 18,
          color: 'primary.main',
          flexShrink: 0,
        }}
      />
      <Typography
        component='div'
        sx={{
          flex: 1,
          minWidth: 0,
          fontSize: 14,
          lineHeight: 1.55,
          fontWeight: 600,
          color: 'text.secondary',
        }}
      >
        {children}
      </Typography>
    </Box>
  );
}
