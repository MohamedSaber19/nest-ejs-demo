import { ConfigService } from '@nestjs/config';
import { existsSync } from 'fs';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { getDatabaseOptions } from './database.options';

// Used only by the migration commands. They run outside Nest, so nothing has
// loaded .env yet. Without a .env file, real environment variables are used.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default new DataSource({
  ...getDatabaseOptions(new ConfigService()),
  migrations: [join(__dirname, 'migrations', '*.js')],
});
