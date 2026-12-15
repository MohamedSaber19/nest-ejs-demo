/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, NestMiddleware } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request, Response } from 'express';
global.isLoggedIn = 'init';
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly jwtService: JwtService) {}
  use(req: Request, res: Response, next: () => void) {
    const token = req.session?.token;
    const publicPaths = ['/user/sign-up', '/user/login', '/user/logout'];
    if (publicPaths.includes(req.path)) {
      return next();
    }
    if (token) {
      try {
        const decoded = this.jwtService.verify(token);
        req.user = decoded;
        global.isLoggedIn = 'true';
        console.log('Decoded Token:', decoded);
        next();
      } catch (err) {
        if (global.isLoggedIn === 'init') {
          next();
        } else {
          console.error('Token verification failed:', err);
          global.isLoggedIn = 'false';
          return res.redirect('/mystore/login');
        }
      }
    } else {
      global.isLoggedIn = 'false';
      return res.redirect('/mystore/login');
    }
  }
}
