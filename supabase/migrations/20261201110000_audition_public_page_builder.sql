ALTER TABLE public.audition_configs
  ADD COLUMN IF NOT EXISTS public_page_builder jsonb;

-- Staff can edit hidden sections. Public readers receive only visible sections.
-- Keep the existing view columns and their types intact for older consumers.
DO $migration$
DECLARE
  columns_sql text;
BEGIN
  SELECT string_agg(
    CASE
      WHEN attname = 'public_page_builder' THEN
        'CASE WHEN access.staff OR t.public_page_builder IS NULL THEN t.public_page_builder
          ELSE jsonb_set(t.public_page_builder, ''{sections}'', COALESCE((
            SELECT jsonb_agg(entry.section ORDER BY entry.position)
            FROM jsonb_array_elements(t.public_page_builder->''sections'') WITH ORDINALITY AS entry(section, position)
            WHERE entry.section->''visible'' IS DISTINCT FROM ''false''::jsonb
          ), ''[]''::jsonb)) END AS public_page_builder'
      WHEN attname IN ('about_text', 'expect_text', 'has_fee', 'fees_info', 'faq') THEN
        format('CASE WHEN access.staff OR t.public_page_builder IS NULL THEN t.%1$I END AS %1$I', attname)
      ELSE format('t.%I', attname)
    END,
    ', ' ORDER BY attnum)
  INTO columns_sql
  FROM pg_catalog.pg_attribute
  WHERE attrelid = 'public.audition_configs'::regclass AND attnum > 0 AND NOT attisdropped;

  EXECUTE 'CREATE OR REPLACE VIEW public.bts_visible_audition_configs WITH (security_barrier=true) AS SELECT '
    || columns_sql || '
    FROM public.audition_configs t
    CROSS JOIN LATERAL (SELECT public.bts_production_staff(t.production_id) AS staff) access
    WHERE access.staff OR (t.is_open AND EXISTS (
      SELECT 1 FROM public.productions p
      WHERE p.id = t.production_id AND p.is_public AND p.page_status IN (''live'', ''hidden'')
    ))';
END
$migration$;
