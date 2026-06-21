import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { LocalPaymentProvider } from './providers/local.provider';
import { StripePaymentProvider } from './providers/stripe.provider';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({ imports: [NotificationsModule], controllers: [PaymentsController], providers: [PaymentsService, LocalPaymentProvider, StripePaymentProvider], exports: [PaymentsService] })
export class PaymentsModule {}
