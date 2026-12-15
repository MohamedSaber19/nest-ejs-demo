/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import MySQLStoreFactory from 'express-mysql-session';
import session from 'express-session';
import methodOverride from 'method-override';
import { join } from 'path';
import { AppModule } from './app.module';
import { ErrorPageFilter } from './filters/error-page.filter';

const MySQLStore = MySQLStoreFactory(session);

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const sessionSecret = config.getOrThrow<string>('SESSION_SECRET');
  if (!sessionSecret) {
    throw new Error('SESSION_SECRET must not be empty');
  }

  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('ejs');
  app.use(methodOverride('_method'));
  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: new MySQLStore({
        connectionLimit: 10,
        host: config.getOrThrow<string>('DB_HOST'),
        port: Number(config.getOrThrow<string>('DB_PORT')),
        user: config.getOrThrow<string>('DB_USERNAME'),
        password: config.getOrThrow<string>('DB_PASSWORD'),
        database: config.getOrThrow<string>('DB_NAME'),
        createDatabaseTable: true,
      }),
    }),
  );
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new ErrorPageFilter());

  await app.listen(config.get<string>('PORT') ?? 3000);
}
void bootstrap();
