BEGIN;

CREATE TABLE bts_private.homepage_signup_interest (
  email text NOT NULL,
  interest text NOT NULL CHECK (interest IN ('beta', 'newsletter')),
  opted_in_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, interest)
);

REVOKE ALL ON bts_private.homepage_signup_interest FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.bts_register_homepage_interest(p_email text, p_beta boolean, p_newsletter boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  address text := lower(trim(p_email));
BEGIN
  IF address IS NULL OR length(address) > 254 OR address !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
     OR NOT (coalesce(p_beta, false) OR coalesce(p_newsletter, false)) THEN
    RAISE EXCEPTION 'Enter a valid email and choose at least one option.' USING ERRCODE = '22023';
  END IF;

  INSERT INTO bts_private.homepage_signup_interest (email, interest)
  SELECT address, opt_in.interest
  FROM (VALUES ('beta', p_beta), ('newsletter', p_newsletter)) AS opt_in(interest, selected)
  WHERE opt_in.selected
  ON CONFLICT (email, interest) DO NOTHING;
END;
$$;

REVOKE ALL ON FUNCTION public.bts_register_homepage_interest(text, boolean, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bts_register_homepage_interest(text, boolean, boolean) TO anon, authenticated;

COMMIT;
