import { z } from 'zod';

const commaList = (fallback: string) =>
  z.string().default(fallback).transform((value) => value.split(',').map((item) => item.trim()).filter(Boolean));

const optionalUrl = z.string().url().optional().or(z.literal('').transform(() => undefined));
const optionalString = z.string().optional().or(z.literal('').transform(() => undefined));

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  DIRECT_URL: optionalString,
  REDIS_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),
  CORS_ORIGINS: commaList('http://localhost:3000,http://localhost:3001,http://localhost:3002,http://localhost:3003'),

  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  UPLOAD_DIR: z.string().default('./storage/uploads'),
  PUBLIC_FILE_BASE_URL: z.string().url().default('http://localhost:4000/files'),
  S3_BUCKET: optionalString,
  S3_REGION: optionalString,
  S3_ENDPOINT: optionalUrl,
  S3_ACCESS_KEY_ID: optionalString,
  S3_SECRET_ACCESS_KEY: optionalString,
  S3_FORCE_PATH_STYLE: z.coerce.boolean().default(false),
  S3_PUBLIC_BASE_URL: optionalUrl,

  STRIPE_SECRET_KEY: optionalString,
  STRIPE_WEBHOOK_SECRET: optionalString,
  PAYMENT_DEFAULT_PROVIDER: z.enum(['local', 'stripe']).default('local'),

  EMAIL_PROVIDER: z.enum(['console', 'smtp']).default('console'),
  EMAIL_FROM: z.string().email().optional(),
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_SECURE: z.coerce.boolean().default(false),
  SMTP_USER: optionalString,
  SMTP_PASSWORD: optionalString,

  SMS_PROVIDER: z.enum(['console', 'twilio']).default('console'),
  SMS_FROM: optionalString,
  TWILIO_ACCOUNT_SID: optionalString,
  TWILIO_AUTH_TOKEN: optionalString,

  PUSH_PROVIDER: z.enum(['expo', 'firebase', 'none']).default('none'),

  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  METRICS_ENABLED: z.coerce.boolean().default(true),
  E2E_ADMIN_URL: optionalUrl,
  E2E_API_URL: optionalUrl,
});

export type Env = z.infer<typeof envSchema>;

export const loadEnv = (source = process.env): Env => {
  const env = envSchema.parse(source);
  const missing: string[] = [];

  if (env.NODE_ENV === 'production') {
    if (env.PAYMENT_DEFAULT_PROVIDER === 'stripe' && !env.STRIPE_SECRET_KEY) missing.push('STRIPE_SECRET_KEY');
    if (env.PAYMENT_DEFAULT_PROVIDER === 'stripe' && !env.STRIPE_WEBHOOK_SECRET) missing.push('STRIPE_WEBHOOK_SECRET');
    if (env.STORAGE_DRIVER === 's3') {
      if (!env.S3_BUCKET) missing.push('S3_BUCKET');
      if (!env.S3_REGION) missing.push('S3_REGION');
      if (!env.S3_ACCESS_KEY_ID) missing.push('S3_ACCESS_KEY_ID');
      if (!env.S3_SECRET_ACCESS_KEY) missing.push('S3_SECRET_ACCESS_KEY');
    }
    if (env.EMAIL_PROVIDER === 'smtp') {
      if (!env.EMAIL_FROM) missing.push('EMAIL_FROM');
      if (!env.SMTP_HOST) missing.push('SMTP_HOST');
      if (!env.SMTP_USER) missing.push('SMTP_USER');
      if (!env.SMTP_PASSWORD) missing.push('SMTP_PASSWORD');
    }
    if (env.SMS_PROVIDER === 'twilio') {
      if (!env.SMS_FROM) missing.push('SMS_FROM');
      if (!env.TWILIO_ACCOUNT_SID) missing.push('TWILIO_ACCOUNT_SID');
      if (!env.TWILIO_AUTH_TOKEN) missing.push('TWILIO_AUTH_TOKEN');
    }
  }

  if (missing.length) throw new Error(`Missing production environment variables: ${missing.join(', ')}`);
  return env;
};
