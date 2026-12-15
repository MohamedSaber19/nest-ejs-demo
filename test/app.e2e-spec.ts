import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

// Uses the database configured in .env, but only sends logged-out requests.
describe('Logged-out visitors (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(['/mystore/home', '/mystore/add-product', '/product/getById/1'])(
    'redirects %s to the login page',
    (path) =>
      request(app.getHttpServer())
        .get(path)
        .expect(302)
        .expect('Location', '/mystore/login'),
  );
});
