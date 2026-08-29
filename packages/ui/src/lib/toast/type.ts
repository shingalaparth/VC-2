export type ToastInstance = {
  title?: string;
  message: string;
  variant?: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
  onClose: () => void;
};

export type ToastId = number | string;
