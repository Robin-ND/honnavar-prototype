/* Sign-in for all four apps (F-C01): phone, code, name, sessions, role checks.
   Each app has its own sign-in; sessions are not shared between apps. */
(function () {
  const P = window.P, { esc, icon: ic, L } = P;

  // Phone rules from the app (normalizePhone): +91 / 91 / 0 prefix removed, spaces and hyphens removed,
  // invisible spaces removed, Kannada digits converted (proposed), then exactly 10 digits starting 6-9.
  P.normalizePhone = function (raw) {
    let s = String(raw || '').replace(/[ ​  ]/g, ' ').trim();
    s = s.replace(/[೦-೯]/g, (d) => String('೦೧೨೩೪೫೬೭೮೯'.indexOf(d)));
    if (!s) return { error: 'required' };
    if (/[^\d\s+\-()]/.test(s)) return { error: 'invalid' };
    let d = s.replace(/[\s\-()]/g, '');
    if (d.startsWith('+91')) d = d.slice(3); else if (d.length === 12 && d.startsWith('91')) d = d.slice(2); else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
    if (s.startsWith('0') && /^0[1-5]/.test(s.replace(/\s/g, '')) ) return { error: 'landline' };
    if (/^0\d{2,4}[\s\-]\d/.test(s)) return { error: 'landline' };   // "080 4123 4567": an STD code, not 0 + a mobile (DQ-40, CUS-048)
    if (!/^[6-9]\d{9}$/.test(d)) return { error: 'invalid' };
    return { phone: d };
  };
  const phoneMsg = (e) => ({
    required: L('Enter your mobile number', 'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'),
    invalid: L('Enter a valid 10-digit mobile number', 'ಸರಿಯಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'),
    landline: L('This looks like a landline. Enter your mobile number', 'ಇದು ಲ್ಯಾಂಡ್‌ಲೈನ್ ಸಂಖ್ಯೆಯಂತಿದೆ. ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'),
  }[e]);

  const APPS = {
    customer: { who: ['Welcome', 'ಸ್ವಾಗತ'], sub: ['Order food from kitchens near you', 'ನಿಮ್ಮ ಹತ್ತಿರದ ಅಡುಗೆಮನೆಗಳಿಂದ ಊಟ ಆರ್ಡರ್ ಮಾಡಿ'], phone: '9000002100', home: 'customer/home' },
    partner: { who: ['Restaurant sign-in', 'ರೆಸ್ಟೋರೆಂಟ್ ಸೈನ್ ಇನ್'], sub: ['Use the number the operator added to your restaurant', 'ಆಪರೇಟರ್ ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಸೇರಿಸಿದ ಸಂಖ್ಯೆ ಬಳಸಿ'], phone: '9000000301', home: 'partner/orders' },
    rider: { who: ['Rider sign-in', 'ರೈಡರ್ ಸೈನ್ ಇನ್'], sub: ['Use the number the operator registered', 'ಆಪರೇಟರ್ ನೋಂದಾಯಿಸಿದ ಸಂಖ್ಯೆ ಬಳಸಿ'], phone: '9000000201', home: 'rider/jobs' },
    admin: { who: ['Operator sign-in', 'ಆಪರೇಟರ್ ಸೈನ್ ಇನ್'], sub: ['Operations team only', 'ಕಾರ್ಯಾಚರಣೆ ತಂಡಕ್ಕೆ ಮಾತ್ರ'], phone: '9000000001', home: 'admin/board' },
  };

  /* ---------- demo users: one existing and one fresh (first sign-in) per app ----------
     The existing users are the ones every screen was built around. The fresh customer, rider and
     operator are demo users added for the 18 Dec review (not in the test dataset); the fresh
     restaurant login is Vanita of Sharavathi Home Meals (STF-019), a home kitchen with no orders yet. */
  P.PEOPLE = {
    customer: {
      existing: { label: 'Ganapati Hegde · existing customer', name: 'Ganapati Hegde', phone: '9000002100', id: 'CUS-001' },
      fresh: { label: 'New customer · first sign-in', name: 'New customer', phone: '9000002190', id: 'CUS-060' },
      guest: { label: 'Not signed in · browsing' },
    },
    partner: {
      existing: { label: "Ganesh · Nagvekar's Restaurant", name: 'Ganesh', phone: '9000000301', id: 'STF-002', kitchen: 'nagvekars' },
      fresh: { label: 'Vanita · Sharavathi Home Meals (new)', name: 'Vanita', phone: '9000000309', id: 'STF-019', kitchen: 'sharavathi-home-meals' },
    },
    rider: {
      existing: { label: 'Ravi Naik · existing rider', name: 'Ravi Naik', phone: '9000000201', id: 'RDR-001' },
      fresh: { label: 'Kiran Naik · new rider', name: 'Kiran Naik', phone: '9000000210', id: 'RDR-030' },
    },
    admin: {
      existing: { label: 'Operations Admin · existing operator', name: 'Operations Admin', phone: '9000000001', id: 'STF-001' },
      fresh: { label: 'Divya Shet · new operator', name: 'Divya Shet', phone: '9000000002', id: 'STF-040' },
    },
  };
  // The fresh customer's name is the one typed on the name step.
  Object.defineProperty(P.PEOPLE.customer.fresh, 'name', { get: () => P.who.cname || L('New customer', 'ಹೊಸ ಗ್ರಾಹಕ') });
  // The new rider exists only in the prototype, so rider lookups learn about him here.
  const NEW_RIDER = { id: 'RDR-030', name: 'Kiran Naik', phone: '9000000210', vehicle: 'two_wheeler', reg: 'KA01GH3456', active: 'yes' };
  const riderById = P.rider; P.rider = (id) => riderById(id) || (id === NEW_RIDER.id ? NEW_RIDER : undefined);
  // The Restaurant app's header names the signed-in user's restaurant.
  if (P.apps.partner) Object.defineProperty(P.apps.partner, 'brandSub', { configurable: true, get: () => { const k = P.kitchen(P.person('partner').kitchen); return [k.name.en, k.name.kn]; } });
  P.initials = (name) => String(name || '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

  // Who a typed number signs in as: 'existing', 'fresh', or a refusal ('not-rider', 'not-staff', 'not-operator', 'inactive').
  function classify(app, ph) {
    const ppl = P.PEOPLE[app], D = P.D;
    if (ph === ppl.fresh.phone) return 'fresh';
    if (ph === ppl.existing.phone) return 'existing';
    if (app === 'customer') return D.customers.some((c) => c.phone === ph) ? 'existing' : 'fresh';
    if (app === 'partner') return D.staff.some((s) => s.role === 'restaurant' && s.phone === ph) ? 'existing' : 'not-staff';
    if (app === 'rider') { const r = D.riders.find((x) => x.phone === ph); return !r ? 'not-rider' : r.active === 'yes' ? 'existing' : 'inactive'; }
    return D.staff.some((s) => s.role === 'operator' && s.phone === ph) ? 'existing' : 'not-operator';
  }
  const REFUSE = {
    'not-rider': ['This number is not a registered rider. Ask the operator to add you.', 'ಈ ಸಂಖ್ಯೆ ನೋಂದಾಯಿತ ರೈಡರ್ ಅಲ್ಲ. ನಿಮ್ಮನ್ನು ಸೇರಿಸಲು ಆಪರೇಟರ್‌ಗೆ ಕೇಳಿ.'],
    'not-staff': ['This number is not a restaurant login. Ask the operator to add it.', 'ಈ ಸಂಖ್ಯೆ ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಅಲ್ಲ. ಸೇರಿಸಲು ಆಪರೇಟರ್‌ಗೆ ಕೇಳಿ.'],
    'not-operator': ['Operator access only. This number is not on the operations team.', 'ಆಪರೇಟರ್‌ಗೆ ಮಾತ್ರ ಪ್ರವೇಶ. ಈ ಸಂಖ್ಯೆ ಕಾರ್ಯಾಚರಣೆ ತಂಡದಲ್ಲಿಲ್ಲ.'],
  };
  // Code accepted: an existing user goes straight home; a fresh customer gives a name and a location first.
  function finishSignIn(app, ctx) {
    const kind = P.who.pending[app] || P.who[app] || 'existing';
    const keep = { device: ctx.q.device, lang: ctx.q.lang };
    if (kind === 'inactive') { P.go('rider/session', { ...keep, state: 'inactive' }); return; }
    if (app === 'customer' && kind === 'fresh') {
      const ph = (P.who.phone || {}).customer;
      if (P.who.cname && P.who.freshPhone === ph) {
        // The same new customer signing in again (e.g. after logging out): no name step; the location
        // is asked again unless the phone allows it "while using the app".
        P.closed = {}; P.signIn('customer', 'fresh');
        if (P.locNeeded()) { P.who.locAsked = false; P.who.pending.customer = 'fresh'; P.saveWho(); P.go('customer/location', keep); } else P.go(afterSignIn(), keep);
        return;
      }
      // A brand-new account. The location (and the cart) given while browsing are kept.
      P.who.customer = 'fresh'; P.who.cname = ''; P.who.freshPhone = ph; P.saveWho();
      (P.freshReset || []).forEach((fn) => fn());
      P.go('customer/name', keep); return;
    }
    P.closed = {};
    P.signIn(app, kind === 'fresh' ? 'fresh' : 'existing');
    P.go(app === 'customer' ? afterSignIn() : APPS[app].home, keep);
  }
  // Back to where the customer tapped "Sign in" (e.g. the cart), else home.
  function afterSignIn() { const a = P.who.after; delete P.who.after; P.saveWho(); return a && P.byId[a] ? a : 'customer/home'; }
  // What a guest sees on screens that need an account (orders, account, checkout, ...).
  const SIGNIN_TXT = {
    'customer/orders': ['Sign in to see your orders', 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳನ್ನು ನೋಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ'],
    'customer/account': ['Sign in to your account', 'ನಿಮ್ಮ ಖಾತೆಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ'],
    'customer/messages': ['Sign in to see your messages', 'ನಿಮ್ಮ ಸಂದೇಶಗಳನ್ನು ನೋಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ'],
    'customer/addresses': ['Sign in to see your addresses', 'ನಿಮ್ಮ ವಿಳಾಸಗಳನ್ನು ನೋಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ'],
  };
  P.signInPrompt = (ctx) => {
    const t = SIGNIN_TXT[ctx.screen.id] || ['Sign in to continue', 'ಮುಂದುವರಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ'];
    return P.shell(ctx, { title: ctx.device === 'mobile' ? '' : L(...[].concat(ctx.screen.title)), body: `<div class="p">${P.ui.empty({ icon: 'log-in', title: L(...t),
      body: esc(L('You can look at every kitchen and fill a cart without signing in. Orders, addresses and your account need your mobile number and a 6-digit code. No password.', 'ಸೈನ್ ಇನ್ ಇಲ್ಲದೆ ಎಲ್ಲಾ ಅಡುಗೆಮನೆ ನೋಡಬಹುದು, ಕಾರ್ಟ್ ತುಂಬಬಹುದು. ಆರ್ಡರ್, ವಿಳಾಸ ಮತ್ತು ಖಾತೆಗೆ ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು 6 ಅಂಕಿಯ ಕೋಡ್ ಬೇಕು. ಪಾಸ್‌ವರ್ಡ್ ಇಲ್ಲ.')),
      action: `<div class="stack" style="--g:8px;align-items:center">${P.btn(L('Sign in', 'ಸೈನ್ ಇನ್'), { href: ctx.href('customer/login'), icon: 'log-in', lg: true })}${P.btn(L('Keep browsing', 'ನೋಡುತ್ತಾ ಇರಿ'), { href: ctx.href('customer/home'), kind: 'ghost' })}</div>` })}</div>` });
  };
  // First visit for a fresh user: a short welcome in a bottom pop-up on the app's first screen.
  P.WELCOME = {
    customer: () => `<span class="tx"><b>${esc(L(`Welcome, ${P.PEOPLE.customer.fresh.name}!`, `ಸ್ವಾಗತ, ${P.PEOPLE.customer.fresh.name}!`))}</b>${esc(L('Pick a kitchen and add dishes. Your address is asked once, at checkout.', 'ಅಡುಗೆಮನೆ ಆಯ್ಕೆಮಾಡಿ ಖಾದ್ಯ ಸೇರಿಸಿ. ವಿಳಾಸವನ್ನು ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಒಮ್ಮೆ ಕೇಳುತ್ತೇವೆ.'))}</span>`,
    partner: () => { const k = P.kitchen(P.PEOPLE.partner.fresh.kitchen); return `<span class="tx"><b>${esc(L('Welcome, Vanita', 'ಸ್ವಾಗತ, ವನಿತಾ'))}</b>${esc(L(`${k.name.en} is waiting for the operator's approval. Check your menu and hours; orders start once you are approved.`, `${k.name.kn} ಆಪರೇಟರ್ ಅನುಮೋದನೆಗೆ ಕಾಯುತ್ತಿದೆ. ಮೆನು ಮತ್ತು ಸಮಯ ಪರಿಶೀಲಿಸಿ; ಅನುಮೋದನೆಯ ನಂತರ ಆರ್ಡರ್ ಬರುತ್ತವೆ.`))}</span>`; },
    rider: () => `<span class="tx"><b>${esc(L('Welcome, Kiran', 'ಸ್ವಾಗತ, ಕಿರಣ್'))}</b>${esc(L('Go online when your shift starts. New jobs ring on this phone.', 'ಶಿಫ್ಟ್ ಆರಂಭವಾದಾಗ ಆನ್‌ಲೈನ್ ಆಗಿ. ಹೊಸ ಕೆಲಸಗಳು ಈ ಫೋನ್‌ನಲ್ಲಿ ರಿಂಗ್ ಆಗುತ್ತವೆ.'))}</span>`,
    admin: () => `<span class="tx"><b>${esc(L('Welcome, Divya', 'ಸ್ವಾಗತ, ದಿವ್ಯಾ'))}</b>${esc(L('This is the live board. Orders that need you are at the top; open one to assign a rider.', 'ಇದು ಲೈವ್ ಬೋರ್ಡ್. ನಿಮ್ಮ ಗಮನ ಬೇಕಾದ ಆರ್ಡರ್‌ಗಳು ಮೇಲಿವೆ; ರೈಡರ್ ನಿಯೋಜಿಸಲು ಒಂದನ್ನು ತೆರೆಯಿರಿ.'))}</span>`,
  };

  /* ---------- splash: what the phone shows while the app opens ---------- */
  const TAGLINE = {
    customer: ['Home-style food from kitchens near you', 'ನಿಮ್ಮ ಹತ್ತಿರದ ಅಡುಗೆಮನೆಗಳಿಂದ ಮನೆಯ ರುಚಿಯ ಊಟ'],
    partner: ['Orders for your kitchen', 'ನಿಮ್ಮ ಅಡುಗೆಮನೆಯ ಆರ್ಡರ್‌ಗಳು'],
    rider: ['Deliveries near you', 'ನಿಮ್ಮ ಹತ್ತಿರದ ಡೆಲಿವರಿಗಳು'],
    admin: ['Operations console', 'ಕಾರ್ಯಾಚರಣೆ ಕನ್ಸೋಲ್'],
  };
  function splashScreen(app) {
    P.screen({
      id: app + '/splash', app, order: 0, flow: 'F-C01', features: ['F-C01'], title: ['Opening the app', 'ಆ್ಯಪ್ ತೆರೆಯುವಿಕೆ'], roles: ['Anyone'], next: [app + '/login', APPS[app].home],
      states: [{ id: 'normal', label: 'Opening', kind: 'loading', tcs: [] }],
      render(ctx) {
        const a = P.apps[app];
        return `<div class="splash" aria-busy="true"><span class="logo">${P.logo}</span><h1>${esc(P.nm(a.brand))}</h1><p>${esc(L(...TAGLINE[app]))}</p><span class="spin" aria-hidden="true"></span><span class="sr-only">${esc(L('Loading', 'ಲೋಡ್ ಆಗುತ್ತಿದೆ'))}</span><span class="foot">${esc(L('Bengaluru', 'ಬೆಂಗಳೂರು'))}</span></div>`;
      },
      // Opened from the app button (no state in the URL): after a moment, sign-in, or home if signed in.
      mount(root, ctx) {
        if (ctx.q.state) return;
        clearTimeout(P._splashT);
        P._splashT = setTimeout(() => {
          const c = P.parse(); if (c.path !== app + '/splash' || c.q.state) return;
          // The customer app lands on home without sign-in; the other apps need sign-in first.
          const home = P.who.signedIn[app] || app === 'customer';
          if (home && (app !== 'customer' || P.who.signedIn[app] || P.who.locAsked)) P.booting[app] = true;  // not under the location pop-up
          P.go(home ? APPS[app].home : app + '/login', { device: ctx.q.device, lang: ctx.q.lang });
        }, 1800);
      },
    });
  }

  function card(ctx, inner) {
    const a = APPS[ctx.screen.app];
    const body = `<div class="p" style="max-width:440px;margin:0 auto;padding-top:${ctx.device === 'mobile' ? 20 : 48}px"><div class="stack" style="--g:18px">
      <div class="stack" style="--g:6px"><h2 class="display">${esc(L(...a.who))}</h2><p class="muted">${esc(L(...a.sub))}</p></div>${inner}</div></div>`;
    return P.shell(ctx, { body, noTabs: true });
  }

  /* ---------- phone ---------- */
  // Tap a demo user to fill in the number; the code is the same for everyone.
  function demoUsers(app) {
    const p = P.PEOPLE[app];
    const chip = (k, icon, en, kn) => `<button type="button" class="chip" data-fill="${p[k].phone}"><span class="face">${ic(icon)}${esc(L(en, kn))}<small class="num">${p[k].phone.replace(/(\d{5})(\d{5})/, '$1 $2')}</small></span></button>`;
    return `<div class="stack" style="--g:8px"><div class="eyebrow">${esc(L('Demo users', 'ಡೆಮೊ ಬಳಕೆದಾರರು'))} <span class="demo-tag">${esc(L('Demo', 'ಡೆಮೊ'))}</span></div>
      <div class="demo-users">${chip('existing', 'user-round-check', 'Existing', 'ಹಳೆಯ ಬಳಕೆದಾರ')}${chip('fresh', 'user-round-plus', 'New', 'ಹೊಸ ಬಳಕೆದಾರ')}</div>
      <p class="small muted"${P.tcAttr(app === 'customer' ? 'TC-001' : null)}>${esc(L('Code for every demo number: 123456', 'ಎಲ್ಲಾ ಡೆಮೊ ಸಂಖ್ಯೆಗಳ ಕೋಡ್: 123456'))}</p></div>`;
  }
  function phoneScreen(app, order) {
    const A = APPS[app];
    const isC = app === 'customer';
    P.screen({
      id: app + '/login', app, order, flow: 'F-C01', features: ['F-C01', 'F-X07'], title: ['Sign in: mobile number', 'ಸೈನ್ ಇನ್: ಮೊಬೈಲ್ ಸಂಖ್ಯೆ'], roles: ['Not signed in'], next: [app + '/otp'],
      states: [
        { id: 'normal', label: 'Normal', kind: 'normal', tcs: isC ? ['TC-001', 'TC-704'] : ['TC-704'] },
        { id: 'filled', label: 'Number typed', kind: 'data', tcs: isC ? ['TC-299'] : [] },
        { id: 'invalid', label: 'Invalid numbers', kind: 'validation', tcs: isC ? ['TC-002', 'TC-003', 'TC-004', 'TC-301', 'TC-302', 'TC-303', 'TC-305', 'TC-306'] : [] },
        ...(isC ? [{ id: 'formats', label: 'Number formats accepted', kind: 'edge', tcs: ['TC-011', 'TC-319', 'TC-320', 'TC-321', 'TC-329', 'TC-336', 'TC-342'] }] : []),
        ...(app === 'rider' ? [{ id: 'not-rider', label: 'Not a registered rider', kind: 'denied', tcs: ['TC-309'] }] : []),
        ...(app === 'partner' ? [{ id: 'not-staff', label: 'Not a restaurant login', kind: 'denied', tcs: ['TC-310'] }, { id: 'other-app', label: 'Rider session in this app', kind: 'denied', tcs: ['TC-680'] }] : []),
        ...(app === 'admin' ? [{ id: 'not-operator', label: 'Customer or restaurant session', kind: 'denied', tcs: ['TC-284', 'TC-678', 'TC-679'] }] : []),
        { id: 'rate', label: 'Too many code requests', kind: 'error', tcs: isC ? ['TC-010', 'TC-348'] : [] },
        { id: 'sending', label: 'Sending code', kind: 'loading', tcs: [] },
        { id: 'error', label: 'No network', kind: 'error', tcs: [] },
      ],
      render(ctx) {
        const s = ctx.state;
        const field = (value, error) => P.field({ name: 'phone', label: L('Mobile number', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ'), type: 'tel', inputmode: 'tel', autocomplete: 'tel', required: true, prefix: '+91', icon: 'smartphone', value, error, hint: L('We send a 6-digit code by SMS. No password.', 'SMS ಮೂಲಕ 6 ಅಂಕಿಯ ಕೋಡ್ ಕಳುಹಿಸುತ್ತೇವೆ. ಪಾಸ್‌ವರ್ಡ್ ಇಲ್ಲ.') });
        const consent = `<p class="cap muted"${P.tcAttr(s === 'normal' ? 'TC-704' : null)}>${L('By continuing you accept the', 'ಮುಂದುವರಿಸುವ ಮೂಲಕ ನೀವು')} <a href="${ctx.href(app + '/privacy')}" style="color:var(--tile-700);font-weight:700">${L('privacy notice (version 1.0)', 'ಗೌಪ್ಯತಾ ಸೂಚನೆ (ಆವೃತ್ತಿ 1.0)')}</a>${L('. Your acceptance is recorded with the time. We use your number only for orders and sign-in.', ' ಒಪ್ಪುತ್ತೀರಿ. ನಿಮ್ಮ ಒಪ್ಪಿಗೆಯನ್ನು ಸಮಯದೊಂದಿಗೆ ದಾಖಲಿಸಲಾಗುತ್ತದೆ. ನಿಮ್ಮ ಸಂಖ್ಯೆಯನ್ನು ಆರ್ಡರ್ ಮತ್ತು ಸೈನ್ ಇನ್‌ಗೆ ಮಾತ್ರ ಬಳಸುತ್ತೇವೆ.')}</p>`;
        const send = P.btn(L('Send code', 'ಕೋಡ್ ಕಳುಹಿಸಿ'), { type: 'submit', block: true, lg: true, icon: 'message-square' });
        const form = (inner) => `<form data-validate="manual" data-phone-form class="stack" style="--g:14px">${P.errSummary()}${inner}${send}${isC ? `<a class="btn btn-ghost btn-block" href="${ctx.href('customer/home')}">${esc(L('Not now: keep browsing', 'ಈಗ ಬೇಡ: ನೋಡುತ್ತಾ ಇರಿ'))}</a>` : ''}${consent}</form>`;
        if (s === 'sending') return card(ctx, `<div class="stack" style="--g:14px">${field(A.phone)}${P.btn(L('Sending code…', 'ಕೋಡ್ ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…'), { block: true, lg: true, icon: 'loader-circle', disabled: true })}</div>`);
        if (s === 'error') return card(ctx, `${P.banner('err', `<b>${L('No internet', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ')}</b><br>${L('The code was not sent. Check your connection and try again.', 'ಕೋಡ್ ಕಳುಹಿಸಲಾಗಲಿಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.')}`)}${form(field(A.phone))}`);
        if (s === 'rate') return card(ctx, `${P.banner('warn', `<b>${L('Too many codes requested', 'ಹೆಚ್ಚು ಕೋಡ್‌ಗಳನ್ನು ಕೇಳಲಾಗಿದೆ')}</b><br>${L('Wait 15 minutes before asking for another code. No SMS was sent.', 'ಇನ್ನೊಂದು ಕೋಡ್ ಕೇಳುವ ಮೊದಲು 15 ನಿಮಿಷ ಕಾಯಿರಿ. SMS ಕಳುಹಿಸಲಾಗಿಲ್ಲ.')}`, { tc: 'TC-010' })}
          ${P.banner('info', L('Locked after 5 wrong codes? You can ask for a new code once the 30-minute lock ends (to confirm).', '5 ತಪ್ಪು ಕೋಡ್ ನಂತರ ಲಾಕ್ ಆಗಿದೆಯೇ? 30 ನಿಮಿಷದ ಲಾಕ್ ಮುಗಿದ ನಂತರ ಹೊಸ ಕೋಡ್ ಕೇಳಬಹುದು (ದೃಢೀಕರಿಸಬೇಕು).'), { tc: 'TC-348', icon: 'timer' })}
          <div class="stack" style="--g:14px">${field('9000002104')}${P.btn(L('Send code (in 14:32)', 'ಕೋಡ್ ಕಳುಹಿಸಿ (14:32 ರಲ್ಲಿ)'), { block: true, lg: true, disabled: true, icon: 'timer' })}</div>`);
        if (s === 'invalid') {
          const rows = [['TC-002', '5000012345', 'invalid', 'CUS-028'], ['TC-003', '900000215', 'invalid', 'CUS-029'], ['TC-004', '90000abc12', 'invalid', 'CUS-031'], ['TC-301', '90000021612', 'invalid', 'CUS-030'], ['TC-302', '', 'required', 'CUS-032'], ['TC-303', '+1 4155550100', 'invalid', 'CUS-033'], ['TC-305', '5000012345678', 'invalid', 'CUS-047'], ['TC-306', '080 4123 4567', 'landline', 'CUS-048']];
          return card(ctx, `${form(field('5000012345', phoneMsg('invalid')))}<div class="stack" style="--g:8px"><div class="eyebrow">${L('Every number refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ಸಂಖ್ಯೆಗಳು ಮತ್ತು ತೋರಿಸುವ ಸಂದೇಶ')}</div>${rows.map(([tc, v, e, row]) => `<div class="card flat" style="padding:10px 12px"${P.tcAttr(tc)}><div class="row between"><b class="num">${v ? esc(v) : L('(empty)', '(ಖಾಲಿ)')}</b><span class="tag">${row}</span></div><div class="small" style="color:var(--danger);font-weight:650">${ic('circle-alert', 'i-14')} ${esc(phoneMsg(e))}${e !== 'required' ? ' · ' + L('no code sent', 'ಕೋಡ್ ಕಳುಹಿಸಿಲ್ಲ') : ''}</div></div>`).join('')}</div>`);
        }
        if (s === 'formats') {
          const rows = [['TC-011', '+91 90000 21500', '9000002150'], ['TC-319', '0-9000002151', '9000002151'], ['TC-320', '919000002152', '9000002152'], ['TC-321', '6000002153 · 7000002154 · 8000002155', L('all accepted', 'ಎಲ್ಲವೂ ಸ್ವೀಕೃತ')], ['TC-336', '9000002124␠ (copied from WhatsApp)', '9000002124'], ['TC-342', L('Asked as +91 90000 21000, code typed after 9000021000', '+91 90000 21000 ಎಂದು ಕೇಳಿ, 9000021000 ನಂತರ ಕೋಡ್'), L('signed in', 'ಸೈನ್ ಇನ್')], ['TC-329', '೯೦೦೦೦೦೨೧೨೩ (Kannada digits)', '9000002123 ' + L('(to confirm)', '(ದೃಢೀಕರಿಸಬೇಕು)')]];
          return card(ctx, `${form(field('+91 90000 21500'))}${P.banner('ok', L('Saved as <b>9000002150</b>: country code, spaces and hyphens are removed.', '<b>9000002150</b> ಎಂದು ಉಳಿಸಲಾಗಿದೆ: ದೇಶದ ಕೋಡ್, ಖಾಲಿ ಜಾಗ ಮತ್ತು ಹೈಫನ್ ತೆಗೆಯಲಾಗಿದೆ.'))}<div class="stack" style="--g:8px"><div class="eyebrow">${L('Accepted ways of typing a number', 'ಸಂಖ್ಯೆ ಟೈಪ್ ಮಾಡುವ ಸ್ವೀಕೃತ ವಿಧಾನಗಳು')}</div>${rows.map(([tc, v, out]) => `<div class="card flat row between" style="padding:10px 12px"${P.tcAttr(tc)}><span class="small">${esc(v)}</span><span class="tag ok">${ic('check')}${esc(out)}</span></div>`).join('')}</div>`);
        }
        if (s === 'not-rider' || s === 'not-staff' || s === 'not-operator' || s === 'other-app') {
          const msg = { 'not-rider': [L('This number is not a registered rider', 'ಈ ಸಂಖ್ಯೆ ನೋಂದಾಯಿತ ರೈಡರ್ ಅಲ್ಲ'), L('Ask the operator to add you. No code was sent.', 'ನಿಮ್ಮನ್ನು ಸೇರಿಸಲು ಆಪರೇಟರ್‌ಗೆ ಕೇಳಿ. ಕೋಡ್ ಕಳುಹಿಸಿಲ್ಲ.'), '9000009999', 'TC-309'], 'not-staff': [L('This number is not a restaurant login', 'ಈ ಸಂಖ್ಯೆ ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಅಲ್ಲ'), L('Ask the operator to add it to your restaurant. No code was sent.', 'ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಸೇರಿಸಲು ಆಪರೇಟರ್‌ಗೆ ಕೇಳಿ. ಕೋಡ್ ಕಳುಹಿಸಿಲ್ಲ.'), '9000009998', 'TC-310'], 'not-operator': [L('Operator access only', 'ಆಪರೇಟರ್‌ಗೆ ಮಾತ್ರ ಪ್ರವೇಶ'), L('Customer and restaurant sign-ins do not open the operator console (ACC-009, ACC-010).', 'ಗ್ರಾಹಕ ಮತ್ತು ರೆಸ್ಟೋರೆಂಟ್ ಸೈನ್ ಇನ್‌ಗಳು ಆಪರೇಟರ್ ಕನ್ಸೋಲ್ ತೆರೆಯುವುದಿಲ್ಲ.'), '9000002100', ['TC-284', 'TC-678', 'TC-679']], 'other-app': [L('Use the Restaurant app sign-in', 'ರೆಸ್ಟೋರೆಂಟ್ ಆ್ಯಪ್ ಸೈನ್ ಇನ್ ಬಳಸಿ'), L('You are signed in to the Rider app on this phone. That session does not open the Restaurant app (ACC-011).', 'ಈ ಫೋನ್‌ನಲ್ಲಿ ರೈಡರ್ ಆ್ಯಪ್‌ಗೆ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ. ಆ ಸೆಷನ್ ರೆಸ್ಟೋರೆಂಟ್ ಆ್ಯಪ್ ತೆರೆಯುವುದಿಲ್ಲ.'), '9000000201', 'TC-680'] }[s];
          return card(ctx, `${P.banner('err', `<b>${esc(msg[0])}</b><br>${esc(msg[1])}`, { tc: msg[3], icon: 'shield-x' })}${form(field(msg[2]))}`);
        }
        return card(ctx, form(field(s === 'filled' ? A.phone : '')) + (s === 'filled' && isC ? `<div${P.tcAttr('TC-299')} class="small muted">${L('New numbers get a new account once; the number is stored as 10 digits.', 'ಹೊಸ ಸಂಖ್ಯೆಗೆ ಒಮ್ಮೆ ಮಾತ್ರ ಖಾತೆ; ಸಂಖ್ಯೆಯನ್ನು 10 ಅಂಕಿಗಳಾಗಿ ಉಳಿಸಲಾಗುತ್ತದೆ.')}</div>` : '') + (s === 'normal' ? demoUsers(app) : ''));
      },
      mount(root, ctx) {
        const f = root.querySelector('[data-phone-form]'); if (!f) return;
        const inp = f.querySelector('input[name=phone]');
        const setV = () => { const r = P.normalizePhone(inp.value); inp.setCustomValidity(r.error && r.error !== 'required' ? phoneMsg(r.error) : ''); if (r.error === 'required') inp.setCustomValidity(''); };
        inp.addEventListener('input', setV); setV();
        P.signOut(app);
        root.querySelectorAll('[data-fill]').forEach((b) => b.addEventListener('click', () => { inp.value = b.dataset.fill; setV(); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.focus(); }));
        P.validate(f, () => {
          const ph = P.normalizePhone(inp.value).phone, kind = classify(app, ph);
          if (REFUSE[kind]) {
            const fld = inp.closest('.field'); fld.classList.add('invalid'); fld.classList.remove('valid');
            fld.querySelector('.err-msg span').textContent = L(...REFUSE[kind]); inp.setAttribute('aria-invalid', 'true'); inp.focus();
            return;
          }
          P.who.pending[app] = kind; P.who.phone = { ...(P.who.phone || {}), [app]: ph }; P.saveWho();
          P.go(app + '/otp', { device: ctx.q.device, lang: ctx.q.lang });
        });
      },
    });
  }

  /* ---------- code ---------- */
  function otpScreen(app, order) {
    const A = APPS[app]; const isC = app === 'customer';
    const states = isC ? [
      { id: 'normal', label: 'Enter code', kind: 'normal', tcs: ['TC-001'] },
      { id: 'wrong', label: 'Wrong code', kind: 'validation', tcs: ['TC-005', 'TC-297', 'TC-312', 'TC-343'] },
      { id: 'length', label: 'Code format errors', kind: 'validation', tcs: ['TC-006', 'TC-007', 'TC-307', 'TC-308'] },
      { id: 'expired', label: 'Code expired', kind: 'error', tcs: ['TC-008', 'TC-339'] },
      { id: 'used', label: 'Code already used', kind: 'error', tcs: ['TC-311', 'TC-313'] },
      { id: 'locked', label: 'Too many wrong codes', kind: 'error', tcs: ['TC-009'] },
      { id: 'edges', label: 'Edge: codes that work', kind: 'edge', tcs: ['TC-298', 'TC-337', 'TC-338', 'TC-340', 'TC-341', 'TC-346'] },
      { id: 'sms-late', label: 'SMS not arriving', kind: 'edge', tcs: ['TC-347'] },
      { id: 'checking', label: 'Checking', kind: 'loading', tcs: [] },
    ] : [
      { id: 'normal', label: 'Enter code', kind: 'normal', tcs: [] },
      { id: 'wrong', label: 'Wrong code', kind: 'validation', tcs: [] },
      ...(app === 'rider' ? [{ id: 'used', label: 'Code reused after logout', kind: 'error', tcs: ['TC-314'] }] : []),
      { id: 'checking', label: 'Checking', kind: 'loading', tcs: [] },
    ];
    P.screen({
      id: app + '/otp', app, order, flow: 'F-C01', features: ['F-C01'], title: ['Sign in: code', 'ಸೈನ್ ಇನ್: ಕೋಡ್'], roles: ['Not signed in'], next: [isC ? 'customer/name' : A.home], states,
      render(ctx) {
        const s = ctx.state;
        const ph = ((P.who.phone || {})[app] || A.phone).replace(/(\d{5})(\d{5})/, '$1 $2');
        const field = (value, error, tc) => P.field({ name: 'code', label: L('6-digit code', '6 ಅಂಕಿಯ ಕೋಡ್'), inputmode: 'numeric', autocomplete: 'one-time-code', required: true, pattern: '[0-9]{6}', value, error, tc, icon: 'key-round', msgs: { required: ['Enter the 6-digit code', '6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ'], pattern: ['Enter the 6-digit code', '6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ'] } });
        const head = `<div class="banner info">${ic('message-square')}<div>${L('Code sent to', 'ಕೋಡ್ ಕಳುಹಿಸಲಾಗಿದೆ')} <b>+91 ${ph}</b>. <a class="b" href="${ctx.href(app + '/login')}" style="color:var(--tile-700)">${L('Change number', 'ಸಂಖ್ಯೆ ಬದಲಿಸಿ')}</a></div></div>`;
        const verify = P.btn(L('Verify and continue', 'ಪರಿಶೀಲಿಸಿ ಮುಂದುವರಿಸಿ'), { type: 'submit', block: true, lg: true });
        const resend = (t) => `<div class="row between small"><span class="muted">${L('Code valid for 5 minutes', 'ಕೋಡ್ 5 ನಿಮಿಷ ಮಾನ್ಯ')}</span>${t || `<button class="btn btn-ghost" type="button">${ic('rotate-cw')}${L('Resend code', 'ಕೋಡ್ ಮತ್ತೆ ಕಳುಹಿಸಿ')}</button>`}</div>`;
        const form = (inner, extra = '') => `<form data-validate="manual" data-otp-form class="stack" style="--g:14px">${P.errSummary()}${inner}${verify}${resend()}${extra}</form>`;
        if (s === 'checking') return card(ctx, head + `<div class="stack" style="--g:14px">${field('123456')}${P.btn(L('Checking…', 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…'), { block: true, lg: true, disabled: true, icon: 'loader-circle' })}</div>`);
        if (s === 'wrong') return card(ctx, head + form(field('518205', L('Wrong code. 4 tries left.', 'ತಪ್ಪು ಕೋಡ್. ಇನ್ನೂ 4 ಪ್ರಯತ್ನಗಳಿವೆ.'), isC ? 'TC-005' : null)) + (isC ? `<div class="stack" style="--g:8px"><div class="eyebrow">${L('Also refused as wrong code', 'ತಪ್ಪು ಕೋಡ್ ಎಂದು ತಿರಸ್ಕರಿಸಲಾಗಿದೆ')}</div>
          <div class="card flat small" style="padding:10px 12px"${P.tcAttr('TC-297')}>${L('An older code after a resend: only the latest code works', 'ಮತ್ತೆ ಕಳುಹಿಸಿದ ನಂತರ ಹಳೆಯ ಕೋಡ್: ಇತ್ತೀಚಿನ ಕೋಡ್ ಮಾತ್ರ ಕೆಲಸ ಮಾಡುತ್ತದೆ')}</div>
          <div class="card flat small" style="padding:10px 12px"${P.tcAttr('TC-312')}>${L('A code sent to 9000002114, used after the number was edited to 9000002115', '9000002114 ಗೆ ಕಳುಹಿಸಿದ ಕೋಡ್, ಸಂಖ್ಯೆ 9000002115 ಗೆ ಬದಲಿಸಿದ ನಂತರ')}</div>
          <div class="card flat small" style="padding:10px 12px"${P.tcAttr('TC-343')}>${L('Two phones asked for a code: phone A’s earlier code is refused; the latest works on either phone', 'ಎರಡು ಫೋನ್‌ಗಳು ಕೋಡ್ ಕೇಳಿವೆ: ಮೊದಲ ಕೋಡ್ ತಿರಸ್ಕೃತ; ಇತ್ತೀಚಿನದು ಯಾವುದೇ ಫೋನ್‌ನಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತದೆ')}</div></div>` : ''));
        if (s === 'length') return card(ctx, head + form(field('55903', L('Enter the 6-digit code', '6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ'), 'TC-006')) + `<div class="stack" style="--g:8px">${[['TC-007', L('(empty)', '(ಖಾಲಿ)'), L('Enter the 6-digit code', '6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ')], ['TC-307', '5590311', L('Enter the 6-digit code', '6 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ')], ['TC-308', '55A031', L('Digits only', 'ಅಂಕಿಗಳು ಮಾತ್ರ')]].map(([tc, v, m]) => `<div class="card flat row between" style="padding:10px 12px"${P.tcAttr(tc)}><b>${esc(v)}</b><span class="small" style="color:var(--danger);font-weight:650">${ic('circle-alert', 'i-14')} ${esc(m)}</span></div>`).join('')}</div>`);
        if (s === 'expired') return card(ctx, head + P.banner('err', `<b>${L('Code expired', 'ಕೋಡ್ ಅವಧಿ ಮುಗಿದಿದೆ')}</b><br>${L('Codes work for 5 minutes. Send a new one.', 'ಕೋಡ್‌ಗಳು 5 ನಿಮಿಷ ಕೆಲಸ ಮಾಡುತ್ತವೆ. ಹೊಸದನ್ನು ಕಳುಹಿಸಿ.')}`, { tc: ['TC-008', 'TC-339'], icon: 'timer-off' }) + `<p class="small muted"${P.tcAttr('TC-339')}>${L('Entered at exactly 5:00 counts as expired (proposed).', 'ಸರಿಯಾಗಿ 5:00 ಕ್ಕೆ ನಮೂದಿಸಿದರೂ ಅವಧಿ ಮುಗಿದಿದೆ (ಪ್ರಸ್ತಾವಿತ).')}</p>` + P.btn(L('Send a new code', 'ಹೊಸ ಕೋಡ್ ಕಳುಹಿಸಿ'), { block: true, lg: true, icon: 'rotate-cw', attrs: 'data-to-state="normal"' }));
        if (s === 'used') return card(ctx, head + P.banner('err', `<b>${L('Code already used', 'ಕೋಡ್ ಈಗಾಗಲೇ ಬಳಸಲಾಗಿದೆ')}</b><br>${L('This code signed you in earlier, so it cannot be used again, even after logging out. Ask for a new code.', 'ಈ ಕೋಡ್ ಹಿಂದೆ ಸೈನ್ ಇನ್ ಮಾಡಿದೆ, ಆದ್ದರಿಂದ ಲಾಗ್ ಔಟ್ ಆದ ನಂತರವೂ ಮತ್ತೆ ಬಳಸಲಾಗದು. ಹೊಸ ಕೋಡ್ ಕೇಳಿ.')}`, { tc: isC ? ['TC-311', 'TC-313'] : ['TC-314'], icon: 'ban' }) + (isC ? `<p class="small muted"${P.tcAttr('TC-313')}>${L('Example: signed in 19:01, logged out 19:02, same code again 19:03 (inside 5 minutes): refused.', 'ಉದಾಹರಣೆ: 19:01 ಸೈನ್ ಇನ್, 19:02 ಲಾಗ್ ಔಟ್, 19:03 ಅದೇ ಕೋಡ್ (5 ನಿಮಿಷದೊಳಗೆ): ತಿರಸ್ಕೃತ.')}</p>` : '') + form(field('274615', L('Code already used. Ask for a new code.', 'ಕೋಡ್ ಈಗಾಗಲೇ ಬಳಸಲಾಗಿದೆ. ಹೊಸ ಕೋಡ್ ಕೇಳಿ.'))));
        if (s === 'locked') return card(ctx, head + P.banner('err', `<b>${L('Too many wrong codes', 'ಹಲವು ತಪ್ಪು ಕೋಡ್‌ಗಳು')}</b><br>${L('Sign-in is locked for 30 minutes for your safety. Even the right code will not work until then.', 'ನಿಮ್ಮ ಸುರಕ್ಷತೆಗಾಗಿ ಸೈನ್ ಇನ್ 30 ನಿಮಿಷ ಲಾಕ್ ಆಗಿದೆ. ಅಲ್ಲಿಯವರೆಗೆ ಸರಿಯಾದ ಕೋಡ್ ಕೂಡ ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ.')}`, { tc: 'TC-009', icon: 'lock' }) + `<div class="stack" style="--g:14px">${field('482913')}${P.btn(L('Locked: try again at 19:36', 'ಲಾಕ್: 19:36 ಕ್ಕೆ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ'), { block: true, lg: true, disabled: true, icon: 'lock' })}</div>`);
        if (s === 'edges') return card(ctx, head + form(field('048213')) + `<div class="stack" style="--g:8px"><div class="eyebrow">${L('These codes sign in', 'ಈ ಕೋಡ್‌ಗಳು ಸೈನ್ ಇನ್ ಮಾಡುತ್ತವೆ')}</div>${[['TC-338', L('Code starting with 0 (048213) keeps its 0', '0 ಇಂದ ಪ್ರಾರಂಭವಾಗುವ ಕೋಡ್ (048213)')], ['TC-298', L('The latest code after a resend', 'ಮತ್ತೆ ಕಳುಹಿಸಿದ ನಂತರದ ಇತ್ತೀಚಿನ ಕೋಡ್')], ['TC-337', L('Entered at 4:59, just inside 5 minutes', '4:59 ಕ್ಕೆ, 5 ನಿಮಿಷದೊಳಗೆ')], ['TC-346', L('SMS arrived 3 minutes late, still inside the window', 'SMS 3 ನಿಮಿಷ ತಡವಾಗಿ ಬಂತು, ಇನ್ನೂ ಅವಧಿಯೊಳಗೆ')], ['TC-340', L('Right code on the 5th try, just before the lock', 'ಲಾಕ್‌ಗೆ ಮೊದಲು 5ನೇ ಪ್ರಯತ್ನದಲ್ಲಿ ಸರಿಯಾದ ಕೋಡ್')], ['TC-341', L('Typed in Kannada digits ೪೮೨೯೧೩: read as 482913 (to confirm)', 'ಕನ್ನಡ ಅಂಕಿಗಳಲ್ಲಿ ೪೮೨೯೧೩: 482913 ಎಂದು ಓದಲಾಗುತ್ತದೆ (ದೃಢೀಕರಿಸಬೇಕು)')]].map(([tc, t]) => `<div class="card flat row between" style="padding:10px 12px"${P.tcAttr(tc)}><span class="small">${esc(t)}</span><span class="tag ok">${ic('check')}${L('Signed in', 'ಸೈನ್ ಇನ್')}</span></div>`).join('')}</div>`);
        if (s === 'sms-late') return card(ctx, head + form(field('')) + P.banner('info', `<b>${L('No SMS yet?', 'ಇನ್ನೂ SMS ಬಂದಿಲ್ಲವೇ?')}</b><br>${L('You can resend after 30 seconds, or get the code on WhatsApp (to confirm).', '30 ಸೆಕೆಂಡ್ ನಂತರ ಮತ್ತೆ ಕಳುಹಿಸಬಹುದು, ಅಥವಾ WhatsApp ನಲ್ಲಿ ಕೋಡ್ ಪಡೆಯಿರಿ (ದೃಢೀಕರಿಸಬೇಕು).')}<div class="row wrap mt-2" style="--g:8px">${P.btn(L('Resend in 0:24', '0:24 ರಲ್ಲಿ ಮತ್ತೆ ಕಳುಹಿಸಿ'), { kind: 'secondary', disabled: true })}${P.btn(L('Send on WhatsApp', 'WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ'), { kind: 'sea', icon: 'message-circle' })}</div>`, { tc: 'TC-347', icon: 'clock' }));
        return card(ctx, head + form(field('')) + `<p class="small muted"${P.tcAttr(isC ? 'TC-001' : null)}>${L('Demo code: 123456', 'ಡೆಮೊ ಕೋಡ್: 123456')} <span class="demo-tag">${L('Demo', 'ಡೆಮೊ')}</span></p>`);
      },
      mount(root, ctx) {
        const f = root.querySelector('[data-otp-form]'); if (f) P.validate(f, () => finishSignIn(app, ctx));
      },
    });
  }

  /* ---------- name (customer, first sign-in) ---------- */
  P.screen({
    id: 'customer/name', app: 'customer', order: 3, flow: 'F-C01', features: ['F-C01'], title: ['Sign in: your name', 'ಸೈನ್ ಇನ್: ನಿಮ್ಮ ಹೆಸರು'], roles: ['New customer'], next: ['customer/location'],
    states: [
      { id: 'normal', label: 'New customer', kind: 'normal', tcs: ['TC-299'] },
      { id: 'required', label: 'Name left empty', kind: 'validation', tcs: ['TC-322'] },
      { id: 'too-long', label: 'Name too long', kind: 'validation', tcs: ['TC-304', 'TC-335'] },
      { id: 'edge-names', label: 'Unusual names', kind: 'edge', tcs: ['TC-323', 'TC-326', 'TC-327', 'TC-330', 'TC-332', 'TC-333', 'TC-334', 'TC-287'] },
      { id: 'saving', label: 'Saving', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not save', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const field = (value, error, tc) => P.field({ name: 'name', label: L('Your name', 'ನಿಮ್ಮ ಹೆಸರು'), value, error, tc, maxlength: 60, icon: 'user-round', required: true, msgs: { required: ['Enter your name', 'ನಿಮ್ಮ ಹೆಸರು ನಮೂದಿಸಿ'] }, hint: L('Shown to the kitchen and rider. Up to 60 characters.', 'ಅಡುಗೆಮನೆ ಮತ್ತು ರೈಡರ್‌ಗೆ ತೋರಿಸಲಾಗುತ್ತದೆ. 60 ಅಕ್ಷರಗಳವರೆಗೆ.') });
      const btns = P.btn(L('Continue', 'ಮುಂದುವರಿಸಿ'), { type: 'submit', block: true, lg: true, iconEnd: 'arrow-right' });
      const form = (inner) => `<form data-validate="manual" data-name-form class="stack" style="--g:14px">${P.errSummary()}${inner}${btns}</form>`;
      const intro = `<p class="muted">${L('What should we call you? We ask only once.', 'ನಿಮ್ಮನ್ನು ಹೇಗೆ ಕರೆಯಬೇಕು? ಒಮ್ಮೆ ಮಾತ್ರ ಕೇಳುತ್ತೇವೆ.')}</p>`;
      if (s === 'required') return card(ctx, intro + form(field('', L('Enter your name', 'ನಿಮ್ಮ ಹೆಸರು ನಮೂದಿಸಿ'), 'TC-322')) + `<p class="small muted"${P.tcAttr('TC-322')}>${L('Changed in the 18 Dec review: the name is required for a new customer (TC-322 said optional). Existing customers never see this step.', '18 ಡಿಸೆಂ ಪರಿಶೀಲನೆಯಲ್ಲಿ ಬದಲಾವಣೆ: ಹೊಸ ಗ್ರಾಹಕರಿಗೆ ಹೆಸರು ಕಡ್ಡಾಯ. ಹಳೆಯ ಗ್ರಾಹಕರಿಗೆ ಈ ಹಂತ ಕಾಣುವುದಿಲ್ಲ.')}</p>`);
      if (s === 'saving') return card(ctx, intro + `<div class="stack" style="--g:14px">${field('Ganapati Hegde')}${P.btn(L('Saving…', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…'), { block: true, lg: true, disabled: true, icon: 'loader-circle' })}</div>`);
      if (s === 'error') return card(ctx, P.banner('err', `<b>${L('Name not saved', 'ಹೆಸರು ಉಳಿಸಲಾಗಲಿಲ್ಲ')}</b><br>${L('No internet. Your name is still here; try again.', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ನಿಮ್ಮ ಹೆಸರು ಇಲ್ಲೇ ಇದೆ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.')}`) + form(field('Ganapati Hegde')));
      if (s === 'too-long') return card(ctx, intro + form(field('Sri Venkataramana Lakshminarayana Subrahmanya K. Hegde Sharma', L('Name too long: at most 60 characters (61 typed)', 'ಹೆಸರು ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 60 ಅಕ್ಷರಗಳು (61 ಟೈಪ್ ಮಾಡಲಾಗಿದೆ)'), 'TC-304')) + `<div class="card flat small" style="padding:10px 12px"${P.tcAttr('TC-335')}><b>𝐑𝐚𝐯𝐢𝐤𝐮𝐦𝐚𝐫 …</b> ${L('(fancy font, 37 letters) is refused as too long: each fancy letter counts as 2 (open question 32)', '(ಅಲಂಕಾರಿಕ ಅಕ್ಷರ, 37 ಅಕ್ಷರಗಳು) ತುಂಬಾ ಉದ್ದ ಎಂದು ತಿರಸ್ಕೃತ: ಪ್ರತಿ ಅಲಂಕಾರಿಕ ಅಕ್ಷರ 2 ಎಂದು ಎಣಿಕೆ')}</div>`);
      if (s === 'edge-names') {
        const rows = [['TC-323', 'Sri Venkataramana Lakshminarayana Subrahmanya K. Hegde', L('exactly 60: accepted', 'ನಿಖರವಾಗಿ 60: ಸ್ವೀಕೃತ')], ['TC-326', '  Vinay Bhat  ', L('saved as “Vinay Bhat”', '“Vinay Bhat” ಎಂದು ಉಳಿಸಲಾಗಿದೆ')], ['TC-327', '<b>Raju</b> 🍛', L('shown as plain text', 'ಸರಳ ಪಠ್ಯವಾಗಿ ತೋರಿಸಲಾಗಿದೆ')], ['TC-330', '12345', L('accepted as typed (to confirm)', 'ಟೈಪ್ ಮಾಡಿದಂತೆ ಸ್ವೀಕೃತ (ದೃಢೀಕರಿಸಬೇಕು)')], ['TC-332', 'null', L('shown as “null”, not an empty name', '“null” ಎಂದು ತೋರಿಸಲಾಗಿದೆ')], ['TC-333', '​ (zero-width space)', L('treated as no name, so refused: “Enter your name”', 'ಹೆಸರಿಲ್ಲ ಎಂದು ಪರಿಗಣನೆ, ಆದ್ದರಿಂದ ತಿರಸ್ಕೃತ: “ನಿಮ್ಮ ಹೆಸರು ನಮೂದಿಸಿ”')], [['TC-334', 'TC-287'], "Robert'); DROP TABLE customers;--", L('plain text; nothing else changes', 'ಸರಳ ಪಠ್ಯ; ಬೇರೇನೂ ಬದಲಾಗುವುದಿಲ್ಲ')]];
        return card(ctx, intro + form(field('  Vinay Bhat  ')) + `<div class="stack" style="--g:8px"><div class="eyebrow">${L('How unusual names are saved', 'ಅಸಾಮಾನ್ಯ ಹೆಸರುಗಳನ್ನು ಹೇಗೆ ಉಳಿಸಲಾಗುತ್ತದೆ')}</div>${rows.map(([tc, v, out]) => `<div class="card flat" style="padding:10px 12px"${P.tcAttr(tc)}><code class="small">${esc(v)}</code><div class="small" style="color:var(--success);font-weight:650">${ic('check', 'i-14')} ${esc(out)}</div></div>`).join('')}</div>`);
      }
      return card(ctx, intro + `<div${P.tcAttr('TC-299')}>${form(field(P.who.cname || ''))}</div>`);
    },
    mount(root, ctx) {
      const f = root.querySelector('[data-name-form]'); if (!f) return;
      const inp = f.querySelector('input[name=name]');
      // Spaces and invisible characters alone are not a name (TC-333).
      const setV = () => inp.setCustomValidity(inp.value && !inp.value.replace(/[\s\u200b-\u200d\ufeff]/g, '') ? L('Enter your name', 'ನಿಮ್ಮ ಹೆಸರು ನಮೂದಿಸಿ') : '');
      inp.addEventListener('input', setV); setV();
      P.validate(f, (v) => {
        P.who.cname = v.name.trim().replace(/\s+/g, ' '); P.saveWho();
        const keep = { device: ctx.q.device, lang: ctx.q.lang };
        // Location already given while browsing: done. Otherwise ask for it next.
        if (!P.locNeeded()) { P.closed = {}; P.signIn('customer', 'fresh'); P.go(afterSignIn(), keep); } else P.go('customer/location', keep);
      });
    },
  });

  /* ---------- location ----------
     The customer app asks for location when it first opens (before sign-in), as a phone pop-up over the
     landing page. Allowed: kitchens near the phone. Refused: type an area or PIN, drop a pin, or skip;
     the address itself is optional until checkout. The same pieces serve the full-page step below. */
  P.locDialog = () => `<div class="perm-scrim"><div class="perm" role="dialog" aria-modal="true" aria-labelledby="perm-h">
    <span class="pic">${ic('map-pin')}</span><h2 id="perm-h">${esc(L('Allow Honnavar Food to use this phone’s location?', 'ಈ ಫೋನ್‌ನ ಸ್ಥಳ ಬಳಸಲು ಹೊನ್ನಾವರ ಫುಡ್‌ಗೆ ಅನುಮತಿಸುವಿರಾ?'))}</h2>
    <p>${esc(L('Used only to show kitchens that deliver to you.', 'ನಿಮಗೆ ತಲುಪಿಸುವ ಅಡುಗೆಮನೆಗಳನ್ನು ತೋರಿಸಲು ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ.'))}</p>
    <div class="opts"><button type="button" data-perm="always">${esc(L('While using the app', 'ಆ್ಯಪ್ ಬಳಸುವಾಗ'))}</button><button type="button" data-perm="once">${esc(L('Only this time', 'ಈ ಬಾರಿ ಮಾತ್ರ'))}</button><button type="button" class="deny" data-perm="deny">${esc(L('Don’t allow', 'ಅನುಮತಿಸಬೇಡಿ'))}</button></div></div></div>`;
  P.locManual = (o = {}) => `${o.sheet ? `<h2 class="modal-h">${esc(L('Where should we deliver?', 'ಎಲ್ಲಿಗೆ ತಲುಪಿಸಬೇಕು?'))}</h2>` : ''}
    ${P.banner('info', `<b>${esc(L('Location is off', 'ಸ್ಥಳ ಅನುಮತಿ ಇಲ್ಲ'))}</b><br>${esc(L('No problem. Tell us your area, or drop a pin, and we show kitchens that deliver there.', 'ಪರವಾಗಿಲ್ಲ. ನಿಮ್ಮ ಪ್ರದೇಶ ತಿಳಿಸಿ ಅಥವಾ ಪಿನ್ ಇಡಿ; ಅಲ್ಲಿಗೆ ತಲುಪಿಸುವ ಅಡುಗೆಮನೆಗಳನ್ನು ತೋರಿಸುತ್ತೇವೆ.'))}`, { icon: 'locate-off' })}
    <form data-validate="manual" data-area-form class="stack" style="--g:12px">${P.errSummary()}
      ${P.field({ name: 'area', label: L('Area or PIN code', 'ಪ್ರದೇಶ ಅಥವಾ ಪಿನ್ ಕೋಡ್'), required: true, icon: 'search', maxlength: 80, value: o.value || '', placeholder: L('For example: Koramangala or 560034', 'ಉದಾಹರಣೆಗೆ: ಕೋರಮಂಗಲ ಅಥವಾ 560034'), error: o.invalid ? L('Enter your area or PIN code', 'ನಿಮ್ಮ ಪ್ರದೇಶ ಅಥವಾ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ') : '', msgs: { required: ['Enter your area or PIN code', 'ನಿಮ್ಮ ಪ್ರದೇಶ ಅಥವಾ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ'] } })}
      ${P.btn(L('Show kitchens here', 'ಇಲ್ಲಿನ ಅಡುಗೆಮನೆಗಳನ್ನು ತೋರಿಸಿ'), { type: 'submit', block: true, lg: true })}</form>
    ${o.sheet ? '' : `<div class="eyebrow">${esc(L('Or drop a pin', 'ಅಥವಾ ಪಿನ್ ಇಡಿ'))}</div>${P.ui.map([{ x: 50, y: 48 }], { h: 140, label: L('Drag the map to place the pin', 'ಪಿನ್ ಇಡಲು ನಕ್ಷೆ ಸರಿಸಿ') })}`}
    ${P.btn(o.sheet ? L('Drop a pin on the map instead', 'ಬದಲಿಗೆ ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇಡಿ') : L('Use this pin', 'ಈ ಪಿನ್ ಬಳಸಿ'), { kind: 'sea', icon: 'map-pin', block: true, attrs: 'data-loc="pin"' })}
    <button type="button" class="btn btn-ghost btn-block" data-loc="">${esc(L('Skip for now: add it at checkout', 'ಈಗ ಬಿಟ್ಟುಬಿಡಿ: ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಸೇರಿಸಿ'))}</button>`;
  // A place typed or pinned by hand is confirmed: is it where the customer is now, or only where to deliver?
  const placeName = (pl) => (pl === 'pin' ? L('Pin near Koramangala 4th Block', 'ಕೋರಮಂಗಲ 4ನೇ ಬ್ಲಾಕ್ ಹತ್ತಿರದ ಪಿನ್') : pl);
  P.locConfirm = (pl) => `<div class="stack" style="--g:12px"><h2 class="modal-h">${esc(L('Is this your current location?', 'ಇದು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳವೇ?'))}</h2>
    ${P.ui.map([{ x: 50, y: 48 }], { h: 130, label: placeName(pl) })}
    <p class="muted"><b>${esc(placeName(pl))}</b><br>${esc(L('We show kitchens that deliver here. You add the full address with a landmark at checkout.', 'ಇಲ್ಲಿಗೆ ತಲುಪಿಸುವ ಅಡುಗೆಮನೆಗಳನ್ನು ತೋರಿಸುತ್ತೇವೆ. ಹೆಗ್ಗುರುತಿನೊಂದಿಗೆ ಪೂರ್ಣ ವಿಳಾಸವನ್ನು ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಸೇರಿಸುತ್ತೀರಿ.'))}</p>
    ${P.btn(L('Yes, I am here now', 'ಹೌದು, ನಾನು ಈಗ ಇಲ್ಲೇ ಇದ್ದೇನೆ'), { block: true, lg: true, icon: 'locate-fixed', attrs: 'data-confirm="current"' })}
    ${P.btn(L('No, but deliver here', 'ಇಲ್ಲ, ಆದರೆ ಇಲ್ಲಿಗೆ ತಲುಪಿಸಿ'), { kind: 'secondary', block: true, icon: 'map-pin', attrs: 'data-confirm="other"' })}
    ${P.btn(L('Change the place', 'ಸ್ಥಳ ಬದಲಿಸಿ'), { kind: 'ghost', block: true, attrs: 'data-confirm="edit"' })}</div>`;
  // Delivery zones (operator console ZON-001 to ZON-004) cover the PIN codes of the dataset's addresses.
  // PIN codes from the test cases that are outside every zone: 560100 Electronic City (TC-020, TC-202,
  // TC-636), 560078 JP Nagar (TC-486), 560037 Marathahalli (TC-487). Any other PIN code is outside too.
  const PIN_IN = new Set(['560030', '560034', '560038', '560047', '560068', '560071', '560076', '560095', '560102', '560103']);
  const OUT_AREA = { 560100: 'Electronic City', 560078: 'JP Nagar', 560037: 'Marathahalli' };
  P.placeCheck = (txt) => {
    const t = String(txt || '').toLowerCase(), pin = (t.match(/\b\d{6}\b/) || [])[0];
    if (pin) return PIN_IN.has(pin) ? { ok: true } : { ok: false, pin, area: OUT_AREA[pin] || '' };
    for (const [p, a] of Object.entries(OUT_AREA)) if (t.includes(a.toLowerCase())) return { ok: false, pin: p, area: a };
    return { ok: true };
  };
  P.locOutside = (pl) => {
    const c = P.placeCheck(pl), where = c.area ? `${c.area} (${c.pin})` : c.pin || pl;
    return `<div class="stack" style="--g:12px"${P.tcAttr('TC-020')}><span class="loc-out-ic">${ic('map-pin-off')}</span>
      <h2 class="modal-h">${esc(L(`We don’t deliver to ${where} yet`, `${where} ಗೆ ಇನ್ನೂ ಡೆಲಿವರಿ ಇಲ್ಲ`))}</h2>
      <p class="muted">${esc(L('No kitchen delivers to this area, so orders can’t be placed here. We deliver in Koramangala, HSR Layout, Indiranagar and BTM Layout.', 'ಈ ಪ್ರದೇಶಕ್ಕೆ ಯಾವ ಅಡುಗೆಮನೆಯೂ ತಲುಪಿಸುವುದಿಲ್ಲ, ಆದ್ದರಿಂದ ಇಲ್ಲಿ ಆರ್ಡರ್ ಮಾಡಲಾಗದು. ಕೋರಮಂಗಲ, ಎಚ್‌ಎಸ್‌ಆರ್ ಲೇಔಟ್, ಇಂದಿರಾನಗರ ಮತ್ತು ಬಿಟಿಎಂ ಲೇಔಟ್‌ನಲ್ಲಿ ತಲುಪಿಸುತ್ತೇವೆ.'))}</p>
      ${P.btn(L('Enter another area or PIN', 'ಬೇರೆ ಪ್ರದೇಶ ಅಥವಾ ಪಿನ್ ನಮೂದಿಸಿ'), { block: true, lg: true, icon: 'search', attrs: 'data-out="edit"' })}
      ${P.btn(L('Look around anyway', 'ಹಾಗೆಯೇ ನೋಡಿ'), { kind: 'secondary', block: true, attrs: 'data-out="browse"' })}</div>`;
  };
  // Deliver-to line on home for a guest or new customer.
  P.placeLine = () => {
    const pl = P.who.cplace;
    if (pl === 'gps') return L('Current location · Koramangala 4th Block', 'ಪ್ರಸ್ತುತ ಸ್ಥಳ · ಕೋರಮಂಗಲ 4ನೇ ಬ್ಲಾಕ್');
    if (!pl) return L('Set your location', 'ನಿಮ್ಮ ಸ್ಥಳ ಹೊಂದಿಸಿ');
    return P.who.cplaceNow ? `${L('Current location', 'ಪ್ರಸ್ತುತ ಸ್ಥಳ')} · ${placeName(pl)}` : placeName(pl);
  };
  // h: { place(pl, perm) allowed or skipped, deny(), manual(pl) typed or pinned, confirm('current'|'other'), edit() }
  P.wireLoc = (root, h) => {
    root.querySelectorAll('[data-perm]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.perm === 'deny') { P.who.locPerm = 'denied'; P.saveWho(); h.deny(); } else h.place('gps', b.dataset.perm);
    }));
    root.querySelectorAll('[data-loc]').forEach((b) => b.addEventListener('click', () => (b.dataset.loc === 'pin' ? h.manual('pin') : h.place('', 'skip'))));
    root.querySelectorAll('[data-confirm]').forEach((b) => b.addEventListener('click', () => (b.dataset.confirm === 'edit' ? h.edit() : h.confirm(b.dataset.confirm))));
    root.querySelectorAll('[data-out]').forEach((b) => b.addEventListener('click', () => (b.dataset.out === 'edit' ? h.edit() : h.browse())));
    const f = root.querySelector('[data-area-form]');
    if (f) {
      // Digits only must be a 6-digit PIN code.
      const inp = f.querySelector('input[name=area]');
      const setV = () => inp.setCustomValidity(/^\s*\d+\s*$/.test(inp.value) && !/^\s*\d{6}\s*$/.test(inp.value) ? L('Enter a 6-digit PIN code', '6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ') : '');
      inp.addEventListener('input', setV); setV();
      P.validate(f, (v) => { const pl = v.area.trim(); if (P.placeCheck(pl).ok) h.manual(pl); else h.outside(pl); });
    }
  };
  // Remembered on this phone. locNow: answered since the last sign-in or sign-out.
  P.setPlace = (place, o = {}) => {
    Object.assign(P.who, { cplace: place, cplaceNow: place === 'gps' || !!o.now, cplaceOut: !!o.out, locAsked: true, locNow: true });
    if (o.perm) P.who.locPerm = o.perm;
    P.saveWho();
  };
  // Asked again at sign-in unless the phone allows location "while using the app", or the customer
  // answered just now while browsing. A skipped location is always asked again.
  P.locNeeded = () => !P.who.cplace || (!P.who.locNow && P.who.locPerm !== 'always');

  // Full-page step after sign-in (new customer, or a returning one whose location must be asked again),
  // and the place to change the deliver-to area from home.
  P.screen({
    id: 'customer/location', app: 'customer', order: 3.5, flow: 'F-C01', features: ['F-C01', 'F-C02'], title: ['Your location', 'ನಿಮ್ಮ ಸ್ಥಳ'], roles: ['Not signed in', 'New customer'], next: ['customer/home'],
    states: [
      { id: 'ask', label: 'Location pop-up', kind: 'normal', tcs: [] },
      { id: 'denied', label: 'Refused: enter it yourself', kind: 'edge', tcs: ['TC-021'] },
      { id: 'invalid', label: 'Area left empty', kind: 'validation', tcs: [] },
      { id: 'confirm', label: 'Is this your current location?', kind: 'data', tcs: [] },
      { id: 'outside', label: 'PIN outside the delivery areas', kind: 'edge', tcs: ['TC-020'] },
    ],
    render(ctx) {
      const s = ctx.state;
      const bg = () => `<div class="perm-bg">${P.shell(ctx, { noTabs: true, body: `<div class="p stack" style="--g:16px;max-width:520px;margin:0 auto">${P.ui.loading('list', 3)}</div>` })}</div>`;
      if (s === 'ask') return bg() + P.locDialog();
      if (s === 'confirm') return bg() + P.ui.sheet(P.locConfirm(ctx.q.place || 'Koramangala 5th Block'));
      if (s === 'outside') return bg() + P.ui.sheet(P.locOutside(ctx.q.place || '560100'));
      const inv = s === 'invalid';
      const body = `<div class="p stack" style="--g:16px;max-width:520px;margin:0 auto"${P.tcAttr(inv ? null : 'TC-021')}>${P.locManual({ invalid: inv, value: ctx.q.place })}</div>`;
      return P.shell(ctx, { title: L('Where should we deliver?', 'ಎಲ್ಲಿಗೆ ತಲುಪಿಸಬೇಕು?'), back: ctx.href('customer/home'), body, noTabs: true });
    },
    mount(root, ctx) {
      const keep = { device: ctx.q.device, lang: ctx.q.lang };
      const done = (place, o) => {
        P.setPlace(place, o); P.closed = {};
        if (P.who.pending.customer) P.signIn('customer', P.who.pending.customer); else P.booting.customer = true;
        P.go(afterSignIn(), keep);
      };
      P.wireLoc(root, {
        place: (pl, perm) => done(pl, { perm }),
        deny: () => P.go('customer/location', { ...keep, state: 'denied' }),
        manual: (pl) => P.go('customer/location', { ...keep, state: 'confirm', place: pl }),
        confirm: (k) => done(ctx.q.place || 'Koramangala 5th Block', { now: k === 'current' }),
        edit: () => P.go('customer/location', { ...keep, state: 'denied', place: ctx.q.place === 'pin' ? '' : ctx.q.place }),
        outside: (pl) => P.go('customer/location', { ...keep, state: 'outside', place: pl }),
        browse: () => done(ctx.q.place || '560100', { out: true }),
      });
    },
  });

  /* ---------- signed in / sessions (customer) ---------- */
  P.screen({
    id: 'customer/session', app: 'customer', order: 4, flow: 'F-C01', features: ['F-C01', 'F-X07'], title: ['Sessions and shared numbers', 'ಸೆಷನ್ ಮತ್ತು ಹಂಚಿದ ಸಂಖ್ಯೆಗಳು'], roles: ['Customer'],
    states: [
      { id: 'welcome-back', label: 'Signed in on a new phone', kind: 'success', tcs: ['TC-001', 'TC-012', 'TC-300'] },
      { id: 'logged-out', label: 'After logout (Back pressed)', kind: 'denied', tcs: ['TC-315'] },
      { id: 'expired', label: 'Session ended after 30 days', kind: 'denied', tcs: ['TC-316', 'TC-286'] },
      { id: 'other-phone', label: 'Logged out on one phone', kind: 'edge', tcs: ['TC-349', 'TC-289'] },
      { id: 'shared', label: 'Number shared with another role', kind: 'edge', tcs: ['TC-013', 'TC-324', 'TC-328', 'TC-685'] },
      { id: 'recycled', label: 'Recycled or changed number', kind: 'edge', tcs: ['TC-325', 'TC-331'] },
    ],
    render(ctx) {
      const s = ctx.state;
      const wrap = (inner) => P.shell(ctx, { body: `<div class="p" style="max-width:520px;margin:0 auto">${inner}</div>`, noTabs: s !== 'welcome-back' && s !== 'shared' && s !== 'other-phone', tab: 'account' });
      if (s === 'welcome-back') return wrap(P.ui.success({ title: L('Welcome back, Ganapati', 'ಮತ್ತೆ ಸ್ವಾಗತ, ಗಣಪತಿ'), body: L('Your 3 past orders and 2 saved addresses are here. You stay signed in on this phone.', 'ನಿಮ್ಮ 3 ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು ಮತ್ತು 2 ಉಳಿಸಿದ ವಿಳಾಸಗಳು ಇಲ್ಲಿವೆ. ಈ ಫೋನ್‌ನಲ್ಲಿ ಸೈನ್ ಇನ್ ಆಗಿರುತ್ತೀರಿ.'), tc: ['TC-001', 'TC-012', 'TC-300'], action: P.btn(L('Go to home', 'ಮುಖಪುಟಕ್ಕೆ ಹೋಗಿ'), { href: ctx.href('customer/home'), lg: true }) }));
      if (s === 'logged-out') return wrap(P.ui.denied({ title: L('You are signed out', 'ನೀವು ಸೈನ್ ಔಟ್ ಆಗಿದ್ದೀರಿ'), body: L('Sign in again to see your orders and addresses. Going Back does not show your account.', 'ನಿಮ್ಮ ಆರ್ಡರ್ ಮತ್ತು ವಿಳಾಸ ನೋಡಲು ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ. ಹಿಂದೆ ಹೋದರೂ ಖಾತೆ ತೋರಿಸುವುದಿಲ್ಲ.'), tc: 'TC-315', action: P.btn(L('Sign in', 'ಸೈನ್ ಇನ್'), { href: ctx.href('customer/login'), lg: true }) }));
      if (s === 'expired') return wrap(P.ui.denied({ title: L('Please sign in again', 'ದಯವಿಟ್ಟು ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ'), body: L('You have not used the app for 30 days, so we signed you out to keep your account safe.', '30 ದಿನ ಆ್ಯಪ್ ಬಳಸದ ಕಾರಣ ನಿಮ್ಮ ಖಾತೆಯ ಸುರಕ್ಷತೆಗಾಗಿ ಸೈನ್ ಔಟ್ ಮಾಡಲಾಗಿದೆ.'), tc: ['TC-316', 'TC-286'], action: P.btn(L('Sign in', 'ಸೈನ್ ಇನ್'), { href: ctx.href('customer/login'), lg: true }) }));
      if (s === 'other-phone') return wrap(`<div class="stack pt" style="--g:14px">${P.banner('ok', L('Signed out on this phone.', 'ಈ ಫೋನ್‌ನಲ್ಲಿ ಸೈನ್ ಔಟ್ ಆಗಿದೆ.'))}<div class="card pad"${P.tcAttr(['TC-349', 'TC-289'])}><b>${L('Your other phone stays signed in', 'ನಿಮ್ಮ ಇನ್ನೊಂದು ಫೋನ್ ಸೈನ್ ಇನ್ ಆಗಿಯೇ ಇರುತ್ತದೆ')}</b><p class="small muted mt-1">${L('Logging out signs out only this phone. “Sign out everywhere” is proposed for Account settings (open question 34).', 'ಲಾಗ್ ಔಟ್ ಈ ಫೋನ್‌ನಿಂದ ಮಾತ್ರ. “ಎಲ್ಲೆಡೆ ಸೈನ್ ಔಟ್” ಖಾತೆ ಸೆಟ್ಟಿಂಗ್‌ಗಳಿಗೆ ಪ್ರಸ್ತಾವಿತ.')}</p><div class="mt-3">${P.btn(L('Sign out everywhere', 'ಎಲ್ಲೆಡೆ ಸೈನ್ ಔಟ್'), { kind: 'secondary', icon: 'log-out' })}</div></div></div>`);
      if (s === 'shared') return wrap(`<div class="stack pt" style="--g:12px"><div class="card pad"${P.tcAttr(['TC-013', 'TC-324', 'TC-685'])}><div class="row">${ic('store')}<b>${L('9000000399 is also a restaurant login', '9000000399 ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಕೂಡ ಆಗಿದೆ')}</b></div><p class="small muted mt-1">${L('This app opens only the customer account. Restaurant screens are not reachable from here; they need the Restaurant app’s own sign-in.', 'ಈ ಆ್ಯಪ್ ಗ್ರಾಹಕ ಖಾತೆಯನ್ನು ಮಾತ್ರ ತೆರೆಯುತ್ತದೆ. ರೆಸ್ಟೋರೆಂಟ್ ಪರದೆಗಳು ಇಲ್ಲಿಂದ ಸಿಗುವುದಿಲ್ಲ.')}</p></div><div class="card pad"${P.tcAttr('TC-328')}><div class="row">${ic('bike')}<b>${L('A rider’s number ordering food', 'ರೈಡರ್ ಸಂಖ್ಯೆಯಿಂದ ಊಟ ಆರ್ಡರ್')}</b></div><p class="small muted mt-1">${L('Accepted as a separate customer account; rider jobs never appear here.', 'ಪ್ರತ್ಯೇಕ ಗ್ರಾಹಕ ಖಾತೆಯಾಗಿ ಸ್ವೀಕೃತ; ರೈಡರ್ ಕೆಲಸಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುವುದಿಲ್ಲ.')}</p></div></div>`);
      return wrap(`<div class="stack pt" style="--g:12px"><div class="card pad"${P.tcAttr('TC-325')}><div class="row">${ic('smartphone')}<b>${L('Recycled number', 'ಮರುಬಳಕೆಯ ಸಂಖ್ಯೆ')}</b></div><p class="small muted mt-1">${L('A new person with a former customer’s number must not see the old orders or addresses (to confirm: treat long-unused accounts as closed).', 'ಹಳೆಯ ಗ್ರಾಹಕರ ಸಂಖ್ಯೆ ಪಡೆದ ಹೊಸ ವ್ಯಕ್ತಿ ಹಳೆಯ ಆರ್ಡರ್ ಅಥವಾ ವಿಳಾಸ ನೋಡಬಾರದು (ದೃಢೀಕರಿಸಬೇಕು).')}</p></div><div class="card pad"${P.tcAttr('TC-331')}><div class="row">${ic('repeat')}<b>${L('Moving to a new number', 'ಹೊಸ ಸಂಖ್ಯೆಗೆ ಬದಲಾವಣೆ')}</b></div><p class="small muted mt-1">${L('The app cannot move an account to a new number. Call support; the operator checks both numbers (to confirm).', 'ಆ್ಯಪ್ ಖಾತೆಯನ್ನು ಹೊಸ ಸಂಖ್ಯೆಗೆ ಸರಿಸಲಾಗದು. ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ (ದೃಢೀಕರಿಸಬೇಕು).')}</p><div class="mt-3">${P.btn(L('Call support', 'ಸಹಾಯವಾಣಿಗೆ ಕರೆ'), { kind: 'sea', icon: 'phone' })}</div></div></div>`);
    },
  });

  /* ---------- other apps' session checks ---------- */
  function sessionScreen(app, order, states) {
    P.screen({ id: app + '/session', app, order, flow: 'F-C01', features: ['F-C01', 'F-X07'], title: ['Session checks', 'ಸೆಷನ್ ಪರಿಶೀಲನೆ'], roles: [P.apps[app]?.role || app], states, render(ctx) {
      const m = {
        'removed': [L('Your restaurant login was removed', 'ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ತೆಗೆದುಹಾಕಲಾಗಿದೆ'), L('The operator removed this number from Nagvekar’s Restaurant. You have been signed out.', 'ಆಪರೇಟರ್ ಈ ಸಂಖ್ಯೆಯನ್ನು ತೆಗೆದುಹಾಕಿದ್ದಾರೆ. ನೀವು ಸೈನ್ ಔಟ್ ಆಗಿದ್ದೀರಿ.'), 'TC-317'],
        'suspended': [L('Restaurant suspended', 'ರೆಸ್ಟೋರೆಂಟ್ ಅಮಾನತು'), L('Quick Bites is suspended: FSSAI licence renewal pending. You can sign in and see past orders, but cannot take new orders (to confirm).', 'Quick Bites ಅಮಾನತಾಗಿದೆ: FSSAI ಪರವಾನಗಿ ನವೀಕರಣ ಬಾಕಿ. ಸೈನ್ ಇನ್ ಮಾಡಿ ಹಿಂದಿನ ಆರ್ಡರ್ ನೋಡಬಹುದು, ಹೊಸ ಆರ್ಡರ್ ತೆಗೆದುಕೊಳ್ಳಲಾಗದು.'), 'TC-345'],
        'deactivated': [L('Your rider account is not active', 'ನಿಮ್ಮ ರೈಡರ್ ಖಾತೆ ಸಕ್ರಿಯವಾಗಿಲ್ಲ'), L('The operator deactivated your account. You have been signed out. Call the operator.', 'ಆಪರೇಟರ್ ನಿಮ್ಮ ಖಾತೆಯನ್ನು ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿದ್ದಾರೆ. ನೀವು ಸೈನ್ ಔಟ್ ಆಗಿದ್ದೀರಿ.'), 'TC-318'],
        'inactive': [L('Signed in, but you cannot go online', 'ಸೈನ್ ಇನ್ ಆಗಿದೆ, ಆದರೆ ಆನ್‌ಲೈನ್ ಹೋಗಲಾಗದು'), L('Prakash Shet (RDR-003) is inactive. Ask the operator to activate you (to confirm).', 'ಪ್ರಕಾಶ್ ಶೇಟ್ (RDR-003) ನಿಷ್ಕ್ರಿಯ. ಸಕ್ರಿಯಗೊಳಿಸಲು ಆಪರೇಟರ್‌ಗೆ ಕೇಳಿ (ದೃಢೀಕರಿಸಬೇಕು).'), 'TC-344'],
        'welcome': [L('Signed in', 'ಸೈನ್ ಇನ್ ಆಗಿದೆ'), L('This app opens on its home screen and you stay signed in.', 'ಈ ಆ್ಯಪ್ ಮುಖಪುಟದಲ್ಲಿ ತೆರೆಯುತ್ತದೆ ಮತ್ತು ನೀವು ಸೈನ್ ಇನ್ ಆಗಿರುತ್ತೀರಿ.'), 'TC-300'],
      }[ctx.state];
      const ok = ctx.state === 'welcome';
      const inner = ok ? P.ui.success({ title: m[0], body: m[1], tc: m[2], action: P.btn(L('Open', 'ತೆರೆಯಿರಿ'), { href: ctx.href(APPS[app].home), lg: true }) })
        : P.ui.denied({ title: m[0], body: m[1], tc: m[2], action: P.btn(L('Back to sign-in', 'ಸೈನ್ ಇನ್‌ಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href(app + '/login'), kind: 'secondary' }) });
      return P.shell(ctx, { body: `<div class="p" style="max-width:520px;margin:0 auto">${inner}</div>`, noTabs: !ok });
    } });
  }

  ['customer', 'partner', 'rider', 'admin'].forEach((a) => { splashScreen(a); phoneScreen(a, 1); otpScreen(a, 2); });
  sessionScreen('partner', 4, [{ id: 'welcome', label: 'Signed in', kind: 'success', tcs: [] }, { id: 'removed', label: 'Login removed', kind: 'denied', tcs: ['TC-317'] }, { id: 'suspended', label: 'Restaurant suspended', kind: 'denied', tcs: ['TC-345'] }]);
  sessionScreen('rider', 4, [{ id: 'welcome', label: 'Signed in', kind: 'success', tcs: [] }, { id: 'deactivated', label: 'Rider deactivated', kind: 'denied', tcs: ['TC-318'] }, { id: 'inactive', label: 'Inactive rider signs in', kind: 'denied', tcs: ['TC-344'] }]);
  sessionScreen('admin', 4, [{ id: 'welcome', label: 'Signed in', kind: 'success', tcs: [] }]);
})();
