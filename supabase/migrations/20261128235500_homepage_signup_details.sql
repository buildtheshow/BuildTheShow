BEGIN;

ALTER TABLE bts_private.homepage_signup_interest
  ADD COLUMN name text,
  ADD COLUMN affiliation text,
  ADD COLUMN location text;

-- The three-argument version remains available for pages already loaded
-- before the form gained these fields.
CREATE FUNCTION public.bts_register_homepage_interest(
  p_email text, p_beta boolean, p_newsletter boolean,
  p_name text, p_affiliation text, p_location text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  address text := lower(trim(p_email));
  signup_name text := nullif(trim(p_name), '');
  signup_affiliation text := nullif(trim(p_affiliation), '');
  signup_location text := nullif(trim(p_location), '');
BEGIN
  IF address IS NULL OR length(address) > 254 OR address !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     OR NOT (coalesce(p_beta, false) OR coalesce(p_newsletter, false))
     OR signup_name IS NULL OR length(signup_name) > 120 OR signup_name ~ '[[:cntrl:]]'
     OR length(signup_affiliation) > 160 OR signup_affiliation ~ '[[:cntrl:]]'
     OR signup_location IS NULL OR length(signup_location) > 160 OR signup_location ~ '[[:cntrl:]]' THEN
    RAISE EXCEPTION 'Enter valid signup details and choose at least one option.' USING ERRCODE = '22023';
  END IF;

  INSERT INTO bts_private.homepage_signup_interest (email, interest, name, affiliation, location)
  SELECT address, opt_in.interest, signup_name, signup_affiliation, signup_location
  FROM (VALUES ('beta', p_beta), ('newsletter', p_newsletter)) AS opt_in(interest, selected)
  WHERE opt_in.selected
  ON CONFLICT (email, interest) DO NOTHING;
END;
$$;

REVOKE ALL ON FUNCTION public.bts_register_homepage_interest(text, boolean, boolean, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bts_register_homepage_interest(text, boolean, boolean, text, text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION bts_private.notify_homepage_signup()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  INSERT INTO bts_private.family_mail (recipient, kind, payload)
  SELECT
    'hello@buildtheshow.com',
    'production_template',
    jsonb_build_object(
      'category', 'homepage_signup',
      'subject', 'New Build The Show homepage signup',
      'text', concat_ws(chr(10),
        'Someone signed up on the Build The Show homepage.',
        '',
        'Name: ' || name,
        'Email address: ' || email,
        CASE WHEN name IS NOT NULL THEN 'Theatre company or affiliation: ' || coalesce(affiliation, 'Not provided') END,
        'City and country: ' || location,
        'Signed up for: ' || string_agg(
          CASE interest WHEN 'beta' THEN 'Beta testing invitations' ELSE 'Newsletter' END,
          ' and ' ORDER BY interest
        )
      )
    )
  FROM new_interests
  GROUP BY email, name, affiliation, location;
  RETURN NULL;
END;
$$;

NOTIFY pgrst, 'reload schema';

COMMIT;
