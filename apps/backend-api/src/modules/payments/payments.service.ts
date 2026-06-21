import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import Stripe from 'stripe';
import { loadEnv } from '@enterprise/config';
import { PrismaService } from '../../database/prisma.service';
import { LocalPaymentProvider } from './providers/local.provider';
import { StripePaymentProvider } from './providers/stripe.provider';
import { ChargeInput, PaymentProvider } from './payment-provider';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class PaymentsService {
  private providers: Record<string, PaymentProvider>;
  private readonly env = loadEnv();

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    local: LocalPaymentProvider,
    stripe: StripePaymentProvider,
  ) {
    this.providers = { local, stripe };
  }

  async charge(providerName: string, input: ChargeInput) {
    if (input.idempotencyKey) {
      const existing = await this.prisma.paymentTransaction.findFirst({ where: { tenantId: input.tenantId, idempotencyKey: input.idempotencyKey } });
      if (existing) return existing;
    }

    const provider = this.providers[providerName];
    if (!provider) throw new BadRequestException('Unsupported payment provider');
    const result = await provider.charge(input);
    return this.prisma.paymentTransaction.create({
      data: {
        tenantId: input.tenantId,
        invoiceId: input.invoiceId,
        provider: provider.name,
        providerRef: result.providerRef,
        idempotencyKey: input.idempotencyKey,
        amount: input.amount,
        currency: input.currency,
        status: result.status,
        metadata: { ...(input.metadata ?? {}), ...(result.metadata ?? {}) },
      },
    });
  }

  async refund(tenantId: string, paymentId: string, data: { amount?: number; reason?: string }) {
    const payment = await this.prisma.paymentTransaction.findFirst({ where: { id: paymentId, tenantId } });
    if (!payment) throw new NotFoundException('Payment not found');
    const provider = this.providers[payment.provider];
    const result = provider?.refund ? await provider.refund({ paymentId: payment.providerRef ?? payment.id, amount: data.amount, reason: data.reason }) : undefined;
    const refund = await this.prisma.refund.create({
      data: {
        paymentId: payment.id,
        providerRef: result?.providerRef,
        amount: data.amount ?? Number(payment.amount),
        reason: data.reason,
        status: result?.status ?? 'PENDING',
      },
    });
    await this.prisma.paymentTransaction.update({ where: { id: payment.id }, data: { status: 'REFUNDED' } });
    return refund;
  }

  async handleStripeWebhook(signature: string | undefined, rawBody: Buffer) {
    if (!this.env.STRIPE_SECRET_KEY || !this.env.STRIPE_WEBHOOK_SECRET) throw new BadRequestException('Stripe webhooks are not configured');
    if (!signature) throw new BadRequestException('Missing Stripe signature');
    const stripe = new Stripe(this.env.STRIPE_SECRET_KEY);
    const event = stripe.webhooks.constructEvent(rawBody, signature, this.env.STRIPE_WEBHOOK_SECRET);

    const existing = await this.prisma.paymentWebhookEvent.findUnique({ where: { providerEventId: event.id } });
    if (existing) return { received: true, duplicate: true };

    await this.prisma.paymentWebhookEvent.create({ data: { provider: 'stripe', providerEventId: event.id, type: event.type, payload: event as unknown as object } });

    if (event.type === 'payment_intent.succeeded' || event.type === 'payment_intent.payment_failed') {
      const intent = event.data.object as Stripe.PaymentIntent;
      const status = event.type === 'payment_intent.succeeded' ? 'SUCCEEDED' : 'FAILED';
      const payment = await this.prisma.paymentTransaction.findFirst({ where: { provider: 'stripe', providerRef: intent.id } });
      if (payment) {
        await this.prisma.paymentTransaction.update({ where: { id: payment.id }, data: { status, metadata: { ...(payment.metadata as object), stripeStatus: intent.status } } });
        if (payment.invoiceId && status === 'SUCCEEDED') await this.prisma.invoice.update({ where: { id: payment.invoiceId }, data: { status: 'PAID' } });
        await this.notifications.create(payment.tenantId, { title: `Payment ${status.toLowerCase()}`, body: `Payment ${intent.id} ${status.toLowerCase()}.`, channel: 'IN_APP', metadata: { paymentId: payment.id } });
      }
    }

    return { received: true };
  }
}
