import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Product } from './entities/product';

import { JwtModule } from '@nestjs/jwt';
import { User } from './entities/user';
import { AuthMiddleware } from './middleware/auth/auth.middleware';
import { CurrentUserMiddleware } from './middleware/current-user/current-user.middleware';
import { ProductModule } from './products/module/product/product.module';
import { UserModule } from './user/module/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, User]),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'nestmysql',
      entities: [Product, User],
      synchronize: true,
      autoLoadEntities: true,
      logging: true,
    }),
    JwtModule.register({
      secret: 'my random secret !',
      signOptions: { expiresIn: '60m' },
    }),
    ProductModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CurrentUserMiddleware).forRoutes('*');
    consumer
      .apply(AuthMiddleware)
      .exclude(
        {
          path: '/mystore/login',
          method: RequestMethod.ALL,
        },
        {
          path: '/mystore/sign-up',
          method: RequestMethod.ALL,
        },
        {
          path: '/user/logout',
          method: RequestMethod.ALL,
        },
        {
          path: 'user/login',
          method: RequestMethod.ALL,
        },
        {
          path: 'user/sign-up',
          method: RequestMethod.POST,
        },
      )
      .forRoutes('*');
  }
}
