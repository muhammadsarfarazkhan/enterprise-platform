import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ReportingService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard(tenantId: string) {
    const [bookings, completedJobs, warranties, customers, dealers, technicians, payments, orders, openClaims, lowStock] = await Promise.all([
      this.prisma.booking.count({ where: { tenantId } }),
      this.prisma.job.count({ where: { tenantId, status: 'COMPLETED' } }),
      this.prisma.warranty.count({ where: { tenantId, status: 'ACTIVE' } }),
      this.prisma.customer.count({ where: { tenantId } }),
      this.prisma.dealer.count({ where: { tenantId } }),
      this.prisma.technician.count({ where: { tenantId } }),
      this.prisma.paymentTransaction.aggregate({ where: { tenantId, status: 'SUCCEEDED' }, _sum: { amount: true } }),
      this.prisma.order.count({ where: { tenantId } }),
      this.prisma.warrantyClaim.count({ where: { tenantId, status: { in: ['OPEN', 'IN_REVIEW'] } } }),
      this.prisma.inventoryStock.count({ where: { quantity: { lte: 5 }, product: { tenantId } } }),
    ]);
    return { bookings, completedJobs, warranties, customers, dealers, technicians, orders, openClaims, lowStock, revenue: payments._sum.amount ?? 0 };
  }

  async operational(tenantId: string) {
    const [bookingStatus, jobStatus, warrantyStatus, orderStatus] = await Promise.all([
      this.prisma.booking.groupBy({ by: ['status'], where: { tenantId }, _count: true }),
      this.prisma.job.groupBy({ by: ['status'], where: { tenantId }, _count: true }),
      this.prisma.warranty.groupBy({ by: ['status'], where: { tenantId }, _count: true }),
      this.prisma.order.groupBy({ by: ['status'], where: { tenantId }, _count: true }),
    ]);
    return { bookingStatus, jobStatus, warrantyStatus, orderStatus };
  }

  async technicianPerformance(tenantId: string) {
    return this.prisma.technician.findMany({
      where: { tenantId },
      include: { user: true, _count: { select: { jobs: true, bookings: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
