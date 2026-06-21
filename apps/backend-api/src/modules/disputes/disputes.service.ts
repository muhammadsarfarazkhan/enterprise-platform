import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class DisputesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, page = 1, limit = 25) {
    return this.prisma.dispute.findMany({
      where: { tenantId },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    } as never);
  }

  async findOne(tenantId: string, id: string) {
    const item = await this.prisma.dispute.findFirst({ where: { id, tenantId } } as never);
    if (!item) throw new NotFoundException('Dispute not found');
    return item;
  }

  create(tenantId: string, data: Record<string, unknown>) {
    return this.prisma.dispute.create({ data: { ...data, tenantId } } as never);
  }

  async update(tenantId: string, id: string, data: Record<string, unknown>) {
    await this.findOne(tenantId, id);
    return this.prisma.dispute.update({ where: { id }, data } as never);
  }
}
