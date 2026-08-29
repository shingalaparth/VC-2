import type { ToastId, ToastInstance } from '@ui/lib/toast/type';
import type { ExternalToast } from 'sonner';
import { toast as toastManager } from 'sonner';

export const useToast = () => {
  const addToast = (toast: ToastInstance): ToastId => {
    const { onClose = () => {} } = toast;
    const options: ExternalToast = {
      duration: toast.duration,
      onAutoClose: onClose,
    };

    switch (toast.variant) {
      case 'success':
        return toastManager.success(toast.message, options);
      case 'error':
        return toastManager.error(toast.message, options);
      case 'info':
        return toastManager.info(toast.message, options);
      case 'warning':
        return toastManager.warning(toast.message, options);
      default:
        return toastManager(toast.message, options);
    }
  };

  const clearAll = () => {
    toastManager.dismiss();
  };

  const clearById = (id: ToastId) => {
    toastManager.dismiss(id);
  };

  return { addToast, clearAll, clearById };
};
