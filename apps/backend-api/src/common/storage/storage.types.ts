export type StoredFile = {
  key: string;
  url: string;
  bucket?: string;
  contentType: string;
  byteSize: number;
};

export type UploadableFile = {
  originalname: string;
  buffer: Buffer;
  mimetype: string;
  size?: number;
};

export interface StorageProvider {
  saveBuffer(scope: string, file: UploadableFile): Promise<StoredFile>;
  signedReadUrl?(key: string, expiresInSeconds?: number): Promise<string>;
}
