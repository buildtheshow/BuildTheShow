(() => {
  const defaults = {
    headshot: ['headshot', 'Headshot', 'Tap or drag and drop a headshot.', true],
    availability_rehearsals: ['conflicts', 'Rehearsals', 'Select any dates you cannot attend.', false],
    availability_performances: ['conflicts', 'Performances', 'Select any dates you cannot attend.', false],
    availability_events: ['conflicts', 'Events', 'Select any dates you cannot attend.', false],
    acting_level: ['acting', 'How would you describe your acting experience?', '', true],
    acting_details: ['acting', 'Tell us about your acting background', "School shows, theatre productions, classes, film, improv, or anything you'd like us to know.", false],
    vocal_level: ['vocal', 'How would you describe your vocal experience?', '', true],
    vocal_type: ['vocal', 'Vocal Type', '', false],
    vocal_details: ['vocal', 'Tell us about your vocal background', "Choirs, lessons, solo experience, or any training you've had.", false],
    dance_level: ['dance', 'How would you describe your dance and movement experience?', '', true],
    dance_styles: ['dance', 'Dance Styles', '', false],
    dance_details: ['dance', 'Tell us about your dance and movement background', "Styles you've trained in, classes, or anything you enjoy doing.", false],
    special_skills: ['special_skills', 'Special Skills', "Accents, instruments, stage combat, gymnastics, or anything you'd like us to know.", true],
    previous_experience: ['previous_experience', 'Previous Experience', "Productions, training, or anything you'd like to share.", true],
    role_gender: ['roles', 'Role Gender Preferences', 'Select all that apply.', false],
    casting_preference: ['roles', 'Casting Preference', '', false],
    role_decline_other: ['roles', 'If I’m not cast in one of the roles I selected, I do not want to be considered for ensemble or any other role.', '', false],
  };

  function get(config, key, selfTape = false) {
    const [, title, body, required] = defaults[key];
    const saved = config?.question_visibility?._details?.[key];
    const defaultRequired = selfTape && ['special_skills', 'previous_experience'].includes(key) ? false : required;
    return {
      title: typeof saved?.title === 'string' && saved.title.trim() ? saved.title : title,
      body: typeof saved?.body === 'string' ? saved.body : body,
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

  window.BTSAuditionQuestions = { defaults, get, required, missing };
})();
