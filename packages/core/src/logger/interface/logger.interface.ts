import type { LogParams } from '@core/logger/types/log-params.type';

export interface ILogger {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  log(message?: any);
  log(params: LogParams);
}
