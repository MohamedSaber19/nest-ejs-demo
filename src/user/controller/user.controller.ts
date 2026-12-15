/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Body, Controller, Logger, Post, Req, Res } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import 'express-session';
import { Public } from 'src/auth/decorators/public.decorator';
import { UserDTO } from 'src/DTO/user.dto';
import { UserService } from 'src/user/service/user.service';

@Controller('user')
export class UserController {
  private readonly logger = new Logger(UserController.name);

  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  @Public()
  @Post('sign-up')
  async signUp(@Body() user: UserDTO, @Res() res: Response) {
    try {
      const existingUser = await this.userService.findUserByUsername(
        user.username,
      );
      if (existingUser) {
        return res.redirect(
          '/mystore/sign-up?message=Username already exists. Please choose a different username.',
        );
      }
      await this.userService.createUser(user);
      return res.redirect(
        '/mystore/login?message=User created successfully. Please log in.',
      );
    } catch (error) {
      this.logger.error('Error during sign-up', error);
      return res.redirect(
        '/mystore/sign-up?message=An error occurred during sign-up. Please try again.',
      );
    }
  }

  @Public()
  @Post('login')
  async login(
    @Body() user: UserDTO,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const { username, password } = user;
    const foundUser = await this.userService.findUserByUsername(username);
    if (foundUser) {
      const passwordMatch = await this.userService.comparePasswords(
        password,
        foundUser.password,
      );
      if (passwordMatch) {
        const token = this.jwtService.sign({ username });
        req.session.token = token;
        // Redirect only once the session is stored, so the next page sees it.
        req.session.save((err) => {
          if (err) {
            this.logger.error('Failed to save session', err);
            return res.redirect(
              '/mystore/login?message=Could not log in. Please try again.',
            );
          }
          res.redirect('/mystore/home');
        });
      } else {
        req.session.destroy(() => {
          return res.redirect(
            '/mystore/login?message=Invalid%20password&username=' +
              encodeURIComponent(username),
          );
        });
      }
    } else {
      req.session.destroy(() => {
        return res.redirect(
          '/mystore/login?message=Not a registered user. Please sign up first.',
        );
      });
    }
  }

  @Public()
  @Post('logout')
  logout(@Res() res: Response, @Req() req: Request) {
    req.session.destroy((err) => {
      if (err) {
        this.logger.error('Failed to destroy session', err);
      }
      res.clearCookie('connect.sid', { path: '/' });
      res.redirect('/mystore/home');
    });
  }
}
