import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createE2eApp, login, authHeader } from './e2e-app';

describe('Payments (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    app = await createE2eApp();
    token = (await login(app, 'admin@protectgroup-platform.com')).accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('charges idempotently and refunds through the payment abstraction', async () => {
    const idempotencyKey = `e2e-${Date.now()}`;
    const first = await request(app.getHttpServer())
      .post('/api/v1/payments/charge')
      .set(authHeader(token))
      .set('Idempotency-Key', idempotencyKey)
      .send({ provider: 'local', amount: 49.99, currency: 'USD', metadata: { test: true } })
      .expect(201);

    const second = await request(app.getHttpServer())
      .post('/api/v1/payments/charge')
      .set(authHeader(token))
      .set('Idempotency-Key', idempotencyKey)
      .send({ provider: 'local', amount: 49.99, currency: 'USD', metadata: { test: true } })
      .expect(201);

    expect(second.body.id).toEqual(first.body.id);

    await request(app.getHttpServer())
      .post(`/api/v1/payments/${first.body.id}/refund`)
      .set(authHeader(token))
      .send({ amount: 10, reason: 'requested_by_customer' })
      .expect(201)
      .expect(({ body }) => {
        expect(body.status).toBe('REFUNDED');
      });
  });
});
