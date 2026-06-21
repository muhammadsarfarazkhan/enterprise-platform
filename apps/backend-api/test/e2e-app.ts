import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';

export async function createE2eApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication();
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));
  await app.init();
  return app;
}

export async function login(app: INestApplication, email: string, password = 'Password123!') {
  const res = await request(app.getHttpServer()).post('/api/v1/auth/login').send({ email, password }).expect(201);
  return res.body as { accessToken: string; refreshToken: string; user: { id: string; tenantId: string; role: string; permissions: string[] } };
}

export const authHeader = (token: string) => ({ Authorization: `Bearer ${token}` });
