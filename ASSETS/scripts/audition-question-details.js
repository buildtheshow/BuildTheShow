(() => {
  const defaults = {
    headshot: ['headshot', 'Upload a headshot', 'Choose a recent photo that clearly shows your face.', true],
    availability_rehearsals: ['conflicts', 'Which rehearsals can’t you attend?', 'Select any rehearsal dates you can’t make.', false],
    availability_performances: ['conflicts', 'Which performances can’t you attend?', 'Select any performance dates you can’t make.', false],
    availability_events: ['conflicts', 'Which other events can’t you attend?', 'Select any event dates you can’t make.', false],
    acting_level: ['acting', 'How would you describe your acting experience?', 'Choose the answer that feels closest to your experience.', true],
    acting_details: ['acting', 'What acting experience would you like us to know about?', 'You could share experience from school, theatre, film, improv or classes.', false],
    vocal_level: ['vocal', 'How would you describe your singing experience?', 'Choose the answer that feels closest to your experience.', true],
    vocal_type: ['vocal', 'What’s your vocal type?', 'Choose “Not sure” if you don’t know yet.', false],
    vocal_details: ['vocal', 'What singing experience would you like us to know about?', 'You could tell us about singing in a choir, performing solo or taking lessons.', false],
    dance_level: ['dance', 'How would you describe your dance or movement experience?', 'Choose the answer that feels closest to your experience.', true],
    dance_styles: ['dance', 'Which dance styles have you tried?', 'Select all that apply.', false],
    dance_details: ['dance', 'What dance or movement experience would you like us to know about?', 'You could share styles you enjoy, classes you’ve taken or performances you’ve been in.', false],
    special_skills: ['special_skills', 'Do you have any other skills you’d like us to know about?', 'For example, accents, instruments, stage combat or gymnastics. If none come to mind, you can say so.', true],
    previous_experience: ['previous_experience', 'What productions or roles have you been part of?', 'Tell us about any shows you’ve worked on. If this is your first show, let us know.', true],
    role_gender: ['roles', 'Which roles would you like to be considered for?', 'Select all the role categories that apply to you.', false],
    casting_preference: ['roles', 'How would you like us to consider you for this show?', 'Choose the option that suits you best.', false],
    role_decline_other: ['roles', 'Should we consider you only for the roles you selected?', 'Choose Yes to rule out ensemble and any other roles.', false],
  };

  function get(config, key, selfTape = false) {
    const [, title, body, required] = defaults[key];
    const saved = config?.question_visibility?._details?.[key];
    const defaultRequired = selfTape && ['special_skills', 'previous_experience'].includes(key) ? false : required;
    return {
      title,
      body,
      required: typeof saved?.required === 'boolean' ? saved.required : defaultRequired,
    };
  }

  function visible(config, key) {
    if (config?.['section_' + defaults[key][0]] === false) return false;
    if (key === 'casting_preference') {
      return ['role_specific', 'role_any', 'role_ensemble'].some(option => config?.question_visibility?.[option] !== false);
    }
    return config?.question_visibility?.[key] !== false;
  }

  function required(config, key, selfTape = false) {
    return visible(config, key) && get(config, key, selfTape).required;
  }

  function missing(config, answers, selfTape = false) {
    return Object.keys(answers).find(key => required(config, key, selfTape) &&
      (Array.isArray(answers[key]) ? !answers[key].length : !String(answers[key] ?? '').trim()));
  }

  const sections = {
    headshot: 'Headshot Upload', conflicts: 'Conflicts & Availability', acting: 'Acting Experience',
    vocal: 'Vocal Experience', dance: 'Dance/Movement Experience', special_skills: 'Special Skills',
    previous_experience: 'Previous Experience', roles: 'Casting Preference',
  };

  const experienceChoices = [
    'I have no experience', "I'm starting out", 'I feel comfortable', "I'm confident", "I've had professional experience",
  ];

  function choices(config, key) {
    if (!['acting_level', 'vocal_level', 'dance_level'].includes(key)) return null;
    return experienceChoices;
  }

  function customSections(config) {
    const sections = config?.question_visibility?._custom_sections;
    return Array.isArray(sections) ? sections.filter(section =>
      typeof section?.id === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(section.id) &&
      typeof section.title === 'string' && Array.isArray(section.questionIds)) : [];
  }

  function customQuestionGroup(config, question) {
    if (question.question_section) return question.question_section;
    return customSections(config).find(section => section.questionIds?.includes(question.id))?.id || null;
  }

  function customInSection(config, questions, section) {
    if (section && config?.['section_' + section] === false) return [];
    return questions.filter(question => question.enabled !== false && customQuestionGroup(config, question) === section);
  }

  function customStep(question) {
    if (question.question_section === 'roles') return 3;
    if (question.question_section === 'conflicts') return 5;
    return 4;
  }

  function renderCustom(questions, answers, prefix, { hidePrompt = false } = {}) {
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
    return questions.map(question => {
      const id = `${prefix}-custom-${escape(question.id)}`;
      const type = question.question_type || 'text';
      const answersForQuestion = answers[question.id] || '';
      const options = Array.isArray(question.options) ? question.options : [];
      const title = `${escape(question.question_text || question.question)} ${question.required ? '<span aria-hidden="true">*</span>' : '<small>(optional)</small>'}`;
      const help = !hidePrompt && question.question_body ? `<div class="aud-question-form-help" id="${id}-help">${escape(question.question_body)}</div>` : '';
      const description = hidePrompt ? ` aria-label="${escape(question.question_text || question.question)}"` : help ? ` aria-describedby="${id}-help"` : '';
      if ((type === 'checkbox' || type === 'radio') && options.length) {
        return `<fieldset class="${prefix}-form-group aud-custom-choice-group"${description}>
          <legend class="${prefix}-label"${hidePrompt ? ' hidden' : ''}>${title}</legend>${help}
          <div class="${prefix}-pref-group">${options.map(option => {
            const checked = type === 'checkbox' ? String(answersForQuestion).split(', ').includes(option) : answersForQuestion === option;
            return `<label class="${prefix}-pref-check"><input type="${type}" name="${id}" value="${escape(option)}" ${checked ? 'checked' : ''}>${escape(option)}</label>`;
          }).join('')}</div>
        </fieldset>`;
      }
      let input;
      if (type === 'textarea') input = `<textarea class="${prefix}-input" id="${id}" rows="3"${description}>${escape(answersForQuestion)}</textarea>`;
      else if (type === 'select' && options.length) input = `<select class="${prefix}-input" id="${id}"${description}><option value="">Select...</option>${options.map(option => `<option value="${escape(option)}"${answersForQuestion === option ? ' selected' : ''}>${escape(option)}</option>`).join('')}</select>`;
      else input = `<input type="text" class="${prefix}-input" id="${id}" value="${escape(answersForQuestion)}"${description}>`;
      return `<div class="${prefix}-form-group"><label for="${id}" class="${prefix}-label"${hidePrompt ? ' hidden' : ''}>${title}</label>${help}${input}</div>`;
    }).join('');
  }

  function saveCustom(panel, questions, answers, prefix) {
    for (const question of questions) {
      const id = `${prefix}-custom-${question.id}`;
      const inputs = [...panel.querySelectorAll(`[name="${CSS.escape(id)}"]`)];
      const field = panel.querySelector(`#${CSS.escape(id)}`);
      if (inputs.length) answers[question.id] = inputs.filter(input => input.checked).map(input => input.value).join(', ');
      else if (field) answers[question.id] = field.value;
    }
  }

  const vocalTypes = ['Not sure', 'Soprano', 'Mezzo-Soprano', 'Alto', 'Tenor', 'Baritone', 'Bass'];
  const danceStyles = ['Ballet', 'Jazz', 'Tap', 'Hip Hop', 'Contemporary', 'Musical Theatre', 'Acrobatics/Tumbling', 'Other'];

  function profileDanceStyles(value) {
    return String(value || '').split(',').map(style => style.trim().replace(/\s*\/\s*/g, '/')).filter(Boolean);
  }

  const profileFields = [
    { question: 'previous_experience', field: 'experience', input: 'previous-experience' },
    { question: 'special_skills', field: 'other_skills', input: 'special-skills' },
    { question: 'vocal_type', field: 'voice_type', input: 'vocal-type' },
    { question: 'dance_styles', field: 'dance_styles' },
  ];

  function readProfileAnswer(question, value) {
    if (question === 'vocal_type') return vocalTypes.slice(1).includes(value) ? value : '';
    if (question === 'dance_styles') {
      return [...new Set(profileDanceStyles(value).filter(style => danceStyles.slice(0, -1).includes(style)))];
    }
    return String(value || '').trim();
  }

  function profileAnswerUpdate(question, answer, existing) {
    if (question === 'vocal_type' && !vocalTypes.slice(1).includes(answer)) return null;
    if (question === 'dance_styles') {
      if (!Array.isArray(answer) || !answer.length || answer.some(style => !danceStyles.slice(0, -1).includes(style))) return null;
      if ([...answer].sort().join(', ') === readProfileAnswer(question, existing).sort().join(', ')) return null;
      // Keep free-text styles the audition does not offer, as they cannot be edited there.
      const unmatched = profileDanceStyles(existing).filter(style => !danceStyles.slice(0, -1).includes(style));
      return [...new Set([...answer, ...unmatched])].join(', ');
    }
    const value = String(answer || '').trim();
    return value && value !== String(existing || '').trim() ? value : null;
  }

  window.BTSAuditionQuestions = { defaults, get, visible, required, missing, sections, choices, customSections, customQuestionGroup, customInSection, customStep, renderCustom, saveCustom, vocalTypes, danceStyles, profileFields, readProfileAnswer, profileAnswerUpdate };
})();
