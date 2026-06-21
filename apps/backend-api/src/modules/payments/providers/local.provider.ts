import { Injectable } from '@nestjs/common';
import { ChargeInput, PaymentProvider, PaymentProviderResult, RefundInput } from '../payment-provider';

@Injectable()
export class LocalPaymentProvider implements PaymentProvider {
  name = 'local';

  async charge(input: ChargeInput): Promise<PaymentProviderResult> {
    return {
      status: 'SUCCEEDED',
      providerRef: `local_${Date.now()}`,
      metadata: { source: input.source ?? 'manual', mode: 'local' },
    };
  }

  async refund(input: RefundInput): Promise<PaymentProviderResult> {
    return { status: 'REFUNDED', providerRef: `local_refund_${Date.now()}`, metadata: { paymentId: input.paymentId, reason: input.reason } };
  }
}
