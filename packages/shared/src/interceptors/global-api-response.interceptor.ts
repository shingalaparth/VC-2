import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { RestClientResponse } from '@shared/types';
import { ZodValidationException } from 'nestjs-zod';
import { catchError, map, Observable, throwError } from 'rxjs';

@Injectable()
export class GlobalApiResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<RestClientResponse> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const statusCode = response.statusCode;

    return next.handle().pipe(
      map((data) => ({
        statusCode,
        message: statusCode >= 400 ? response.message || 'Error' : 'Done',
        ok: statusCode >= 400 ? false : true,
        timestamp: Date.now(),
        path: request.url,
        data,
      })),
      catchError((err) => {
        if (err instanceof ZodValidationException) {
          return throwError(() => err);
        }

        const statusCode = err instanceof HttpException ? err.getStatus() : 500;
        const errorResponse = {
          statusCode,
          message: err.message || 'Internal server error',
          ok: false,
          timestamp: Date.now(),
          path: request.url,
        };

        return throwError(() => new HttpException(errorResponse, statusCode));
      })
    );
  }
}
