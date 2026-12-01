ALTER TABLE public.audition_custom_questions
  ADD COLUMN IF NOT EXISTS question_section text
  CHECK (question_section IN ('headshot','conflicts','acting','vocal','dance','special_skills','previous_experience','roles'));

CREATE OR REPLACE VIEW public.bts_visible_audition_custom_questions
WITH (security_barrier = true) AS
SELECT t.*
FROM public.audition_custom_questions t
WHERE public.bts_production_staff(t.production_id)
   OR EXISTS (
     SELECT 1 FROM public.productions p
     WHERE p.id = t.production_id AND p.is_public AND p.page_status IN ('live', 'hidden')
   );
