-- Lock the lead tables down to the server.
--
-- !! RUN THIS ONLY AFTER switching SUPABASE_KEY (in .env AND in Vercel) to your secret
-- !! service_role key (Supabase dashboard -> Project Settings -> API Keys).
-- !! The app currently uses the public anon key; running this first would stop all saves and loads.
--
-- Why: the old policies let ANY holder of the anon key read, insert, update (and on leads_local,
-- delete) every lead. Anon keys are public by design, so RLS is the real protection.
-- service_role bypasses RLS, so the server keeps full access; anon/authenticated get none.

DROP POLICY IF EXISTS "Allow select for anon and service role" ON public.leads;
DROP POLICY IF EXISTS "Allow insert for anon and service role" ON public.leads;
DROP POLICY IF EXISTS "Allow update for anon and service role" ON public.leads;

DROP POLICY IF EXISTS "Allow select for leads_local" ON public.leads_local;
DROP POLICY IF EXISTS "Allow insert for leads_local" ON public.leads_local;
DROP POLICY IF EXISTS "Allow update for leads_local" ON public.leads_local;
DROP POLICY IF EXISTS "Allow delete for leads_local" ON public.leads_local;

DROP POLICY IF EXISTS "Allow all for search_runs" ON public.search_runs;

-- Keep RLS on (no policies = no access for anon/authenticated).
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads_local ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads_dev ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.search_runs ENABLE ROW LEVEL SECURITY;

-- Verify afterwards: SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public';  -> no rows
