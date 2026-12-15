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

4. Start the app:

   ```bash
   pnpm run start:dev
   ```

Open <http://localhost:3000/mystore/sign-up> to create an account. If port 3000 is in use, change `PORT` in `.env`.

## Settings

| Variable | Purpose |
| --- | --- |
| `PORT` | Port the app listens on |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | MySQL connection |
| `DB_SYNCHRONIZE` | `true` creates and alters tables to match the entities. Keep it `false` in production, where it can lose data. |
| `DB_LOGGING` | `true` prints every SQL query |
| `JWT_SECRET`, `SESSION_SECRET` | Long random values used to sign logins and session cookies |

The project has no migrations yet, so a new database needs `DB_SYNCHRONIZE=true` on the first start to create its tables.

## Pages

| URL | Page | Login needed |
| --- | --- | --- |
| `/mystore/sign-up` | Create an account | No |
| `/mystore/login` | Log in | No |
| `/mystore/home` | Product list | Yes |
| `/mystore/add-product` | Add a product | Yes |
| `/product/getById/:id` | Edit a product | Yes |

Product images can be JPG, PNG, GIF, WebP or AVIF, up to 5 MB. They are stored in `public/uploads`, which is not committed.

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
