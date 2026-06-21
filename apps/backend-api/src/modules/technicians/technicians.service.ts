import { Injectable, NotFoundException } from '@nestjs/common';
import { AvailabilityStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class TechniciansService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, page = 1, limit = 25) {
    return this.prisma.technician.findMany({ where: { tenantId }, include: { user: true, dealer: true, _count: { select: { jobs: true } } }, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: 'desc' } });
  }

  async findOne(tenantId: string, id: string) {
    const item = await this.prisma.technician.findFirst({ where: { id, tenantId }, include: { user: true, dealer: true, jobs: { take: 10, orderBy: { createdAt: 'desc' } } } });
    if (!item) throw new NotFoundException('Technician not found');
    return item;
  }

  create(tenantId: string, data: Record<string, unknown>) { return this.prisma.technician.create({ data: { ...data, tenantId } } as never); }
  async update(tenantId: string, id: string, data: Record<string, unknown>) { await this.findOne(tenantId, id); return this.prisma.technician.update({ where: { id }, data } as never); }

  async updateAvailability(tenantId: string, userId: string, availability: AvailabilityStatus, latitude?: number, longitude?: number) {
    const technician = await this.prisma.technician.findFirst({ where: { tenantId, userId } });
    if (!technician) throw new NotFoundException('Technician profile not found');
    return this.prisma.technician.update({ where: { id: technician.id }, data: { availability, latitude, longitude } });
  }
}
