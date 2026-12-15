import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import { UserRole } from 'src/auth/user-role.enum';
import { UserService } from 'src/user/service/user.service';
import { CurrentUserMiddleware } from './current-user.middleware';

describe('CurrentUserMiddleware', () => {
  const jwtService = new JwtService({ secret: 'test-secret' });

  const alice = { id: 1, username: 'alice', role: UserRole.User };
  const userService = {
    findAuthUser: (username: string) =>
      Promise.resolve(username === 'alice' ? alice : null),
  } as UserService;

  async function run(token?: string) {
    const req = { session: { token } } as unknown as Request;
    const res = { locals: {} } as unknown as Response;
    const next = jest.fn();

    await new CurrentUserMiddleware(jwtService, userService).use(
      req,
      res,
      next,
    );
    return { req, res, next };
  }

  it('identifies a user with a valid token', async () => {
    const { req, res, next } = await run(
      jwtService.sign({ username: 'alice' }),
    );

    expect(req.user).toEqual(alice);
    expect(res.locals.isLoggedIn).toBe(true);
    expect(next).toHaveBeenCalled();
  });

  it.each([
    ['no token', undefined],
    ['an invalid token', 'not-a-token'],
    ['a deleted user', jwtService.sign({ username: 'gone' })],
    ['an expired token', jwtService.sign({ username: 'alice', exp: 1 })],
  ])('treats %s as logged out, without blocking', async (_case, token) => {
    const { req, res, next } = await run(token);

    expect(req.user).toBeUndefined();
    expect(res.locals.isLoggedIn).toBe(false);
    expect(next).toHaveBeenCalled();
  });

  it('does not leak login state between requests', async () => {
    const loggedIn = await run(jwtService.sign({ username: 'alice' }));
    const visitor = await run();

    expect(loggedIn.res.locals.isLoggedIn).toBe(true);
    expect(visitor.res.locals.isLoggedIn).toBe(false);
  });
});
