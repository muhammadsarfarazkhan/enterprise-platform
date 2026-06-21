import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PortalService {
  constructor(private readonly prisma: PrismaService) {}

  async me(user: any) {
    return this.prisma.user.findFirst({
      where: { id: user.id, tenantId: user.tenantId },
      select: { id: true, email: true, role: true, status: true, dealer: true, technician: true, customer: true },
    });
  }

  async dashboard(user: any) {
    const profile = await this.me(user);
    const tenantId = user.tenantId;
    if (user.role === 'CUSTOMER' && profile?.customer) {
      const [upcomingBookings, warranties, openClaims, payments] = await Promise.all([
        this.prisma.booking.count({ where: { tenantId, customerId: profile.customer.id, status: { notIn: ['COMPLETED', 'CANCELLED'] } } }),
        this.prisma.warranty.count({ where: { tenantId, customerId: profile.customer.id, status: 'ACTIVE' } }),
        this.prisma.warrantyClaim.count({ where: { tenantId, customerId: profile.customer.id, status: { in: ['OPEN', 'IN_REVIEW'] } } }),
        this.prisma.invoice.aggregate({ where: { tenantId, customerId: profile.customer.id }, _sum: { amount: true } }),
      ]);
      return { role: user.role, upcomingBookings, activeWarranties: warranties, openClaims, billedAmount: payments._sum.amount ?? 0 };
    }
    if (user.role === 'DEALER' && profile?.dealer) {
      const [bookings, activeJobs, customers, commissions] = await Promise.all([
        this.prisma.booking.count({ where: { tenantId, dealerId: profile.dealer.id } }),
        this.prisma.job.count({ where: { tenantId, booking: { dealerId: profile.dealer.id }, status: { notIn: ['COMPLETED', 'CANCELLED'] } } }),
        this.prisma.customer.count({ where: { tenantId, dealerId: profile.dealer.id } }),
        this.prisma.dealerCommission.aggregate({ where: { tenantId, dealerId: profile.dealer.id, status: { in: ['PENDING', 'APPROVED'] } }, _sum: { amount: true } }),
      ]);
      return { role: user.role, bookings, activeJobs, customers, unpaidCommissions: commissions._sum.amount ?? 0 };
    }
    if (user.role === 'TECHNICIAN' && profile?.technician) {
      const [assigned, completed, today] = await Promise.all([
        this.prisma.job.count({ where: { tenantId, technicianId: profile.technician.id, status: { notIn: ['COMPLETED', 'CANCELLED'] } } }),
        this.prisma.job.count({ where: { tenantId, technicianId: profile.technician.id, status: 'COMPLETED' } }),
        this.prisma.booking.count({ where: { tenantId, technicianId: profile.technician.id, scheduledDate: { gte: new Date(new Date().setHours(0,0,0,0)) } } }),
      ]);
      return { role: user.role, assignedJobs: assigned, completedJobs: completed, todayBookings: today };
    }
    const [bookings, dealers, technicians, customers, revenue, orders] = await Promise.all([
      this.prisma.booking.count({ where: { tenantId } }),
      this.prisma.dealer.count({ where: { tenantId } }),
      this.prisma.technician.count({ where: { tenantId } }),
      this.prisma.customer.count({ where: { tenantId } }),
      this.prisma.paymentTransaction.aggregate({ where: { tenantId, status: 'SUCCEEDED' }, _sum: { amount: true } }),
      this.prisma.order.count({ where: { tenantId } }),
    ]);
    return { role: user.role, bookings, dealers, technicians, customers, orders, revenue: revenue._sum.amount ?? 0 };
  }

  async bookings(user: any) {
    const profile = await this.me(user);
    const tenantId = user.tenantId;
    const where: any = { tenantId };
    if (user.role === 'CUSTOMER' && profile?.customer) where.customerId = profile.customer.id;
    if (user.role === 'DEALER' && profile?.dealer) where.dealerId = profile.dealer.id;
    if (user.role === 'TECHNICIAN' && profile?.technician) where.technicianId = profile.technician.id;
    return this.prisma.booking.findMany({ where, include: { customer: { include: { user: true } }, dealer: true, technician: { include: { user: true } }, job: true, events: { orderBy: { createdAt: 'desc' } } }, orderBy: { scheduledDate: 'desc' }, take: 50 });
  }

  async warranties(user: any) {
    const profile = await this.me(user);
    const where: any = { tenantId: user.tenantId };
    if (user.role === 'CUSTOMER' && profile?.customer) where.customerId = profile.customer.id;
    if (user.role === 'DEALER' && profile?.dealer) where.job = { booking: { dealerId: profile.dealer.id } };
    return this.prisma.warranty.findMany({ where, include: { customer: { include: { user: true } }, claims: true, job: { include: { booking: true } } }, orderBy: { createdAt: 'desc' }, take: 50 });
  }

  async invoices(user: any) {
    const profile = await this.me(user);
    const where: any = { tenantId: user.tenantId };
    if (user.role === 'CUSTOMER' && profile?.customer) where.customerId = profile.customer.id;
    if (user.role === 'DEALER' && profile?.dealer) where.dealerId = profile.dealer.id;
    return this.prisma.invoice.findMany({ where, include: { payments: true }, orderBy: { createdAt: 'desc' }, take: 50 });
  }
}
