/* ==========================================================================
   Honnavar click-through prototype engine.
   Screens register with P.screen({...}); the viewer renders the current screen
   in a mobile, tablet or web frame (or all three), in one of its states, in
   English or Kannada, and lists the test cases each state demonstrates.
   Route: #/<app>/<screen>?state=<id>&device=<mobile|tablet|web|all>&lang=<en|kn>&<params>
   ========================================================================== */
(function () {
  'use strict';
  const D = window.DATA, MSG = window.MSG, ICONS = window.ICONS;

  const P = (window.P = { screens: [], byId: {}, apps: {}, appOrder: [], nonUi: {}, store: {} });

  /* ---------- helpers ---------------------------------------------------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  P.esc = esc;
  P.icon = function (name, cls) {
    const body = ICONS[name];
    if (!body) console.warn('missing icon', name);
    return `<svg class="lucide ${cls || ''}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body || ''}</svg>`;
  };
  const ic = P.icon;
  P.money = (n) => '₹' + Number(n).toLocaleString('en-IN');
  P.tcAttr = (ids) => (ids && ids.length ? ` data-tc="${[].concat(ids).join(' ')}"` : '');

  /* data lookups */
  P.D = D;
  P.kitchen = (key) => D.kitchens.find((k) => k.key === key);
  P.order = (no) => D.orders.find((o) => o.no === Number(no));
  // The new demo customer (first sign-in, P.PEOPLE in auth.js) is not in the test dataset; orders it places
  // in this browser still need a name and phone on every screen.
  P.customer = (id) => D.customers.find((c) => c.id === id) || (() => {
    const f = P.PEOPLE && P.PEOPLE.customer && P.PEOPLE.customer.fresh;
    return f && f.id === id ? { id: f.id, name: (P.who && P.who.cname) || f.name, phone: f.phone } : undefined;
  })();
  P.address = (id) => D.addresses.find((a) => a.id === id);
  P.rider = (id) => D.riders.find((r) => r.id === id);
  P.dishes = (key) => (P.kitchen(key)?.categories || []).flatMap((c) => c.dishes.map((d) => ({ ...d, category: c.name })));
  P.tc = (id) => D.tcs.find((t) => t.id === id);
  P.tcsFor = (feature) => D.tcs.filter((t) => t.f === feature);

  /* ---------- language ---------------------------------------------------- */
  // L('English', 'ಕನ್ನಡ') picks by the current language. t('ns.key', {vars}) reads the app's own strings.
  let LANG = 'en';
  P.L = (en, kn) => (LANG === 'kn' && kn ? kn : en);
  P.t = function (key, vars) {
    const get = (o) => key.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
    let s = get(MSG[LANG]) ?? get(MSG.en) ?? key;
    if (typeof s !== 'string') return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));
    return s;
  };
  P.nm = (o) => (o && typeof o === 'object' ? (LANG === 'kn' && o.kn ? o.kn : o.en) : o ?? '');

  /* ---------- status + small UI pieces ------------------------------------ */
  const ST = {
    placed: ['bell-ring', 'Placed', 'ಆರ್ಡರ್ ಆಗಿದೆ', 'st-placed'],
    accepted: ['circle-check', 'Accepted', 'ಒಪ್ಪಿಕೊಂಡಿದೆ', 'st-accepted'],
    preparing: ['chef-hat', 'Preparing', 'ತಯಾರಾಗುತ್ತಿದೆ', 'st-preparing'],
    ready: ['package-check', 'Ready', 'ಸಿದ್ಧವಾಗಿದೆ', 'st-ready'],
    picked_up: ['bike', 'Picked up', 'ಪಿಕ್ ಅಪ್ ಆಗಿದೆ', 'st-picked'],
    delivered: ['check-check', 'Delivered', 'ತಲುಪಿಸಲಾಗಿದೆ', 'st-delivered'],
    rejected: ['circle-x', 'Rejected', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ', 'st-rejected'],
    cancelled: ['ban', 'Cancelled', 'ರದ್ದಾಗಿದೆ', 'st-cancelled'],
    could_not_deliver: ['circle-alert', 'Could not deliver', 'ತಲುಪಿಸಲಾಗಲಿಲ್ಲ', 'st-rejected'],
    payment_pending: ['hourglass', 'Payment pending', 'ಪಾವತಿ ಬಾಕಿ', 'st-placed'],
  };
  P.statusLabel = (s) => (ST[s] ? P.L(ST[s][1], ST[s][2]) : s);
  P.status = (s, tc) => {
    const d = ST[s] || ['circle', s, s, ''];
    return `<span class="status ${d[3]}"${P.tcAttr(tc)}>${ic(d[0])}${esc(P.L(d[1], d[2]))}</span>`;
  };
  P.vmark = (veg, lg) => `<span class="vmark ${veg ? 'veg' : 'nonveg'} ${lg ? 'lg' : ''}" role="img" aria-label="${veg ? P.L('Veg', 'ಸಸ್ಯಾಹಾರ') : P.L('Non-veg', 'ಮಾಂಸಾಹಾರ')}"></span>`;
  P.btn = (label, o = {}) => {
    const cls = `btn ${o.kind ? 'btn-' + o.kind : 'btn-primary'} ${o.block ? 'btn-block' : ''} ${o.lg ? 'btn-lg' : ''} ${o.cls || ''}`;
    const inner = `${o.icon ? ic(o.icon) : ''}<span>${esc(label)}</span>${o.iconEnd ? ic(o.iconEnd) : ''}`;
    const attrs = `${P.tcAttr(o.tc)}${o.disabled ? ' disabled aria-disabled="true"' : ''}${o.attrs ? ' ' + o.attrs : ''}`;
    if (o.href) return `<a class="${cls}" href="${o.href}"${attrs}>${inner}</a>`;
    return `<button type="${o.type || 'button'}" class="${cls}"${attrs}>${inner}</button>`;
  };
  P.banner = (kind, html, o = {}) => {
    const icn = o.icon || { info: 'info', warn: 'triangle-alert', err: 'circle-alert', ok: 'circle-check', off: 'moon' }[kind];
    return `<div class="banner ${kind}" role="${kind === 'err' ? 'alert' : 'status'}"${P.tcAttr(o.tc)}>${ic(icn)}<div>${html}</div></div>`;
  };
  P.tag = (text, kind, icon, tc) => `<span class="tag ${kind || ''}"${P.tcAttr(tc)}>${icon ? ic(icon) : ''}${esc(text)}</span>`;

  /* ---------- standard states ---------------------------------------------- */
  P.ui = {
    loading(kind = 'list', n = 4) {
      const one = {
        list: '<div class="row" style="--g:12px"><div class="skel" style="width:72px;height:72px;border-radius:10px"></div><div class="grow stack" style="--g:8px"><div class="skel h"></div><div class="skel line" style="width:80%"></div><div class="skel line" style="width:40%"></div></div></div>',
        cards: '<div class="stack" style="--g:8px"><div class="skel img"></div><div class="skel h"></div><div class="skel line" style="width:60%"></div></div>',
        table: '<div class="row" style="--g:14px"><div class="skel line" style="width:12%"></div><div class="skel line grow"></div><div class="skel line" style="width:18%"></div><div class="skel line" style="width:10%"></div></div>',
        detail: '<div class="stack" style="--g:10px"><div class="skel h" style="width:70%"></div><div class="skel line"></div><div class="skel line" style="width:85%"></div><div class="skel card"></div></div>',
      }[kind];
      return `<div class="stack p" style="--g:18px" aria-busy="true" data-state-kind="loading"><span class="sr-only">${P.L('Loading', 'ಲೋಡ್ ಆಗುತ್ತಿದೆ')}</span>${Array(n).fill(one).join('')}</div>`;
    },
    empty({ icon = 'inbox', title, body = '', action = '', tc } = {}) {
      return `<div class="state-box" data-state-kind="empty"${P.tcAttr(tc)}><div class="ill">${ic(icon)}</div><h2>${esc(title)}</h2>${body ? `<p>${body}</p>` : ''}${action}</div>`;
    },
    error({ title, body = '', action, tc, icon = 'wifi-off' } = {}) {
      title = title || P.L('Could not load', 'ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ');
      body = body || P.L('Check your internet and try again. Nothing you entered is lost.', 'ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ನೀವು ನಮೂದಿಸಿದ್ದು ಕಳೆದುಹೋಗಿಲ್ಲ.');
      action = action ?? P.btn(P.L('Try again', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ'), { kind: 'secondary', icon: 'rotate-cw', attrs: 'data-retry' });
      return `<div class="state-box err" role="alert" data-state-kind="error"${P.tcAttr(tc)}><div class="ill">${ic(icon)}</div><h2>${esc(title)}</h2><p>${body}</p>${action}</div>`;
    },
    success({ icon = 'circle-check', title, body = '', action = '', tc } = {}) {
      return `<div class="state-box ok" role="status" data-state-kind="success"${P.tcAttr(tc)}><div class="ill">${ic(icon)}</div><h2>${esc(title)}</h2>${body ? `<p>${body}</p>` : ''}${action}</div>`;
    },
    denied({ title, body = '', action = '', tc } = {}) {
      return `<div class="state-box err" role="alert" data-state-kind="denied"${P.tcAttr(tc)}><div class="ill">${ic('shield-x')}</div><h2>${esc(title || P.L('No access', 'ಪ್ರವೇಶವಿಲ್ಲ'))}</h2>${body ? `<p>${body}</p>` : ''}${action}</div>`;
    },
    offline: () => `<div class="offline-bar" role="status">${ic('wifi-off')}${P.L('You are offline. Showing saved data.', 'ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ. ಉಳಿಸಿದ ಮಾಹಿತಿ ತೋರಿಸಲಾಗುತ್ತಿದೆ.')}</div>`,
    toast: (text, o = {}) => `<div class="toast ${o.err ? 'err' : ''}" role="status"${P.tcAttr(o.tc)}>${ic(o.err ? 'circle-alert' : 'circle-check')}<span>${esc(text)}</span></div>`,
    // Bottom pop-up for short-lived messages (order status, welcome): floats over the screen so the
    // content under it does not move; the X closes it for this visit. Pass it as the shell's overlay.
    popup: (inner, o = {}) => (o.id && P.closed[o.id] ? '' : `<div class="popup-b" role="status"${o.id ? ` data-popup="${esc(o.id)}"` : ''}${P.tcAttr(o.tc)}><div class="popup-in">${inner}</div><button type="button" class="icon-btn popup-x" data-popup-close aria-label="${P.L('Close', 'ಮುಚ್ಚಿ')}">${ic('x')}</button></div>`),
    sheet: (inner, o = {}) => `<div class="sheet-scrim"${P.tcAttr(o.tc)}><div class="sheet" role="dialog" aria-modal="true">${inner}</div></div>`,
    map: (pins = [], o = {}) => `<div class="mapbox" style="min-height:${o.h || 200}px"${P.tcAttr(o.tc)}><div class="road" style="left:0;right:0;top:46%;height:12px"></div><div class="road" style="top:0;bottom:0;left:38%;width:10px"></div><div class="road" style="top:0;bottom:0;left:72%;width:7px;transform:skewX(-12deg)"></div>${pins.map((p) => `<span class="pin ${p.sea ? 'sea' : ''}" style="left:${p.x}%;top:${p.y}%" title="${esc(p.label || '')}">${ic(p.icon || 'map-pin')}</span>`).join('')}<span class="maplabel">${esc(o.label || P.L('Map (prototype)', 'ನಕ್ಷೆ (ಮಾದರಿ)'))}</span></div>`,
  };

  /* ---------- forms + validation -------------------------------------------- */
  // P.field({name, label, type, required, value, placeholder, hint, pattern, minlength, maxlength, min, max,
  //          prefix, options:[[value,label]], rows, msgs:{required, pattern, minlength, maxlength, min, max, type}, tc, attrs})
  P.field = function (f) {
    const id = 'f-' + f.name;
    const req = f.required ? `<span class="req" aria-hidden="true">*</span><span class="sr-only">${P.L('required', 'ಕಡ್ಡಾಯ')}</span>` : `<span class="opt">${P.L('(optional)', '(ಐಚ್ಛಿಕ)')}</span>`;
    const a = [
      `id="${id}"`, `name="${f.name}"`, f.required ? 'required' : '', f.pattern ? `pattern="${esc(f.pattern)}"` : '',
      f.minlength ? `minlength="${f.minlength}"` : '', f.maxlength ? `maxlength="${f.maxlength}"` : '',
      f.min != null ? `min="${f.min}"` : '', f.max != null ? `max="${f.max}"` : '', f.step ? `step="${f.step}"` : '',
      f.placeholder ? `placeholder="${esc(f.placeholder)}"` : '', f.inputmode ? `inputmode="${f.inputmode}"` : '',
      f.autocomplete ? `autocomplete="${f.autocomplete}"` : '', `aria-describedby="${id}-err ${f.hint ? id + '-hint' : ''}"`,
      f.msgs ? `data-msgs="${esc(JSON.stringify(f.msgs))}"` : '', f.attrs || '',
    ].filter(Boolean).join(' ');
    let ctl;
    if (f.type === 'select') ctl = `<select class="ctl" ${a}>${f.placeholder ? `<option value="">${esc(f.placeholder)}</option>` : ''}${(f.options || []).map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(f.value) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    else if (f.type === 'textarea') ctl = `<textarea class="ctl" rows="${f.rows || 3}" ${a}>${esc(f.value || '')}</textarea>`;
    else if (f.prefix || f.icon) ctl = `<div class="input">${f.icon ? ic(f.icon) : ''}${f.prefix ? `<span class="pre">${esc(f.prefix)}</span>` : ''}<input type="${f.type || 'text'}" value="${esc(f.value ?? '')}" ${a}></div>`;
    else ctl = `<input class="ctl" type="${f.type || 'text'}" value="${esc(f.value ?? '')}" ${a}>`;
    const err = f.error ? ' invalid' : '';
    return `<div class="field${err}"${P.tcAttr(f.tc)}><label for="${id}">${esc(f.label)} ${req}</label>${f.hint ? `<span class="hint" id="${id}-hint">${esc(f.hint)}</span>` : ''}${ctl}<span class="err-msg" id="${id}-err" role="alert">${ic('circle-alert')}<span>${esc(f.error || '')}</span></span></div>`;
  };
  P.errSummary = (tc) => `<div class="banner err err-summary" role="alert"${P.tcAttr(tc)}>${ic('circle-alert')}<div><b>${P.L('Please fix the highlighted fields', 'ಗುರುತಿಸಿದ ಕ್ಷೇತ್ರಗಳನ್ನು ಸರಿಪಡಿಸಿ')}</b><div class="small" data-err-list></div></div></div>`;
  const DEFAULT_MSGS = {
    required: () => P.L('This field is required', 'ಈ ಕ್ಷೇತ್ರ ಕಡ್ಡಾಯ'),
    pattern: () => P.L('Enter a valid value', 'ಸರಿಯಾದ ಮೌಲ್ಯ ನಮೂದಿಸಿ'),
    minlength: (el) => P.L(`At least ${el.minLength} characters`, `ಕನಿಷ್ಠ ${el.minLength} ಅಕ್ಷರಗಳು`),
    maxlength: (el) => P.L(`At most ${el.maxLength} characters`, `ಗರಿಷ್ಠ ${el.maxLength} ಅಕ್ಷರಗಳು`),
    min: (el) => P.L(`Must be at least ${el.min}`, `ಕನಿಷ್ಠ ${el.min} ಇರಬೇಕು`),
    max: (el) => P.L(`Must be at most ${el.max}`, `ಗರಿಷ್ಠ ${el.max} ಇರಬೇಕು`),
    type: () => P.L('Enter a valid value', 'ಸರಿಯಾದ ಮೌಲ್ಯ ನಮೂದಿಸಿ'),
  };
  function fieldError(el) {
    const v = el.validity, m = el.dataset.msgs ? JSON.parse(el.dataset.msgs) : {};
    const pick = (k) => m[k] ? P.L(...[].concat(m[k])) : DEFAULT_MSGS[k](el);
    if (v.valueMissing) return pick('required');
    if (v.patternMismatch) return pick('pattern');
    if (v.tooShort) return pick('minlength');
    if (v.tooLong || (el.maxLength > 0 && typeof el.value === 'string' && el.value.length > el.maxLength)) return pick('maxlength');
    if (v.rangeUnderflow) return pick('min');
    if (v.rangeOverflow) return pick('max');
    if (v.typeMismatch || v.badInput || v.stepMismatch) return pick('type');
    if (v.customError) return el.validationMessage;
    return '';
  }
  // Wires a <form data-validate> : live validation after first submit, error summary, onValid callback.
  P.validate = function (form, onValid) {
    form.noValidate = true;
    const check = (el) => {
      const f = el.closest('.field'); if (!f) return true;
      const msg = fieldError(el);
      f.classList.toggle('invalid', !!msg); f.classList.toggle('valid', !msg && el.value !== '');
      const e = f.querySelector('.err-msg span'); if (e) e.textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    };
    form.addEventListener('input', (e) => { if (form.classList.contains('tried') && e.target.name) check(e.target); });
    form.addEventListener('submit', (e) => {
      e.preventDefault(); form.classList.add('tried');
      const els = [...form.elements].filter((el) => el.name && !el.disabled);
      const bad = els.filter((el) => !check(el));
      const sum = form.querySelector('.err-summary');
      if (sum) {
        sum.classList.toggle('show', bad.length > 0);
        const list = sum.querySelector('[data-err-list]');
        if (list) list.textContent = bad.map((el) => form.querySelector(`label[for="${el.id}"]`)?.childNodes[0]?.textContent.trim()).filter(Boolean).join(' · ');
      }
      if (bad.length) { bad[0].focus(); return; }
      onValid && onValid(Object.fromEntries(new FormData(form)), form);
    });
  };

  /* ---------- registration -------------------------------------------------- */
  // P.app(id, {name, kn, icon, role, tabs:[{id, label:[en,kn], icon, to}], home, url})
  P.app = (id, cfg) => { P.apps[id] = { id, ...cfg }; if (!P.appOrder.includes(id)) P.appOrder.push(id); };
  // P.screen({id:'customer/home', app, title:[en,kn], features:['F-C02'], tab, flow:'F-C02', order, next:[ids],
  //           roles:['customer'], states:[{id, label, kind:'normal|data|empty|loading|error|success|edge|validation|denied', tcs:[...]}],
  //           render(ctx) -> html, mount(root, ctx)})
  P.screen = (def) => {
    def.states = def.states || [{ id: 'normal', label: 'Normal', kind: 'normal', tcs: [] }];
    def.states.forEach((s) => { s.tcs = s.tcs || []; s.kind = s.kind || s.id; });
    P.screens.push(def); P.byId[def.id] = def;
  };
  // Test cases with nothing to show on a screen (e.g. backups, server limits): recorded with the reason.
  P.notOnScreen = (ids, reason) => ids.forEach((id) => (P.nonUi[id] = reason));

  /* ---------- routing -------------------------------------------------------- */
  P.parse = function () {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?');
    const q = Object.fromEntries(new URLSearchParams(qs || ''));
    return { path: path || '', q };
  };
  // Viewer preferences survive reloads where storage is allowed; the prototype works without it.
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } } };
  // Single-app export (tools/build-export.py sets window.EXPORT = {app, device}): opens straight into
  // that app on its own device, with no overview page and no other apps in the top bar.
  const EXPORT = window.EXPORT || null;
  P.EXPORT = EXPORT;
  // Client copy (EXPORT.client): the internal review tools are hidden: no test-case panel, counts or feature codes.
  const CLIENT = !!(EXPORT && EXPORT.client);
  const PREF = { device: (EXPORT && EXPORT.device) || store.get('hp.device') || 'mobile', lang: store.get('hp.lang') || 'en', panel: EXPORT ? false : store.get('hp.panel') !== '0' };

  /* ---------- signed-in demo user per app ------------------------------------ */
  // Each app has two demo users (P.PEOPLE, in auth.js): 'existing' (with history) and 'fresh' (first sign-in).
  // The number typed at sign-in picks one; the viewer bar can switch. A screen with `fresh: 'stateId'`
  // (or a function returning one) opens in that state for a fresh user when the URL names no state.
  const WHO0 = { customer: 'existing', partner: 'existing', rider: 'existing', admin: 'existing', signedIn: {}, pending: {}, cname: '', cplace: '' };
  P.who = (() => { try { return { ...WHO0, ...JSON.parse(store.get('hp.who') || '{}') }; } catch (e) { return { ...WHO0 }; } })();
  P.saveWho = () => store.set('hp.who', JSON.stringify(P.who));
  P.isFresh = (app) => P.who[app] === 'fresh';
  // The customer app opens without sign-in: a guest browses kitchens and menus and fills a cart;
  // screens with `guest: 'stateId'` (or 'signin' for a sign-in prompt) gate the rest.
  P.guest = (app) => app === 'customer' && !P.who.signedIn.customer;
  P.person = (app) => (P.PEOPLE && P.PEOPLE[app] ? P.PEOPLE[app][P.isFresh(app) ? 'fresh' : 'existing'] : null);
  P.booting = {};
  P.signIn = (app, kind) => { P.who[app] = kind; P.who.signedIn[app] = true; delete P.who.pending[app]; P.saveWho(); P.booting[app] = true; };
  P.signOut = (app) => { if (P.who.signedIn[app]) { P.who.signedIn[app] = false; if (app === 'customer') P.who.locNow = false; P.saveWho(); } };
  // Bottom pop-ups closed by the user stay closed until the page is reloaded.
  P.closed = {};
  P.href = function (id, params = {}, keep) {
    const cur = P.parse().q;
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v != null && v !== '') q.set(k, v);
    if (keep) ['device', 'lang'].forEach((k) => cur[k] && !q.has(k) && q.set(k, cur[k]));
    const s = q.toString();
    return '#/' + id + (s ? '?' + s : '');
  };
  P.go = (id, params) => { location.hash = P.href(id, params); };

  /* ---------- app shell ------------------------------------------------------ */
  const logo = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#b8461a"/><path d="M9 19.5c0-4 3.1-7.2 7-7.2s7 3.2 7 7.2" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M7 20.5h18" stroke="#f2a541" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="9.3" r="1.6" fill="#f2a541"/></svg>`;
  P.logo = logo;
  // P.shell(ctx, {title, sub, back, tab, actions, body, footer, noTabs, flush, wide})
  P.shell = function (ctx, o) {
    const app = P.apps[ctx.screen.app];
    const tabs = o.noTabs ? [] : (app.tabs || []).map((t) => ({ ...t, active: t.id === (o.tab ?? ctx.screen.tab) }));
    const lang = `<button class="lang-switch" data-lang-toggle aria-label="${P.L('Change language', 'ಭಾಷೆ ಬದಲಿಸಿ')}"><span>${ic('languages')}<span class="${LANG === 'en' ? 'kn-label' : ''}" lang="${LANG === 'en' ? 'kn' : 'en'}">${LANG === 'en' ? 'ಕನ್ನಡ' : 'English'}</span></span></button>`;
    const back = o.back ? `<a class="icon-btn" href="${o.back}" aria-label="${P.L('Back', 'ಹಿಂದೆ')}">${ic('arrow-left')}</a>` : '';
    const offline = ctx.stateDef.kind === 'offline' ? P.ui.offline() : '';
    const note = P.note ? P.ui.toast(P.note) : '';
    if (P.note) setTimeout(() => { P.note = null; }, 0);
    // A fresh user's first screen greets them once, in a bottom pop-up.
    const wel = ctx.fresh && !ctx.boot && !ctx.q.state && ctx.screen.id === app.home && P.WELCOME && P.WELCOME[app.id] ? P.ui.popup(P.WELCOME[app.id](ctx), { id: 'welcome-' + app.id }) : '';
    if (ctx.device === 'mobile') {
      const head = o.title
        ? `${back}<div class="grow" style="min-width:0"><h1>${esc(o.title)}</h1>${o.sub ? `<span class="sub">${esc(o.sub)}</span>` : ''}</div>`
        : `<span class="wordmark">${logo}<span>${esc(P.nm(app.brand || { en: 'Honnavar', kn: 'ಹೊನ್ನಾವರ' }))}${app.brandSub ? `<small>${esc(P.L(...app.brandSub))}</small>` : ''}</span></span><span class="spacer"></span>`;
      const tabbar = o.noTabs || !tabs.length ? '' : `<nav class="tabbar" style="--tabs:${tabs.length}">${tabs.map((t) => `<a class="tab ${t.active ? 'active' : ''}" href="${P.href(t.to, {}, true)}"${t.active ? ' aria-current="page"' : ''}><span class="pill">${ic(t.icon)}${t.count ? `<span class="count">${t.count}</span>` : ''}</span><span class="lbl">${esc(P.L(...t.label))}</span></a>`).join('')}</nav>`;
      return `<div class="shell-m ${o.noTabs || !tabs.length ? 'no-tabs' : ''} ${o.footer ? 'has-footer' : ''}"><header class="topbar">${head}${o.actions || ''}${lang}</header><main class="scroll">${offline}${o.flush ? o.body : `<div class="${o.pad === false ? '' : ''}">${o.body}</div>`}</main>${o.footer ? `<div class="footbar">${o.footer}</div>` : ''}${tabbar}${o.overlay || ''}${wel}${note}</div>`;
    }
    const nav = tabs.length ? `<nav class="sidenav"><span class="wordmark">${logo}<span>${esc(P.nm(app.brand || { en: 'Honnavar', kn: 'ಹೊನ್ನಾವರ' }))}${app.brandSub ? `<small>${esc(P.L(...app.brandSub))}</small>` : ''}</span></span>${tabs.map((t) => `<a class="nav ${t.active ? 'active' : ''}" href="${P.href(t.to, {}, true)}"${t.active ? ' aria-current="page"' : ''}>${ic(t.icon)}<span>${esc(P.L(...t.label))}</span>${t.count ? `<span class="count">${t.count}</span>` : ''}</a>`).join('')}<div class="sn-foot">${o.navFoot || ''}</div></nav>` : '';
    const head = `<header class="headw">${back}<div class="grow" style="min-width:0">${o.title ? `<h1>${esc(o.title)}</h1>` : `<span class="wordmark">${logo}<span>${esc(P.nm(app.brand || { en: 'Honnavar', kn: 'ಹೊನ್ನಾವರ' }))}</span></span>`}${o.sub ? `<div class="sub">${esc(o.sub)}</div>` : ''}</div>${o.actions || ''}${lang}</header>`;
    const footer = o.footer ? `<div class="footw">${o.footer}</div>` : '';
    return `<div class="shell-w" style="${tabs.length ? '' : 'grid-template-columns:1fr'}">${nav}<div class="mainw">${head}<div class="bodyw">${offline}<div class="inner ${o.wide ? 'wide' : ''}" style="${o.flush ? 'padding:0;max-width:none' : ''}">${o.body}</div>${footer}${o.overlay || ''}${wel}${note}</div></div></div>`;
  };

  /* ---------- viewer ---------------------------------------------------------- */
  const DEV = { mobile: [390, 844, 'smartphone', 'Mobile 390×844'], tablet: [820, 1180, 'tablet', 'Tablet 820×1180'], web: [1280, 820, 'monitor', 'Web 1280×820'] };
  let BOOT = false, SIGNIN = false;
  function renderScreen(def, stateId, device, q) {
    const stateDef = def.states.find((s) => s.id === stateId) || def.states[0];
    const g = P.guest(def.app);
    const ctx = { screen: def, state: stateDef.id, stateDef, device, lang: LANG, q, L: P.L, t: P.t, D, boot: BOOT, fresh: P.isFresh(def.app) && !g, guest: g && !q.state, href: (id, p) => P.href(id, p, true) };
    let html;
    try { html = SIGNIN && P.signInPrompt ? P.signInPrompt(ctx) : def.render(ctx); } catch (e) { console.error(e); html = `<div class="p">${P.banner('err', 'Render error: ' + esc(e.message))}</div>`; }
    return { html, ctx };
  }
  function frame(def, stateId, device, q, scale) {
    const [w, h, icon, label] = DEV[device];
    const { html, ctx } = renderScreen(def, stateId, device, q);
    const url = (P.apps[def.app].url || 'honnavar.app') + '/' + def.id.split('/').slice(1).join('/');
    const box = `<div class="devbox" style="width:${w * scale}px;height:${(h + (device === 'web' ? 34 : 0)) * scale}px"><div class="dev dev-${device}" data-device="${device}" data-url="${esc(url)}" style="transform:scale(${scale})">${device === 'web' ? '<span class="webdots"><i></i><i></i><i></i></span>' : ''}<div class="app" lang="${LANG}" data-screen="${def.id}" data-state="${ctx.state}">${html}</div></div></div>`;
    return { html: `<div class="devwrap"><div class="devcap">${ic(icon)}${label}${scale < 1 ? ` · ${Math.round(scale * 100)}%` : ''}</div>${box}</div>`, ctx };
  }

  function stateKindBadge(s) {
    const k = { normal: 'Normal', data: 'Data', empty: 'Empty', loading: 'Loading', error: 'Error', success: 'Success', edge: 'Edge', validation: 'Validation', denied: CLIENT ? 'Access' : 'RBAC', offline: 'Offline' }[s.kind] || s.kind;
    if (CLIENT) return `<span class="k st-empty">${k}</span>`;
    return `<span class="k ${s.tcs.length ? '' : 'st-empty'}">${k}${s.tcs.length ? ' · ' + s.tcs.length : ''}</span>`;
  }

  function render() {
    const { path, q } = P.parse();
    if (q.lang) PREF.lang = q.lang;
    if (q.device) PREF.device = q.device;
    LANG = PREF.lang;
    document.documentElement.lang = LANG;
    const root = document.getElementById('viewer');
    if (EXPORT && (!path || path === 'hub' || path.startsWith('hub/'))) { location.replace('#/' + EXPORT.app + '/splash'); return; }
    if (!path || path === 'hub' || path.startsWith('hub/')) { root.innerHTML = toolbar(null, q) + `<div>${P.hub(path, q)}</div>`; wireToolbar(); window.scrollTo(0, 0); return; }
    const def = P.byId[path];
    if (!def) { root.innerHTML = toolbar(null, q) + `<div class="hub"><h1>Screen not found</h1><p class="lead">${esc(path)}</p><p class="mt-4"><a class="btn btn-primary" href="#/">Back to the overview</a></p></div>`; wireToolbar(); return; }
    // No state in the URL: the app's first screen after sign-in shows its loader for a moment, and a
    // fresh user sees the screen's first-time state.
    let stateId = q.state, boot = false;
    if (P.booting[def.app] && def.id !== P.apps[def.app].home) P.booting[def.app] = false;  // the loader is for the first screen only
    if (!stateId && P.booting[def.app] && def.id === P.apps[def.app].home) {
      const ls = def.states.find((s) => s.kind === 'loading');
      if (ls) { stateId = ls.id; boot = true; }
      clearTimeout(P._bootT);
      P._bootT = setTimeout(() => { P.booting[def.app] = false; const c = P.parse(); if (c.path === path && !c.q.state) render(); }, 1300);
    }
    SIGNIN = false;
    const guest = P.guest(def.app);
    if (!stateId && guest && def.guest) { if (def.guest === 'signin') SIGNIN = true; else stateId = typeof def.guest === 'function' ? def.guest() : def.guest; }
    if (!stateId && !guest && P.isFresh(def.app) && def.fresh) stateId = typeof def.fresh === 'function' ? def.fresh() : def.fresh;
    stateId = stateId || def.states[0].id;
    BOOT = boot;
    const stateDef = def.states.find((s) => s.id === stateId) || def.states[0];
    const avail = window.innerWidth - (PREF.panel ? 400 : 0) - 60;
    const devs = PREF.device === 'all' ? ['mobile', 'tablet', 'web'] : [PREF.device];
    let frames, ctx;
    if (PREF.device === 'all') {
      const total = 390 + 820 + 1280 + 2 * 32;
      const s = Math.min(1, avail / total);
      const outs = devs.map((d) => frame(def, stateDef.id, d, q, d === 'mobile' ? Math.min(1, s * 1.6) : s));
      frames = outs.map((o) => o.html).join(''); ctx = outs[0].ctx;
    } else {
      const [w, h] = DEV[PREF.device];
      const vh = window.innerHeight - 150;
      const s = Math.min(1, avail / w, PREF.device === 'mobile' ? 1 : Math.max(0.55, vh / (h + 34)));
      const o = frame(def, stateDef.id, PREF.device, q, s); frames = o.html; ctx = o.ctx;
    }
    const states = `<div class="vstates"><span class="lbl">State</span>${def.states.map((s) => `<a href="${P.href(def.id, { ...q, state: s.id })}" aria-current="${s.id === stateDef.id}" data-state-link="${s.id}">${esc(s.label)} ${stateKindBadge(s)}</a>`).join('')}<span class="meta2">${(CLIENT ? [] : def.features || []).map((f) => `<span class="fchip" title="${esc(D.features.find((x) => x.id === f)?.name || '')}">${f}</span>`).join('')}${def.roles ? `<span>${ic('shield-check', 'i-14')} ${def.roles.map(esc).join(', ')}</span>` : ''}</span></div>`;
    root.innerHTML = toolbar(def, q) + states + `<div class="vmain"><div class="stage">${frames}</div>${PREF.panel ? tcPanel(def, stateDef) : ''}</div>`;
    wireToolbar(def, q);
    document.querySelectorAll('.dev > .app').forEach((el) => {
      const d = el.parentElement.dataset.device;
      const c = { ...ctx, device: d, root: el, rerender: render };
      wireApp(el, def, c);
      if (def.mount) try { def.mount(el, c); } catch (e) { console.error(e); }
    });
    restoreForms();
  }
  P.render = render;
  // Switching language re-renders the screen; keep what was typed or chosen in its forms (TC-246, 21 Dec meeting).
  const FIELDS = '.dev input, .dev textarea, .dev select';
  function snapForms() {
    const v = [];
    document.querySelectorAll(FIELDS).forEach((el) => {
      if (!el.name || ['hidden', 'file', 'submit', 'button'].includes(el.type)) return;
      v.push({ name: el.name, type: el.type, value: el.value, checked: el.checked });
    });
    P.keptForms = v.length ? { path: location.hash.split('?')[0], v } : null;
  }
  function restoreForms() {
    const k = P.keptForms; P.keptForms = null;
    if (!k || location.hash.split('?')[0] !== k.path) return;
    const els = [...document.querySelectorAll(FIELDS)], used = new Set();
    k.v.forEach((f) => {
      const el = els.find((e) => !used.has(e) && e.name === f.name && e.type === f.type && (f.type === 'radio' || f.type === 'checkbox' ? e.value === f.value : true));
      if (!el) return; used.add(el);
      if (f.type === 'radio' || f.type === 'checkbox') { if (el.checked !== f.checked) { el.checked = f.checked; el.dispatchEvent(new Event('change', { bubbles: true })); } }
      else if (el.value !== f.value) { el.value = f.value; el.dispatchEvent(new Event('input', { bubbles: true })); }
    });
  }

  function wireApp(el, def, ctx) {
    el.querySelectorAll('[data-lang-toggle]').forEach((b) => b.addEventListener('click', () => { snapForms(); PREF.lang = LANG === 'en' ? 'kn' : 'en'; store.set('hp.lang', PREF.lang); setQ({ lang: PREF.lang }); }));
    el.querySelectorAll('[data-retry]').forEach((b) => b.addEventListener('click', () => setQ({ state: def.states[0].id })));
    el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); location.hash = b.dataset.go; }));
    el.querySelectorAll('[data-to-state]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); setQ({ state: b.dataset.toState }); }));
    el.querySelectorAll('a[href^="#/customer/login"]').forEach((a) => a.addEventListener('click', () => { if (def.app === 'customer' && !/^customer\/(login|otp|name|location|splash)$/.test(def.id)) { P.who.after = def.id; P.saveWho(); } }));
    // Sign out: the customer app goes back to home (browsing without sign-in); the other apps to sign-in.
    el.querySelectorAll('[data-signout]').forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault(); P.signOut(def.app); P.closed = {};
      if (def.app === 'customer') { P.note = P.L('You are signed out. Keep browsing; sign in to order.', 'ನೀವು ಸೈನ್ ಔಟ್ ಆಗಿದ್ದೀರಿ. ನೋಡುತ್ತಾ ಇರಿ; ಆರ್ಡರ್ ಮಾಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ.'); location.hash = P.href('customer/home', {}, true); }
      else location.hash = P.href(def.app + '/login', {}, true);
    }));
    el.querySelectorAll('[data-popup-close]').forEach((b) => b.addEventListener('click', () => {
      const p = b.closest('.popup-b'); if (!p) return;
      if (p.dataset.popup) P.closed[p.dataset.popup] = true;
      document.querySelectorAll(`.popup-b[data-popup="${p.dataset.popup}"]`).forEach((x) => x.remove()); p.remove();
    }));
    el.querySelectorAll('form[data-validate]').forEach((f) => {
      if (f.dataset.validate === 'manual') return;
      P.validate(f, () => {
        if (f.dataset.success) setQ({ state: f.dataset.success });
        else if (f.dataset.next) location.hash = f.dataset.next;
      });
    });
    el.querySelectorAll('a[href^="#/"]').forEach((a) => { if (!/[?&]device=/.test(a.getAttribute('href'))) a.setAttribute('href', withPrefs(a.getAttribute('href'))); });
  }
  function withPrefs(h) { return h; }
  function setQ(patch) {
    const { path, q } = P.parse();
    const n = { ...q, ...patch };
    location.hash = P.href(path, n);
  }
  P.setQ = setQ;

  /* toolbar */
  function toolbar(def, q) {
    const cur = def ? def.app : 'hub';
    // An app opens the way a phone opens it: splash first, then sign-in (or home when already signed in).
    const appBtns = (EXPORT ? [] : [`<a href="#/" ${!def ? 'aria-current="page"' : ''}>${ic('layout-grid')}Overview</a>`]).concat(P.appOrder.filter((a) => !EXPORT || a === EXPORT.app).map((a) => `<a href="${P.href(P.byId[a + '/splash'] ? a + '/splash' : P.apps[a].home, {})}" ${cur === a ? 'aria-current="page"' : ''}>${ic(P.apps[a].icon)}${esc(P.apps[a].name)}</a>`)).join('');
    const ppl = def && P.PEOPLE && P.PEOPLE[def.app];
    const who = ppl ? `<label class="who" title="Demo user for this app. Signing in with a demo number also sets it.">${ic('user-round')}<select data-who aria-label="Signed-in demo user">${['guest', 'existing', 'fresh'].filter((k) => ppl[k]).map((k) => `<option value="${k}" ${(P.guest(def.app) ? 'guest' : P.who[def.app]) === k ? 'selected' : ''}>${esc(ppl[k].label)}</option>`).join('')}</select></label>` : '';
    let sel = '';
    if (def) {
      const groups = {};
      P.screens.filter((s) => s.app === def.app).forEach((s) => { const g = s.flow || (s.features || ['Other'])[0]; (groups[g] = groups[g] || []).push(s); });
      sel = `<select data-screen-select aria-label="Screen">${Object.entries(groups).map(([g, ss]) => `<optgroup label="${esc((CLIENT ? '' : g + ' · ') + (D.features.find((f) => f.id === g)?.name || ''))}">${ss.map((s) => `<option value="${s.id}" ${s.id === def.id ? 'selected' : ''}>${esc(P.L(...[].concat(s.title)))}</option>`).join('')}</optgroup>`).join('')}</select>`;
    }
    const dev = ['mobile', 'tablet', 'web', 'all'].map((d) => `<button data-device="${d}" aria-pressed="${PREF.device === d}">${ic({ mobile: 'smartphone', tablet: 'tablet', web: 'monitor', all: 'columns-3' }[d])}${{ mobile: 'Mobile', tablet: 'Tablet', web: 'Web', all: 'All 3' }[d]}</button>`).join('');
    const lang = `<button data-lang="kn" aria-pressed="${LANG === 'kn'}">ಕನ್ನಡ</button><button data-lang="en" aria-pressed="${LANG === 'en'}">English</button>`;
    const nTc = def ? (def.states.find((s) => s.id === (q.state || def.states[0].id)) || def.states[0]).tcs.length : 0;
    return `<div class="vbar"><span class="brand">${ic('utensils-crossed')}Honnavar · ${EXPORT ? esc(P.apps[EXPORT.app].name) + ' prototype' : 'clickable prototype'}</span><span class="grp">${appBtns}</span>${def ? `<button class="navbtn" data-prev title="Previous screen">${ic('chevron-left')}</button>${sel}<button class="navbtn" data-next title="Next screen">${ic('chevron-right')}</button>` : ''}<span class="sp"></span>${who}<span class="grp">${dev}</span><span class="grp">${lang}</span>${def && !CLIENT ? `<button class="tc-btn" data-panel>${ic('list-checks')}Test cases · ${nTc}</button>` : ''}</div>`;
  }
  function wireToolbar(def, q) {
    document.querySelectorAll('.vbar [data-device]').forEach((b) => b.addEventListener('click', () => { PREF.device = b.dataset.device; store.set('hp.device', PREF.device); setQ({ device: PREF.device }); }));
    document.querySelectorAll('.vbar [data-lang]').forEach((b) => b.addEventListener('click', () => { snapForms(); PREF.lang = b.dataset.lang; store.set('hp.lang', PREF.lang); setQ({ lang: PREF.lang }); }));
    document.querySelector('.vbar [data-who]')?.addEventListener('change', (e) => { const v = e.target.value; if (v === 'guest') P.who.signedIn[def.app] = false; else { P.who[def.app] = v; P.who.signedIn[def.app] = true; } P.saveWho(); P.closed = {}; render(); });
    const s = document.querySelector('[data-screen-select]');
    if (s) s.addEventListener('change', () => P.go(s.value, { device: q.device, lang: q.lang }));
    const list = def ? P.screens.filter((x) => x.app === def.app) : [];
    const i = def ? list.indexOf(def) : -1;
    document.querySelector('[data-prev]')?.addEventListener('click', () => i > 0 && P.go(list[i - 1].id, { device: q.device, lang: q.lang }));
    document.querySelector('[data-next]')?.addEventListener('click', () => i < list.length - 1 && P.go(list[i + 1].id, { device: q.device, lang: q.lang }));
    document.querySelector('[data-panel]')?.addEventListener('click', () => { PREF.panel = !PREF.panel; store.set('hp.panel', PREF.panel ? '1' : '0'); render(); });
    document.querySelectorAll('.tcpanel .tc').forEach((t) => t.addEventListener('click', () => {
      document.querySelectorAll('.tc-flash').forEach((e) => e.classList.remove('tc-flash'));
      const hits = document.querySelectorAll(`.dev [data-tc~="${t.dataset.id}"]`);
      hits.forEach((e) => { e.classList.add('tc-flash'); });
      hits[0]?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }));
  }
  function tcPanel(def, s) {
    const ids = s.tcs;
    const items = ids.map((id) => {
      const t = P.tc(id); if (!t) return `<div class="tc"><span class="id">${id}</span> (not in sheet)</div>`;
      const ty = t.type.split(' ')[0];
      return `<div class="tc" data-id="${id}"><div class="row"><span class="id">${id}</span><span class="tc-type ${ty}">${esc(t.type)}</span><span class="fchip">${t.f}</span>${t.proposed ? '<span class="pchip" style="background:#ffedd5;color:#9a3412">Proposed</span>' : ''}<span class="pchip">${esc(t.avail.split(';')[0])}</span></div><div class="mt-1"><b>${esc(t.title)}</b></div><div class="exp"><b>Expected:</b> ${esc(t.exp)}</div>${t.data ? `<div class="exp"><b>Data:</b> ${esc(t.data)}</div>` : ''}</div>`;
    }).join('');
    return `<aside class="tcpanel"><header>${ic('list-checks')}<h3>Test cases shown in “${esc(s.label)}”</h3></header>${items || '<div class="tc muted">This state shows the screen itself; its test cases are listed on the other states.</div>'}<div class="tc muted small">Click a test case to highlight where the screen shows it.</div></aside>`;
  }

  /* ---------- coverage ------------------------------------------------------- */
  P.coverage = function () {
    const shown = {};
    P.screens.forEach((s) => s.states.forEach((st) => st.tcs.forEach((id) => (shown[id] = shown[id] || []).push({ screen: s.id, state: st.id }))));
    return { shown, nonUi: P.nonUi };
  };

  window.addEventListener('hashchange', render);
  window.addEventListener('resize', () => { clearTimeout(P._rz); P._rz = setTimeout(render, 150); });
  // Each app's sign-in screens first, in their order (splash, number, code, name, location, sessions);
  // every other screen keeps the order it was registered in.
  document.addEventListener('DOMContentLoaded', () => {
    const ai = (s) => P.appOrder.indexOf(s.app), k = (s) => (s.flow === 'F-C01' ? s.order ?? 0 : 100);
    P.screens.sort((a, b) => ai(a) - ai(b) || k(a) - k(b));
    render();
  });
})();
