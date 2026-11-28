BEGIN;

DROP TRIGGER notify_homepage_beta_request ON bts_private.homepage_signup_interest;
DROP FUNCTION bts_private.notify_homepage_beta_request();
DROP FUNCTION bts_private.queue_homepage_beta_request(text);

CREATE FUNCTION bts_private.notify_homepage_signup()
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
      'text', 'Someone signed up on the Build The Show homepage.' || chr(10) || chr(10) ||
        'Email address: ' || email || chr(10) ||
        'Signed up for: ' || string_agg(
          CASE interest WHEN 'beta' THEN 'Beta testing invitations' ELSE 'Newsletter' END,
          ' and ' ORDER BY interest
        )
    )
  FROM new_interests
  GROUP BY email;
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION bts_private.notify_homepage_signup() FROM PUBLIC, anon, authenticated;

-- Only newly inserted choices appear here. A submission choosing both
-- generates one email, and a duplicate submission generates none.
CREATE TRIGGER notify_homepage_signup
AFTER INSERT ON bts_private.homepage_signup_interest
REFERENCING NEW TABLE AS new_interests
FOR EACH STATEMENT EXECUTE FUNCTION bts_private.notify_homepage_signup();

COMMIT;
