DROP POLICY IF EXISTS "Anyone can record funnel events" ON public.pro_funnel_events;

CREATE POLICY "Visitors can record valid pro funnel steps"
  ON public.pro_funnel_events
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    event IN ('visit', 'cta_click', 'form_start', 'form_submit')
    AND length(session_id) BETWEEN 1 AND 64
    AND (hero_variant IS NULL OR hero_variant IN ('a', 'b'))
    AND (category IS NULL OR length(category) BETWEEN 1 AND 80)
    AND (city IS NULL OR length(city) BETWEEN 1 AND 80)
    AND (utm_source IS NULL OR length(utm_source) <= 200)
    AND (utm_medium IS NULL OR length(utm_medium) <= 200)
    AND (utm_campaign IS NULL OR length(utm_campaign) <= 200)
    AND (utm_content IS NULL OR length(utm_content) <= 200)
    AND created_at BETWEEN now() - interval '5 minutes' AND now() + interval '5 minutes'
  );