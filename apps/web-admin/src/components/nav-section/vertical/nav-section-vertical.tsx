import Collapse from '@mui/material/Collapse';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'src/routes/hooks';
import { isActiveLink } from 'src/routes/hooks/use-active-link';
import { navSectionClasses } from '../classes';
import { navSectionCssVars } from '../css-vars';
import { NavLi, NavUl, Subheader } from '../styles';
import type { NavGroupProps, NavItemBaseProps, NavSectionProps } from '../types';
import { NavList } from './nav-list';

function isNavItemActive(item: NavItemBaseProps, pathname: string): boolean {
  if (isActiveLink(item.path, pathname, !!item.children)) {
    return true;
  }

  return (
    (item.children as NavItemBaseProps[] | undefined)?.some((child) =>
      isNavItemActive(child, pathname)
    ) ?? false
  );
}

export function NavSectionVertical({
  sx,
  data,
  render,
  slotProps,
  enabledRootRedirect,
  cssVars: overridesVars,
}: NavSectionProps) {
  const theme = useTheme();

  const cssVars = {
    ...navSectionCssVars.vertical(theme),
    ...overridesVars,
  };

  return (
    <Stack
      component='nav'
      className={navSectionClasses.vertical.root}
      sx={{ ...cssVars, ...sx }}
    >
      <NavUl sx={{ flex: '1 1 auto', gap: 'var(--nav-item-gap)' }}>
        {data.map((group) => (
          <Group
            key={group.subheader ?? group?.items[0]?.title}
            subheader={group.subheader}
            items={group.items}
            defaultOpen={group.defaultOpen}
            render={render}
            slotProps={slotProps}
            enabledRootRedirect={enabledRootRedirect}
          />
        ))}
      </NavUl>
    </Stack>
  );
}

function Group({
  items,
  render,
  subheader,
  slotProps,
  enabledRootRedirect,
  defaultOpen = true,
}: NavGroupProps) {
  const pathname = usePathname();
  const groupActive = items.some((item) => isNavItemActive(item, pathname));
  const [open, setOpen] = useState(defaultOpen || groupActive);

  useEffect(() => {
    if (groupActive) {
      setOpen(true);
    }
  }, [groupActive]);

  const handleToggle = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  const renderContent = (
    <NavUl sx={{ gap: 'var(--nav-item-gap)' }}>
      {items.map((list) => (
        <NavList
          key={list.title}
          data={list}
          render={render}
          depth={1}
          slotProps={slotProps}
          enabledRootRedirect={enabledRootRedirect}
        />
      ))}
    </NavUl>
  );

  return (
    <NavLi>
      {subheader ? (
        <>
          <Subheader
            data-title={subheader}
            open={open}
            onClick={handleToggle}
            sx={slotProps?.subheader}
          >
            {subheader}
          </Subheader>

          <Collapse in={open}>{renderContent}</Collapse>
        </>
      ) : (
        renderContent
      )}
    </NavLi>
  );
}
