import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class DealersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, page = 1, limit = 25) {
    return this.prisma.dealer.findMany({ where: { tenantId }, include: { user: true, _count: { select: { bookings: true, customers: true, technicians: true } } }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } });
  }

  async findOne(tenantId: string, id: string) {
    const item = await this.prisma.dealer.findFirst({ where: { id, tenantId }, include: { user: true, bookings: { take: 10, orderBy: { createdAt: 'desc' } }, commissions: true } });
    if (!item) throw new NotFoundException('Dealer not found');
    return item;
  }

  create(tenantId: string, data: Record<string, unknown>) { return this.prisma.dealer.create({ data: { ...data, tenantId } } as never); }

  async update(tenantId: string, id: string, data: Record<string, unknown>) { await this.findOne(tenantId, id); return this.prisma.dealer.update({ where: { id }, data } as never); }

  async commissions(tenantId: string, dealerId?: string) {
    return this.prisma.dealerCommission.findMany({ where: { tenantId, ...(dealerId ? { dealerId } : {}) }, include: { dealer: true, booking: true, invoice: true }, orderBy: { createdAt: 'desc' } });
  }

  async approveCommission(tenantId: string, id: string) {
    const found = await this.prisma.dealerCommission.findFirst({ where: { id, tenantId } });
    if (!found) throw new NotFoundException('Commission not found');
    return this.prisma.dealerCommission.update({ where: { id }, data: { status: 'APPROVED' } });
  }

  async markCommissionPaid(tenantId: string, id: string) {
    const found = await this.prisma.dealerCommission.findFirst({ where: { id, tenantId } });
    if (!found) throw new NotFoundException('Commission not found');
    return this.prisma.dealerCommission.update({ where: { id }, data: { status: 'PAID', paidAt: new Date() } });
  }
}
