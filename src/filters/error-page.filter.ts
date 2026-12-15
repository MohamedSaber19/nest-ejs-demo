import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { MAX_IMAGE_SIZE_MB } from 'src/products/config/image-upload.options';

const TITLES: Record<number, string> = {
  400: 'Please check your input',
  403: 'Not allowed',
  404: 'Not found',
  413: 'File too large',
};

/** Shows errors as a page, or as JSON to clients that ask for JSON. */
@Catch()
export class ErrorPageFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorPageFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();

    const status = this.getStatus(exception);
    if (status >= 500) {
      this.logger.error(
        `${req.method} ${req.path} failed`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }
    if (res.headersSent) {
      res.end();
      return;
    }

    const title = TITLES[status] ?? 'Something went wrong';
    const messages = this.getMessages(exception, status);

    if (req.accepts(['html', 'json']) === 'json') {
      res.status(status).json({ statusCode: status, message: messages });
      return;
    }
    if (status === 401) {
      res.redirect('/mystore/login');
      return;
    }
    const isLoggedIn = Boolean(req.user);
    res
      .status(status)
      .render(
        'error',
        { status, title, messages, isLoggedIn },
        (error: Error | null, html: string) => {
          if (error) {
            this.logger.error('Could not render the error page', error.stack);
            res.type('text').send(`${title}\n${messages.join('\n')}`);
            return;
          }
          res.send(html);
        },
      );
  }

  private getStatus(exception: unknown): number {
    if (exception instanceof HttpException) {
      return exception.getStatus();
    }
    // Express middleware, such as the body parser, sets statusCode instead.
    const { statusCode } = (exception ?? {}) as { statusCode?: unknown };
    return typeof statusCode === 'number' &&
      statusCode >= 400 &&
      statusCode < 500
      ? statusCode
      : 500;
  }

  private getMessages(exception: unknown, status: number): string[] {
    // Never show internal details, such as SQL errors, to visitors.
    if (status >= 500) {
      return ['An unexpected error occurred. Please try again later.'];
    }
    if (!(exception instanceof HttpException)) {
      return ['The request could not be processed.'];
    }
    if (status === 413) {
      return [`Images can be up to ${MAX_IMAGE_SIZE_MB} MB.`];
    }
    // Nest's own message for an unknown URL, for example "Cannot GET /abc".
    if (status === 404 && exception.message.startsWith('Cannot ')) {
      return ['This page does not exist.'];
    }
    // ValidationPipe puts one message per broken rule in an array.
    const response = exception.getResponse() as { message?: unknown };
    return Array.isArray(response.message)
      ? response.message.map(String)
      : [exception.message];
  }
}
