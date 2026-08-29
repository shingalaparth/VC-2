import { HttpException, Logger, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { RestClientResponse } from '@shared/types';
import { ZodValidationException } from 'nestjs-zod';
import type { ZodError, ZodIssue } from 'zod';

export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: Error, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const path = request.url;
    const statusCode = exception instanceof HttpException ? exception.getStatus() : 500;
    const timestamp = new Date().getTime();

    // Log the full exception with stack trace first for debugging
    this.logger.error(exception.stack);

    // Check if this is a wrapped ZodValidationException from the interceptor
    const isWrappedZodException =
      exception instanceof HttpException &&
      exception.message === 'Validation failed' &&
      exception.getResponse &&
      typeof exception.getResponse() === 'object';

    // Handle both direct ZodValidationException and wrapped HttpException from interceptor
    if (exception instanceof ZodValidationException || isWrappedZodException) {
      let zodError: ZodError;

      if (exception instanceof ZodValidationException) {
        zodError = exception.getZodError();
      } else {
        // Try to find original ZodValidationException in error cause chain
        this.logger.warn(
          'ZodValidationException wrapped in HttpException - attempting to extract details'
        );

        // Log more detailed request information for debugging
        this.logger.debug(`Request body: ${JSON.stringify(request.body || {})}`);
        this.logger.debug(`Request method: ${request.method}, URL: ${request.url}`);

        // Since we can't extract the original validation errors, just log what we can
        this.logger.error(
          `Validation failed but details were lost in the interceptor. Check request data above.`
        );

        // If we can't extract ZodError, return a generic validation error
        response.code(statusCode).send({
          statusCode,
          message: 'Validation failed. Please check your input data.',
          ok: false,
          timestamp,
          path,
          data: {
            validationErrors: [
              {
                field: 'unknown',
                message: 'Validation failed but details were lost. Check server logs.',
                code: 'validation_error',
              },
            ],
          },
        } as RestClientResponse);

        return;
      }

      const validationIssues = zodError.issues;

      // Log detailed validation context
      this.logger.error(`Validation failed at path: ${path}, method: ${request.method}`);
      this.logger.error(`Request body: ${JSON.stringify(request.body, null, 2)}`);
      this.logger.error(`Validation errors (${validationIssues.length}):`);

      validationIssues.forEach((issue: ZodIssue) => {
        const fieldPath = issue.path.length > 0 ? issue.path.join('.') : 'root';

        this.logger.error(`- Field: [${fieldPath}]`);
        this.logger.error(`  Error: ${issue.message}`);
        this.logger.error(`  Code: ${issue.code}`);

        // For type-safety, only include specific fields without dynamic property access
        const fullIssue = JSON.stringify(issue);
        this.logger.error(`  Details: ${fullIssue}`);
      });

      const message = 'Validation failed. Check response data for details.';

      response.code(statusCode).send({
        statusCode,
        message,
        ok: false,
        timestamp,
        path,
        data: {
          validationErrors: validationIssues.map((issue) => ({
            field: issue.path.length > 0 ? issue.path.join('.') : 'root',
            message: issue.message,
            code: issue.code,
            // Include the full issue for debugging without referencing specific properties
            details: JSON.parse(JSON.stringify(issue)),
          })),
        },
      } as RestClientResponse);
    } else {
      const message = exception?.message || 'Internal Server Error';

      this.logger.error(`Exception: ${message} at ${timestamp}`);

      response.code(statusCode).send({
        statusCode,
        message,
        ok: false,
        timestamp,
        path,
        data: undefined,
      } as RestClientResponse);
    }
  }
}
