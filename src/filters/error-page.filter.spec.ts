import {
  ArgumentsHost,
  BadRequestException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ErrorPageFilter } from './error-page.filter';

describe('ErrorPageFilter', () => {
  beforeAll(() => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  function run(exception: unknown, accepted = 'html') {
    const req = { method: 'GET', path: '/', accepts: () => accepted };
    const res = {
      status: jest.fn().mockReturnThis(),
      render: jest.fn(),
      json: jest.fn(),
      redirect: jest.fn(),
    };
    const host = {
      switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }),
    } as unknown as ArgumentsHost;

    new ErrorPageFilter().catch(exception, host);
    return res;
  }

  it.each([
    [
      'every validation message',
      new BadRequestException(['Name is required', 'Price must be a number']),
      400,
      ['Name is required', 'Price must be a number'],
    ],
    [
      'the message of a missing product',
      new NotFoundException('Product with ID 9 not found'),
      404,
      ['Product with ID 9 not found'],
    ],
    [
      'a friendly message for an unknown URL',
      new NotFoundException('Cannot GET /abc'),
      404,
      ['This page does not exist.'],
    ],
    [
      'no internal details for an unexpected error',
      new Error('SELECT failed: secret detail'),
      500,
      ['An unexpected error occurred. Please try again later.'],
    ],
  ])('shows %s', (_case, exception, status, messages) => {
    const res = run(exception);

    expect(res.status).toHaveBeenCalledWith(status);
    expect(res.render).toHaveBeenCalledWith(
      'error',
      expect.objectContaining({ status, messages, isLoggedIn: false }),
      expect.any(Function),
    );
  });

  it('sends logged-out visitors to the login page', () => {
    const res = run(new UnauthorizedException());

    expect(res.redirect).toHaveBeenCalledWith('/mystore/login');
    expect(res.render).not.toHaveBeenCalled();
  });

  it('answers with JSON when the client asks for it', () => {
    const res = run(
      new NotFoundException('Product with ID 9 not found'),
      'json',
    );

    expect(res.render).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({
      statusCode: 404,
      message: ['Product with ID 9 not found'],
    });
  });
});
