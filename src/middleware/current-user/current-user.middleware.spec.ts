import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import { AuthMiddleware } from '../auth/auth.middleware';
import { CurrentUserMiddleware } from './current-user.middleware';

describe('CurrentUserMiddleware and AuthMiddleware', () => {
  const jwtService = new JwtService({ secret: 'test-secret' });

  function run(token?: string) {
    const req = { session: { token } } as unknown as Request;
    const redirect = jest.fn();
    const res = { locals: {}, redirect } as unknown as Response;
    const reachedPage = jest.fn();

    new CurrentUserMiddleware(jwtService).use(req, res, () =>
      new AuthMiddleware().use(req, res, reachedPage),
    );
    return { req, res, redirect, reachedPage };
  }

  it('lets a user with a valid token through', () => {
    const { req, res, redirect, reachedPage } = run(
      jwtService.sign({ username: 'alice' }),
    );

    expect(req.user).toEqual({ username: 'alice' });
    expect(res.locals.isLoggedIn).toBe(true);
    expect(reachedPage).toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });

  it.each([
    ['no token', undefined],
    ['an invalid token', 'not-a-token'],
    ['an expired token', jwtService.sign({ username: 'alice', exp: 1 })],
  ])('redirects to login with %s', (_case, token) => {
    const { res, redirect, reachedPage } = run(token);

    expect(res.locals.isLoggedIn).toBe(false);
    expect(redirect).toHaveBeenCalledWith('/mystore/login');
    expect(reachedPage).not.toHaveBeenCalled();
  });

  it('does not leak login state between requests', () => {
    const alice = run(jwtService.sign({ username: 'alice' }));
    const visitor = run();

    expect(alice.res.locals.isLoggedIn).toBe(true);
    expect(visitor.res.locals.isLoggedIn).toBe(false);
  });
});
