import { ConfigService } from '@nestjs/config';
import { Product } from 'src/entities/product';
import { User } from 'src/entities/user';
import type { DataSourceOptions } from 'typeorm';

/** Database settings shared by the app and the migration commands. */
export function getDatabaseOptions(config: ConfigService): DataSourceOptions {
  return {
    type: 'mysql',
    host: config.getOrThrow<string>('DB_HOST'),
    port: Number(config.getOrThrow<string>('DB_PORT')),
    username: config.getOrThrow<string>('DB_USERNAME'),
    password: config.getOrThrow<string>('DB_PASSWORD'),
    database: config.getOrThrow<string>('DB_NAME'),
    logging: config.get<string>('DB_LOGGING') === 'true',
    // Add every new entity here, so the app and the migrations both know it.
    entities: [User, Product],
    // Tables are only ever changed by migrations.
    synchronize: false,
  };
}
