CREATE TABLE public.funnel_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event text NOT NULL CHECK (event IN ('view_service','start_request','step_complete','submit_request','view_provider','contact_lead','contact_provider','view_credit_balance','track_lead_status')),
  session_id text NOT NULL CHECK (length(session_id) BETWEEN 1 AND 120),
  lang text CHECK (lang IN ('fr','ar')),
  path text CHECK (length(path) <= 300),
  step smallint CHECK (step BETWEEN 1 AND 10),
  category text CHECK (length(category) <= 120),
  city text CHECK (length(city) <= 80),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.funnel_events TO anon, authenticated;
GRANT ALL ON public.funnel_events TO service_role;
ALTER TABLE public.funnel_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can log funnel events" ON public.funnel_events FOR INSERT TO anon, authenticated WITH CHECK (true);

ALTER TABLE public.preregistrations ADD COLUMN consent boolean NOT NULL DEFAULT false, ADD COLUMN consent_at timestamptz;
ALTER TABLE public.agency_opportunities ADD COLUMN consent boolean NOT NULL DEFAULT false, ADD COLUMN consent_at timestamptz;