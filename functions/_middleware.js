// One route boundary for public URLs. ASSETS.fetch reads the file without exposing its name.
const PAGES = new Map([
  [
    "/volunteer/quiz",
    "/volunteer-quiz/index.html"
  ],
  [
    "/login",
    "/SYSTEM/Members/Account/login.html"
  ],
  [
    "/signup",
    "/SYSTEM/Members/Account/signup.html"
  ],
  [
    "/forgot-password",
    "/SYSTEM/Members/Account/forgot-password.html"
  ],
  [
    "/reset-password",
    "/SYSTEM/Members/Account/reset-password.html"
  ],
  [
    "/find",
    "/PUBLIC/find.html"
  ],
  [
    "/pricing",
    "/PUBLIC/pricing.html"
  ],
  [
    "/volunteer/signup",
    "/PUBLIC/volunteer-signup.html"
  ],
  [
    "/opportunity",
    "/PUBLIC/opportunity-detail.html"
  ],
  [
    "/invite",
    "/PUBLIC/accept-invite.html"
  ],
  [
    "/audition",
    "/SYSTEM/Public/audition.html"
  ],
  [
    "/audition-info",
    "/SYSTEM/Public/audition-info.html"
  ],
  [
    "/callback-sides",
    "/PUBLIC/callback-sides.html"
  ],
  [
    "/callbacksides",
    "/PUBLIC/callback-sides.html"
  ],
  [
    "/privacy",
    "/SHARED/Legal/privacy-policy.html"
  ],
  [
    "/terms",
    "/SHARED/Legal/terms-of-service.html"
  ],
  [
    "/copyright",
    "/SHARED/Legal/copyright-policy.html"
  ],
  [
    "/accessibility",
    "/SHARED/Legal/accessibility-statement.html"
  ],
  [
    "/member/calendar",
    "/SYSTEM/Members/Dashboard/member-calendar.html"
  ],
  [
    "/member/households",
    "/SYSTEM/Members/Households/households.html"
  ],
  [
    "/member/profiles",
    "/SYSTEM/Members/Profiles/profiles.html"
  ],
  [
    "/member/profile",
    "/SYSTEM/Members/Profiles/profile-view.html"
  ],
  [
    "/member/profile/edit",
    "/SYSTEM/Members/Profiles/profile-sections.html"
  ],
  [
    "/member/profile/create",
    "/SYSTEM/Members/Profiles/profile-create.html"
  ],
  [
    "/member/applications",
    "/SYSTEM/Members/Auditions/applications.html"
  ],
  [
    "/member/media",
    "/SYSTEM/Members/Performer/performer-media.html"
  ],
  [
    "/member/performer",
    "/SYSTEM/Members/Performer/performer-hub.html"
  ],
  [
    "/member/performer/dashboard",
    "/SYSTEM/Members/Performer/performer-dashboard.html"
  ],
  [
    "/member/settings",
    "/SYSTEM/Members/Performer/performer-settings.html"
  ],
  [
    "/member/creative",
    "/SYSTEM/Organisations/Productions/Creative/creative-hub.html"
  ],
  [
    "/member/creative/tasks",
    "/SYSTEM/Organisations/Productions/Creative/creative-tasks.html"
  ],
  [
    "/member/creative/files",
    "/SYSTEM/Organisations/Productions/Creative/creative-files.html"
  ],
  [
    "/member/volunteer",
    "/SYSTEM/Members/Volunteer/volunteer-hub.html"
  ],
  [
    "/member/volunteer/shifts",
    "/SYSTEM/Members/Volunteer/volunteer-shifts.html"
  ],
  [
    "/member/volunteer/best-fit",
    "/SYSTEM/Members/Volunteer/volunteer-best-fit.html"
  ],
  [
    "/member/volunteer/hours",
    "/SYSTEM/Members/Volunteer/volunteer-hours.html"
  ],
  [
    "/org/setup",
    "/SYSTEM/Organisations/org-setup.html"
  ],
  [
    "/org/dashboard",
    "/SYSTEM/Organisations/org-dashboard.html"
  ],
  [
    "/org/profile",
    "/SYSTEM/Organisations/org-profile.html"
  ],
  [
    "/org/production",
    "/SYSTEM/Organisations/Productions/Workspace/production-workspace.html"
  ],
  [
    "/org/production/new",
    "/SYSTEM/Organisations/Productions/Setup/production-wizard.html"
  ],
  [
    "/member/home",
    "/PUBLIC/my-home.html"
  ],
  [
    "/member/activities",
    "/PUBLIC/my-home.html"
  ],
  [
    "/org",
    "/SYSTEM/Organisations/org-dashboard.html"
  ],
  [
    "/member/profiles/new",
    "/SYSTEM/Members/Profiles/profile-create.html"
  ]
]);
for(const [route,asset] of [["/registration", "/SYSTEM/Public/registration.html"], ["/cast-offer", "/SYSTEM/Public/cast-offer-response.html"], ["/sponsors", "/PUBLIC/sponsors.html"], ["/tickets", "/PUBLIC/tickets.html"], ["/volunteer", "/PUBLIC/volunteer-production-page.html"], ["/org/proposals/submit", "/SYSTEM/Public/production-proposal.html"], ["/org/production/casting", "/SYSTEM/Organisations/Productions/Casting/casting.html"], ["/org/production/audition-builder", "/SYSTEM/Organisations/Productions/Setup/audition-builder-wizard.html"]]) PAGES.set(route,asset);
PAGES.set('/callback-response','/SYSTEM/Public/callback-response.html');
for(const [route,asset] of [["/self-tape/submit", "/SYSTEM/Public/self-tape-submit.html"], ["/callback-self-tape/submit", "/SYSTEM/Public/callback-self-tape-submit.html"], ["/member/account/confirm", "/PUBLIC/confirm-account.html"], ["/member/account/transfer", "/PUBLIC/transfer-ownership.html"], ["/member/account/entry", "/PUBLIC/account-entry.html"], ["/org/production/tools/registration-setup", "/SYSTEM/Organisations/Productions/Registration/registration-settings.html"], ["/org/production/tools/in-the-room", "/SYSTEM/Organisations/Productions/Casting/in-the-room.html"], ["/who-we-are", "/who-we-are.html"]]) PAGES.set(route,asset);
PAGES.set('/member/circles','/SYSTEM/Members/Households/households.html');
// Standalone tools retain their established screens; readable routes replace physical filenames.
const WORKSPACE_TOOLS = new Map([
  [
    "promote-sponsors-crm",
    "/SYSTEM/Organisations/Productions/Workspace/promote-sponsors-crm.html"
  ],
  [
    "proposals-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/proposals-dashboard.html"
  ],
  [
    "marketing-calendar",
    "/SYSTEM/Organisations/Productions/Workspace/marketing-calendar.html"
  ],
  [
    "settings-forms",
    "/SYSTEM/Organisations/Productions/Workspace/settings-forms.html"
  ],
  [
    "casting-offers",
    "/SYSTEM/Organisations/Productions/Workspace/casting-offers.html"
  ],
  [
    "volunteer-settings",
    "/SYSTEM/Organisations/Productions/Workspace/volunteer-settings.html"
  ],
  [
    "departments-front-of-house",
    "/SYSTEM/Organisations/Productions/Workspace/departments-front-of-house.html"
  ],
  [
    "auditions-performers",
    "/SYSTEM/Organisations/Productions/Workspace/auditions-performers.html"
  ],
  [
    "plan-rehearsal-schedule",
    "/SYSTEM/Organisations/Productions/Workspace/plan-rehearsal-schedule.html"
  ],
  [
    "marketing-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/marketing-dashboard.html"
  ],
  [
    "departments-stage-management-receipts",
    "/SYSTEM/Organisations/Productions/Workspace/departments-stage-management-receipts.html"
  ],
  [
    "departments-costume-receipts",
    "/SYSTEM/Organisations/Productions/Workspace/departments-costume-receipts.html"
  ],
  [
    "settings-features",
    "/SYSTEM/Organisations/Productions/Workspace/settings-features.html"
  ],
  [
    "volunteer-share",
    "/SYSTEM/Organisations/Productions/Workspace/volunteer-share.html"
  ],
  [
    "departments-stage-management",
    "/SYSTEM/Organisations/Productions/Workspace/departments-stage-management.html"
  ],
  [
    "volunteer-roles",
    "/SYSTEM/Organisations/Productions/Workspace/volunteer-roles.html"
  ],
  [
    "wrapup-archive",
    "/SYSTEM/Organisations/Productions/Workspace/wrapup-archive.html"
  ],
  [
    "ticketing-checkin",
    "/SYSTEM/Organisations/Productions/Workspace/ticketing-checkin.html"
  ],
  [
    "promote-sponsors",
    "/SYSTEM/Organisations/Productions/Workspace/promote-sponsors.html"
  ],
  [
    "wrapup-surveys",
    "/SYSTEM/Organisations/Productions/Workspace/wrapup-surveys.html"
  ],
  [
    "budget-receipts",
    "/SYSTEM/Organisations/Productions/Workspace/budget-receipts.html"
  ],
  [
    "departments-backstage",
    "/SYSTEM/Organisations/Productions/Workspace/departments-backstage.html"
  ],
  [
    "departments-marketing-publicity",
    "/SYSTEM/Organisations/Productions/Workspace/departments-marketing-publicity.html"
  ],
  [
    "marketing-media",
    "/SYSTEM/Organisations/Productions/Workspace/marketing-media.html"
  ],
  [
    "departments-marketing-publicity-receipts",
    "/SYSTEM/Organisations/Productions/Workspace/departments-marketing-publicity-receipts.html"
  ],
  [
    "plan-setup",
    "/SYSTEM/Organisations/Productions/Workspace/plan-setup.html"
  ],
  [
    "production-settings",
    "/SYSTEM/Organisations/Productions/Workspace/production-settings.html"
  ],
  [
    "audition-team",
    "/SYSTEM/Organisations/Productions/Workspace/audition-team.html"
  ],
  [
    "template-test",
    "/SYSTEM/Organisations/Productions/Workspace/template-test.html"
  ],
  [
    "casting-castlist",
    "/SYSTEM/Organisations/Productions/Workspace/casting-castlist.html"
  ],
  [
    "plan-team",
    "/SYSTEM/Organisations/Productions/Workspace/plan-team.html"
  ],
  [
    "auditions-schedule",
    "/SYSTEM/Organisations/Productions/Workspace/auditions-schedule.html"
  ],
  [
    "settings-communications",
    "/SYSTEM/Organisations/Productions/Workspace/settings-communications.html"
  ],
  [
    "ticketing-orders",
    "/SYSTEM/Organisations/Productions/Workspace/ticketing-orders.html"
  ],
  [
    "departments-technical-receipts",
    "/SYSTEM/Organisations/Productions/Workspace/departments-technical-receipts.html"
  ],
  [
    "production-template",
    "/SYSTEM/Organisations/Productions/Workspace/production-template.html"
  ],
  [
    "production-template-test",
    "/SYSTEM/Organisations/Productions/Workspace/production-template-test.html"
  ],
  [
    "departments-costume",
    "/SYSTEM/Organisations/Productions/Workspace/departments-costume.html"
  ],
  [
    "marketing-assets",
    "/SYSTEM/Organisations/Productions/Workspace/marketing-assets.html"
  ],
  [
    "ticketing-settings",
    "/SYSTEM/Organisations/Productions/Workspace/ticketing-settings.html"
  ],
  [
    "wrapup-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/wrapup-dashboard.html"
  ],
  [
    "auditions-inroom",
    "/SYSTEM/Organisations/Productions/Workspace/auditions-inroom.html"
  ],
  [
    "emails",
    "/SYSTEM/Organisations/Productions/Workspace/emails.html"
  ],
  [
    "promote-programme",
    "/SYSTEM/Organisations/Productions/Workspace/promote-programme.html"
  ],
  [
    "cast-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/cast-dashboard.html"
  ],
  [
    "portal",
    "/SYSTEM/Organisations/Productions/Workspace/portal.html"
  ],
  [
    "auditions-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/auditions-dashboard.html"
  ],
  [
    "marketing-tasks",
    "/SYSTEM/Organisations/Productions/Workspace/marketing-tasks.html"
  ],
  [
    "portals",
    "/SYSTEM/Organisations/Productions/Workspace/portals.html"
  ],
  [
    "registration-status",
    "/SYSTEM/Organisations/Productions/Workspace/registration-status.html"
  ],
  [
    "promote-sponsors-settings",
    "/SYSTEM/Organisations/Productions/Workspace/promote-sponsors-settings.html"
  ],
  [
    "volunteer-supportlist",
    "/SYSTEM/Organisations/Productions/Workspace/volunteer-supportlist.html"
  ],
  [
    "budget-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/budget-dashboard.html"
  ],
  [
    "script-breakdown",
    "/SYSTEM/Organisations/Productions/Workspace/script-breakdown.html"
  ],
  [
    "treasurer-portal",
    "/SYSTEM/Organisations/Productions/Workspace/treasurer-portal.html"
  ],
  [
    "departments-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/departments-dashboard.html"
  ],
  [
    "ticketing-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/ticketing-dashboard.html"
  ],
  [
    "departments-makeup",
    "/SYSTEM/Organisations/Productions/Workspace/departments-makeup.html"
  ],
  [
    "volunteer-suggestions",
    "/SYSTEM/Organisations/Productions/Workspace/volunteer-suggestions.html"
  ],
  [
    "financials-reports",
    "/SYSTEM/Organisations/Productions/Workspace/financials-reports.html"
  ],
  [
    "budgeting",
    "/SYSTEM/Organisations/Productions/Workspace/budgeting.html"
  ],
  [
    "volunteers",
    "/SYSTEM/Organisations/Productions/Workspace/volunteers.html"
  ],
  [
    "ticketing-reports",
    "/SYSTEM/Organisations/Productions/Workspace/ticketing-reports.html"
  ],
  [
    "department-receipt-form",
    "/SYSTEM/Organisations/Productions/Workspace/department-receipt-form.html"
  ],
  [
    "registration",
    "/SYSTEM/Organisations/Productions/Workspace/registration.html"
  ],
  [
    "casting-board",
    "/SYSTEM/Organisations/Productions/Workspace/casting-board.html"
  ],
  [
    "departments-backstage-receipts",
    "/SYSTEM/Organisations/Productions/Workspace/departments-backstage-receipts.html"
  ],
  [
    "cast-checkin",
    "/SYSTEM/Organisations/Productions/Workspace/cast-checkin.html"
  ],
  [
    "plan-timeline",
    "/SYSTEM/Organisations/Productions/Workspace/plan-timeline.html"
  ],
  [
    "budget-submit",
    "/SYSTEM/Organisations/Productions/Workspace/budget-submit.html"
  ],
  [
    "promote-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/promote-dashboard.html"
  ],
  [
    "daily-checkin",
    "/SYSTEM/Organisations/Productions/Workspace/daily-checkin.html"
  ],
  [
    "settings-payments",
    "/SYSTEM/Organisations/Productions/Workspace/settings-payments.html"
  ],
  [
    "marketing",
    "/SYSTEM/Organisations/Productions/Workspace/marketing.html"
  ],
  [
    "financials-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/financials-dashboard.html"
  ],
  [
    "production",
    "/SYSTEM/Organisations/Productions/Workspace/production.html"
  ],
  [
    "production-budget",
    "/SYSTEM/Organisations/Productions/Workspace/production-budget.html"
  ],
  [
    "settings-integrations",
    "/SYSTEM/Organisations/Productions/Workspace/settings-integrations.html"
  ],
  [
    "volunteer-applicants",
    "/SYSTEM/Organisations/Productions/Workspace/volunteer-applicants.html"
  ],
  [
    "budget-collect",
    "/SYSTEM/Organisations/Productions/Workspace/budget-collect.html"
  ],
  [
    "departments-hair",
    "/SYSTEM/Organisations/Productions/Workspace/departments-hair.html"
  ],
  [
    "auditions-checkin",
    "/SYSTEM/Organisations/Productions/Workspace/auditions-checkin.html"
  ],
  [
    "ticketing-build",
    "/SYSTEM/Organisations/Productions/Workspace/ticketing-build.html"
  ],
  [
    "marketing-sponsors",
    "/SYSTEM/Organisations/Productions/Workspace/marketing-sponsors.html"
  ],
  [
    "auditions-selftapes",
    "/SYSTEM/Organisations/Productions/Workspace/auditions-selftapes.html"
  ],
  [
    "marketing-branding",
    "/SYSTEM/Organisations/Productions/Workspace/marketing-branding.html"
  ],
  [
    "departments-design",
    "/SYSTEM/Organisations/Productions/Workspace/departments-design.html"
  ],
  [
    "settings-team",
    "/SYSTEM/Organisations/Productions/Workspace/settings-team.html"
  ],
  [
    "budget-breakdown",
    "/SYSTEM/Organisations/Productions/Workspace/budget-breakdown.html"
  ],
  [
    "settings-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/settings-dashboard.html"
  ],
  [
    "volunteer-publish",
    "/SYSTEM/Organisations/Productions/Workspace/volunteer-publish.html"
  ],
  [
    "marketing-programme",
    "/SYSTEM/Organisations/Productions/Workspace/marketing-programme.html"
  ],
  [
    "departments-front-of-house-receipts",
    "/SYSTEM/Organisations/Productions/Workspace/departments-front-of-house-receipts.html"
  ],
  [
    "auditions-settings",
    "/SYSTEM/Organisations/Productions/Workspace/auditions-settings.html"
  ],
  [
    "departments-technical",
    "/SYSTEM/Organisations/Productions/Workspace/departments-technical.html"
  ],
  [
    "production-overview",
    "/SYSTEM/Organisations/Productions/Workspace/production-overview.html"
  ],
  [
    "team-portal",
    "/SYSTEM/Organisations/Productions/Workspace/team-portal.html"
  ],
  [
    "promote-programme-ads",
    "/SYSTEM/Organisations/Productions/Workspace/promote-programme-ads.html"
  ],
  [
    "registration-form",
    "/SYSTEM/Organisations/Productions/Workspace/registration-form.html"
  ],
  [
    "plan-calendar",
    "/SYSTEM/Organisations/Productions/Workspace/plan-calendar.html"
  ],
  [
    "registration-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/registration-dashboard.html"
  ],
  [
    "departments-design-receipts",
    "/SYSTEM/Organisations/Productions/Workspace/departments-design-receipts.html"
  ],
  [
    "volunteer-calendar",
    "/SYSTEM/Organisations/Productions/Workspace/volunteer-calendar.html"
  ],
  [
    "plan-files",
    "/SYSTEM/Organisations/Productions/Workspace/plan-files.html"
  ],
  [
    "financials-settlements",
    "/SYSTEM/Organisations/Productions/Workspace/financials-settlements.html"
  ],
  [
    "department-section",
    "/SYSTEM/Organisations/Productions/Workspace/department-section.html"
  ],
  [
    "plan-dashboard",
    "/SYSTEM/Organisations/Productions/Workspace/plan-dashboard.html"
  ],
  [
    "registration-settings",
    "/SYSTEM/Organisations/Productions/Workspace/registration-settings.html"
  ],
  [
    "production-proposals",
    "/SYSTEM/Organisations/Productions/Workspace/production-proposals.html"
  ],
  [
    "departments-hair-receipts",
    "/SYSTEM/Organisations/Productions/Workspace/departments-hair-receipts.html"
  ]
]);
WORKSPACE_TOOLS.set('registration-setup','/SYSTEM/Organisations/Productions/Registration/registration-settings.html');
WORKSPACE_TOOLS.set('in-the-room','/SYSTEM/Organisations/Productions/Casting/in-the-room.html');
for(const [tool,asset] of WORKSPACE_TOOLS){
  PAGES.set('/org/production/tools/'+tool,asset);
}
const ALIASES = new Map([
  [
    "/home",
    "/member/home"
  ],
  [
    "/activities",
    "/member/activities"
  ],
  [
    "/member",
    "/member/home"
  ],
  [
    "/member/dashboard",
    "/member/home"
  ],
  [
    "/manage",
    "/org"
  ],
  [
    "/org/dashboard",
    "/org"
  ],
  [
    "/member/profile/create",
    "/member/profiles/new"
  ]
]);
const LEGACY = new Map([
  [
    "/system/members/account/login.html",
    "/login"
  ],
  [
    "/system/members/account/login",
    "/login"
  ],
  [
    "/system/members/account/signup.html",
    "/signup"
  ],
  [
    "/system/members/account/signup",
    "/signup"
  ],
  [
    "/system/members/account/forgot-password.html",
    "/forgot-password"
  ],
  [
    "/system/members/account/forgot-password",
    "/forgot-password"
  ],
  [
    "/system/members/account/reset-password.html",
    "/reset-password"
  ],
  [
    "/system/members/account/reset-password",
    "/reset-password"
  ],
  [
    "/public/find.html",
    "/find"
  ],
  [
    "/public/find",
    "/find"
  ],
  [
    "/public/pricing.html",
    "/pricing"
  ],
  [
    "/public/pricing",
    "/pricing"
  ],
  [
    "/public/volunteer-signup.html",
    "/volunteer/signup"
  ],
  [
    "/public/volunteer-signup",
    "/volunteer/signup"
  ],
  [
    "/public/opportunity-detail.html",
    "/opportunity"
  ],
  [
    "/public/opportunity-detail",
    "/opportunity"
  ],
  [
    "/public/accept-invite.html",
    "/invite"
  ],
  [
    "/public/accept-invite",
    "/invite"
  ],
  [
    "/system/public/audition.html",
    "/audition"
  ],
  [
    "/system/public/audition",
    "/audition"
  ],
  [
    "/system/public/audition-info.html",
    "/audition-info"
  ],
  [
    "/system/public/audition-info",
    "/audition-info"
  ],
  [
    "/public/callback-sides.html",
    "/callback-sides"
  ],
  [
    "/public/callback-sides",
    "/callback-sides"
  ],
  [
    "/shared/legal/privacy-policy.html",
    "/privacy"
  ],
  [
    "/shared/legal/privacy-policy",
    "/privacy"
  ],
  [
    "/shared/legal/terms-of-service.html",
    "/terms"
  ],
  [
    "/shared/legal/terms-of-service",
    "/terms"
  ],
  [
    "/shared/legal/copyright-policy.html",
    "/copyright"
  ],
  [
    "/shared/legal/copyright-policy",
    "/copyright"
  ],
  [
    "/shared/legal/accessibility-statement.html",
    "/accessibility"
  ],
  [
    "/shared/legal/accessibility-statement",
    "/accessibility"
  ],
  [
    "/public/my-home.html",
    "/member/home"
  ],
  [
    "/public/my-home",
    "/member/home"
  ],
  [
    "/system/members/households/households.html",
    "/member/households"
  ],
  [
    "/system/members/households/households",
    "/member/households"
  ],
  [
    "/system/members/profiles/profiles.html",
    "/member/profiles"
  ],
  [
    "/system/members/profiles/profiles",
    "/member/profiles"
  ],
  [
    "/system/members/profiles/profile-view.html",
    "/member/profile"
  ],
  [
    "/system/members/profiles/profile-view",
    "/member/profile"
  ],
  [
    "/system/members/profiles/profile-sections.html",
    "/member/profile/edit"
  ],
  [
    "/system/members/profiles/profile-sections",
    "/member/profile/edit"
  ],
  [
    "/system/members/profiles/profile-create.html",
    "/member/profiles/new"
  ],
  [
    "/system/members/profiles/profile-create",
    "/member/profiles/new"
  ],
  [
    "/system/members/auditions/applications.html",
    "/member/applications"
  ],
  [
    "/system/members/auditions/applications",
    "/member/applications"
  ],
  [
    "/system/members/performer/performer-media.html",
    "/member/media"
  ],
  [
    "/system/members/performer/performer-media",
    "/member/media"
  ],
  [
    "/system/members/performer/performer-hub.html",
    "/member/performer"
  ],
  [
    "/system/members/performer/performer-hub",
    "/member/performer"
  ],
  [
    "/system/members/performer/performer-dashboard.html",
    "/member/performer/dashboard"
  ],
  [
    "/system/members/performer/performer-dashboard",
    "/member/performer/dashboard"
  ],
  [
    "/system/members/performer/performer-settings.html",
    "/member/settings"
  ],
  [
    "/system/members/performer/performer-settings",
    "/member/settings"
  ],
  [
    "/system/organisations/productions/creative/creative-hub.html",
    "/member/creative"
  ],
  [
    "/system/organisations/productions/creative/creative-hub",
    "/member/creative"
  ],
  [
    "/system/organisations/productions/creative/creative-tasks.html",
    "/member/creative/tasks"
  ],
  [
    "/system/organisations/productions/creative/creative-tasks",
    "/member/creative/tasks"
  ],
  [
    "/system/organisations/productions/creative/creative-files.html",
    "/member/creative/files"
  ],
  [
    "/system/organisations/productions/creative/creative-files",
    "/member/creative/files"
  ],
  [
    "/system/members/volunteer/volunteer-hub.html",
    "/member/volunteer"
  ],
  [
    "/system/members/volunteer/volunteer-hub",
    "/member/volunteer"
  ],
  [
    "/system/members/volunteer/volunteer-shifts.html",
    "/member/volunteer/shifts"
  ],
  [
    "/system/members/volunteer/volunteer-shifts",
    "/member/volunteer/shifts"
  ],
  [
    "/system/members/volunteer/volunteer-best-fit.html",
    "/member/volunteer/best-fit"
  ],
  [
    "/system/members/volunteer/volunteer-best-fit",
    "/member/volunteer/best-fit"
  ],
  [
    "/system/members/volunteer/volunteer-hours.html",
    "/member/volunteer/hours"
  ],
  [
    "/system/members/volunteer/volunteer-hours",
    "/member/volunteer/hours"
  ],
  [
    "/system/organisations/org-setup.html",
    "/org/setup"
  ],
  [
    "/system/organisations/org-setup",
    "/org/setup"
  ],
  [
    "/system/organisations/org-dashboard.html",
    "/org"
  ],
  [
    "/system/organisations/org-dashboard",
    "/org"
  ],
  [
    "/system/organisations/org-profile.html",
    "/org/profile"
  ],
  [
    "/system/organisations/org-profile",
    "/org/profile"
  ],
  [
    "/system/organisations/productions/workspace/production-workspace.html",
    "/org/production"
  ],
  [
    "/system/organisations/productions/workspace/production-workspace",
    "/org/production"
  ],
  [
    "/system/organisations/productions/setup/production-wizard.html",
    "/org/production/new"
  ],
  [
    "/system/organisations/productions/setup/production-wizard",
    "/org/production/new"
  ]
]);
for(const [tool,asset] of WORKSPACE_TOOLS){
  LEGACY.set(asset.toLowerCase(),'/org/production/tools/'+tool);
  LEGACY.set(asset.slice(0,-5).toLowerCase(),'/org/production/tools/'+tool);
}
for(const [route,asset] of [["/registration", "/SYSTEM/Public/registration.html"], ["/cast-offer", "/SYSTEM/Public/cast-offer-response.html"], ["/sponsors", "/PUBLIC/sponsors.html"], ["/tickets", "/PUBLIC/tickets.html"], ["/volunteer", "/PUBLIC/volunteer-production-page.html"], ["/org/proposals/submit", "/SYSTEM/Public/production-proposal.html"], ["/org/production/casting", "/SYSTEM/Organisations/Productions/Casting/casting.html"], ["/org/production/audition-builder", "/SYSTEM/Organisations/Productions/Setup/audition-builder-wizard.html"]]){LEGACY.set(asset.toLowerCase(),route);LEGACY.set(asset.replace(/\.html$/,'').toLowerCase(),route);}
LEGACY.set('/system/public/callback-response.html','/callback-response');LEGACY.set('/system/public/callback-response','/callback-response');
LEGACY.set('/system/public/sponsors.html','/sponsors');LEGACY.set('/system/public/sponsors','/sponsors');
for(const [asset,route] of [["/system/members/dashboard/member-dashboard", "/member/home"], ["/system/members/profiles/profile-select", "/member/profiles"], ["/system/organisations/productions/setup/create-production", "/org/production/new"], ["/public/volunteer-quiz", "/volunteer-quiz"], ["/system/public/self-tape-submit", "/self-tape/submit"], ["/system/public/callback-self-tape-submit", "/callback-self-tape/submit"], ["/public/confirm-account", "/member/account/confirm"], ["/public/transfer-ownership", "/member/account/transfer"], ["/public/account-entry", "/member/account/entry"], ["/system/organisations/productions/registration/registration-settings", "/org/production/tools/registration-setup"], ["/system/organisations/productions/casting/in-the-room", "/org/production/tools/in-the-room"], ["/who-we-are", "/who-we-are"]]){LEGACY.set(asset,route);LEGACY.set(asset+'.html',route);}
ALIASES.set('/volunteer-quiz.html','/volunteer-quiz');ALIASES.set('/who-we-are.html','/who-we-are');ALIASES.set('/index.html','/');
ALIASES.set('/member/households','/member/circles');LEGACY.set('/system/members/households/households','/member/circles');LEGACY.set('/system/members/households/households.html','/member/circles');
const RESERVED = new Set(['assets','backend','home','public','shared','system','functions','supabase','api','auth','login','logout','signup','member','members','org','admin','account','settings','pricing','find','privacy','terms','copyright','accessibility','volunteers','volunteer','volunteer-quiz','invite','opportunity','audition','audition-info','self-tape','callback-self-tape','callback-sides','callbacksides','forgot-password','reset-password','activities','manage','support','help','dashboard','billing','profile','users','organisations','organizations','productions','app','www','mail','registration','cast-offer','sponsors','tickets','callback-response','who-we-are']);
function redirect(request, path, params) {
  const next = new URL(request.url); next.pathname = path;
  if(params) for(const [key,value] of Object.entries(params)) next.searchParams.set(key,value);
  return new Response(null,{status:302,headers:{Location:next.href,'Cache-Control':'no-store'}});
}
async function page(context, asset) {
  let response = await context.env.ASSETS.fetch(new URL(asset,context.request.url));
  // Pages may normalise .html to an extensionless file. Follow that internally.
  for(let hop=0;hop<3 && response.status>=300 && response.status<400 && response.headers.get('Location');hop++){
    const next=new URL(response.headers.get('Location'),context.request.url);
    if(next.origin!==new URL(context.request.url).origin || !next.pathname.startsWith(asset.replace(/\.html$/, ''))) return new Response('Page unavailable',{status:502});
    response=await context.env.ASSETS.fetch(next);
  }
  if(response.status>=300 && response.status<400) return new Response('Page unavailable',{status:502});
  let result = await withSiteTimeFormatter(response, context.request.method, asset.startsWith('/SYSTEM/Organisations/Productions/Workspace/'));
  const required = productionLinkModules(new URL(context.request.url));
  if (required.length && context.request.method === 'GET' && result.ok &&
      result.headers.get('content-type')?.includes('text/html')) {
    result = await withProductionFeatureCheck(result, required);
  }
  result.headers.set('Cache-Control','no-store');
  result.headers.set('Referrer-Policy','no-referrer');
  return result;
}

