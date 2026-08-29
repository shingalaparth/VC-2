import type { ReactOnlyChildrenProps } from '@ui/types';
import { Toaster } from 'sonner';

export const ToastProvider = ({ children }: ReactOnlyChildrenProps) => {
  return (
    <>
      <Toaster
        richColors
        duration={5000}
        pauseWhenPageIsHidden
        visibleToasts={5}
      />
      {children}
    </>
  );
};
