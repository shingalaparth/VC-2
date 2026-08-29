import { navData } from 'src/layouts/config-nav-dashboard';
import { usePathname } from 'src/routes/hooks';

import { resolveDashboardNavIcon } from './resolve-dashboard-nav-icon';

export function useDashboardPageNavIcon() {
  const pathname = usePathname();

  return resolveDashboardNavIcon(pathname, navData);
}
