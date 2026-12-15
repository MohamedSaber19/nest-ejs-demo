import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { existsSync, readFileSync } from 'fs';
import { createConnection } from 'mysql2/promise';
import { join } from 'path';
import { AppModule } from 'src/app.module';
import { setupApp } from 'src/app.setup';
import { getDatabaseOptions } from 'src/database/database.options';
import { DataSource } from 'typeorm';
import { parseEnv } from 'util';

/**
 * Starts the real app on an empty test database, named after the one in .env
 * plus "_test". Your own database is never touched.
 */
export async function createTestApp() {
  useTestDatabase();
  await createEmptyDatabase();

  const module = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = module.createNestApplication<NestExpressApplication>();
  const sessionStore = setupApp(app);
  await app.init();

  return {
    app,
    close: async () => {
      await app.close();
      await sessionStore.close();
    },
  };
}

function useTestDatabase() {
  const fromFile = existsSync('.env')
    ? parseEnv(readFileSync('.env', 'utf8'))
    : {};
  // Real environment variables win over .env, just like in the app.
  Object.assign(process.env, { ...fromFile, ...process.env });

  const name = process.env.DB_NAME;
  if (!name) {
    throw new Error('DB_NAME is not set');
  }
  process.env.DB_NAME = name.endsWith('_test') ? name : `${name}_test`;
  process.env.DB_LOGGING = 'false';
}

async function createEmptyDatabase() {
  const config = new ConfigService();
  const name = config.getOrThrow<string>('DB_NAME');
  // The next lines delete everything in this database, so check once more.
  if (!name.endsWith('_test')) {
    throw new Error(`Refusing to empty "${name}": not a test database`);
  }

  const connection = await createConnection({
    host: config.getOrThrow<string>('DB_HOST'),
    port: Number(config.getOrThrow<string>('DB_PORT')),
    user: config.getOrThrow<string>('DB_USERNAME'),
    password: config.getOrThrow<string>('DB_PASSWORD'),
  });
  await connection.query('DROP DATABASE IF EXISTS ??', [name]);
  await connection.query('CREATE DATABASE ??', [name]);
  await connection.end();

  // Building the tables with the migrations tests the migrations as well.
  const dataSource = new DataSource({
    ...getDatabaseOptions(config),
    migrations: [join(__dirname, '../src/database/migrations/*.ts')],
  });
  await dataSource.initialize();
  await dataSource.runMigrations();
  await dataSource.destroy();
}
