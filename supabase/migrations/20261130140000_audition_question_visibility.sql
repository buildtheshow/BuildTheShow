ALTER TABLE public.audition_configs
  ADD COLUMN IF NOT EXISTS question_visibility jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Refresh the view's expanded column list after adding the setting.
CREATE OR REPLACE VIEW public.bts_visible_audition_configs WITH(security_barrier=true) AS SELECT t.* FROM public.audition_configs t WHERE public.bts_production_staff(t.production_id) OR (EXISTS(SELECT 1 FROM public.productions p WHERE p.id=t.production_id AND p.is_public AND p.page_status IN ('live','hidden')) AND t.is_open);
