import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AuthMiddleware } from './middleware/auth/auth.middleware';
import { CurrentUserMiddleware } from './middleware/current-user/current-user.middleware';
import { ProductModule } from './products/module/product/product.module';
import { UserModule } from './user/module/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.getOrThrow<string>('DB_HOST'),
        port: Number(config.getOrThrow<string>('DB_PORT')),
        username: config.getOrThrow<string>('DB_USERNAME'),
        password: config.getOrThrow<string>('DB_PASSWORD'),
        database: config.getOrThrow<string>('DB_NAME'),
        autoLoadEntities: true,
        synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true',
        logging: config.get<string>('DB_LOGGING') === 'true',
      }),
    }),
    ProductModule,
    UserModule,
  ],
  controllers: [AppController],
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