const CHECKIN_MODULES = ['auditions', 'registration', 'volunteers'];
const workspaceLinkModules = new Map([
  ['auditions', ['auditions']], ['audition-builder', ['auditions']], ['casting', ['auditions']],
  ['cast-list', ['auditions']], ['castlist', ['auditions']], ['registration', ['registration']],
  ['volunteers', ['volunteers']], ['ticketing', ['ticketing']], ['tickets', ['ticketing']],
  ['budget', ['financials']], ['budgeting', ['financials']], ['financials', ['financials']],
  ['promote', ['promote']], ['sponsors', ['sponsors']], ['wrapup', ['wrapup']],
  ['checkin', CHECKIN_MODULES], ['check-in', CHECKIN_MODULES],
]);
const toolLinkModules = [
  [/^(?:auditions?(?:-|$)|casting(?:-|$)|in-the-room$)/, ['auditions']],
  [/^registration(?:-|$)/, ['registration']],
  [/^cast-(?:dashboard|checkin)$/, ['cast']],
  [/^volunteers?(?:-|$)/, ['volunteers']],
  [/^ticketing(?:-|$)/, ['ticketing']],
  [/^(?:budget(?:-|$)|budgeting$|financials(?:-|$)|production-budget$)/, ['financials']],
  [/^(?:promote-sponsors(?:-|$)|promote-programme-ads$|marketing-sponsors$)/, ['sponsors']],
  [/^(?:promote(?:-|$)|marketing(?:-|$))/, ['marketing']],
  [/^wrapup(?:-|$)/, ['wrapup']],
  [/^plan-timeline$/, ['producer_timeline']],
  [/^daily-checkin$/, CHECKIN_MODULES],
];

