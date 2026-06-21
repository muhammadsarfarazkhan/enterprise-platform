import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import { PutObjectCommand, GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { Env } from '@enterprise/config';
import type { StorageProvider, UploadableFile } from './storage.types';

export class S3StorageProvider implements StorageProvider {
  private readonly client: S3Client;

  constructor(private readonly env: Env) {
    this.client = new S3Client({
      region: env.S3_REGION,
      endpoint: env.S3_ENDPOINT,
      forcePathStyle: env.S3_FORCE_PATH_STYLE,
      credentials: env.S3_ACCESS_KEY_ID && env.S3_SECRET_ACCESS_KEY ? {
        accessKeyId: env.S3_ACCESS_KEY_ID,
        secretAccessKey: env.S3_SECRET_ACCESS_KEY,
      } : undefined,
    });
  }

  async saveBuffer(scope: string, file: UploadableFile) {
    if (!this.env.S3_BUCKET) throw new Error('S3_BUCKET is required for S3 storage');
    const safeExt = extname(file.originalname || '').slice(0, 12) || this.extensionFromMime(file.mimetype);
    const key = `${scope}/${randomUUID()}${safeExt}`.replace(/\\/g, '/');
    await this.client.send(new PutObjectCommand({
      Bucket: this.env.S3_BUCKET,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      Metadata: { originalName: file.originalname ?? 'upload' },
    }));
    return {
      key,
      bucket: this.env.S3_BUCKET,
      url: this.env.S3_PUBLIC_BASE_URL ? `${this.env.S3_PUBLIC_BASE_URL}/${key}` : await this.signedReadUrl(key),
      contentType: file.mimetype,
      byteSize: file.size ?? file.buffer.length,
    };
  }

  async signedReadUrl(key: string, expiresInSeconds = 900) {
    if (!this.env.S3_BUCKET) throw new Error('S3_BUCKET is required for S3 storage');
    return getSignedUrl(this.client, new GetObjectCommand({ Bucket: this.env.S3_BUCKET, Key: key }), { expiresIn: expiresInSeconds });
  }

  private extensionFromMime(mime: string) {
    if (mime === 'image/jpeg') return '.jpg';
    if (mime === 'image/png') return '.png';
    if (mime === 'image/webp') return '.webp';
    if (mime === 'application/pdf') return '.pdf';
    return '.bin';
  }
}
