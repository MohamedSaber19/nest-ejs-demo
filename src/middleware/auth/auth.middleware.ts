import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

/** Sends logged-out users to the login page. Runs after CurrentUserMiddleware. */
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (!req.user) {
      return res.redirect('/mystore/login');
    }
    next();
  }
}
