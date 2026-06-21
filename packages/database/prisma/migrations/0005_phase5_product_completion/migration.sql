-- Phase 5: product completion domain depth.
CREATE TYPE "OrderStatus" AS ENUM ('DRAFT', 'PLACED', 'PAID', 'FULFILLED', 'CANCELLED', 'REFUNDED');
CREATE TYPE "WarrantyClaimStatus" AS ENUM ('OPEN', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'RESOLVED');
CREATE TYPE "CommissionStatus" AS ENUM ('PENDING', 'APPROVED', 'PAID', 'VOID');

CREATE TABLE IF NOT EXISTS "service_catalog_items" (
  "id" TEXT PRIMARY KEY,
  "tenant_id" TEXT NOT NULL REFERENCES "tenants"("id") ON DELETE CASCADE,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "base_price" DECIMAL(12,2) NOT NULL,
  "duration_minutes" INTEGER NOT NULL DEFAULT 60,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "service_catalog_items_tenant_id_active_idx" ON "service_catalog_items"("tenant_id", "active");

CREATE TABLE IF NOT EXISTS "booking_events" (
  "id" TEXT PRIMARY KEY,
  "tenant_id" TEXT NOT NULL REFERENCES "tenants"("id") ON DELETE CASCADE,
  "booking_id" TEXT NOT NULL REFERENCES "bookings"("id") ON DELETE CASCADE,
  "actor_user_id" TEXT,
  "type" TEXT NOT NULL,
  "notes" TEXT,
  "metadata" JSONB NOT NULL DEFAULT '{}',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "booking_events_tenant_id_booking_id_idx" ON "booking_events"("tenant_id", "booking_id");

CREATE TABLE IF NOT EXISTS "warranty_claims" (
  "id" TEXT PRIMARY KEY,
  "tenant_id" TEXT NOT NULL REFERENCES "tenants"("id") ON DELETE CASCADE,
  "warranty_id" TEXT NOT NULL REFERENCES "warranties"("id") ON DELETE CASCADE,
  "customer_id" TEXT NOT NULL REFERENCES "customers"("id"),
  "status" "WarrantyClaimStatus" NOT NULL DEFAULT 'OPEN',
  "issue_description" TEXT NOT NULL,
  "resolution" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "warranty_claims_tenant_id_status_idx" ON "warranty_claims"("tenant_id", "status");
CREATE INDEX IF NOT EXISTS "warranty_claims_warranty_id_idx" ON "warranty_claims"("warranty_id");

CREATE TABLE IF NOT EXISTS "dealer_commissions" (
  "id" TEXT PRIMARY KEY,
  "tenant_id" TEXT NOT NULL REFERENCES "tenants"("id") ON DELETE CASCADE,
  "dealer_id" TEXT NOT NULL REFERENCES "dealers"("id") ON DELETE CASCADE,
  "booking_id" TEXT REFERENCES "bookings"("id") ON DELETE SET NULL,
  "invoice_id" TEXT REFERENCES "invoices"("id") ON DELETE SET NULL,
  "amount" DECIMAL(12,2) NOT NULL,
  "status" "CommissionStatus" NOT NULL DEFAULT 'PENDING',
  "paid_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "dealer_commissions_tenant_id_dealer_id_status_idx" ON "dealer_commissions"("tenant_id", "dealer_id", "status");

CREATE TABLE IF NOT EXISTS "orders" (
  "id" TEXT PRIMARY KEY,
  "tenant_id" TEXT NOT NULL REFERENCES "tenants"("id") ON DELETE CASCADE,
  "customer_id" TEXT REFERENCES "customers"("id") ON DELETE SET NULL,
  "dealer_id" TEXT REFERENCES "dealers"("id") ON DELETE SET NULL,
  "number" TEXT NOT NULL,
  "status" "OrderStatus" NOT NULL DEFAULT 'DRAFT',
  "subtotal" DECIMAL(12,2) NOT NULL DEFAULT 0,
  "tax" DECIMAL(12,2) NOT NULL DEFAULT 0,
  "total" DECIMAL(12,2) NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "orders_tenant_id_number_key" ON "orders"("tenant_id", "number");
CREATE INDEX IF NOT EXISTS "orders_tenant_id_status_idx" ON "orders"("tenant_id", "status");

CREATE TABLE IF NOT EXISTS "order_items" (
  "id" TEXT PRIMARY KEY,
  "order_id" TEXT NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
  "product_id" TEXT NOT NULL REFERENCES "products"("id"),
  "quantity" INTEGER NOT NULL,
  "unit_price" DECIMAL(12,2) NOT NULL,
  "total" DECIMAL(12,2) NOT NULL
);
CREATE INDEX IF NOT EXISTS "order_items_order_id_idx" ON "order_items"("order_id");

CREATE TABLE IF NOT EXISTS "cart_items" (
  "id" TEXT PRIMARY KEY,
  "tenant_id" TEXT NOT NULL REFERENCES "tenants"("id") ON DELETE CASCADE,
  "customer_id" TEXT NOT NULL REFERENCES "customers"("id") ON DELETE CASCADE,
  "product_id" TEXT NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
  "quantity" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "cart_items_tenant_id_customer_id_product_id_key" ON "cart_items"("tenant_id", "customer_id", "product_id");
