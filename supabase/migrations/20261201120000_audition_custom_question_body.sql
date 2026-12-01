ALTER TABLE public.audition_custom_questions ADD COLUMN IF NOT EXISTS question_body text;

CREATE OR REPLACE VIEW public.bts_visible_audition_custom_questions
WITH (security_barrier = true) AS
SELECT t.*
FROM public.audition_custom_questions t
WHERE public.bts_production_staff(t.production_id)
   OR EXISTS (
     SELECT 1 FROM public.productions p
     WHERE p.id = t.production_id AND p.is_public AND p.page_status IN ('live', 'hidden')
   );
