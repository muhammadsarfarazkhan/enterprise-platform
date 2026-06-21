import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import type { Env } from '@enterprise/config';
import type { StorageProvider, UploadableFile } from './storage.types';

export class LocalStorageProvider implements StorageProvider {
  constructor(private readonly env: Env) {}

  async saveBuffer(scope: string, file: UploadableFile) {
    const safeExt = extname(file.originalname || '').slice(0, 12) || this.extensionFromMime(file.mimetype);
    const fileName = `${randomUUID()}${safeExt}`;
    const relativePath = join(scope, fileName).replace(/\\/g, '/');
    const absoluteDir = join(process.cwd(), this.env.UPLOAD_DIR, scope);
    const absolutePath = join(absoluteDir, fileName);
    await mkdir(absoluteDir, { recursive: true });
    await writeFile(absolutePath, file.buffer);
    return {
      key: relativePath,
      url: `${this.env.PUBLIC_FILE_BASE_URL}/${relativePath}`,
      contentType: file.mimetype,
      byteSize: file.size ?? file.buffer.length,
    };
  }

  async signedReadUrl(key: string) {
    return `${this.env.PUBLIC_FILE_BASE_URL}/${key}`;
  }

  private extensionFromMime(mime: string) {
    if (mime === 'image/jpeg') return '.jpg';
    if (mime === 'image/png') return '.png';
    if (mime === 'image/webp') return '.webp';
    if (mime === 'application/pdf') return '.pdf';
    return '.bin';
  }
}
