(async function () {
  'use strict';

  const status = document.getElementById('feature-link-status');
  const back = document.getElementById('feature-link-back');
  const url = new URL(location.href);
  const parts = url.pathname.split('/').filter(Boolean);
  const canonical = parts[2] === 'productions' && !!parts[3];
  const base = canonical ? '/' + parts.slice(0, 4).join('/') : '/org/production';
  const id = url.searchParams.get('id') || url.searchParams.get('prod');
  back.href = '/org';
  try {
    const policy = window.BTSProductionFeatures;
    const sb = policy.createClient();
    const { data: auth, error: authError } = await sb.auth.getSession();
    if (authError) throw authError;
    if (!auth?.session) {
      const login = new URL('/login', location.origin);
      login.searchParams.set('return', url.pathname + url.search + url.hash);
      location.replace(login);
      return;
    }

    let query = sb.from('bts_visible_productions').select('id,enabled_modules,wizard_data');
    if (id) {
      query = query.eq('id', id);
    } else if (canonical) {
      const { data: org, error } = await sb.from('bts_visible_organizations').select('id')
        .eq('slug', decodeURIComponent(parts[1]).toLowerCase()).maybeSingle();
      if (error || !org) throw error || new Error('Production organisation unavailable');
      query = query.eq('organization_id', org.id).eq('slug', decodeURIComponent(parts[3]));
    } else {
      throw new Error('Missing production ID');
    }
    const { data: production, error } = await query.maybeSingle();
    if (error || !production) throw error || new Error('Production unavailable');

    const modules = policy.readNavModules(production.wizard_data, production.enabled_modules);
    const required = status.dataset.modules.split(' ');
    const stored = production.enabled_modules;
    // Early productions stored only a combined Cast flag for these two features.
    const legacyCast = !production.wizard_data?.features && stored?.cast === true &&
      stored.auditions === undefined && stored.registration === undefined;
    if (!required.some(key => modules[key] === true || (key === 'registration' && legacyCast))) {
      document.title = 'Feature turned off - Build The Show';
      status.textContent = 'This feature is turned off for this production.';
      const description = document.getElementById('feature-link-description');
      description.textContent = 'A production admin can turn it on in Settings → Features.';
      back.href = base + '?id=' + encodeURIComponent(production.id);
      back.textContent = 'Back to production';
      return;
    }

    if (!url.searchParams.has('id')) {
      url.searchParams.set('id', production.id);
      history.replaceState(null, '', url.href);
    }
    const markup = JSON.parse(document.getElementById('feature-link-page').textContent);
    sb.auth.stopAutoRefresh();
    document.open();
    document.write(markup);
    document.close();
  } catch (error) {
    console.warn('[BTS] Feature link:', error);
    status.textContent = 'Could not open this production feature.';
    document.getElementById('feature-link-description').textContent =
      'Check that you have access to the production, then try opening the feature from its dashboard.';
  }
})();
