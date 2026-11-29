// Build The Show — Production Sidebar Navigation
// Shared sidebar toggle and navigation functions for standalone production pages.

(function () {
  'use strict';

  function readProductionFeatures(wizardData, modules = {}) {
    const saved = wizardData?.features;
    const legacyCast = !!modules?.cast && modules?.registration !== true;
    return {
      ...saved,
      auditions: saved ? !!saved.auditions : (modules?.auditions ?? legacyCast),
      registration: saved ? !!saved.registration : !!modules?.registration,
      budget: saved ? !!saved.budget : !!modules?.financials,
      producer_timeline: saved ? !!(saved.producer_timeline ?? saved.checklists) : !!modules?.producer_timeline,
      volunteers: saved ? !!saved.volunteers : !!modules?.volunteers,
      sponsors: saved ? !!saved.sponsors : (modules?.sponsors ?? !!(modules?.promote && !modules?.marketing)),
      marketing: saved ? !!saved.marketing : !!modules?.marketing,
      tickets: saved ? !!saved.tickets : !!modules?.ticketing,
    };
  }

  function modulesFromProductionFeatures(features) {
    const { auditions, registration, budget, producer_timeline, volunteers, sponsors, marketing, tickets } = features;
    return {
      cast: auditions || registration,
      auditions,
      registration,
      departments: false,
      promote: marketing || sponsors,
      sponsors,
      marketing,
      ticketing: tickets,
      volunteers,
      financials: budget,
      wrapup: budget,
      producer_timeline,
    };
  }

  function readProductionNavModules(wizardData, savedModules) {
    const modules = modulesFromProductionFeatures(readProductionFeatures(wizardData, savedModules));
    if (!wizardData?.features) modules.departments = !!savedModules?.departments;
    return modules;
  }

  function createProductionClient() {
    return window.supabase.createClient(
      'https://tkmaiktxpwqfbgeojbnf.supabase.co',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRrbWFpa3R4cHdxZmJnZW9qYm5mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3MzE4MTcsImV4cCI6MjA4OTMwNzgxN30.TkTZBNWUatk3Y6Vmfv1hIRR3DfVjgwauwa76Pf00J_8'
    );
  }

  function applyProductionFeatureNav(modules) {
    const visibility = {
      'group-cast': modules.cast,
      'auditions-wrap': modules.auditions,
      'casting-wrap': modules.auditions,
      'registration-wrap': modules.registration,
      'cast-checkin-nav': false,
      'group-departments': modules.departments,
      'group-promote': modules.promote,
      'marketing-wrap': modules.marketing,
      'sponsors-wrap': modules.sponsors,
      'group-ticketing': modules.ticketing,
      'group-volunteers': modules.volunteers,
      'group-checkin': modules.auditions || modules.registration || modules.volunteers,
      'group-financials': modules.financials,
      'group-wrapup': modules.wrapup,
      'nav-producer-timeline': modules.producer_timeline,
      'group-build': false,
    };
    if (!document.getElementById('production-feature-nav-style')) {
      const style = document.createElement('style');
      style.id = 'production-feature-nav-style';
      style.textContent = '#prod-sidebar [data-feature-unavailable] { display: none !important; }';
      document.head.append(style);
    }
    for (const [id, visible] of Object.entries(visibility)) {
      const item = document.getElementById(id);
      if (!item) continue;
      item.toggleAttribute('data-feature-unavailable', visible === false);
      // Older sidebar markup starts optional groups with an inline display:none.
      if (visible !== false) item.style.display = '';
    }
  }

  window.BTSProductionFeatures = {
    read: readProductionFeatures,
    modules: modulesFromProductionFeatures,
    readNavModules: readProductionNavModules,
    applyNav: applyProductionFeatureNav,
    createClient: createProductionClient,
  };
  if (document.currentScript?.hasAttribute('data-feature-policy-only')) return;


  // Portal mode: page is running inside the portal iframe.
  // Kill the sidebar immediately so every workspace page works read-only in the portal
  // without each page needing its own guard.
  if (new URLSearchParams(location.search).get('portal')) {
    var _ps = document.createElement('style');
    _ps.textContent = '#prod-sidebar-host,#prod-sidebar,.prod-sidebar{display:none!important}'
      + '.prod-main{margin-left:0!important;max-width:100vw!important;width:100%!important}'
      + '.prod-main::before{inset:0!important}';
    document.head.appendChild(_ps);
    window.initProductionPage   = function () {};
    window.loadProductionSidebar = function () {};
    return;
  }

  // ── Helpers ──────────────────────────────────────────────────────────────

  function prodId() {
    return new URLSearchParams(location.search).get('id') || '';
  }

  let canonicalProductionBase='';
  function productionBase(){const parts=location.pathname.split('/').filter(Boolean);return parts[0]==='org'&&parts[2]==='productions'&&parts[3]?'/'+parts.slice(0,4).join('/'):canonicalProductionBase||'/org/production';}
  function workspaceUrl(tab, sub) {
    const id = prodId();
    const routes = {
      overview: { '': '' }, calendar: { '': 'calendar' }, team: { '': 'team' },
      auditions: { '': 'auditions', dashboard: 'auditions', overview: 'auditions', audschedule: 'auditions/schedule', schedule: 'auditions/schedule', allperformers: 'auditions/performers', auditions: 'auditions/performers', selftape: 'auditions/self-tapes', setup: 'auditions/settings' },
      casting: { '': 'auditions/casting-board', castingboard: 'auditions/casting-board', offers: 'auditions/final-casting' },
      castlist: { '': 'cast-list' },
      registration: { '': 'registration', dashboard: 'registration', publicview: 'registration/form', form: 'registration/form', payments: 'registration/payments', settings: 'registration/settings' },
      marketing: { '': 'marketing', dashboard: 'marketing', sponsors: 'marketing/sponsors', programmeads: 'marketing/programme-ad-placements', showsponsors: 'marketing/show-sponsors', sponsorssettings: 'marketing/sponsor-settings', assets: 'marketing/assets', programme: 'marketing/programme', media: 'marketing/media', calendar: 'marketing/calendar', tasks: 'marketing/tasks' },
      budget: { '': 'budget', dashboard: 'budget', breakdown: 'budget/breakdown', receipts: 'budget/receipts', collect: 'budget/collect' },
      volunteers: { '': 'volunteers', calendar: 'volunteers', plan: 'volunteers/plan', suggestions: 'volunteers/suggestions', roles: 'volunteers/internal-roles', publish: 'volunteers/publish', share: 'volunteers/share', requests: 'volunteers/requests' },
      ticketing: { '': 'ticketing', dashboard: 'ticketing', build: 'ticketing/build', orders: 'ticketing/orders', checkin: 'ticketing/checkin', reports: 'ticketing/reports', settings: 'ticketing/settings' },
      settings: { '': 'settings' }, emails: { '': 'email-templates' }, test: { '': 'templates' },
    };
    const route = routes[tab]?.[sub || ''] ?? routes[tab]?.[''];
    if (route === undefined) return productionBase() + '?id=' + encodeURIComponent(id);
    return productionBase() + (route ? '/' + route : '') + '?id=' + encodeURIComponent(id);
  }

  function pageUrl(file) {
    const id = prodId();
    if (file.replace(/\.html$/,'') === 'production-overview') return productionBase() + '?id=' + encodeURIComponent(id);
    return productionBase()+'/tools/' + file.replace(/\.html$/,'') + '?id=' + encodeURIComponent(id);
  }

  window.btsProdNav = function (file) {
    location.href = pageUrl(file);
  };

  window.openCreativeTeamMembersFromProposals = function () {
    location.href = pageUrl('plan-team.html') + '&nav=proposals';
  };

  window.btsDeptSectionNav = function (group, section, tab) {
    var url = pageUrl('department-section.html') +
      '&group=' + encodeURIComponent(group || '') +
      '&section=' + encodeURIComponent(section || '') +
      '&tab=' + encodeURIComponent(tab || 'dashboard');
    location.href = url;
  };

  // ── Group state ──────────────────────────────────────────────────────────

  const ALL_GROUPS = ['overview', 'plan', 'cast', 'departments', 'promote', 'ticketing', 'volunteers', 'financials', 'wrapup', 'portals', 'settings', 'build'];

  window.openSidebarGroup = function (groupId) {
    ALL_GROUPS.forEach(function (id) {
      const g = document.getElementById('group-' + id);
      if (!g) return;
      const open = id === groupId;
      g.classList.toggle('open', open);
      const header = g.querySelector('.sidebar-group-header');
      if (header) header.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  };

  window.toggleSidebarGroup = function (groupId, e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const grp = document.getElementById('group-' + groupId);
    if (!grp) return;
    const isOpen = grp.classList.contains('open');
    ALL_GROUPS.forEach(function (id) {
      const g = document.getElementById('group-' + id);
      if (!g) return;
      g.classList.remove('open');
      const header = g.querySelector('.sidebar-group-header');
      if (header) header.setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      grp.classList.add('open');
      const header = grp.querySelector('.sidebar-group-header');
      if (header) header.setAttribute('aria-expanded', 'true');
    }
  };

  window.handleGroupHeaderKey = function (e, groupId) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    window.toggleSidebarGroup(groupId, e);
  };

  // ── Submenu toggles ──────────────────────────────────────────────────────

  const SUBMENU_SECTIONS = [
    'auditions',
    'registration',
    'casting',
    'marketing',
    'sponsors',
    'budget',
    'dept-front-of-house',
    'dept-backstage',
    'dept-technical',
    'dept-design',
    'dept-costume',
    'dept-hair',
    'dept-marketing-publicity',
    'dept-stage-management',
  ];

  function syncSidebarMenuA11y() {
    SUBMENU_SECTIONS.forEach(function (section) {
      const wrap = document.getElementById(section + '-wrap');
      const parent = document.getElementById(section + '-parent-tab');
      const chevron = parent ? parent.querySelector('.tab-chevron') : null;
      const expanded = wrap && wrap.classList.contains('open') ? 'true' : 'false';
      if (parent) parent.setAttribute('aria-expanded', expanded);
      if (chevron) chevron.setAttribute('aria-expanded', expanded);
    });
  }

  function openSubmenu(section) {
    SUBMENU_SECTIONS.map(function (item) { return item + '-wrap'; }).forEach(function (id) {
      const wrap = document.getElementById(id);
      if (wrap) wrap.classList.toggle('open', id === section + '-wrap');
    });
    syncSidebarMenuA11y();
  }

  function makeToggle(section) {
    return function (e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      const wrap = document.getElementById(section + '-wrap');
      if (!wrap) return;
      const isOpen = wrap.classList.contains('open');
      if (isOpen) { wrap.classList.remove('open'); syncSidebarMenuA11y(); return; }
      openSubmenu(section);
    };
  }

  window.toggleAuditionsMenu    = makeToggle('auditions');
  window.toggleRegistrationMenu = makeToggle('registration');
  window.toggleCastingMenu      = makeToggle('casting');
  window.toggleMarketingMenu    = makeToggle('marketing');
  window.toggleSponsorsMenu     = makeToggle('sponsors');
  window.toggleBudgetMenu       = makeToggle('budget');
  window.toggleDepartmentSubmenu = function (e, section) {
    makeToggle(section)(e);
  };

  window.handleSidebarChevronKey = function (e, section) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const fn = { auditions: window.toggleAuditionsMenu, registration: window.toggleRegistrationMenu, casting: window.toggleCastingMenu, marketing: window.toggleMarketingMenu, sponsors: window.toggleSponsorsMenu, budget: window.toggleBudgetMenu }[section];
    if (!fn && section.indexOf('dept-') === 0) {
      window.toggleDepartmentSubmenu(e, section);
      return;
    }
    if (fn) fn(e);
  };

  // ── Mobile sidebar ───────────────────────────────────────────────────────

  window.toggleMobileSidebar = function () {
    document.body.classList.toggle('mobile-sidebar-open');
  };

  window.closeMobileSidebar = function () {
    document.body.classList.remove('mobile-sidebar-open');
  };

  // ── Navigation ───────────────────────────────────────────────────────────

  window.switchProdTab = function (tab) {
    const pageMap = {
      overview:  'production-workspace.html',
      calendar:  'production-workspace.html',
      team:      'production-workspace.html',
      auditions: 'production-workspace.html',
      casting:   'production-workspace.html',
      castlist:  'production-workspace.html',
      registration: 'production-workspace.html',
      marketing: 'production-workspace.html',
      volunteers: 'production-workspace.html',
      budget:    'production-workspace.html',
      settings:  'production-workspace.html',
      emails:    'production-workspace.html',
      test:      'production-workspace.html',
    };
    if (pageMap[tab]) {
      location.href = workspaceUrl(tab);
    }
  };

  window.openAuditionsSubTab = function (sub) {
    location.href = workspaceUrl('auditions', sub);
  };

  window.navigateToRegistration = function (sub) {
    location.href = workspaceUrl('registration', sub);
  };

  window.openCastingSubTab = function () {
    location.href = workspaceUrl('casting', 'castingboard');
  };

  window.openFinalCastingSubTab = function () {
    location.href = workspaceUrl('casting', 'offers');
  };

  window.navigateToMarketing = function (sub) {
    location.href = workspaceUrl('marketing', sub);
  };

  window.navigateToVolunteers = function (sub) {
    var id = new URLSearchParams(location.search).get('id') || '';
    var suffix = id ? '?id=' + encodeURIComponent(id) : '';
    var pages = {
      calendar:    'volunteer-calendar.html',
      plan:        'volunteers.html',
      roles:       'volunteer-roles.html',
      requests:    'volunteer-applicants.html',
      settings:    'volunteer-settings.html',
      supportlist: 'volunteer-supportlist.html',
    };
    location.href = pageUrl(pages[sub] || 'volunteers.html') + suffix.replace(/^\?/, '&');
  };

  window.navigateToBudget = function (sub) {
    location.href = workspaceUrl('budget', sub);
  };

  window.navigateToTicketing = function (sub) {
    const fileMap = {
      dashboard: 'ticketing-dashboard.html',
      build:     'ticketing-build.html',
      orders:    'ticketing-orders.html',
      checkin:   'ticketing-checkin.html',
      reports:   'ticketing-reports.html',
      settings:  'ticketing-settings.html',
    };
    const file = fileMap[sub] || fileMap.dashboard;
    location.href = pageUrl(file);
  };

  window.setSidebarSubmenuState = function () {};

  // ── Accessibility enhancements ───────────────────────────────────────────

  window.enhanceSidebarNavControls = function (root) {
    (root || document).querySelectorAll('.prod-tab[data-tab], .prod-sub-item, .prod-sub-group-link').forEach(function (el) {
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      if (el.dataset.sidebarKeyBound === 'true') return;
      el.dataset.sidebarKeyBound = 'true';
      el.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        if (event.target.closest('.tab-chevron')) return;
        event.preventDefault();
        el.click();
      });
    });
    syncSidebarMenuA11y();
  };

  // ── Sidebar HTML loader ──────────────────────────────────────────────────

  // Currency for the financials nav icon — set by initProductionPage, read by applyAndInit
  var _finCurrency = null;

  function applyFinancialsIcon() {
    var icon = document.getElementById('sidebar-financials-icon');
    if (!icon) return;
    var file = _finCurrency === 'GBP'
      ? 'Budgeting-total-spent-gbp.svg'
      : 'Budgeting-total-spent-cad-usd.svg';
    icon.src = '/ASSETS/Images/Icons/' + file + '?v=20260611';
  }

  // ── Team portal sidebar restriction ─────────────────────────────────────

  window.applyTeamSidebarRestriction = function () {
    var raw = sessionStorage.getItem('bts-team-portal-v1');
    if (!raw) return;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return; }
    var keys = new Set(data.menuKeys || []);

    // Flags a restricted portal session for CSS - restricted sidebars use the
    // flat, no-chevron look from the Performer portal's nav instead of the
    // producer workspace's full accordion-group style.
    document.body.classList.add('bts-restricted-portal');

    // Portal viewers aren't org staff and have no org dashboard to go back to.
    document.querySelectorAll('#sidebar-org-back, #sidebar-mobile-org-back').forEach(function (link) {
      link.style.display = 'none';
    });

    function hasKeyOrChild(prefix) {
      if (keys.has(prefix)) return true;
      for (var k of keys) { if (k.indexOf(prefix + ':') === 0) return true; }
      return false;
    }

    // Hide every top-level group
    document.querySelectorAll('.sidebar-group').forEach(function (g) { g.style.display = 'none'; });

    // Check-In — top-level group, shown independently of Cast
    var grpCheckin = document.getElementById('group-checkin');
    if (grpCheckin) grpCheckin.style.display = keys.has('checkin') ? '' : 'none';

    // Show group-cast if any cast-related keys present (excluding checkin, which is its own group)
    var needsCast = hasKeyOrChild('auditions') || hasKeyOrChild('casting')
      || keys.has('registration') || keys.has('cast-dashboard');
    if (needsCast) {
      var grpCast = document.getElementById('group-cast');
      if (grpCast) { grpCast.style.display = ''; grpCast.classList.add('open'); }

      // Cast Dashboard — show only if explicitly granted
      var castDash = document.getElementById('cast-group-dashboard-nav');
      if (castDash) castDash.style.display = keys.has('cast-dashboard') ? '' : 'none';

      // cast-checkin-nav is now superseded by group-checkin; always hide it here
      var castCheckIn = document.getElementById('cast-checkin-nav');
      if (castCheckIn) castCheckIn.style.display = 'none';

      // Auditions wrap
      var audWrap = document.getElementById('auditions-wrap');
      var showAud = hasKeyOrChild('auditions');
      if (audWrap) audWrap.style.display = showAud ? '' : 'none';
      if (showAud) {
        [
          ['asub-dashboard',    'auditions:dashboard'],
          ['asub-audschedule',  'auditions:schedule'],
          ['asub-allperformers','auditions:allperformers'],
          ['asub-selftapes',   'auditions:selftapes'],
          ['asub-setup',        'auditions:settings'],
        ].forEach(function (pair) {
          var el = document.getElementById(pair[0]);
          if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
        });
      }

      // Casting wrap
      var castWrap = document.getElementById('casting-wrap');
      var showCasting = hasKeyOrChild('casting');
      if (castWrap) castWrap.style.display = showCasting ? '' : 'none';
      if (showCasting) {
        [
          ['csub-dashboard',   'casting:dashboard'],
          ['csub-castingboard','casting:castingboard'],
          ['csub-castlist',    'casting:castlist'],
          ['csub-offers',      'casting:offers'],
        ].forEach(function (pair) {
          var el = document.getElementById(pair[0]);
          if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
        });
      }

      // Registration wrap — group shows on any grant, each page needs its own key.
      var regWrap = document.getElementById('registration-wrap');
      var showReg = hasKeyOrChild('registration');
      if (regWrap) regWrap.style.display = showReg ? '' : 'none';
      if (showReg) {
        [
          ['rsub-dashboard', 'registration:dashboard'], ['rsub-publicview', 'registration:form'],
          ['rsub-payments', 'registration:status'], ['rsub-settings', 'registration:settings'],
        ].forEach(function (pair) {
          var el = document.getElementById(pair[0]);
          if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
        });
      }
    }

    // Overview
    if (keys.has('overview')) {
      var grpOverview = document.getElementById('group-overview');
      if (grpOverview) grpOverview.style.display = '';
    }

    // Plan — group shows on any grant, each page needs its own key.
    if (hasKeyOrChild('schedule')) {
      var grpPlan = document.getElementById('group-plan');
      if (grpPlan) { grpPlan.style.display = ''; grpPlan.classList.add('open'); }
      [
        ['psub-dashboard', 'schedule:dashboard'], ['psub-calendar', 'schedule:calendar'],
        ['psub-rehearsal', 'schedule:rehearsal'], ['psub-team', 'schedule:team'],
        ['psub-script', 'schedule:script'], ['nav-producer-timeline', 'schedule:timeline'],
      ].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
      });
    }

    // Departments — group shows if any dept key is granted, but each department
    // sub-menu and its individual sections only show if specifically granted
    // (a costume designer must not see Front of House, Technical, etc).
    // Maps the data-dept-group slug (used in portal_permissions-derived keys) to
    // the DOM wrap id, since those two naming schemes don't line up 1:1.
    var DEPT_SLUG_TO_WRAP_ID = {
      'front-of-house': 'dept-front-of-house-wrap',
      'backstage': 'dept-backstage-wrap',
      'technical': 'dept-technical-wrap',
      'design-construction': 'dept-design-wrap',
      'costumes': 'dept-costume-wrap',
      'hair-makeup': 'dept-hair-wrap',
      'marketing-publicity': 'dept-marketing-publicity-wrap',
      'stage-management': 'dept-stage-management-wrap',
    };
    if (hasKeyOrChild('departments') || hasKeyOrChild('dept')) {
      var grpDept = document.getElementById('group-departments');
      if (grpDept) { grpDept.style.display = ''; grpDept.classList.add('open'); }

      var deptDashTab = document.getElementById('dept-dashboard-tab');
      if (deptDashTab) deptDashTab.style.display = keys.has('dept:dashboard') ? '' : 'none';

      var deptProducerTab = document.getElementById('dept-producer-tab');
      if (deptProducerTab) deptProducerTab.style.display = keys.has('dept:producer') ? '' : 'none';

      Object.keys(DEPT_SLUG_TO_WRAP_ID).forEach(function (slug) {
        var wrap = document.getElementById(DEPT_SLUG_TO_WRAP_ID[slug]);
        if (!wrap) return;
        var showSlug = hasKeyOrChild('dept:' + slug);
        wrap.style.display = showSlug ? '' : 'none';
        if (showSlug) {
          wrap.querySelectorAll('.prod-sub-item[data-dept-group="' + slug + '"]').forEach(function (item) {
            var section = item.getAttribute('data-dept-section');
            item.style.display = keys.has('dept:' + slug + ':' + section) ? '' : 'none';
          });
        }
      });
    }

    // Promote — marketing, sponsors, programme each control sub-wraps, and (like
    // Volunteers/Financials/Departments) each individual page inside those wraps
    // needs its own specific key so someone granted only Marketing Dashboard can't
    // also browse Assets/Media/Calendar/Tasks just because the wrap itself is open.
    var showMarketing = hasKeyOrChild('marketing');
    var showSponsors  = hasKeyOrChild('sponsors');
    var showProgramme = keys.has('programme');
    if (showMarketing || showSponsors || showProgramme) {
      var grpPromote = document.getElementById('group-promote');
      if (grpPromote) { grpPromote.style.display = ''; grpPromote.classList.add('open'); }
      var mktWrap = document.getElementById('marketing-wrap');
      if (mktWrap) mktWrap.style.display = showMarketing ? '' : 'none';
      if (showMarketing) {
        [
          ['msub-dashboard', 'marketing:dashboard'], ['msub-assets', 'marketing:assets'],
          ['msub-media', 'marketing:media'], ['msub-calendar', 'marketing:calendar'],
          ['msub-tasks', 'marketing:tasks'],
        ].forEach(function (pair) {
          var el = document.getElementById(pair[0]);
          if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
        });
      }
      var spnWrap = document.getElementById('sponsors-wrap');
      if (spnWrap) spnWrap.style.display = showSponsors ? '' : 'none';
      if (showSponsors) {
        [
          ['msub-sponsors', 'sponsors:dashboard'], ['msub-programmeads', 'sponsors:ads'],
          ['msub-showsponsors', 'sponsors:show'], ['msub-sponsorssettings', 'sponsors:settings'],
        ].forEach(function (pair) {
          var el = document.getElementById(pair[0]);
          if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
        });
      }
    }

    // Ticketing — group shows on any grant, each page needs its own key.
    if (hasKeyOrChild('ticketing')) {
      var grpTicketing = document.getElementById('group-ticketing');
      if (grpTicketing) { grpTicketing.style.display = ''; grpTicketing.classList.add('open'); }
      [
        ['tsub-dashboard', 'ticketing:dashboard'], ['tsub-build', 'ticketing:build'],
        ['tsub-orders', 'ticketing:orders'], ['tsub-checkin', 'ticketing:checkin'],
        ['tsub-reports', 'ticketing:reports'], ['tsub-settings', 'ticketing:settings'],
      ].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
      });
    }

    // Volunteers — group shows on any grant, but each sub-page needs its own key
    // so a volunteer granted only Calendar+Requests can't browse Plan/Roles/etc.
    if (keys.has('shifts') || keys.has('hours') || hasKeyOrChild('vol')) {
      var grpVolunteers = document.getElementById('group-volunteers');
      if (grpVolunteers) { grpVolunteers.style.display = ''; grpVolunteers.classList.add('open'); }
      [
        ['vsub-calendar', 'vol:calendar'], ['vsub-plan', 'vol:plan'],
        ['vsub-roles', 'vol:roles'],
        ['vsub-requests', 'vol:requests'], ['vsub-settings', 'vol:settings'],
      ].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
      });
    }

    // Financials — group shows on any grant, each page needs its own specific key.
    if (hasKeyOrChild('financials')) {
      var grpFinancials = document.getElementById('group-financials');
      if (grpFinancials) { grpFinancials.style.display = ''; grpFinancials.classList.add('open'); }
      [
        ['fsub-dashboard', 'financials:dashboard'], ['fsub-budgeting', 'financials:budgeting'],
        ['fsub-receipts', 'financials:receipts'], ['fsub-reports', 'financials:reports'],
      ].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
      });
    }

    // Wrap-up — group shows on any grant, each page needs its own key.
    if (hasKeyOrChild('wrapup')) {
      var grpWrapup = document.getElementById('group-wrapup');
      if (grpWrapup) { grpWrapup.style.display = ''; grpWrapup.classList.add('open'); }
      [
        ['wsub-dashboard', 'wrapup:dashboard'], ['wsub-surveys', 'wrapup:surveys'],
        ['wsub-archive', 'wrapup:archive'],
      ].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
      });
    }

    // Settings — group shows on any grant, each page needs its own key. The
    // Manage Access tree has a few extra granular entries (team/communications/
    // emails/forms/payments) that correspond to tabs inside production-settings.html
    // itself rather than separate sidebar links, so only the 4 real nav items are
    // filtered here.
    if (hasKeyOrChild('settings')) {
      var grpSettings = document.getElementById('group-settings');
      if (grpSettings) { grpSettings.style.display = ''; grpSettings.classList.add('open'); }
      [
        ['setsub-dashboard', 'settings:dashboard'], ['setsub-production', 'settings:production'],
        ['setsub-features', 'settings:features'], ['setsub-integrations', 'settings:integrations'],
      ].forEach(function (pair) {
        var el = document.getElementById(pair[0]);
        if (el) el.style.display = keys.has(pair[1]) ? '' : 'none';
      });
    }

    // Override nav functions to use standalone pages (not production-workspace.html)
    window.openAuditionsSubTab = function (sub) {
      var pages = {
        dashboard:    'auditions-dashboard.html',
        audschedule:  'auditions-schedule.html',
        allperformers:'auditions-performers.html',
        selftape:     'auditions-selftapes.html',
        setup:        'auditions-settings.html',
      };
      location.href = pageUrl(pages[sub] || 'auditions-dashboard.html');
    };
    window.openCastingSubTab = function () { location.href = pageUrl('casting-board.html'); };
    window.openFinalCastingSubTab = function () { location.href = pageUrl('casting-offers.html'); };
    window.navigateToMarketing = function (sub) {
      var pages = {
        sponsors:         'promote-sponsors.html',
        programmeads:     'promote-programme-ads.html',
        showsponsors:     'promote-sponsors-crm.html',
        sponsorssettings: 'promote-sponsors-settings.html',
      };
      location.href = pageUrl(pages[sub] || 'promote-sponsors.html');
    };
    window.navigateToVolunteers = function (sub) {
      var pages = {
        calendar:    'volunteer-calendar.html',
        plan:        'volunteers.html',
        roles:       'volunteer-roles.html',
        requests:    'volunteer-applicants.html',
        settings:    'volunteer-settings.html',
        supportlist: 'volunteer-supportlist.html',
      };
      location.href = pageUrl(pages[sub] || 'volunteer-calendar.html');
    };
    window.navigateToBudget = function (sub) {
      var pages = {
        receipts: 'budget-receipts.html',
        reports:  'financials-reports.html',
      };
      location.href = pageUrl(pages[sub] || 'financials-dashboard.html');
    };
    window.navigateToTicketing = function () {
      location.href = pageUrl('ticketing-dashboard.html');
    };

  };

  window.loadProductionSidebar = function (activeGroup, activePage) {
    const key = 'bts-prod-sidebar-v20';
    const storedSidebar = sessionStorage.getItem(key);
    const cached=storedSidebar?.includes('data-account-navigation="20261116-separate-profiles"')?storedSidebar:null;
    const host = document.getElementById('prod-sidebar-host');
    if (!host) return;

    function applyAndInit(html) {
      host.innerHTML = html;
      window.enhanceSidebarNavControls(host);
      // Wire up data-tab items that have no onclick — same as workspace initProdSidebarEvents
      host.querySelectorAll('.prod-tab[data-tab]').forEach(function (el) {
        if (el.hasAttribute('onclick')) return;
        if (!el.dataset.tab) return;
        el.addEventListener('click', function () {
          window.switchProdTab(el.dataset.tab);
        });
      });
      if (activeGroup) window.openSidebarGroup(activeGroup);
      // Mark active immediately — we inject a DOM span, not a CSS ::before, so no rAF needed.
      // Also re-run in rAF as belt-and-suspenders in case the group open is animated.
      markCurrentPageActive(activePage);
      requestAnimationFrame(function () { markCurrentPageActive(activePage); });
      // Apply currency-specific financials icon if currency is already known
      applyFinancialsIcon();
      // Apply feature-based group visibility if prod data already arrived
      if (_pendingModules) applyProductionFeatureNav(_pendingModules);
      // Apply team portal sidebar restriction if a team session is active
      window.applyTeamSidebarRestriction();
    }

    if (cached) applyAndInit(cached);

    const refresh = fetch('/SHARED/Navigation/production-sidebar.html?v=20261127-standard-production-urls')
      .then(function (res) {
        if (!res.ok) throw new Error('Could not load production sidebar');
        return res.text();
      })
      .then(function (html) {
        sessionStorage.setItem(key, html);
        if (!cached) applyAndInit(html);
      })
      .catch(function () {});
    if (!cached) return refresh;
  };

  // ── Production header loader ─────────────────────────────────────────────
  // Fetches minimal production data from Supabase and populates the sidebar
  // header on standalone production pages.

  window.initProductionPage = async function (activeGroup) {
    // Portal mode: page is inside the portal iframe — strip the sidebar and its margin
    if (new URLSearchParams(location.search).get('portal')) {
      const s = document.createElement('style');
      s.textContent = '#prod-sidebar-host,#prod-sidebar,.prod-sidebar{display:none!important}.prod-main{margin-left:0!important;max-width:100vw!important}.prod-main::before{inset:0!important}';
      document.head.appendChild(s);
      return;
    }

    const idParam = prodId();

    // Load sidebar HTML first so it shows immediately
    var currentFile = location.pathname.split('/').pop().split('?')[0];
    const sidebarReady = window.loadProductionSidebar(activeGroup, currentFile);

    if (!idParam) return;

    // Supabase client — anon key, read-only public data
    if (typeof supabase === 'undefined') return;
    const sb = createProductionClient();

    const { data: prod } = await sb
      .from('bts_visible_productions')
      .select('id, title, slug, subtitle, season_year, status, venue, poster_url, organization_id, registration_settings, enabled_modules, wizard_data, organizations:bts_visible_organizations(slug)')
      .eq('id', idParam)
      .single();

    if (!prod) return;
    await sidebarReady;

    const modules = readProductionNavModules(prod.wizard_data, prod.enabled_modules);

    // Set currency-specific financials nav icon
    _finCurrency = prod.registration_settings?.payment_settings?.currency || 'CAD';
    applyFinancialsIcon();

    document.title = prod.title + ' - Build The Show';

    const setEl = function (id, val) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    const sub = [prod.subtitle, prod.season_year].filter(Boolean).join(' · ');
    setEl('hdr-title', prod.title);
    setEl('hdr-mobile-title', prod.title);
    setEl('hdr-sub', sub || prod.venue || '');
    setEl('hdr-mobile-sub', sub || prod.venue || '');

    const labels = { setup: 'In Planning', auditions: 'Auditions Launched', casting: 'Show Cast', rehearsals: 'Rehearsing', performances: 'Performing', wrapped: 'Wrapped' };
    const statusLabel = labels[prod.status] || 'Setup';
    const statusClass = 'status-badge s-' + (prod.status || 'setup');
    ['hdr-status', 'hdr-mobile-status'].forEach(function (id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = statusLabel;
      el.className = statusClass + (id === 'hdr-mobile-status' ? ' sidebar-mobile-status' : '');
      el.style.display = '';
    });

    const orgSlug = prod.organizations && prod.organizations.slug;
    if(orgSlug&&prod.slug)canonicalProductionBase='/org/'+encodeURIComponent(orgSlug.toLowerCase())+'/productions/'+encodeURIComponent(prod.slug);
    const orgHref = orgSlug ? '/org/' + encodeURIComponent(orgSlug.toLowerCase()) : '/org';
    document.querySelectorAll('#sidebar-org-back, #sidebar-mobile-org-back').forEach(function (link) {
      link.href = orgHref;
    });
    document.querySelectorAll('[data-org-calendar-link="true"]').forEach(function (link) {
      link.href = orgHref + '?openTab=cronus';
      link.hidden = false;
    });

    if (prod.poster_url) {
      ['sidebar-poster-wrap', 'sidebar-mobile-poster-wrap'].forEach(function (id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerHTML = '<img src="' + prod.poster_url + '" alt="Production poster" />';
        el.classList.remove('hidden');
      });
    }

    if (!_pendingModules) window.applyNavModuleVisibility(modules);
  };

  var _pendingModules = null;

  // Called by any page (workspace or standalone) once production data is available
  window.applyNavModuleVisibility = function (enabledModules) {
    _pendingModules = enabledModules;
    window.enabledModules = enabledModules;
    applyProductionFeatureNav(enabledModules);
    window.applyTeamSidebarRestriction();
  };


  function addActiveDot(el) {
    el.classList.add('active');
  }

  function markCurrentPageActive(explicitFile) {
    var currentFile = explicitFile || location.pathname.split('/').pop().split('?')[0];
    if (!currentFile) return;
    if (currentFile === 'plan-team.html' && new URLSearchParams(location.search).get('nav') === 'proposals') {
      var proposalTeamLink = document.getElementById('proposal-creative-team-nav');
      if (proposalTeamLink) {
        window.openSidebarGroup('proposals');
        addActiveDot(proposalTeamLink);
        return;
      }
    }
    if (currentFile === 'department-section.html') {
      var params = new URLSearchParams(location.search);
      var group = params.get('group') || '';
      var section = params.get('section') || '';
      var exact = document.querySelector('.prod-sub-item[data-dept-group="' + group + '"][data-dept-section="' + section + '"]');
      if (exact) {
        var exactWrap = exact.closest('.prod-tab-submenu-wrap');
        if (exactWrap) {
          exactWrap.classList.add('open');
          syncSidebarMenuA11y();
        }
        addActiveDot(exact);
        return;
      }
    }
    // Use attribute selector — most reliable, no quote-matching required
    var sel = '.prod-tab[onclick*="' + currentFile + '"], .prod-sub-item[onclick*="' + currentFile + '"]';
    var found = document.querySelector(sel);
    if (found) {
      var wrap = found.closest('.prod-tab-submenu-wrap');
      if (wrap) {
        wrap.classList.add('open');
        syncSidebarMenuA11y();
      }
      addActiveDot(found);
      return;
    }
    // Fallback: iterate (handles edge cases where attribute selector might not match)
    document.querySelectorAll('.prod-tab, .prod-sub-item').forEach(function (el) {
      var onclick = el.getAttribute('onclick') || '';
      if (onclick.indexOf(currentFile) !== -1) addActiveDot(el);
    });
  }


})();
