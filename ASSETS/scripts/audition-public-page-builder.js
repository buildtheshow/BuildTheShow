(() => {
  const templates = {
    about: ['A note from the production team', 'Share a welcome or explain what’s special about this production.', 'What would you like to say to performers before they audition?', 'script-script.svg'],
    fees: ['Participation fees', 'Explain any costs involved in taking part.', 'Include the cost, what it covers, when it’s due and any payment options.', 'Budgeting-Registration.svg'],
    expectations: ['Cast expectations', 'Help performers understand what they’re committing to.', 'What rehearsal, performance and other commitments should cast members plan for?', 'Performer.svg'],
    faq: ['Frequently asked questions', 'Answer common questions before they land in your inbox.', 'Think about what performers and families ask you every show.', 'speech-buble.svg'],
    custom: ['Custom section', 'Share other information performers should know.', 'What would you like performers to know?', 'Checklist.svg'],
    team: ['Meet the creative team', 'Introduce the people behind the production.', 'Who will performers be working with, and what does each person do?', 'CreativeTeam-Director.svg'],
    tips: ['Audition tips', 'Help performers feel ready for their audition.', 'What would you tell someone who’s auditioning for the first time?', 'attention-star.svg'],
    rehearsals: ['Rehearsal information', 'Help performers plan for rehearsals.', 'Where do rehearsals happen, and what should performers know before committing?', 'navproductioncalendar.svg'],
    accessibility: ['Accessibility', 'Help performers plan for access needs.', 'What access arrangements are available, and who can performers contact about adjustments?', 'accessible.svg'],
    guardians: ['Parent & guardian information', 'Let families know what to expect.', 'What should families know about supervision, drop-off or supporting a young performer?', 'Production Team.svg'],
    contact: ['Contact information', 'Tell performers where to go for help.', 'Who should people contact if they still have questions?', 'navemailtemplate.svg'],
  };
  const choices = ['custom', 'team', 'tips', 'rehearsals', 'accessibility', 'guardians', 'faq', 'contact', 'about', 'fees', 'expectations'];
  const colours = { purple: '#572e88', blue: '#476aaa', green: '#426c4a' };
  const fonts = { brand: '', serif: 'Georgia, serif', sans: 'Arial, sans-serif' };

  function createSection(kind, id = crypto.randomUUID()) {
    return { id, kind, title: templates[kind][0], visible: true, body: '', ...(kind === 'faq' ? { items: [] } : {}) };
  }

  function isDefaultAboutSection(section) {
    return section.kind === 'about'
      && ['About the show', templates.about[0]].includes(section.title);
  }

  function withCurrentTitle(section) {
    return isDefaultAboutSection(section) ? { ...section, title: templates.about[0] } : section;
  }

  function load(config) {
    const saved = config?.public_page_builder;
    if (saved && Array.isArray(saved.sections)) {
      const sections = structuredClone(saved.sections)
        .filter(section => !isDefaultAboutSection(section) || section.body?.trim())
        .map(withCurrentTitle);
      return { sections, appearance: { ...saved.appearance } };
    }
    const fees = createSection('fees', 'fees');
    fees.body = config?.fees_info || '';
    fees.hasFee = typeof config?.has_fee === 'boolean' ? config.has_fee : null;
    const expectations = createSection('expectations', 'expectations');
    expectations.body = config?.expect_text || '';
    const faq = createSection('faq', 'faq');
    faq.items = Array.isArray(config?.faq) ? structuredClone(config.faq) : [];
    const sections = [fees, expectations, faq];
    if (config?.about_text?.trim()) {
      sections.unshift({ ...createSection('about', 'about'), body: config.about_text });
    }
    return { sections, appearance: {} };
  }

  function publishedSections(builder) {
    return (builder?.sections || []).filter(section => section.visible !== false && (
      section.body?.trim() || (section.kind === 'fees' && typeof section.hasFee === 'boolean')
      || (section.kind === 'faq' && section.items?.some(item => item.q?.trim()))
    )).map(withCurrentTitle);
  }

  window.BTSAuditionPublicPage = { templates, choices, colours, fonts, createSection, load, publishedSections };
})();
