export type LogParams = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  message: any;
  type?: 'log' | 'error' | 'warning' | 'info' | 'debug';
  prefix?: string;
};
