import type { DeliveryPayload, NotificationProvider } from './notification-provider';

export class ConsoleNotificationProvider implements NotificationProvider {
  constructor(private readonly name: string) {}

  async send(payload: DeliveryPayload) {
    console.log(`[notification:${this.name}]`, JSON.stringify(payload));
    return { provider: this.name, response: { delivered: true, mode: 'console' } };
  }
}
