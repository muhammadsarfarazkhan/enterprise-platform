import { INestApplication } from '@nestjs/common';
import { PrismaService } from '../src/database/prisma.service';
import { createE2eApp } from './e2e-app';
import { WarrantiesService } from '../src/modules/warranties/warranties.service';

describe('Warranty automation (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let warranties: WarrantiesService;

  beforeAll(async () => {
    app = await createE2eApp();
    prisma = app.get(PrismaService);
    warranties = app.get(WarrantiesService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates only one warranty per completed job', async () => {
    const admin = await prisma.user.findFirstOrThrow({ where: { email: 'admin@protectgroup-platform.com' } });
    const customerUser = await prisma.user.findFirstOrThrow({ where: { email: 'customers@lockpay-services.com' } });
    const customer = await prisma.customer.findFirstOrThrow({ where: { userId: customerUser.id } });

    const booking = await prisma.booking.create({
      data: {
        tenantId: admin.tenantId,
        customerId: customer.id,
        scheduledDate: new Date(Date.now() + 86400000),
        status: 'COMPLETED',
      },
    });
    const job = await prisma.job.create({
      data: { tenantId: admin.tenantId, bookingId: booking.id, status: 'COMPLETED', completedAt: new Date() },
    });

    const first = await warranties.createForCompletedJob(admin.tenantId, job.id);
    const second = await warranties.createForCompletedJob(admin.tenantId, job.id);

    expect(second.id).toEqual(first.id);
    expect(first.warrantyNumber).toMatch(/^W-/);
  });
});
