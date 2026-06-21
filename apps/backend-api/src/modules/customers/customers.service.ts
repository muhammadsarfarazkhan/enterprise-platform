import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, page = 1, limit = 25) {
    return this.prisma.customer.findMany({ where: { tenantId }, include: { user: true, dealer: true, _count: { select: { bookings: true, warranties: true, invoices: true } } }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } });
  }

  async findOne(tenantId: string, id: string) {
    const item = await this.prisma.customer.findFirst({ where: { id, tenantId }, include: { user: true, dealer: true, bookings: { take: 10, orderBy: { createdAt: 'desc' } }, warranties: true, invoices: true } });
    if (!item) throw new NotFoundException('Customer not found');
    return item;
  }

  create(tenantId: string, data: Record<string, unknown>) { return this.prisma.customer.create({ data: { ...data, tenantId } } as never); }
  async update(tenantId: string, id: string, data: Record<string, unknown>) { await this.findOne(tenantId, id); return this.prisma.customer.update({ where: { id }, data } as never); }
}
