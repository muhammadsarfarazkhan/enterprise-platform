-- Phase 3 production hardening: cloud file assets and delivery attempts
CREATE TYPE "FileVisibility" AS ENUM ('PRIVATE', 'PUBLIC');

CREATE TABLE "file_assets" (
  "id" TEXT NOT NULL,
  "tenant_id" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "bucket" TEXT,
  "content_type" TEXT NOT NULL,
  "byte_size" INTEGER NOT NULL,
  "scope" TEXT NOT NULL,
  "visibility" "FileVisibility" NOT NULL DEFAULT 'PRIVATE',
  "checksum" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "file_assets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "notification_attempts" (
  "id" TEXT NOT NULL,
  "notification_id" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "status" "NotificationStatus" NOT NULL,
  "response" JSONB NOT NULL DEFAULT '{}',
  "error" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "notification_attempts_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "file_assets_tenant_id_key_key" ON "file_assets"("tenant_id", "key");
CREATE INDEX "file_assets_tenant_id_scope_idx" ON "file_assets"("tenant_id", "scope");
CREATE INDEX "notification_attempts_notification_id_provider_idx" ON "notification_attempts"("notification_id", "provider");

ALTER TABLE "file_assets" ADD CONSTRAINT "file_assets_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "notification_attempts" ADD CONSTRAINT "notification_attempts_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("id") ON DELETE CASCADE ON UPDATE CASCADE;
