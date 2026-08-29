import type { ReactNode } from 'react';

import Box from '@mui/material/Box';

import { FormPage, FormPageHeading } from './form-page-layout';
import type { FormPageHeadingProps } from './form-page-layout';
import { PageInfoBanner } from './page-info-banner';
import { listPageTableShellSx } from '../list-page/list-page-table-shell-sx';

// Re-export heading props for convenience.
export type { FormPageHeadingProps };

type FormPageListLayoutProps = FormPageHeadingProps & {
  info?: ReactNode;
  children: ReactNode;
  /** Wrap table in the standard bordered shell. Default true. */
  tableShell?: boolean;
};

/**
 * Standard dashboard list page shell: FormPage + header + optional info banner + table area.
 * Keeps list pages consistent with the agents reference implementation.
 */
export function FormPageListLayout({
  title,
  subtitle,
  icon,
  info,
  children,
  tableShell = true,
}: FormPageListLayoutProps) {
  return (
    <FormPage>
      <FormPageHeading
        title={title}
        subtitle={subtitle}
        icon={icon}
      />
      {info ? <PageInfoBanner>{info}</PageInfoBanner> : null}
      {tableShell ? <Box sx={listPageTableShellSx}>{children}</Box> : children}
    </FormPage>
  );
}
