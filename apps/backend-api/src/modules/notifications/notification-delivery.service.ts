import { Injectable } from '@nestjs/common';
import { NotificationChannel } from '@prisma/client';
import { loadEnv } from '@enterprise/config';
import { PrismaService } from '../../database/prisma.service';
import { NotificationsGateway } from './notifications.gateway';
import { ConsoleNotificationProvider } from './providers/console.provider';
import { ExpoPushProvider } from './providers/expo-push.provider';
import { SmtpEmailProvider } from './providers/smtp-email.provider';
import { TwilioSmsProvider } from './providers/twilio-sms.provider';
import type { NotificationProvider } from './providers/notification-provider';

@Injectable()
export class NotificationDeliveryService {
  private readonly env = loadEnv();
  private readonly emailProvider: NotificationProvider = this.env.EMAIL_PROVIDER === 'smtp' ? new SmtpEmailProvider(this.env) : new ConsoleNotificationProvider('email-console');
  private readonly smsProvider: NotificationProvider = this.env.SMS_PROVIDER === 'twilio' ? new TwilioSmsProvider(this.env) : new ConsoleNotificationProvider('sms-console');
  private readonly pushProvider: NotificationProvider = this.env.PUSH_PROVIDER === 'expo' ? new ExpoPushProvider() : new ConsoleNotificationProvider('push-console');

  constructor(private readonly prisma: PrismaService, private readonly gateway: NotificationsGateway) {}

  async deliver(notificationId: string) {
    const notification = await this.prisma.notification.findUnique({ where: { id: notificationId } });
    if (!notification) return;

    const metadata = (notification.metadata ?? {}) as Record<string, unknown>;
    const to = typeof metadata.to === 'string' ? metadata.to : undefined;
    const payload = { to, title: notification.title, body: notification.body, metadata };

    if (notification.channel === NotificationChannel.IN_APP) {
      const room = notification.userId ? `user:${notification.userId}` : `tenant:${notification.tenantId}`;
      this.gateway.emitToRoom(room, 'notification.created', notification);
      await this.recordAttempt(notification.id, 'in-app', 'SENT', { room });
      return;
    }

    const provider = this.providerFor(notification.channel);
    const response = await provider.send(payload);
    await this.recordAttempt(notification.id, response.provider, 'SENT', response);
  }

  private providerFor(channel: NotificationChannel) {
    if (channel === NotificationChannel.EMAIL) return this.emailProvider;
    if (channel === NotificationChannel.SMS) return this.smsProvider;
    if (channel === NotificationChannel.PUSH) return this.pushProvider;
    return new ConsoleNotificationProvider('unknown-console');
  }

  async recordAttempt(notificationId: string, provider: string, status: 'SENT' | 'FAILED', response?: unknown, error?: string) {
    return this.prisma.notificationAttempt.create({
      data: { notificationId, provider, status, response: (response ?? {}) as object, error },
    });
  }
}
