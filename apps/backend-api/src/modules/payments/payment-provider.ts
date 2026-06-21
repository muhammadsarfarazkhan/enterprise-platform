export type PaymentProviderResult = {
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED';
  providerRef?: string;
  metadata?: Record<string, unknown>;
};

export type ChargeInput = {
  tenantId: string;
  invoiceId?: string;
  amount: number;
  currency: string;
  source?: string;
  idempotencyKey?: string;
  metadata?: Record<string, unknown>;
};

export type RefundInput = {
  paymentId: string;
  amount?: number;
  reason?: string;
};

export interface PaymentProvider {
  name: string;
  charge(input: ChargeInput): Promise<PaymentProviderResult>;
  refund?(input: RefundInput): Promise<PaymentProviderResult>;
}
