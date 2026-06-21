import nodemailer from 'nodemailer';
import type { Env } from '@enterprise/config';
import type { DeliveryPayload, NotificationProvider } from './notification-provider';

export class SmtpEmailProvider implements NotificationProvider {
  private readonly transporter;

  constructor(private readonly env: Env) {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER && env.SMTP_PASSWORD ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    });
  }

  async send(payload: DeliveryPayload) {
    if (!payload.to) throw new Error('Email recipient is required');
    const response = await this.transporter.sendMail({
      from: this.env.EMAIL_FROM,
      to: payload.to,
      subject: payload.title,
      text: payload.body,
      html: `<p>${payload.body.replace(/\n/g, '<br/>')}</p>`,
    });
    return { provider: 'smtp', externalId: response.messageId, response };
  }
}
