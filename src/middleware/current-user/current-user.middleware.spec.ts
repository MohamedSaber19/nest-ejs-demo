import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import { CurrentUserMiddleware } from './current-user.middleware';

describe('CurrentUserMiddleware', () => {
  const jwtService = new JwtService({ secret: 'test-secret' });

  function run(token?: string) {
    const req = { session: { token } } as unknown as Request;
    const res = { locals: {} } as unknown as Response;
    const next = jest.fn();

    new CurrentUserMiddleware(jwtService).use(req, res, next);
    return { req, res, next };
  }

  it('identifies a user with a valid token', () => {
    const { req, res, next } = run(jwtService.sign({ username: 'alice' }));

    expect(req.user).toEqual({ username: 'alice' });
    expect(res.locals.isLoggedIn).toBe(true);
    expect(next).toHaveBeenCalled();
  });

  it.each([
    ['no token', undefined],
    ['an invalid token', 'not-a-token'],
    ['an expired token', jwtService.sign({ username: 'alice', exp: 1 })],
  ])('treats %s as logged out, without blocking', (_case, token) => {
    const { req, res, next } = run(token);

    expect(req.user).toBeUndefined();
    expect(res.locals.isLoggedIn).toBe(false);
    expect(next).toHaveBeenCalled();
  });

  it('does not leak login state between requests', () => {
    const alice = run(jwtService.sign({ username: 'alice' }));
    const visitor = run();

    expect(alice.res.locals.isLoggedIn).toBe(true);
    expect(visitor.res.locals.isLoggedIn).toBe(false);
  });
});
