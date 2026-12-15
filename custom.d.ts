import { User } from './src/entities/user';

declare global {
  namespace Express {
    interface Request {
      // Taken from the JWT, which only holds the username.
      user?: Pick<User, 'username'>;
    }
  }
}

declare module 'express-session' {
  interface SessionData {
    token?: string;
  }
}
