import { BadRequestException, Injectable } from '@nestjs/common';
import { loadEnv } from '@enterprise/config';
import { LocalStorageProvider } from './local-storage.provider';
import { S3StorageProvider } from './s3-storage.provider';
import type { StorageProvider, UploadableFile } from './storage.types';

const ALLOWED_UPLOAD_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

@Injectable()
export class StorageService {
  private readonly env = loadEnv();
  private readonly provider: StorageProvider = this.env.STORAGE_DRIVER === 's3'
    ? new S3StorageProvider(this.env)
    : new LocalStorageProvider(this.env);

  async saveBuffer(scope: string, file: UploadableFile) {
    this.validateFile(file);
    return this.provider.saveBuffer(this.normalizeScope(scope), file);
  }

  signedReadUrl(key: string, expiresInSeconds?: number) {
    return this.provider.signedReadUrl?.(key, expiresInSeconds) ?? Promise.resolve(key);
  }

  private validateFile(file?: UploadableFile) {
    if (!file?.buffer?.length) throw new BadRequestException('File is required');
    if (!ALLOWED_UPLOAD_TYPES.has(file.mimetype)) throw new BadRequestException('Unsupported file type');
    if ((file.size ?? file.buffer.length) > MAX_UPLOAD_BYTES) throw new BadRequestException('File exceeds 10MB limit');
  }

  private normalizeScope(scope: string) {
    return scope.replace(/[^a-zA-Z0-9/_-]/g, '').replace(/\/+/g, '/').replace(/^\/+/, '');
  }
}
