import { BadRequestException, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { loadEnv } from '@enterprise/config';
import { ChargeInput, PaymentProvider, PaymentProviderResult, RefundInput } from '../payment-provider';

@Injectable()
export class StripePaymentProvider implements PaymentProvider {
  name = 'stripe';
  private readonly env = loadEnv();
  private readonly stripe?: Stripe;

  constructor() {
    if (this.env.STRIPE_SECRET_KEY) {
      this.stripe = new Stripe(this.env.STRIPE_SECRET_KEY);
    }
  }

  async charge(input: ChargeInput): Promise<PaymentProviderResult> {
    if (!this.stripe) throw new BadRequestException('Stripe is not configured');
    const intent = await this.stripe.paymentIntents.create({
      amount: Math.round(input.amount * 100),
      currency: input.currency.toLowerCase(),
      payment_method: input.source,
      confirm: Boolean(input.source),
      automatic_payment_methods: input.source ? undefined : { enabled: true },
      metadata: { tenantId: input.tenantId, invoiceId: input.invoiceId ?? '', ...(input.metadata ?? {}) },
    }, input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : undefined);

    return {
      providerRef: intent.id,
      status: intent.status === 'succeeded' ? 'SUCCEEDED' : intent.status === 'requires_payment_method' ? 'FAILED' : 'PENDING',
      metadata: { clientSecret: intent.client_secret, stripeStatus: intent.status },
    };
  }

  async refund(input: RefundInput): Promise<PaymentProviderResult> {
    if (!this.stripe) throw new BadRequestException('Stripe is not configured');
    const refund = await this.stripe.refunds.create({
      payment_intent: input.paymentId,
      amount: input.amount ? Math.round(input.amount * 100) : undefined,
      reason: input.reason === 'fraudulent' || input.reason === 'duplicate' || input.reason === 'requested_by_customer' ? input.reason : undefined,
    });
    return { providerRef: refund.id, status: refund.status === 'succeeded' ? 'REFUNDED' : 'PENDING', metadata: { stripeStatus: refund.status } };
  }
}
