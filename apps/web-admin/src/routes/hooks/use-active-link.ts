import { usePathname } from './use-pathname';
import { hasParams, removeParams, isExternalLink, removeLastSlash } from '../utils';

// ----------------------------------------------------------------------

export function isActiveLink(
  itemPath: string,
  pathnameInput: string,
  deep: boolean = true
): boolean {
  const pathname = removeLastSlash(pathnameInput);

  const pathHasParams = hasParams(itemPath);

  const notValid = itemPath.startsWith('#') || isExternalLink(itemPath);

  if (notValid) {
    return false;
  }

  const isDeep = deep || pathHasParams;

  if (isDeep) {
    const defaultActive = pathname.includes(itemPath);
    const originItemPath = removeParams(itemPath);
    const hasParamsActive = pathHasParams && originItemPath === pathname;

    return defaultActive || hasParamsActive;
  }

  return pathname === itemPath;
}

export function useActiveLink(itemPath: string, deep: boolean = true): boolean {
  const pathname = usePathname();

  return isActiveLink(itemPath, pathname, deep);
}
