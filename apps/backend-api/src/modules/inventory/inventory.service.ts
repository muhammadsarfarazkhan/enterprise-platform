import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InventoryMovementType } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, page = 1, limit = 25) {
    return this.prisma.product.findMany({
      where: { tenantId },
      include: { stock: true, movements: { orderBy: { createdAt: 'desc' }, take: 10 } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const item = await this.prisma.product.findFirst({ where: { id, tenantId }, include: { stock: true, movements: true } });
    if (!item) throw new NotFoundException('Inventory product not found');
    return item;
  }

  create(tenantId: string, data: { sku: string; name: string; description?: string; price: number; active?: boolean; initialStock?: number; location?: string }) {
    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({ data: { tenantId, sku: data.sku, name: data.name, description: data.description, price: data.price, active: data.active ?? true } });
      if ((data.initialStock ?? 0) > 0) {
        const location = data.location ?? 'Main Warehouse';
        await tx.inventoryStock.create({ data: { productId: product.id, location, quantity: data.initialStock ?? 0 } });
        await tx.inventoryMovement.create({ data: { productId: product.id, type: 'PURCHASE', quantity: data.initialStock ?? 0, reason: 'Initial stock' } });
      }
      return product;
    });
  }

  async update(tenantId: string, id: string, data: Record<string, unknown>) {
    await this.findOne(tenantId, id);
    return this.prisma.product.update({ where: { id }, data });
  }

  async moveStock(tenantId: string, productId: string, data: { type: InventoryMovementType; quantity: number; location?: string; reason?: string }) {
    if (!Number.isInteger(data.quantity) || data.quantity === 0) throw new BadRequestException('Quantity must be a non-zero integer');
    const product = await this.prisma.product.findFirst({ where: { id: productId, tenantId } });
    if (!product) throw new NotFoundException('Inventory product not found');
    const location = data.location ?? 'Main Warehouse';
    return this.prisma.$transaction(async (tx) => {
      const stock = await tx.inventoryStock.upsert({ where: { productId_location: { productId, location } }, update: { quantity: { increment: data.quantity } }, create: { productId, location, quantity: data.quantity } });
      const movement = await tx.inventoryMovement.create({ data: { productId, type: data.type, quantity: data.quantity, reason: data.reason } });
      return { stock, movement };
    });
  }
}
