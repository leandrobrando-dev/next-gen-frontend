-- Row-Level Security for all tenant-scoped tables
-- Run once after initial migration via prisma migrate deploy

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'workspaces',
    'component_schemas',
    'pages',
    'behavioral_events',
    'audit_logs'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', tbl);

    -- Drop existing policy if re-running
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I', tbl);

    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I
       USING (tenant_id = current_setting(''app.current_tenant_id'')::UUID)',
      tbl
    );
  END LOOP;
END;
$$;
