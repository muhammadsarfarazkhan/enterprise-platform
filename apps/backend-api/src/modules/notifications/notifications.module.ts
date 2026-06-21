import { Module } from '@nestjs/common';
import { NotificationsGateway } from './notifications.gateway';
import { NotificationsService } from './notifications.service';
import { NotificationQueueService } from './notification-queue.service';
import { NotificationDeliveryService } from './notification-delivery.service';

@Module({ providers: [NotificationsGateway, NotificationsService, NotificationDeliveryService, NotificationQueueService], exports: [NotificationsService] })
export class NotificationsModule {}
