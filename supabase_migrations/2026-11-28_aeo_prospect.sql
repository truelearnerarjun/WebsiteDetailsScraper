-- AEO quick check + prospect score + "Do not contact" status.
-- Run once in the Supabase SQL Editor. Safe to re-run.
-- If you use other lead tables (SUPABASE_ALLOWED_TABLES), repeat the ALTER lines for them.

ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS aeo_score INTEGER;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS aeo_grade TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS aeo_top_issue TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS aeo_issues TEXT DEFAULT '';
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS aeo_checked_at TIMESTAMPTZ;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS prospect_score INTEGER DEFAULT 0;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS prospect_reason TEXT DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_leads_prospect_score ON public.leads(prospect_score DESC);

ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS aeo_score INTEGER;
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS aeo_grade TEXT DEFAULT '';
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS aeo_top_issue TEXT DEFAULT '';
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS aeo_issues TEXT DEFAULT '';
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS aeo_checked_at TIMESTAMPTZ;
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS prospect_score INTEGER DEFAULT 0;
ALTER TABLE public.leads_local ADD COLUMN IF NOT EXISTS prospect_reason TEXT DEFAULT '';
CREATE INDEX IF NOT EXISTS idx_leads_local_prospect_score ON public.leads_local(prospect_score DESC);

-- lead_status is free text, so 'Do not contact' needs no schema change.
