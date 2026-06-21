import { Expo } from 'expo-server-sdk';
import type { DeliveryPayload, NotificationProvider } from './notification-provider';

export class ExpoPushProvider implements NotificationProvider {
  private readonly expo = new Expo();

  async send(payload: DeliveryPayload) {
    if (!payload.to) throw new Error('Expo push token is required');
    if (!Expo.isExpoPushToken(payload.to)) throw new Error('Invalid Expo push token');
    const tickets = await this.expo.sendPushNotificationsAsync([{ to: payload.to, title: payload.title, body: payload.body, data: payload.metadata ?? {} }]);
    return { provider: 'expo', externalId: tickets[0]?.id, response: tickets };
  }
}
