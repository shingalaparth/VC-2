/* eslint-disable no-console, @typescript-eslint/no-explicit-any */

import type { ILogger } from '@core/logger/interface/logger.interface';
import type { AnyLog } from '@core/logger/types/any-log.type';
import type { LogParams } from '@core/logger/types/log-params.type';

export class Logger implements ILogger {
  private static instance: Logger;

  private constructor() {}

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }

    return Logger.instance;
  }

  public log(message?: AnyLog): void;
  public log(params: LogParams): void;
  public log(params: LogParams | AnyLog): void {
    const {
      message,
      type,
      prefix = '',
    } = params.message ? params : { message: params, type: 'log' };
    const fullMessage = `${prefix} ${message}`.trim();

    switch (type) {
      case 'error':
        console.error(fullMessage);
        break;
      case 'debug':
        console.debug(fullMessage);
        break;
      case 'info':
        console.info(fullMessage);
        break;
      case 'warning':
        console.warn(fullMessage);
        break;

      case 'log':
      default:
        console.log(fullMessage);
    }
  }
}
