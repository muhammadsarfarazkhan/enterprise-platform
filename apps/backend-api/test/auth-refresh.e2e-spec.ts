import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { createE2eApp, login, authHeader } from './e2e-app';

describe('Auth token lifecycle (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createE2eApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('logs in, reads /me, rotates refresh token, and rejects reused refresh token', async () => {
    const session = await login(app, 'admin@protectgroup-platform.com');

    await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set(authHeader(session.accessToken))
      .expect(200)
      .expect(({ body }) => {
        expect(body.email).toBe('admin@protectgroup-platform.com');
        expect(body.permissions).toContain('users:manage');
      });

    const rotated = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: session.refreshToken })
      .expect(201);

    expect(rotated.body.accessToken).toBeTruthy();
    expect(rotated.body.refreshToken).toBeTruthy();
    expect(rotated.body.refreshToken).not.toEqual(session.refreshToken);

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: session.refreshToken })
      .expect(401);
  });
});
