import twilio from 'twilio';
import type { Env } from '@enterprise/config';
import type { DeliveryPayload, NotificationProvider } from './notification-provider';

export class TwilioSmsProvider implements NotificationProvider {
  private readonly client;

  constructor(private readonly env: Env) {
    if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN) throw new Error('Twilio credentials are missing');
    this.client = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);
  }

  async send(payload: DeliveryPayload) {
    if (!payload.to) throw new Error('SMS recipient is required');
    const response = await this.client.messages.create({
      from: this.env.SMS_FROM,
      to: payload.to,
      body: `${payload.title}
${payload.body}`.slice(0, 1500),
    });
    return { provider: 'twilio', externalId: response.sid, response: { status: response.status } };
  }
}
