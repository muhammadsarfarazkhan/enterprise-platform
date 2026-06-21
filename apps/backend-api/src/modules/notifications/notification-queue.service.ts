import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Job, Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { loadEnv } from '@enterprise/config';
import { PrismaService } from '../../database/prisma.service';
import { NotificationDeliveryService } from './notification-delivery.service';

type NotificationJob = { notificationId: string };

@Injectable()
export class NotificationQueueService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(NotificationQueueService.name);
  private readonly env = loadEnv();
  private queue!: Queue<NotificationJob>;
  private worker!: Worker<NotificationJob>;
  private connection!: IORedis;

  constructor(private readonly prisma: PrismaService, private readonly delivery: NotificationDeliveryService) {}

  async onModuleInit() {
    this.connection = new IORedis(this.env.REDIS_URL, { maxRetriesPerRequest: null });
    this.queue = new Queue<NotificationJob>('notifications', { connection: this.connection });
    this.worker = new Worker<NotificationJob>('notifications', (job) => this.process(job), { connection: this.connection, concurrency: 10 });
  }

  async onModuleDestroy() {
    await this.worker?.close();
    await this.queue?.close();
    await this.connection?.quit();
  }

  enqueue(notificationId: string) {
    return this.queue.add('deliver', { notificationId }, { attempts: 5, backoff: { type: 'exponential', delay: 3_000 }, removeOnComplete: 1000, removeOnFail: 5000 });
  }

  private async process(job: Job<NotificationJob>) {
    const notification = await this.prisma.notification.findUnique({ where: { id: job.data.notificationId } });
    if (!notification) return;

    try {
      await this.delivery.deliver(notification.id);
      await this.prisma.notification.update({ where: { id: notification.id }, data: { status: 'SENT', sentAt: new Date() } });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown notification failure';
      this.logger.error(`Notification ${notification.id} failed: ${message}`);
      await this.delivery.recordAttempt(notification.id, 'queue-worker', 'FAILED', {}, message).catch(() => undefined);
      await this.prisma.notification.update({ where: { id: notification.id }, data: { status: 'FAILED' } });
      throw error;
    }
  }
}
