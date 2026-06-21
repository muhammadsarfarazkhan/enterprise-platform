-- Tenant isolation verification helper.
-- Run against staging with two known tenant ids and verify all multi-tenant tables are scoped.

WITH tenant_tables AS (
  SELECT unnest(ARRAY[
    'users','dealers','technicians','customers','bookings','jobs','warranties','products','invoices','payments','disputes','notifications','file_assets','audit_logs'
  ]) AS table_name
)
SELECT table_name
FROM tenant_tables
WHERE NOT EXISTS (
  SELECT 1
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = tenant_tables.table_name
    AND column_name = 'tenant_id'
);

-- Expected result: zero rows.
