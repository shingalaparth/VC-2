import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';

/** Logs every incoming HTTP request and its outcome to the terminal */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const { method, url } = request;
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const ms = Date.now() - start;
          this.logger.log(`${method} ${url} -> ${response.statusCode} (${ms}ms)`);
        },
        error: (err) => {
          const ms = Date.now() - start;
          const statusCode = typeof err?.getStatus === 'function' ? err.getStatus() : 500;
          this.logger.error(`${method} ${url} -> ${statusCode} (${ms}ms) ${err?.message ?? ''}`);
        },
      })
    );
  }
}
