import type { ReactNode } from 'react';
import { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import type { SxProps, Theme } from '@mui/material/styles';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';

import { formPageClasses } from './form-page-classes';
import { DASHBOARD_PAGE_HEADING_SLOT_ID } from './page-heading-slot-id';
import {
  formPageRootSx,
  formPageSeparatorSx,
  formPageSurfaceContentPaddingSx,
  formPageSurfaceFlushSx,
  formPageSurfaceShellSx,
  formPageSurfaceSx,
  pageHeaderBarSx,
  pageHeaderIconSx,
  pageHeaderSubtitleSx,
  pageHeaderTitleSx,
} from './form-page-styles';
import { useDashboardPageNavIcon } from './use-dashboard-page-nav-icon';

// ----------------------------------------------------------------------

export type FormPageProps = { children: ReactNode };

export function FormPage({ children }: FormPageProps) {
  return (
    <Box
      className={formPageClasses.root}
      sx={formPageRootSx}
    >
      {children}
    </Box>
  );
}

export type FormPageHeadingProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Override sidebar icon; defaults to the icon from the left nav for the current route. */
  icon?: ReactNode;
};

export function PageHeadingContent({ title, subtitle, icon }: FormPageHeadingProps) {
  return (
    <Box
      className={formPageClasses.header}
      component='header'
      sx={pageHeaderBarSx}
    >
      {icon ? (
        <Box
          className={formPageClasses.icon}
          component='span'
          sx={pageHeaderIconSx}
          aria-hidden
        >
          {icon}
        </Box>
      ) : null}
      <Typography
        className={formPageClasses.title}
        component='span'
        sx={pageHeaderTitleSx}
      >
        {title}
      </Typography>
      {subtitle ? (
        <>
          <Typography
            className={formPageClasses.separator}
            component='span'
            variant='body2'
            sx={formPageSeparatorSx}
            aria-hidden
          >
            ·
          </Typography>
          <Typography
            className={formPageClasses.subtitle}
            component='span'
            sx={pageHeaderSubtitleSx}
          >
            {subtitle}
          </Typography>
        </>
      ) : null}
    </Box>
  );
}

/** Registers page title/subtitle in the dashboard top bar; renders nothing in page body. */
export function FormPageHeading({ title, subtitle, icon }: FormPageHeadingProps) {
  const navIcon = useDashboardPageNavIcon();
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    setMountNode(document.getElementById(DASHBOARD_PAGE_HEADING_SLOT_ID));
  }, []);

  if (!mountNode) {
    return null;
  }

  return createPortal(
    <PageHeadingContent
      title={title}
      subtitle={subtitle}
      icon={icon ?? navIcon ?? undefined}
    />,
    mountNode
  );
}

export type FormPageSurfaceProps = {
  children: ReactNode;
  sx?: SxProps<Theme>;
  /** No inner padding — header/tabs sit flush with the card edges. */
  flush?: boolean;
};

export function FormPageSurface({ children, sx, flush = false }: FormPageSurfaceProps) {
  return (
    <Paper
      className={formPageClasses.surface}
      elevation={0}
      sx={
        [
          formPageSurfaceShellSx,
          ...(flush
            ? [formPageSurfaceFlushSx]
            : [
                formPageSurfaceContentPaddingSx,
                { boxShadow: (theme: Theme) => theme.customShadows.z1 },
              ]),
          ...(sx ? (Array.isArray(sx) ? sx : [sx]) : []),
        ] as SxProps<Theme>
      }
    >
      {children}
    </Paper>
  );
}
