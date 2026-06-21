import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationQueueService } from './notification-queue.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService, private readonly gateway: NotificationsGateway, private readonly queue: NotificationQueueService) {}

  async create(tenantId: string, data: { userId?: string; title: string; body: string; channel?: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP'; metadata?: Record<string, unknown> }) {
    const notification = await this.prisma.notification.create({ data: { tenantId, channel: data.channel ?? 'IN_APP', title: data.title, body: data.body, userId: data.userId, metadata: data.metadata ?? {} } });
    await this.queue.enqueue(notification.id);
    return notification;
  }

  async emitToTechnician(technicianId: string, title: string, payload: unknown) {
    this.gateway.emitToRoom(`technician:${technicianId}`, 'job.assigned', { title, payload });
  }

  async emitToCustomer(customerId: string, title: string, payload: unknown) {
    this.gateway.emitToRoom(`customer:${customerId}`, 'job.completed', { title, payload });
  }

  async emitToDealer(dealerId: string, title: string, payload: unknown) {
    this.gateway.emitToRoom(`dealer:${dealerId}`, 'dealer.update', { title, payload });
  }
}
