import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

import type { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {

  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {

    const context = host.switchToHttp();

    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {

      statusCode = exception.getStatus();

      if (statusCode < 500) {
        const errorResponse = exception.getResponse();

        if (typeof errorResponse === 'string') {
          message = errorResponse;
        } else {
          const error = errorResponse as {
            message?: string | string[];
          };

          message = error.message ?? exception.message;
        }
      }
    }

    if (statusCode >= 500) {
      this.logger.error(
        `${request.method} ${request.path}`,
        exception instanceof Error
          ? exception.stack
          : undefined,
      );
    }

    if (response.headersSent) {
      return;
    }

    response.status(statusCode).json({
      success: false,
      statusCode,
      message,
      path: request.path,
      timestamp: new Date().toISOString(),
    });
  }
}