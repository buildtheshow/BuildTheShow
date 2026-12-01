BEGIN;

-- Keep participant submissions within the production's current question settings.
-- Staff-created records and historical records are handled by their existing routes.
CREATE FUNCTION bts_private.scope_audition_submission() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  config jsonb;
  visibility jsonb;
  answers jsonb;
  fields record;
  answer_id text;
  custom_section text;
  transactional boolean;
  preference text;
  event_question text;
  date_answers jsonb;
  availability_snapshot jsonb;
BEGIN
  IF auth.uid() IS NULL OR NEW.user_id IS DISTINCT FROM auth.uid() THEN
    RETURN NEW;
  END IF;

  SELECT to_jsonb(c) INTO config
    FROM public.audition_configs c
    WHERE c.production_id = NEW.production_id
    ORDER BY c.created_at DESC NULLS LAST, c.id
    LIMIT 1;
  IF config IS NULL THEN RETURN NEW; END IF;

  visibility := coalesce(config->'question_visibility', '{}'::jsonb);
  answers := CASE WHEN jsonb_typeof(NEW.custom_answers) = 'object' THEN NEW.custom_answers ELSE '{}'::jsonb END;

  FOR fields IN SELECT * FROM (VALUES
    ('acting', 'acting_level', 'Acting Experience Level'),
    ('acting', 'acting_details', 'Acting Experience Details'),
    ('vocal', 'vocal_level', 'Vocal Experience Level'),
    ('vocal', 'vocal_type', 'Vocal Type'),
    ('vocal', 'vocal_details', 'Vocal Experience Details'),
    ('dance', 'dance_level', 'Dance / Movement Experience Level'),
    ('dance', 'dance_styles', 'Dance Styles'),
    ('dance', 'dance_details', 'Dance / Movement Details'),
    ('special_skills', 'special_skills', 'Special Skills'),
    ('previous_experience', 'previous_experience', 'Previous Experience')
  ) AS mapping(section_key, question_key, answer_key)
  LOOP
    IF config->('section_' || fields.section_key) = 'false'::jsonb
      OR visibility->fields.question_key = 'false'::jsonb THEN
      answers := answers - fields.answer_key;
    END IF;
  END LOOP;

  IF config->'section_headshot' = 'false'::jsonb OR visibility->'headshot' = 'false'::jsonb THEN
    NEW.headshot_url := NULL;
    answers := (answers - ARRAY['Headshot', 'Headshot URL', 'headshot_url'])
      #- '{__bts_profile_submission,headshot_url}';
  END IF;

  IF config->'section_roles' = 'false'::jsonb THEN
    answers := answers - ARRAY['Role Gender Preferences', 'Casting Preference', 'Requested Roles', 'Other Roles', '__bts_role_snapshot'];
    NEW := jsonb_populate_record(NEW, '{"role_preference":null,"gender_preference":null,"roles_requested":null,"role_interest":null}'::jsonb);
  ELSE
    IF visibility->'role_gender' = 'false'::jsonb THEN
      answers := answers - 'Role Gender Preferences';
      NEW := jsonb_populate_record(NEW, '{"gender_preference":null}'::jsonb);
    END IF;

    preference := coalesce(answers->>'Casting Preference', to_jsonb(NEW)->>'role_preference', to_jsonb(NEW)->>'role_interest');
    IF (preference IN ('specific', 'specific_only') AND visibility->'role_specific' = 'false'::jsonb)
      OR (preference = 'any' AND visibility->'role_any' = 'false'::jsonb)
      OR (preference = 'ensemble' AND visibility->'role_ensemble' = 'false'::jsonb) THEN
      answers := answers - ARRAY['Casting Preference', 'Requested Roles', 'Other Roles', '__bts_role_snapshot'];
      NEW := jsonb_populate_record(NEW, '{"role_preference":null,"roles_requested":null,"role_interest":null}'::jsonb);
    ELSIF visibility->'role_specific' = 'false'::jsonb THEN
      answers := answers - ARRAY['Requested Roles', 'Other Roles', '__bts_role_snapshot'];
      NEW := jsonb_populate_record(NEW, '{"roles_requested":null}'::jsonb);
      -- A specific role list in an older application may have no type marker.
      IF preference IS NOT NULL AND preference NOT IN ('any', 'ensemble') THEN
        NEW := jsonb_populate_record(NEW, '{"role_preference":null,"role_interest":null}'::jsonb);
      END IF;
    END IF;

    IF visibility->'role_decline_other' = 'false'::jsonb THEN
      answers := answers - 'Other Roles';
      IF answers->>'Casting Preference' = 'specific_only' THEN
        answers := jsonb_set(answers, '{Casting Preference}', '"specific"'::jsonb);
      END IF;
      IF to_jsonb(NEW)->>'role_preference' = 'specific_only' THEN
        NEW := jsonb_populate_record(NEW, '{"role_preference":"specific"}'::jsonb);
      END IF;
    END IF;
  END IF;

  IF config->'section_conflicts' = 'false'::jsonb THEN
    answers := answers - ARRAY['Available for all rehearsals?', 'Available for all performances?', 'Conflict Dates', '__bts_availability_snapshot'];
    NEW := jsonb_populate_record(NEW, '{"date_conflicts":null,"conflicts":null}'::jsonb);
  ELSIF visibility->'availability_rehearsals' = 'false'::jsonb
    OR visibility->'availability_performances' = 'false'::jsonb
    OR visibility->'availability_events' = 'false'::jsonb THEN
    IF visibility->'availability_rehearsals' = 'false'::jsonb THEN answers := answers - 'Available for all rehearsals?'; END IF;
    IF visibility->'availability_performances' = 'false'::jsonb THEN answers := answers - 'Available for all performances?'; END IF;
    -- Older prose does not reliably identify which event group it came from.
    answers := answers - 'Conflict Dates';
    date_answers := CASE WHEN jsonb_typeof(to_jsonb(NEW)->'date_conflicts') = 'object'
      THEN to_jsonb(NEW)->'date_conflicts' ELSE '{}'::jsonb END;
    availability_snapshot := CASE WHEN jsonb_typeof(answers->'__bts_availability_snapshot') = 'object'
      THEN answers->'__bts_availability_snapshot' ELSE '{}'::jsonb END;
    FOR answer_id IN SELECT key FROM jsonb_object_keys(date_answers || availability_snapshot) AS key
    LOOP
      SELECT CASE
        WHEN e.event_type IN ('rehearsal','music_rehearsal','choreography','tech','dress') THEN 'availability_rehearsals'
        WHEN e.event_type = 'performance' THEN 'availability_performances'
        WHEN e.event_type IN ('event','cast_party') THEN 'availability_events'
      END INTO event_question
      FROM public.production_events e
      WHERE e.id = public.try_uuid(answer_id) AND e.production_id = NEW.production_id AND e.is_public;
      IF event_question IS NULL OR visibility->event_question = 'false'::jsonb THEN
        date_answers := date_answers - answer_id;
        availability_snapshot := availability_snapshot - answer_id;
      END IF;
    END LOOP;
    answers := answers - '__bts_availability_snapshot';
    IF availability_snapshot <> '{}'::jsonb THEN
      answers := answers || jsonb_build_object('__bts_availability_snapshot', availability_snapshot);
    END IF;
    NEW := jsonb_populate_record(NEW, jsonb_build_object('date_conflicts', nullif(date_answers, '{}'::jsonb), 'conflicts', null));
  END IF;

  -- The old profile experience summary is a mix of several profile fields.
  -- On transactional bookings the selected standard answers are provided individually.
  IF TG_TABLE_NAME = 'audition_bookings' THEN
    transactional := answers ? '__bts_booking_request_id';
  ELSE
    SELECT EXISTS (
      SELECT 1 FROM public.audition_bookings booking
      WHERE booking.id = public.try_uuid(to_jsonb(NEW)->>'booking_id')
        AND booking.user_id = auth.uid()
        AND booking.production_id = NEW.production_id
        AND booking.custom_answers ? '__bts_booking_request_id'
    ) INTO transactional;
  END IF;

  IF transactional THEN
    answers := answers #- '{__bts_profile_submission,experience}';
    IF TG_TABLE_NAME = 'audition_applications' THEN
      NEW := jsonb_populate_record(NEW, jsonb_build_object(
        'experience_level', nullif(answers->>'Acting Experience Level', ''),
        'experience', coalesce(nullif(answers->>'Previous Experience', ''), nullif(answers->>'Acting Experience Details', '')),
        'skills', coalesce(nullif(answers->>'Special Skills', ''), CASE
          WHEN config->'collect_skills' = 'true'::jsonb THEN to_jsonb(NEW)->>'skills' END)
      ));
    END IF;
  END IF;

  FOR answer_id IN SELECT key FROM jsonb_object_keys(answers) AS key
    WHERE key ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
  LOOP
    SELECT q.question_section INTO custom_section
      FROM public.audition_custom_questions q
      WHERE q.id = answer_id::uuid AND q.production_id = NEW.production_id AND to_jsonb(q)->'enabled' IS DISTINCT FROM 'false'::jsonb;
    IF NOT FOUND OR config->('section_' || custom_section) = 'false'::jsonb THEN
      answers := (answers - answer_id) #- ARRAY['__bts_question_snapshot', answer_id];
    END IF;
  END LOOP;

  NEW.custom_answers := answers;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION bts_private.scope_audition_submission() FROM PUBLIC, anon, authenticated;

-- Run before the existing family/consent handlers inspect the proposed record.
CREATE TRIGGER bts_a01_scope_audition_application
  BEFORE INSERT ON public.audition_applications
  FOR EACH ROW EXECUTE FUNCTION bts_private.scope_audition_submission();
CREATE TRIGGER bts_a01_scope_audition_booking
  BEFORE INSERT ON public.audition_bookings
  FOR EACH ROW EXECUTE FUNCTION bts_private.scope_audition_submission();

COMMIT;
