import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const password = 'Password123!';

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'protect-group-platform' },
    update: {},
    create: { name: 'Protect Group Platform', slug: 'protect-group-platform', code: 'PGP' },
  });

  const passwordHash = await bcrypt.hash(password, 12);
  const makeUser = (email: string, role: Role) => prisma.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email } },
    update: { passwordHash, role, status: 'ACTIVE' },
    create: { tenantId: tenant.id, email, passwordHash, role, status: 'ACTIVE' },
  });

  const admin = await makeUser('admin@protectgroup-platform.com', 'SUPER_ADMIN');
  const dealerUser = await makeUser('dealers@protectgroup-network.com', 'DEALER');
  const technicianUser = await makeUser('technicians@fieldservice-app.com', 'TECHNICIAN');
  const customerUser = await makeUser('customers@lockpay-services.com', 'CUSTOMER');

  const dealer = await prisma.dealer.upsert({
    where: { userId: dealerUser.id },
    update: { status: 'APPROVED', companyName: 'Protect Dealer Network', commissionRate: 10 },
    create: { tenantId: tenant.id, userId: dealerUser.id, companyName: 'Protect Dealer Network', address: 'Demo Dealer Address', commissionRate: 10, status: 'APPROVED' },
  });

  const technician = await prisma.technician.upsert({
    where: { userId: technicianUser.id },
    update: { dealerId: dealer.id, availability: 'AVAILABLE', skills: ['Lock repair', 'Warranty service'] },
    create: { tenantId: tenant.id, userId: technicianUser.id, dealerId: dealer.id, skills: ['Lock repair', 'Warranty service'], availability: 'AVAILABLE' },
  });

  const customer = await prisma.customer.upsert({
    where: { userId: customerUser.id },
    update: { dealerId: dealer.id, phone: '+15550000000', address: 'Demo Customer Address' },
    create: { tenantId: tenant.id, userId: customerUser.id, dealerId: dealer.id, phone: '+15550000000', address: 'Demo Customer Address' },
  });

  await prisma.serviceCatalogItem.upsert({
    where: { id: 'seed-service-lock-service' },
    update: {},
    create: { id: 'seed-service-lock-service', tenantId: tenant.id, name: 'Standard Lock Service', description: 'Field service visit with warranty eligibility.', basePrice: 149, durationMinutes: 60, active: true },
  });

  const product = await prisma.product.upsert({
    where: { tenantId_sku: { tenantId: tenant.id, sku: 'PART-LOCK-001' } },
    update: { name: 'Premium Lock Cylinder', price: 49, active: true },
    create: { tenantId: tenant.id, sku: 'PART-LOCK-001', name: 'Premium Lock Cylinder', description: 'Demo spare part for jobs and store orders.', price: 49, active: true },
  });

  await prisma.inventoryStock.upsert({
    where: { productId_location: { productId: product.id, location: 'Main Warehouse' } },
    update: { quantity: 50 },
    create: { productId: product.id, location: 'Main Warehouse', quantity: 50 },
  });

  const booking = await prisma.booking.upsert({
    where: { id: 'seed-booking-001' },
    update: {},
    create: { id: 'seed-booking-001', tenantId: tenant.id, customerId: customer.id, dealerId: dealer.id, technicianId: technician.id, scheduledDate: new Date(Date.now() + 86400000), status: 'ASSIGNED', notes: 'Seed demo booking' },
  });

  await prisma.job.upsert({
    where: { bookingId: booking.id },
    update: { technicianId: technician.id, status: 'ASSIGNED' },
    create: { tenantId: tenant.id, bookingId: booking.id, technicianId: technician.id, status: 'ASSIGNED', checklist: { identityVerified: false, serviceCompleted: false }, partsUsed: [] },
  });

  await prisma.bookingEvent.create({ data: { tenantId: tenant.id, bookingId: booking.id, actorUserId: admin.id, type: 'SEED_CREATED', notes: 'Demo workflow seeded' } }).catch(() => undefined);

  const invoice = await prisma.invoice.upsert({
    where: { tenantId_number: { tenantId: tenant.id, number: 'INV-SEED-001' } },
    update: {},
    create: { tenantId: tenant.id, customerId: customer.id, dealerId: dealer.id, number: 'INV-SEED-001', amount: 149, status: 'ISSUED', dueDate: new Date(Date.now() + 7 * 86400000) },
  });

  await prisma.dealerCommission.create({ data: { tenantId: tenant.id, dealerId: dealer.id, bookingId: booking.id, invoiceId: invoice.id, amount: 14.9, status: 'PENDING' } }).catch(() => undefined);

  console.log('Seed complete');
  console.log({ tenant: tenant.slug, password, accounts: [admin.email, dealerUser.email, technicianUser.email, customerUser.email] });
}

main().finally(async () => prisma.$disconnect());
