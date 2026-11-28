BEGIN;

CREATE FUNCTION bts_private.queue_homepage_beta_request(p_email text)
RETURNS void
LANGUAGE sql
SET search_path = ''
AS $$
  INSERT INTO bts_private.family_mail (recipient, kind, payload)
  VALUES (
    'hello@buildtheshow.com',
    'production_template',
    jsonb_build_object(
      'category', 'homepage_beta_request',
      'subject', 'New Build The Show beta request',
      'text', 'Someone requested a beta invitation on the Build The Show homepage.' ||
        chr(10) || chr(10) || 'Email address: ' || p_email
    )
  );
$$;

CREATE FUNCTION bts_private.notify_homepage_beta_request()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  PERFORM bts_private.queue_homepage_beta_request(NEW.email);
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION bts_private.queue_homepage_beta_request(text),
  bts_private.notify_homepage_beta_request() FROM PUBLIC, anon, authenticated;

-- The signup's primary key makes retries no-ops. The trigger queues mail
-- in the same transaction as the first beta opt-in.
CREATE TRIGGER notify_homepage_beta_request
AFTER INSERT ON bts_private.homepage_signup_interest
FOR EACH ROW WHEN (NEW.interest = 'beta')
EXECUTE FUNCTION bts_private.notify_homepage_beta_request();

SELECT bts_private.queue_homepage_beta_request(email)
FROM bts_private.homepage_signup_interest
WHERE interest = 'beta';

COMMIT;
