import request from 'supertest';
import { INestApplication } from '@nestjs/common';
import { PrismaService } from '../src/database/prisma.service';
import { createE2eApp, login, authHeader } from './e2e-app';

describe('Tenant isolation (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let adminToken: string;
  let secondTenantUserId: string;

  beforeAll(async () => {
    app = await createE2eApp();
    prisma = app.get(PrismaService);
    adminToken = (await login(app, 'admin@protectgroup-platform.com')).accessToken;

    const tenant = await prisma.tenant.upsert({
      where: { slug: 'tenant-isolation-test' },
      create: { name: 'Tenant Isolation Test', slug: 'tenant-isolation-test', code: 'TIT' },
      update: {},
    });

    const foreignUser = await prisma.user.upsert({
      where: { tenantId_email: { tenantId: tenant.id, email: 'foreign-user@example.com' } },
      create: {
        tenantId: tenant.id,
        email: 'foreign-user@example.com',
        passwordHash: 'not-used-in-this-test',
        role: 'CUSTOMER',
        status: 'ACTIVE',
      },
      update: {},
    });
    secondTenantUserId = foreignUser.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('does not allow an authenticated tenant to read users from another tenant', async () => {
    await request(app.getHttpServer())
      .get(`/api/v1/users/${secondTenantUserId}`)
      .set(authHeader(adminToken))
      .expect(404);
  });

  it('does not allow tenant id override in mutating requests', async () => {
    const foreignTenant = await prisma.tenant.findUniqueOrThrow({ where: { slug: 'tenant-isolation-test' } });
    const res = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set(authHeader(adminToken))
      .send({
        tenantId: foreignTenant.id,
        email: `should-not-cross-${Date.now()}@example.com`,
        password: 'Password123!',
        role: 'CUSTOMER',
      })
      .expect(400);

    expect(res.body.message).toContain('property tenantId should not exist');
  });
});
