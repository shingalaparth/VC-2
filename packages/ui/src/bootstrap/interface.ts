import type { ReactNode } from 'react';

export interface BootstrapReactAppArgs {
  htmlSelector: string;
  app: ReactNode;
  appName?: string;
}
