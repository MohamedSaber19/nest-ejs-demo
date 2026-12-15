/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import MySQLStoreFactory from 'express-mysql-session';
import session from 'express-session';
import methodOverride from 'method-override';
import { join } from 'path';
import { AppModule } from './app.module';

const MySQLStore = MySQLStoreFactory(session);

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useStaticAssets(join(__dirname, '..', 'public'));
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('ejs');
  app.use(methodOverride('_method'));
  app.use(
    session({
      secret: 'my random secret !',
      resave: false,
      saveUninitialized: false,
      store: new MySQLStore({
        connectionLimit: 10,
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: '',
        database: 'nestmysql',
        createDatabaseTable: true,
      }),
    }),
  );
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
