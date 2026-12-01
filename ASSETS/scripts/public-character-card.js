(() => {
  function esc(value) {
    const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value ?? '').replace(/[&<>"']/g, char => chars[char]);
  }

  function displayPronouns(raw) {
    if (!raw) return '';
    const key = String(raw).trim().toLowerCase();
    const map = {
      male: 'He/Him', 'man / boy': 'He/Him', man: 'He/Him', boy: 'He/Him',
      female: 'She/Her', 'woman / girl': 'She/Her', woman: 'She/Her', girl: 'She/Her',
      'non-binary / gender-neutral': 'They/Them', nonbinary: 'They/Them',
      any: 'Any pronouns', 'any gender': 'Any pronouns',
    };
    const formatted = String(raw).trim().replace(/\s*\/\s*/g, '/');
    const canonical = { 'she/her': 'She/Her', 'he/him': 'He/Him', 'they/them': 'They/Them' };
    return map[key] || canonical[formatted.toLowerCase()] || formatted;
  }

  function displayVocalUsage(raw) {
    if (!raw) return '';
    const map = {
      'Solos': 'Primary Vocals',
      'Featured Solo': 'Featured Vocals',
      'Featured Solos': 'Featured Vocals',
      'Harmony / Group': 'Vocal Group',
      'Group Singing': 'Ensemble Vocals',
      'Light Singing': 'Minimal'
    };
    return map[raw] ?? raw;
  }

  function effectiveVocalUsage(char) {
    return displayVocalUsage(char?.vocal_usage);
  }

  function materialPrefixForType(type) {
    return ['audition', 'dance_call', 'callback', 'other'].includes(type) ? type : 'audition';
  }

  function materialLabelForType(type) {
    if (type === 'audition') return 'General Audition Material';
    if (type === 'dance_call') return 'Dance Call Material';
    if (type === 'callback') return 'Callback Material';
    if (type === 'other') return 'Other Audition Material';
    return 'Audition Material';
  }

  function materialTypes(sessions) {
    const present = new Set(sessions.map(s => materialPrefixForType(s.type || 'audition')));
    if (!present.size) present.add('audition');
    return ['audition', 'dance_call', 'callback', 'other'].filter(type => present.has(type));
  }

  function render(characters, df = {}, settings = {}, sessions = []) {
    const show = field => field === 'written_as' && !Object.hasOwn(df, field) && Object.hasOwn(df, 'gender')
      ? df.gender !== false
      : !Object.hasOwn(df, field) || df[field] === true;
    const materialSetOn = type => {
      const perSession = settings.audition_sessions || {};
      const relevant = sessions.filter(session => materialPrefixForType(session.type || 'audition') === type);
      if (relevant.some(session => Object.hasOwn(perSession, session.id))) {
        return relevant.some(session => Object.hasOwn(perSession, session.id)
          ? perSession[session.id] !== false
          : settings[type] !== false);
      }
      return settings[type] !== false;
    };
    const iconPath = name => `/ASSETS/Images/Icons/${name}`;
    const icons = {
      person: iconPath('Performer.svg'), voice: iconPath('script-music-songs.svg'), auditions: iconPath('Auditions.svg'),
      movement: iconPath('Choreography.svg'), material: iconPath('Upload - Document.svg'),
      age: iconPath('Performer.svg'), eligibility: iconPath('Performer.svg'),
    };
    const DANCE_DESCS = {
      'No Movement': 'No planned dance or movement beyond everyday stage directions.',
      'Light Movement': 'Simple, occasional movement.',
      'Moderate Movement': 'Regular movement or simple choreography.',
      'Strong Movement': 'Frequent or physically demanding movement.',
      'Dance Required': 'Choreography is a core part of the role.',
      'No Dance': 'No planned choreography.',
      'Beginner Friendly': 'Simple, guided movement.',
      'Performer Level': 'Regular choreography.',
      'Dance-Focused': 'Frequent choreography requiring strong dance ability.',
    };
    return characters.map(c => {
      const pronounsHTML = show('written_as') && (c.pronouns || c.gender || c.written_as)
        ? `<span class="ai-role-pronouns">${esc(displayPronouns(c.pronouns || c.gender || c.written_as))}</span>`
        : '';
      const descHTML = (show('description') && c.description)
        ? `<div class="ai-role-desc">${esc(c.description)}</div>` : '';
      const facts = [];
      const fact = (label, value, icon, bg, note = '') => {
        if (!value) return;
        facts.push(`<div class="ai-role-fact" style="--fact-bg:${bg};--fact-icon:#ffffff;--fact-ink:#ffffff;--fact-icon-url:url('${icons[icon]}')"><span class="ai-role-fact-icon" aria-hidden="true"></span><span><span class="ai-role-fact-label">${esc(label)}:</span> ${esc(value)}${note ? `<span class="ai-role-fact-note">${esc(note)}</span>` : ''}</span></div>`);
      };
      if (show('casting_eligibility') && c.casting_eligibility === 'open') fact('Performer requirements', 'Open to any performer', 'eligibility', '#769e7b');
      else if (show('casting_eligibility') && c.casting_eligibility === 'character_gender') fact('Performer requirements', 'Performers who match the character requirements', 'eligibility', '#769e7b');
      else if (show('casting_eligibility') && c.casting_eligibility === 'specific') fact('Performer requirements', c.casting_notes || 'See the production’s casting requirements', 'eligibility', '#769e7b');
      if (show('performance_disciplines') && Array.isArray(c.performance_disciplines) && c.performance_disciplines.length) fact('Performance skills', c.performance_disciplines.map(skill => /^Dance\s*\/\s*Movement$/i.test(skill) ? 'Dance/Movement' : skill).join(' · '), 'auditions', '#769e7b');
      if (show('age_range') && c.age_range) fact('Playable age', c.age_range, 'age', '#efab45');
      const voice = [];
      if (show('vocal_type') && c.vocal_type) voice.push(`<span><b>Vocal Type:</b> ${esc(c.vocal_type)}</span>`);
      if (show('vocal_range') && c.vocal_range) voice.push(`<span><b>Vocal Range:</b> ${esc(c.vocal_range)}</span>`);
      if (show('vocal_usage') && effectiveVocalUsage(c)) voice.push(`<span><b>Vocal Usage:</b> ${esc(effectiveVocalUsage(c))}</span>`);
      if (voice.length) facts.push(`<div class="ai-role-fact" style="--fact-bg:#74a2b4;--fact-icon:#ffffff;--fact-ink:#ffffff;--fact-icon-url:url('${icons.voice}')"><span class="ai-role-fact-icon" aria-hidden="true"></span><span class="ai-role-voice">${voice.join(' <span aria-hidden="true">|</span> ')}</span></div>`);
      if (show('dancing_strength') && c.dancing_strength && c.dancing_strength !== 'None' && c.dancing_strength !== 'Non-Dancing') fact('Movement', c.dancing_strength, 'movement', '#dd8233', DANCE_DESCS[c.dancing_strength] || '');
      const materialItems = [];
      materialTypes(sessions).forEach(type => {
        const p = materialPrefixForType(type);
        const materialText = c[`${p}_material`];
        const materialLinks = [
          { url: c[`${p}_file_url`], name: c[`${p}_file_name`] || materialLabelForType(p) },
          { url: c[`${p}_side_url`], name: c[`${p}_side_name`] || 'Sides' },
          { url: c[`${p}_songcut_url`], name: c[`${p}_songcut_name`] || 'Music' },
          { url: c[`${p}_other_url`], name: c[`${p}_other_name`] || 'Other material' },
        ].filter((item, index, all) => item.url && all.findIndex(other => other.url === item.url) === index);
        if (p === 'callback' || !materialSetOn(p) || (!materialText && !materialLinks.length)) return;
        materialItems.push(`<div class="ai-role-fact" style="--fact-bg:#769e7b;--fact-icon:#ffffff;--fact-ink:#ffffff;--fact-icon-url:url('${icons.material}')"><span class="ai-role-fact-icon" aria-hidden="true"></span><span><span class="ai-role-fact-label">${esc(materialLabelForType(p))}:</span>${materialText ? `<span class="ai-role-material-note">${esc(materialText)}</span>` : ''}${materialLinks.map(item => `<a class="ai-role-material-link" href="${esc(item.url)}" target="_blank" rel="noopener">View ${esc(item.name)}</a>`).join('')}</span></div>`);
      });
      const factsHTML = [...facts, ...materialItems].length
        ? `<div class="ai-role-facts">${[...facts, ...materialItems].join('')}</div>` : '';
      return `<article class="ai-role-card">
        <header class="ai-role-head"><div class="ai-role-title"><div class="ai-role-name">${esc(c.name)}</div>${pronounsHTML}</div>${show('role_type') && c.role_type ? `<span class="ai-role-type">${esc(c.role_type)}</span>` : ''}</header>
        ${descHTML}${factsHTML}
      </article>`;
    }).join('');
  }

  window.BTSPublicCharacterCard = { render, displayPronouns, effectiveVocalUsage };
})();
