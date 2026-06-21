export type DeliveryPayload = {
  to?: string;
  title: string;
  body: string;
  metadata?: Record<string, unknown>;
};

export interface NotificationProvider {
  send(payload: DeliveryPayload): Promise<{ provider: string; externalId?: string; response?: unknown }>;
}
