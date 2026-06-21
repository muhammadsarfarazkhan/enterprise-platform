import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  services(tenantId: string, includeInactive = false) {
    return this.prisma.serviceCatalogItem.findMany({
      where: { tenantId, ...(includeInactive ? {} : { active: true }) },
      orderBy: { name: 'asc' },
    });
  }

  async createService(tenantId: string, data: { name: string; description?: string; basePrice: number; durationMinutes?: number; active?: boolean }) {
    return this.prisma.serviceCatalogItem.create({
      data: {
        tenantId,
        name: data.name,
        description: data.description,
        basePrice: data.basePrice,
        durationMinutes: data.durationMinutes ?? 60,
        active: data.active ?? true,
      },
    });
  }

  async updateService(tenantId: string, id: string, data: Record<string, unknown>) {
    const found = await this.prisma.serviceCatalogItem.findFirst({ where: { id, tenantId } });
    if (!found) throw new NotFoundException('Service catalog item not found');
    return this.prisma.serviceCatalogItem.update({ where: { id }, data });
  }

  products(tenantId: string) {
    return this.prisma.product.findMany({
      where: { tenantId, active: true },
      include: { stock: true },
      orderBy: { name: 'asc' },
    });
  }
}
