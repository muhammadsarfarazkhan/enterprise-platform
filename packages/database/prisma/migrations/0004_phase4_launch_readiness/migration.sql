-- Phase 4 launch readiness: operational indexes and data integrity constraints.

CREATE INDEX IF NOT EXISTS "users_tenant_status_created_idx" ON "users"("tenant_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "bookings_tenant_status_date_idx" ON "bookings"("tenant_id", "status", "scheduled_date");
CREATE INDEX IF NOT EXISTS "jobs_tenant_status_completed_idx" ON "jobs"("tenant_id", "status", "completed_at");
CREATE INDEX IF NOT EXISTS "payments_tenant_created_idx" ON "payments"("tenant_id", "created_at");
CREATE INDEX IF NOT EXISTS "notifications_tenant_channel_status_idx" ON "notifications"("tenant_id", "channel", "status");
CREATE INDEX IF NOT EXISTS "audit_logs_tenant_created_idx" ON "audit_logs"("tenant_id", "created_at");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'payments_amount_positive') THEN
    ALTER TABLE "payments" ADD CONSTRAINT "payments_amount_positive" CHECK ("amount" > 0);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'refunds_amount_positive') THEN
    ALTER TABLE "refunds" ADD CONSTRAINT "refunds_amount_positive" CHECK ("amount" > 0);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'inventory_stock_quantity_non_negative') THEN
    ALTER TABLE "inventory_stock" ADD CONSTRAINT "inventory_stock_quantity_non_negative" CHECK ("quantity" >= 0);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'file_assets_byte_size_positive') THEN
    ALTER TABLE "file_assets" ADD CONSTRAINT "file_assets_byte_size_positive" CHECK ("byte_size" > 0);
  END IF;
END $$;
