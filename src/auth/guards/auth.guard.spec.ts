import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Public } from '../decorators/public.decorator';
import { AuthGuard } from './auth.guard';

class TestController {
  @Public()
  openPage(this: void) {}

  privatePage(this: void) {}
}

describe('AuthGuard', () => {
  const guard = new AuthGuard(new Reflector());

  function contextFor(route: keyof TestController, user?: object) {
    return {
      getHandler: () => TestController.prototype[route],
      getClass: () => TestController,
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    } as unknown as ExecutionContext;
  }

  it('lets anyone open a public route', () => {
    expect(guard.canActivate(contextFor('openPage'))).toBe(true);
  });

  it('lets a logged-in user open a private route', () => {
    const context = contextFor('privatePage', { username: 'alice' });

    expect(guard.canActivate(context)).toBe(true);
  });

  it('blocks a logged-out visitor from a private route', () => {
    expect(() => guard.canActivate(contextFor('privatePage'))).toThrow(
      UnauthorizedException,
    );
  });
});
