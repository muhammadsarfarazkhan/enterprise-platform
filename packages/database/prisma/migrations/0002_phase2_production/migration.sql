ALTER TABLE "job_attachments" ADD COLUMN IF NOT EXISTS "content_type" TEXT;
ALTER TABLE "job_attachments" ADD COLUMN IF NOT EXISTS "storage_key" TEXT;

ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "idempotency_key" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "payments_tenant_id_idempotency_key_key" ON "payments"("tenant_id", "idempotency_key") WHERE "idempotency_key" IS NOT NULL;
CREATE INDEX IF NOT EXISTS "payments_provider_provider_ref_idx" ON "payments"("provider", "provider_ref");

ALTER TABLE "refunds" ADD COLUMN IF NOT EXISTS "provider_ref" TEXT;
ALTER TABLE "refunds" ADD COLUMN IF NOT EXISTS "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING';

CREATE TABLE IF NOT EXISTS "payment_webhook_events" (
  "id" TEXT NOT NULL,
  "tenant_id" TEXT,
  "provider" TEXT NOT NULL,
  "provider_event_id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "processed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "payment_webhook_events_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "payment_webhook_events_provider_event_id_key" ON "payment_webhook_events"("provider_event_id");
CREATE INDEX IF NOT EXISTS "payment_webhook_events_provider_type_idx" ON "payment_webhook_events"("provider", "type");
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'payment_webhook_events_tenant_id_fkey'
  ) THEN
    ALTER TABLE "payment_webhook_events"
    ADD CONSTRAINT "payment_webhook_events_tenant_id_fkey"
    FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
