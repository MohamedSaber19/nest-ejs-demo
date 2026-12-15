# Nest EJS Demo

A small store built with [NestJS](https://nestjs.com), server-rendered [EJS](https://ejs.co) pages and MySQL. Users can sign up, log in, and manage products with images.

## Requirements

- Node.js 22.13 or later (24.11 or later for Node 24)
- pnpm
- MySQL running locally

## Setup

1. Install the dependencies:

   ```bash
   pnpm install
   ```

2. Create the database:

   ```sql
   CREATE DATABASE nestmysql;
   ```

3. Copy the example settings, then fill in `JWT_SECRET`, `SESSION_SECRET` and your database login:

   ```bash
   cp .env.example .env
   ```

4. Create the tables:

   ```bash
   pnpm run migration:run
   ```

5. Start the app:

   ```bash
   pnpm run start:dev
   ```

Open <http://localhost:3000/mystore/sign-up> to create an account. If port 3000 is in use, change `PORT` in `.env`.

## Settings

| Variable | Purpose |
| --- | --- |
| `PORT` | Port the app listens on |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | MySQL connection |
| `DB_LOGGING` | `true` prints every SQL query |
| `JWT_SECRET`, `SESSION_SECRET` | Long random values used to sign logins and session cookies |

## Database changes

Tables are only changed by migrations in `src/database/migrations`, never automatically. After editing an entity:

```bash
# 1. Write a migration from the difference between the entities and your database
pnpm run migration:generate src/database/migrations/AddProductDescription

# 2. Read the new file, then apply it
pnpm run migration:run
```

`pnpm run migration:revert` undoes the latest migration, and `pnpm run migration:show` lists which ones have run. A new entity also has to be added to `src/database/database.options.ts`.

## Pages

| URL | Page | Login needed |
| --- | --- | --- |
| `/mystore/sign-up` | Create an account | No |
| `/mystore/login` | Log in | No |
| `/mystore/home` | Product list, with optional `?search=` and `?page=` | Yes |
| `/mystore/add-product` | Add a product | Yes |
| `/product/getById/:id` | Edit a product | Yes |

Product images can be JPG, PNG, GIF, WebP or AVIF, up to 5 MB. They are stored in `public/uploads`, which is not committed.

## Demo data

```bash
pnpm run seed
```

This adds 30 products owned by three demo accounts: `alice`, `bob` and `carol`, all with the password `password123`. Running it again only adds what is missing. Use it for local development only.

## Who can change products

Everyone who is logged in can see all products and add their own. Only a product's owner or an admin can edit or delete it. New accounts are never admins; to make one an admin, run:

```sql
UPDATE users SET role = 'admin' WHERE username = 'your-username';
```

## Tests

```bash
pnpm run test      # unit tests
pnpm run test:e2e  # needs MySQL and a .env file
pnpm run lint
```

The e2e tests create their own database, named after `DB_NAME` plus `_test`, and empty it on every run. Your own data is not touched.
