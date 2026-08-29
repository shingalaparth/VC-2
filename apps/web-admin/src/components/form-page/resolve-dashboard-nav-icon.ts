import type { ReactNode } from 'react';

import type { NavItemBaseProps } from 'src/components/nav-section/types';
import { removeLastSlash } from 'src/routes/utils';

type NavSection = {
  items: NavItemBaseProps[];
};

function collectItemPaths(item: NavItemBaseProps): string[] {
  const paths: string[] = [];

  if (item.path) {
    paths.push(removeLastSlash(item.path));
  }

  if (item.children) {
    for (const child of item.children) {
      paths.push(...collectItemPaths(child));
    }
  }

  return paths;
}

function itemMatchesPath(item: NavItemBaseProps, pathname: string): boolean {
  if (!item.path) {
    return false;
  }

  const rootPath = removeLastSlash(item.path);

  return collectItemPaths(item).some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

/** Returns the sidebar icon for the dashboard route that best matches `pathname`. */
export function resolveDashboardNavIcon(
  pathname: string,
  navSections: NavSection[]
): ReactNode | null {
  const normalizedPath = removeLastSlash(pathname);

  let bestMatch: { rootPathLength: number; icon: ReactNode } | null = null;

  for (const section of navSections) {
    for (const item of section.items) {
      if (!item.icon || !item.path || !itemMatchesPath(item, normalizedPath)) {
        continue;
      }

      const rootPathLength = removeLastSlash(item.path).length;

      if (!bestMatch || rootPathLength > bestMatch.rootPathLength) {
        bestMatch = { rootPathLength, icon: item.icon };
      }
    }
  }

  return bestMatch?.icon ?? null;
}
