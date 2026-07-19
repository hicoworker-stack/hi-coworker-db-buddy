-- Migration: Restore public schema USAGE and default permissions safely
-- Suggested filename: 20260719120500_restore_public_schema_usage.sql

DO $$
BEGIN
    -- 1. Grant USAGE on public schema to standard Supabase roles
    GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

    -- 2. Grant basic permissions on existing tables/sequences/functions in public schema
    GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
    GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
    GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, service_role;

    -- 3. Ensure future tables/sequences/functions automatically get permissions
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, service_role;
END $$;
