-- Run after "prisma db push" on every deploy. Safe to repeat.
--
-- Supabase can expose tables in the public schema through its own web API. The
-- app never uses that API: it connects as the table owner, which row level
-- security does not restrict. Turning it on with no policies shuts everyone
-- else out.
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;

  -- The private bucket for evidence and student cards, where Supabase Storage exists.
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('evidence', 'evidence', false)
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;
