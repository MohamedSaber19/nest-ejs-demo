import request from 'supertest';
import { createTestApp } from './create-test-app';

type TestApp = Awaited<ReturnType<typeof createTestApp>>;

describe('My Store (e2e)', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  afterAll(async () => {
    await testApp?.close();
  });

  const visitor = () => request(testApp.app.getHttpServer());

  /** Signs up and logs in. The agent keeps the session cookie, like a browser. */
  async function loginAs(username: string) {
    const agent = request.agent(testApp.app.getHttpServer());
    const account = { username, password: 'secret' };
    await agent.post('/user/sign-up').type('form').send(account).expect(302);
    await agent
      .post('/user/login')
      .type('form')
      .send(account)
      .expect('Location', '/mystore/home');
    return agent;
  }

  it.each(['/mystore/home', '/mystore/add-product', '/product/getById/1'])(
    'redirects a logged-out visitor from %s to login',
    (path) =>
      visitor().get(path).expect(302).expect('Location', '/mystore/login'),
  );

  it('does not log in with a wrong password', async () => {
    await loginAs('dave');
    const agent = request.agent(testApp.app.getHttpServer());

    await agent
      .post('/user/login')
      .type('form')
      .send({ username: 'dave', password: 'wrong' })
      .expect('Location', /Invalid%20password/);

    await agent.get('/mystore/home').expect('Location', '/mystore/login');
  });

  it('lets only the owner change a product', async () => {
    const alice = await loginAs('alice');
    await alice
      .post('/product/create')
      .field({ name: 'Kiwi', price: '2.50' })
      .expect('Location', '/mystore/home');

    const home = await alice.get('/mystore/home').expect(200);
    expect(home.text).toContain('Welcome, alice');
    expect(home.text).toContain('Kiwi');
    const editUrl = /\/product\/getById\/\d+/.exec(home.text)?.[0];
    expect(editUrl).toBeDefined();
    const updateUrl = editUrl!.replace('getById', 'update') + '?_method=PUT';

    const bob = await loginAs('bob');
    const bobsHome = await bob.get('/mystore/home').expect(200);
    expect(bobsHome.text).toContain('Kiwi');
    expect(bobsHome.text).not.toContain(editUrl);
    await bob.get(editUrl!).expect(403);
    await bob
      .post(updateUrl)
      .field({ name: 'Stolen', price: '1' })
      .expect(403)
      .expect(/You can only change your own products/);

    await alice
      .post(updateUrl)
      .field({ name: 'Golden Kiwi', price: '3' })
      .expect('Location', '/mystore/home');
    const updated = await alice.get('/mystore/home');
    expect(updated.text).toContain('Golden Kiwi');
    expect(updated.text).not.toContain('Stolen');
  });

  it('shows an error page for an invalid product', async () => {
    const carol = await loginAs('carol');

    await carol
      .post('/product/create')
      .field({ name: 'Free', price: '-1' })
      .expect(400)
      .expect(/Price must be greater than 0/);

    const home = await carol.get('/mystore/home');
    expect(home.text).not.toContain('Free');
  });
});
