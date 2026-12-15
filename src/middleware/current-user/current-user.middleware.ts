import { Injectable, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { NextFunction, Request, Response } from 'express';
import 'express-session';

/**
 * Identifies the user behind each request, without blocking anyone.
 * `isLoggedIn` is put on `res.locals` so every view can read it.
 */
@Injectable()
export class CurrentUserMiddleware implements NestMiddleware {
  constructor(private readonly jwtService: JwtService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const token = req.session?.token;
    if (token) {
      try {
        const { username } = this.jwtService.verify<{ username: string }>(
          token,
        );
        req.user = { username };
      } catch {
        // Invalid or expired token: treat the request as logged out.
      }
    }
    res.locals.isLoggedIn = Boolean(req.user);
    next();
  }
}
