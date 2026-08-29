import type { ReactNode } from 'react';

import Box from '@mui/material/Box';
import type { SxProps, Theme } from '@mui/material/styles';

import { FormPage, FormPageHeading } from './form-page-layout';
import type { FormPageHeadingProps } from './form-page-layout';
import { FormPageSurface } from './form-page-layout';
import { formPageFormBodySx } from './form-page-form-styles';
import { FormPageSurfaceHeader } from './form-page-surface-header';

type FormPageSimpleFormLayoutProps = FormPageHeadingProps & {
  info?: ReactNode;
  children: ReactNode;
  surfaceSx?: SxProps<Theme>;
};

/**
 * Standard single-page create/edit form shell: FormPage + header + surfaced form body.
 * When `info` is set, it renders inside the form card via FormPageSurfaceHeader.
 * Pass a `<form>` (with onSubmit) as children.
 */
export function FormPageSimpleFormLayout({
  title,
  subtitle,
  icon,
  info,
  children,
  surfaceSx,
}: FormPageSimpleFormLayoutProps) {
  return (
    <FormPage>
      <FormPageHeading
        title={title}
        subtitle={subtitle}
        icon={icon}
      />
      <FormPageSurface
        flush={Boolean(info)}
        sx={surfaceSx}
      >
        {info ? (
          <>
            <FormPageSurfaceHeader>{info}</FormPageSurfaceHeader>
            <Box sx={{ ...formPageFormBodySx, pt: 0 }}>{children}</Box>
          </>
        ) : (
          children
        )}
      </FormPageSurface>
    </FormPage>
  );
}
