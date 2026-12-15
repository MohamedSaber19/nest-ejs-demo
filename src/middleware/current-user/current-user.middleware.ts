import { Injectable, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { NextFunction, Request, Response } from 'express';
import 'express-session';
import { UserService } from 'src/user/service/user.service';

/**
 * Identifies the user behind each request, without blocking anyone.
 * `isLoggedIn` is put on `res.locals` so every view can read it.
 */
@Injectable()
export class CurrentUserMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const username = this.getUsername(req.session?.token);
    if (username) {
      // Read from the database, so a changed role or a deleted account takes
      // effect at once instead of when the token expires.
      const user = await this.userService.findAuthUser(username);
      req.user = user ?? undefined;
    }
    res.locals.isLoggedIn = Boolean(req.user);
    next();
  }

  private getUsername(token?: string): string | undefined {
    if (!token) {
      return undefined;
    }
    try {
      return this.jwtService.verify<{ username: string }>(token).username;
    } catch {
      // Invalid or expired token: treat the request as logged out.
      return undefined;
    }
  }
}
