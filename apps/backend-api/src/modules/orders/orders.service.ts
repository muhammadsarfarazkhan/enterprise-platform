import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, page = 1, limit = 25, user?: any) {
    const where: any = { tenantId };
    if (user?.role === 'CUSTOMER') {
      const customer = await this.prisma.customer.findFirst({ where: { tenantId, userId: user.id } });
      where.customerId = customer?.id ?? '__none__';
    }
    if (user?.role === 'DEALER') {
      const dealer = await this.prisma.dealer.findFirst({ where: { tenantId, userId: user.id } });
      where.dealerId = dealer?.id ?? '__none__';
    }
    return this.prisma.order.findMany({
      where,
      include: { customer: { include: { user: true } }, dealer: true, items: { include: { product: true } } },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async cart(tenantId: string, customerUserId: string) {
    const customer = await this.prisma.customer.findFirst({ where: { tenantId, userId: customerUserId } });
    if (!customer) throw new NotFoundException('Customer profile not found');
    return this.prisma.cartItem.findMany({ where: { tenantId, customerId: customer.id }, include: { product: true }, orderBy: { createdAt: 'desc' } });
  }

  async addToCart(tenantId: string, customerUserId: string, productId: string, quantity = 1) {
    const customer = await this.prisma.customer.findFirst({ where: { tenantId, userId: customerUserId } });
    if (!customer) throw new NotFoundException('Customer profile not found');
    const product = await this.prisma.product.findFirst({ where: { tenantId, id: productId, active: true } });
    if (!product) throw new NotFoundException('Product not found');
    return this.prisma.cartItem.upsert({
      where: { tenantId_customerId_productId: { tenantId, customerId: customer.id, productId } },
      update: { quantity: { increment: quantity } },
      create: { tenantId, customerId: customer.id, productId, quantity },
      include: { product: true },
    });
  }

  async checkout(tenantId: string, customerUserId: string) {
    const customer = await this.prisma.customer.findFirst({ where: { tenantId, userId: customerUserId } });
    if (!customer) throw new NotFoundException('Customer profile not found');
    const items = await this.prisma.cartItem.findMany({ where: { tenantId, customerId: customer.id }, include: { product: true } });
    if (items.length === 0) throw new BadRequestException('Cart is empty');
    const subtotal = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    const tax = Math.round(subtotal * 0.0 * 100) / 100;
    const total = subtotal + tax;
    const number = `ORD-${Date.now()}`;

    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          tenantId,
          customerId: customer.id,
          dealerId: customer.dealerId,
          number,
          status: 'PLACED',
          subtotal,
          tax,
          total,
          items: { create: items.map((item) => ({ productId: item.productId, quantity: item.quantity, unitPrice: item.product.price, total: Number(item.product.price) * item.quantity })) },
        },
        include: { items: { include: { product: true } } },
      });
      for (const item of items) {
        await tx.inventoryMovement.create({ data: { productId: item.productId, type: 'SALE', quantity: -item.quantity, reason: `Order ${number}` } });
        const firstStock = await tx.inventoryStock.findFirst({ where: { productId: item.productId }, orderBy: { createdAt: 'asc' } });
        if (firstStock) await tx.inventoryStock.update({ where: { id: firstStock.id }, data: { quantity: { decrement: item.quantity } } });
      }
      await tx.cartItem.deleteMany({ where: { tenantId, customerId: customer.id } });
      return order;
    });
  }

  async updateStatus(tenantId: string, id: string, status: 'DRAFT' | 'PLACED' | 'PAID' | 'FULFILLED' | 'CANCELLED' | 'REFUNDED') {
    const order = await this.prisma.order.findFirst({ where: { id, tenantId } });
    if (!order) throw new NotFoundException('Order not found');
    return this.prisma.order.update({ where: { id }, data: { status } });
  }
}
