/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import MySQLStoreFactory from 'express-mysql-session';
import session from 'express-session';
import methodOverride from 'method-override';
import { join } from 'path';

const MySQLStore = MySQLStoreFactory(session);

/**
 * Everything the app needs besides its modules: views, sessions and validation.
 * Shared by main.ts and the e2e tests, so the tests run the same app.
 * Returns the session store, because Nest does not close it with the app.
 */
export function setupApp(app: NestExpressApplication): {
  close(): Promise<void>;
} {
  const config = app.get(ConfigService);
  const sessionSecret = config.getOrThrow<string>('SESSION_SECRET');
  if (!sessionSecret) {
    throw new Error('SESSION_SECRET must not be empty');
  }

  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('ejs');
  app.use(methodOverride('_method'));

  const sessionStore = new MySQLStore({
    connectionLimit: 10,
    host: config.getOrThrow<string>('DB_HOST'),
    port: Number(config.getOrThrow<string>('DB_PORT')),
    user: config.getOrThrow<string>('DB_USERNAME'),
    password: config.getOrThrow<string>('DB_PASSWORD'),
    database: config.getOrThrow<string>('DB_NAME'),
    createDatabaseTable: true,
  });
  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: sessionStore,
    }),
  );
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  return sessionStore as { close(): Promise<void> };
}