function productionLinkModules(url) {
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts[0] !== 'org') return [];
  const sectionIndex = parts[1] === 'production' ? 2 : parts[2] === 'productions' && parts[3] ? 4 : -1;
  if (sectionIndex === -1) return [];
  const [section = '', child = ''] = parts.slice(sectionIndex);
  if (section === 'tools') {
    if (child === 'promote-dashboard') return ['promote'];
    return toolLinkModules.find(([pattern]) => pattern.test(child))?.[1] || [];
  }
  const tab = section && section !== 'workspace' ? section : url.searchParams.get('tab');
  if (tab === 'marketing') {
    const detail = child || url.searchParams.get('sub') || '';
    if (/^(?:sponsors|programmeads|programme-ad-placements|showsponsors|show-sponsors|sponsorssettings|sponsor-settings)$/.test(detail)) {
      return ['sponsors'];
    }
    return !detail || detail === 'dashboard' ? ['promote'] : ['marketing'];
  }
  return workspaceLinkModules.get(tab) || [];
}

async function withProductionFeatureCheck(response, required) {
  // Keep the original page inert until the signed-in browser can check its production.
  const markup = (await response.text()).replace(/<head\b[^>]*>/i, head => head +
    '<script>window.addEventListener("pageshow",function(event){if(event.persisted)location.reload();});</script>');
  const source = JSON.stringify(markup).replace(/</g, '\\u003c');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Opening production feature - Build The Show</title>
  <style>
    body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#faf8fc;color:#301950;font:16px/1.5 system-ui,sans-serif}
    main{max-width:30rem;margin:1rem;padding:1.6rem;border:1px solid #e4daec;border-radius:12px;background:#fff}
    h1{font-size:1.4rem;margin:0 0 .5rem}p{margin:0 0 1rem}a{color:#572e88;font-weight:700}
  </style>
</head>
<body>
  <main>
    <h1 id="feature-link-status" data-modules="${required.join(' ')}">Opening production feature…</h1>
    <p id="feature-link-description"></p>
    <a id="feature-link-back" href="/org">Back to organisations</a>
  </main>
  <script type="application/json" id="feature-link-page">${source}</script>
  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2" defer></script>
  <script src="/SHARED/Navigation/production-sidebar-nav.js?v=20261129-feature-link-access" data-feature-policy-only defer></script>
  <script src="/SHARED/Navigation/production-feature-link.js?v=20261129-feature-link-access" defer></script>
</body>
</html>`;
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  return new Response(html, { status: response.status, headers });
}
const SITE_TIME_FORMATTER = '<script src="/ASSETS/scripts/time-format.js?v=20261128-root-time-format-v2"></script>';
const PRODUCTION_PAGE_LAYOUT = '<link rel="stylesheet" href="/ASSETS/styles/production-page-layout.css?v=20261130-floating-audition-status">';
const SITE_ICONS = `<link rel="icon" type="image/png" sizes="64x64" href="/ASSETS/Images/LogoBrand/favicon-64.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/ASSETS/Images/LogoBrand/favicon-32.png">`;

async function withSiteTimeFormatter(response, method='GET', productionLayout = false) {
  if(method==='HEAD' || !response.headers.get('content-type')?.toLowerCase().includes('text/html')) return response;
  const original = await response.clone().text();
  const source = /<link\b[^>]*\brel=["'](?:shortcut )?icon["']/i.test(original)
    ? original
    : original.replace(/<head\b[^>]*>/i, head => head + SITE_ICONS);
  const html = productionLayout ? source.replace(/<\/head>/i, end => PRODUCTION_PAGE_LAYOUT + end) : source;
  const existingFormatter = /<script\b[^>]*\bsrc=(['"])[^'"]*\/ASSETS\/scripts\/time-format\.js(?:\?[^'"]*)?\1[^>]*>\s*<\/script>/i;
  if(existingFormatter.test(html)) {
    const rewritten = html.replace(existingFormatter, SITE_TIME_FORMATTER);
    const headers = new Headers(response.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    return new Response(rewritten,{status:response.status,statusText:response.statusText,headers});
  }
  const head = /<head\b[^>]*>/i;
  const body = /<body\b[^>]*>/i;
  const rewritten = head.test(html)
    ? html.replace(head, match => `${match}${SITE_TIME_FORMATTER}`)
    : body.test(html)
      ? html.replace(body, match => `${SITE_TIME_FORMATTER}${match}`)
      : `${SITE_TIME_FORMATTER}${html}`;
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  return new Response(rewritten,{status:response.status,statusText:response.statusText,headers});
}
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  // Submission endpoints must retain their method and existing handlers.
  if(!['GET','HEAD'].includes(context.request.method)) return context.next();
  if(path==='/audition-team'&&url.searchParams.get('prod'))return redirect(context.request,'/org/production',{id:url.searchParams.get('prod'),team:'1'});
  const legacy = LEGACY.get(path.toLowerCase());
  if(legacy && legacy!==path) return redirect(context.request,legacy);
  if(ALIASES.has(path)) return redirect(context.request,ALIASES.get(path));
  if(['/member/profile','/member/profile/edit'].includes(path) && url.searchParams.get('id')) {
    const next=new URL(url);next.searchParams.delete('id');next.pathname='/member/profiles/'+encodeURIComponent(url.searchParams.get('id'))+(path.endsWith('/edit')?'/edit':'');
    return new Response(null,{status:302,headers:{Location:next.href,'Cache-Control':'no-store'}});
  }
  if(path.startsWith('/org/production/tools/') && path.endsWith('.html'))return redirect(context.request,path.slice(0,-5));
  if(path==='/member/access') return page(context,'/SYSTEM/Members/Profiles/profile-access.html');
  if(path==='/member/activities' && url.searchParams.get('tab')==='calendar') {
    url.pathname='/member/calendar';url.searchParams.delete('tab');
    return new Response(null,{status:302,headers:{Location:url.href,'Cache-Control':'no-store'}});
  }
  if(PAGES.has(path)) return page(context,PAGES.get(path));
  const parts=path.split('/').filter(Boolean);
  if(parts[0]==='org' && parts[2]==='productions' && parts[3] && parts.length===4 && url.searchParams.has('tab')) {
    const next=new URL(url);next.pathname=path+'/workspace';
    return new Response(null,{status:302,headers:{Location:next.href,'Cache-Control':'no-store'}});
  }
  if(parts[0]==='member' && parts[1]==='profiles' && parts[2] && parts[2]!=='new' && parts.length<=4) {
    if(parts.length===4 && parts[3]!=='edit') return new Response('Not found',{status:404});
    return page(context,parts[3]==='edit'?'/SYSTEM/Members/Profiles/profile-sections.html':'/SYSTEM/Members/Profiles/profile-view.html');
  }
  // Old organisation paths keep their show and nested tool, without changing opaque codes.
  if(parts.length>=2 && !RESERVED.has(parts[0].toLowerCase()) && parts[1].toLowerCase()==='org') {
    const rest=parts.slice(2);if(rest[0]?.toLowerCase()==='productions') rest[0]='productions';
    return redirect(context.request,'/org/'+parts[0].toLowerCase()+(rest.length?'/'+rest.join('/') : ''));
  }
  if(parts[0]==='org' && parts[1] && !['setup','production','profile'].includes(parts[1])) {
    if(parts.length===2 || (parts.length===3 && ['settings','productions','calendar','members'].includes(parts[2]))) return page(context,'/SYSTEM/Organisations/org-dashboard.html');
    if(parts[2]==='productions' && parts[3]) {if(parts[4]==='tools'){if(parts[5]?.endsWith('.html'))return redirect(context.request,path.slice(0,-5));const asset=WORKSPACE_TOOLS.get(parts[5]);return asset&&parts.length===6?page(context,asset):new Response('Not found',{status:404});}if(parts[3]==='new')return page(context,'/SYSTEM/Organisations/Productions/Setup/production-wizard.html');if(!parts[4]||parts[4]==='overview')return page(context,'/SYSTEM/Organisations/Productions/Workspace/production-overview.html');return page(context,'/SYSTEM/Organisations/Productions/Workspace/production-workspace.html');}
    return new Response('Not found',{status:404});
  }
  if(parts.length===1 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(parts[0]) && !RESERVED.has(parts[0].toLowerCase())) {
    if(parts[0]!==parts[0].toLowerCase()) return redirect(context.request,'/'+parts[0].toLowerCase());
    return page(context,'/SYSTEM/Organisations/org-profile.html');
  }
  if(parts.length===2 && !RESERVED.has(parts[0].toLowerCase()) && parts.every(part=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(part))) return page(context,'/SYSTEM/Public/audition-info.html');
  if(parts.length>=3 && !RESERVED.has(parts[0].toLowerCase())) {
    const purpose=parts[2].toLowerCase();
    if(['self-tape','callback-self-tape'].includes(purpose)&&parts[3]==='submit')return page(context,purpose==='self-tape'?'/SYSTEM/Public/self-tape-submit.html':'/SYSTEM/Public/callback-self-tape-submit.html');
    if(/^archive[0-9]{4}$/.test(purpose)){if(parts[2]!==purpose)return redirect(context.request,'/'+parts.slice(0,2).join('/')+'/'+purpose);return page(context,'/SYSTEM/Public/audition-info.html');}
    if(purpose==='team')return redirect(context.request,'/org/'+parts[0].toLowerCase()+'/productions/'+parts[1]+(parts.length>3?'/'+parts.slice(3).join('/') : ''),{team:'1'});
    const aliases={audition:'auditions',volunteers:'volunteer',castoffer:'cast-offer',callbackmaterial:'callback-material',callbackmaterials:'callback-material',callbacksides:'callback-material','callback-sides':'callback-material','callback-materials':'callback-material'};
    const canonical=aliases[purpose]||purpose;
    const assets={tickets:'/PUBLIC/tickets.html',auditions:'/SYSTEM/Public/audition-info.html',volunteer:'/PUBLIC/volunteer-production-page.html','cast-offer':'/SYSTEM/Public/cast-offer-response.html','callback-material':'/SYSTEM/Public/callback-sides.html',registration:'/SYSTEM/Public/registration.html',payments:'/SYSTEM/Public/cast-offer-response.html','self-tape':'/SYSTEM/Public/self-tape.html',sponsors:'/PUBLIC/sponsors.html'};
    if(assets[canonical] && (canonical!==parts[2])) return redirect(context.request,'/'+parts.slice(0,2).join('/')+'/'+canonical+(parts.length>3?'/'+parts.slice(3).join('/') : ''));
    if(assets[canonical]) {
      if(canonical==='auditions' && parts.length>3){if(parts[3]==='callback-response')return page(context,'/SYSTEM/Public/callback-response.html');return page(context,assets[canonical]);}
      return page(context,assets[canonical]);
    }
  }
  return withSiteTimeFormatter(await context.next(), context.request.method);
}
