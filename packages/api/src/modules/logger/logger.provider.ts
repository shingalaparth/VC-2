import { Injectable, OnModuleInit } from '@nestjs/common';
import { AnyLog, ILogger, Logger, LogParams } from '@repo/core';

@Injectable()
export class LoggerProvider implements ILogger, OnModuleInit {
  private logger: Logger;

  public onModuleInit() {
    this.logger = Logger.getInstance();
  }

  public log(params?: LogParams | AnyLog): void {
    this.logger.log(params);
  }
}
