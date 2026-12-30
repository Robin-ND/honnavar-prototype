/* Screens added on 28 Dec 2026 for the native Android apps (APK delivery) and the DPDP review:
   - privacy notice linked from every sign-in screen (FR-C01-14, TC-704, TC-705);
   - app update available / required (TC-716, TC-717);
   - app opened with no internet (TC-719);
   - rider permissions step by step, and refusing "Allow all the time" (TC-714, TC-715);
   - rider tracking: location shared during a delivery, paused, resumed (TC-718).
   All test cases here are proposed and awaiting approval. */
(function () {
  const P = window.P, { esc, icon: ic, L } = P;

  /* ---------- local styles ---------- */
  const CSS = `
  .nt-wrap { padding: 16px var(--gutter) 28px; max-width: 560px; margin: 0 auto; width: 100%; }
  .nt-hero { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: 18px 8px 6px; }
  .nt-hero .ic { width: 72px; height: 72px; border-radius: 22px; display: grid; place-items: center; background: var(--tile-50); color: var(--tile-700); }
  .nt-hero .ic.sea { background: var(--sea-50); color: var(--sea-700); }
  .nt-hero .ic.warn { background: var(--warning-bg); color: var(--warning); }
  .nt-hero .ic.bad { background: var(--danger-bg); color: var(--danger); }
  .nt-hero .ic .lucide { width: 34px; height: 34px; }
  .nt-hero h2 { font-size: 22px; }
  .nt-step { font-size: 13px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--ink-3); }
  .nt-dots { display: flex; gap: 6px; justify-content: center; }
  .nt-dots i { width: 8px; height: 8px; border-radius: 50%; background: var(--line-2); }
  .nt-dots i.on { background: var(--tile-600); width: 22px; border-radius: 6px; }
  .nt-dialog { background: #f4f1ec; border-radius: 26px; padding: 22px 20px 12px; box-shadow: var(--e-3); color: #1f1b16; }
  .nt-dialog .q { font-size: 17px; font-weight: 600; text-align: center; margin: 8px 0 14px; line-height: 1.35; }
  .nt-dialog .opt { display: block; width: 100%; min-height: 48px; border: 0; border-radius: 22px; background: #e2ddd4; margin-bottom: 8px; font: inherit; font-weight: 600; color: #3d2f1f; }
  .nt-dialog .opt.pick { background: #3d5a80; color: #fff; }
  .nt-dialog .app { display: flex; justify-content: center; }
  .nt-dialog .app svg { width: 30px; height: 30px; color: #3d5a80; }
  .nt-radio { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 6px 4px; border-bottom: 1px solid var(--line); }
  .nt-radio .dot { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--line-2); flex: none; display: grid; place-items: center; }
  .nt-radio.pick .dot { border-color: #3d5a80; }
  .nt-radio.pick .dot::after { content: ""; width: 11px; height: 11px; border-radius: 50%; background: #3d5a80; }
  .nt-lock { background: radial-gradient(120% 90% at 50% 0%, #2c3a34, #0d1311); color: #fff; border-radius: 28px; padding: 22px 16px 18px; max-width: 360px; margin: 0 auto; width: 100%; }
  .nt-lock .clock { font-size: 52px; font-weight: 300; text-align: center; line-height: 1; }
  .nt-lock .date { font-size: 14px; text-align: center; opacity: .8; margin-top: 4px; }
  .nt-lock .note { margin-top: 14px; background: rgb(255 255 255 / .96); color: var(--ink); border-radius: 18px; padding: 14px; }
  .nt-lock .note .app { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--ink-3); font-weight: 700; }
  .nt-lock .note .app svg:first-child { width: 18px; height: 18px; }
  .nt-check { display: flex; gap: 12px; align-items: flex-start; padding: 12px 16px; }
  .nt-check > .lucide { width: 22px; height: 22px; flex: none; margin-top: 1px; }
  .nt-check.ok > .lucide { color: var(--success); }
  .nt-check.warn > .lucide { color: var(--warning); }
  .nt-check.bad > .lucide { color: var(--danger); }
  .nt-steps { margin: 6px 0 0 18px; padding: 0; display: grid; gap: 4px; }
  .nt-notice h3 { font-size: 16px; margin-top: 4px; }
  .nt-notice ul { margin: 4px 0 0 18px; padding: 0; display: grid; gap: 4px; }
  .nt-notice p, .nt-notice li { line-height: 1.5; }
  .nt-bar { height: 10px; border-radius: 6px; background: var(--surface-2); border: 1px solid var(--line); overflow: hidden; }
  .nt-bar > i { display: block; height: 100%; width: 62%; background: var(--tile-600); }
  `;
  if (!document.getElementById('native-css')) { const s = document.createElement('style'); s.id = 'native-css'; s.textContent = CSS; document.head.appendChild(s); }

  const PHONE_APPS = ['customer', 'partner', 'rider'];
  const BRAND = { customer: ['Honnavar Food', 'ಹೊನ್ನಾವರ ಫುಡ್'], partner: ['Honnavar Partner', 'ಹೊನ್ನಾವರ ಪಾಲುದಾರ'], rider: ['Honnavar Rider', 'ಹೊನ್ನಾವರ ರೈಡರ್'], admin: ['Honnavar Ops', 'ಹೊನ್ನಾವರ ಆಪ್ಸ್'] };
  const SUPPORT = '0838 723 4567';
  const page = (ctx, o) => P.shell(ctx, { noTabs: true, ...o, body: `<div class="nt-wrap stack" style="--g:16px">${o.body}</div>` });
  const hero = (icon, title, sub, cls = '', tc) => `<div class="nt-hero"${P.tcAttr(tc)}><span class="ic ${cls}">${ic(icon)}</span><h2 class="display">${esc(title)}</h2>${sub ? `<p class="muted">${esc(sub)}</p>` : ''}</div>`;
  const check = (kind, icon, title, sub, tc) => `<div class="nt-check ${kind}"${P.tcAttr(tc)}>${ic(icon)}<div class="grow"><b>${esc(title)}</b>${sub ? `<div class="small muted">${esc(sub)}</div>` : ''}</div></div>`;

  /* ======================================================================
     Privacy notice (FR-C01-14): linked from every app's sign-in screen
     ====================================================================== */
  const NOTICE = (app) => [
    ['What we collect', 'ನಾವು ಸಂಗ್ರಹಿಸುವುದು', [
      ['Your mobile number and name.', 'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಹೆಸರು.'],
      ...(app === 'customer' ? [['Delivery addresses with a landmark and map pin, and voice notes you record.', 'ಹೆಗ್ಗುರುತು ಮತ್ತು ನಕ್ಷೆ ಪಿನ್ ಸಹಿತ ಡೆಲಿವರಿ ವಿಳಾಸಗಳು ಮತ್ತು ನೀವು ದಾಖಲಿಸುವ ಧ್ವನಿ ಟಿಪ್ಪಣಿಗಳು.']] : []),
      ...(app === 'rider' ? [['Your location, only while you are delivering an order.', 'ನೀವು ಆರ್ಡರ್ ತಲುಪಿಸುತ್ತಿರುವಾಗ ಮಾತ್ರ ನಿಮ್ಮ ಸ್ಥಳ.']] : []),
      ['Orders and payments: the UPI reference or cash amount, never your bank details.', 'ಆರ್ಡರ್ ಮತ್ತು ಪಾವತಿ: UPI ಉಲ್ಲೇಖ ಅಥವಾ ನಗದು ಮೊತ್ತ, ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ವಿವರಗಳಲ್ಲ.'],
    ]],
    ['Why we use it', 'ಏಕೆ ಬಳಸುತ್ತೇವೆ', [
      ['To sign you in, deliver orders and send order updates.', 'ಸೈನ್ ಇನ್ ಮಾಡಲು, ಆರ್ಡರ್ ತಲುಪಿಸಲು ಮತ್ತು ಆರ್ಡರ್ ಮಾಹಿತಿ ಕಳುಹಿಸಲು.'],
      ['WhatsApp messages only if you agree. You can stop them at any time.', 'ನೀವು ಒಪ್ಪಿದರೆ ಮಾತ್ರ ವಾಟ್ಸ್‌ಆ್ಯಪ್ ಸಂದೇಶ. ಯಾವಾಗ ಬೇಕಾದರೂ ನಿಲ್ಲಿಸಬಹುದು.'],
    ]],
    ['Who sees it', 'ಯಾರು ನೋಡುತ್ತಾರೆ', [
      ['The restaurant and rider of an order see only what they need for that order.', 'ಆರ್ಡರ್‌ನ ರೆಸ್ಟೋರೆಂಟ್ ಮತ್ತು ರೈಡರ್ ಆ ಆರ್ಡರ್‌ಗೆ ಬೇಕಾದಷ್ಟನ್ನು ಮಾತ್ರ ನೋಡುತ್ತಾರೆ.'],
      ['The Honnavar operations team, and the services that send SMS and WhatsApp messages. We never sell your data.', 'ಹೊನ್ನಾವರ ಕಾರ್ಯಾಚರಣೆ ತಂಡ ಮತ್ತು SMS, ವಾಟ್ಸ್‌ಆ್ಯಪ್ ಕಳುಹಿಸುವ ಸೇವೆಗಳು. ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ನಾವು ಎಂದಿಗೂ ಮಾರುವುದಿಲ್ಲ.'],
    ]],
    ['How long we keep it', 'ಎಷ್ಟು ಕಾಲ ಇಡುತ್ತೇವೆ', [
      ['Rider locations: deleted 30 days after the delivery.', 'ರೈಡರ್ ಸ್ಥಳ: ಡೆಲಿವರಿಯ 30 ದಿನಗಳ ನಂತರ ಅಳಿಸಲಾಗುತ್ತದೆ.'],
      ['Voice notes: until you delete the address or the account.', 'ಧ್ವನಿ ಟಿಪ್ಪಣಿ: ನೀವು ವಿಳಾಸ ಅಥವಾ ಖಾತೆ ಅಳಿಸುವವರೆಗೆ.'],
      ['Orders: kept for the records; after you delete your account they carry no name, phone or address.', 'ಆರ್ಡರ್: ದಾಖಲೆಗಾಗಿ ಇಡಲಾಗುತ್ತದೆ; ಖಾತೆ ಅಳಿಸಿದ ನಂತರ ಅವುಗಳಲ್ಲಿ ಹೆಸರು, ಫೋನ್ ಅಥವಾ ವಿಳಾಸ ಇರುವುದಿಲ್ಲ.'],
    ]],
    ['Your choices', 'ನಿಮ್ಮ ಆಯ್ಕೆಗಳು', [
      [`Ask us to correct or delete your data: call support on ${SUPPORT}.`, `ನಿಮ್ಮ ಮಾಹಿತಿ ತಿದ್ದಲು ಅಥವಾ ಅಳಿಸಲು ಬೆಂಬಲಕ್ಕೆ ಕರೆ ಮಾಡಿ: ${SUPPORT}.`],
      ['Withdraw your consent at any time; we then stop using your data, except what the law asks us to keep.', 'ಯಾವಾಗ ಬೇಕಾದರೂ ಒಪ್ಪಿಗೆ ಹಿಂಪಡೆಯಬಹುದು; ಕಾನೂನು ಇಡಲು ಕೇಳಿದ್ದನ್ನು ಬಿಟ್ಟು ನಿಮ್ಮ ಮಾಹಿತಿ ಬಳಕೆ ನಿಲ್ಲುತ್ತದೆ.'],
    ]],
  ];
  function noticeHtml(app, lang, tc) {
    const pick = (pair) => (lang === 'kn' ? pair[1] : lang === 'en' ? pair[0] : L(...pair));
    const parts = NOTICE(app).map(([en, kn, items]) => `<section><h3>${esc(pick([en, kn]))}</h3><ul>${items.map((it) => `<li>${esc(pick(it))}</li>`).join('')}</ul></section>`).join('');
    const ver = pick(['Version 1.0 · draft, to be confirmed with the client', 'ಆವೃತ್ತಿ 1.0 · ಕರಡು, ಕ್ಲೈಂಟ್ ಜೊತೆ ದೃಢೀಕರಿಸಬೇಕಿದೆ']);
    return `<div class="card pad stack nt-notice" style="--g:12px"${P.tcAttr(tc)}><div class="row between wrap" style="--g:8px"><b>${esc(pick(['Privacy notice', 'ಗೌಪ್ಯತಾ ಸೂಚನೆ']))}</b>${P.tag(ver, 'info', 'file-text')}</div>${parts}</div>`;
  }
  ['customer', 'partner', 'rider', 'admin'].forEach((app) => {
    P.screen({
      id: app + '/privacy', app, order: 1.5, flow: 'F-C01', features: ['F-C01', 'F-X07'], title: ['Privacy notice', 'ಗೌಪ್ಯತಾ ಸೂಚನೆ'],
      roles: ['Not signed in', 'Anyone'], next: [app + '/login'],
      states: [
        { id: 'normal', label: 'Notice (proposed)', kind: 'normal', tcs: ['TC-704'] },
        { id: 'kannada', label: 'Kannada chosen (proposed)', kind: 'edge', tcs: ['TC-705'] },
        { id: 'accepted', label: 'Acceptance recorded (proposed)', kind: 'success', tcs: ['TC-704'] },
        { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
        { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      ],
      render(ctx) {
        const s = ctx.state;
        const o = { title: L('Privacy notice', 'ಗೌಪ್ಯತಾ ಸೂಚನೆ'), sub: L(...BRAND[app]), back: ctx.href(app + '/login') };
        if (s === 'loading') return page(ctx, { ...o, body: P.ui.loading('detail', 1) });
        if (s === 'error') return page(ctx, { ...o, body: P.ui.error({ body: L('The privacy notice could not be loaded. Check your connection and try again.', 'ಗೌಪ್ಯತಾ ಸೂಚನೆ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.') }) });
        if (s === 'kannada') {
          return page(ctx, { ...o, body: `${P.banner('info', L('Kannada is chosen, so the notice opens in Kannada. English is one tap away.', 'ಕನ್ನಡ ಆಯ್ಕೆಯಾಗಿರುವುದರಿಂದ ಸೂಚನೆ ಕನ್ನಡದಲ್ಲಿ ತೆರೆಯುತ್ತದೆ. ಇಂಗ್ಲಿಷ್ ಒಂದೇ ಸ್ಪರ್ಶದಲ್ಲಿ.'), { tc: 'TC-705', icon: 'languages' })}${noticeHtml(app, 'kn', 'TC-705')}` });
        }
        if (s === 'accepted') {
          const who = { customer: '9000002190', partner: '9000000309', rider: '9000000210', admin: '9000000002' }[app];
          return page(ctx, { ...o, body: `${P.ui.success({ icon: 'shield-check', title: L('Privacy notice accepted', 'ಗೌಪ್ಯತಾ ಸೂಚನೆ ಒಪ್ಪಲಾಗಿದೆ'), body: L('You can read it again any time from your profile.', 'ಪ್ರೊಫೈಲ್‌ನಿಂದ ಯಾವಾಗ ಬೇಕಾದರೂ ಮತ್ತೆ ಓದಬಹುದು.') })}
            <div class="card flat pad small"${P.tcAttr('TC-704')}><b>${L('Recorded:', 'ದಾಖಲಿಸಲಾಗಿದೆ:')}</b> ${L(`+91 ${who} accepted version 1.0 on 17 Dec 2026 at 10:42 when signing in.`, `+91 ${who} ಸೈನ್ ಇನ್ ಮಾಡುವಾಗ 17 ಡಿಸೆಂ 2026 ರಂದು 10:42 ಕ್ಕೆ ಆವೃತ್ತಿ 1.0 ಒಪ್ಪಿದ್ದಾರೆ.`)}</div>
            ${P.btn(L('Continue', 'ಮುಂದುವರಿಸಿ'), { href: ctx.href(app + '/login'), block: true, lg: true })}` });
        }
        return page(ctx, { ...o, body: `${noticeHtml(app, null, 'TC-704')}${P.btn(L('Back to sign-in', 'ಸೈನ್ ಇನ್‌ಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href(app + '/login'), block: true, lg: true, icon: 'arrow-left' })}` });
      },
    });
  });

  /* ======================================================================
     App update (APK delivery, no store): available and required
     ====================================================================== */
  PHONE_APPS.forEach((app) => {
    P.screen({
      id: app + '/update', app, order: 0.6, flow: 'F-X06', features: ['F-X06'], title: ['App update', 'ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್'],
      roles: [P.apps[app]?.role || app], next: [P.apps[app]?.home || app + '/login'],
      states: [
        { id: 'available', label: 'Update available (proposed)', kind: 'normal', tcs: ['TC-716'] },
        { id: 'downloading', label: 'Downloading', kind: 'loading', tcs: [] },
        { id: 'install', label: 'Android install step', kind: 'edge', tcs: ['TC-716'] },
        { id: 'required', label: 'Update required (proposed)', kind: 'denied', tcs: ['TC-717'] },
        { id: 'done', label: 'Updated', kind: 'success', tcs: [] },
      ],
      render(ctx) {
        const s = ctx.state, home = P.apps[app]?.home || app + '/login';
        const o = { title: L('App update', 'ಆ್ಯಪ್ ಅಪ್‌ಡೇಟ್'), sub: L(...BRAND[app]) };
        const notes = `<div class="card"><div class="list">${check('ok', 'sparkles', L('What is new in 1.2.0', '1.2.0 ನಲ್ಲಿ ಹೊಸದು'), L('Faster menus on slow networks; fixes for order alerts.', 'ನಿಧಾನ ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲಿ ವೇಗವಾದ ಮೆನು; ಆರ್ಡರ್ ಅಲರ್ಟ್ ಸರಿಪಡಿಕೆ.'))}${check('ok', 'hard-drive-download', L('Download size 11 MB', 'ಡೌನ್‌ಲೋಡ್ ಗಾತ್ರ 11 MB'), L('Your orders and sign-in stay as they are.', 'ನಿಮ್ಮ ಆರ್ಡರ್ ಮತ್ತು ಸೈನ್ ಇನ್ ಹಾಗೆಯೇ ಇರುತ್ತದೆ.'))}</div></div>`;
        if (s === 'downloading') return page(ctx, { ...o, body: `${hero('download', L('Downloading version 1.2.0', 'ಆವೃತ್ತಿ 1.2.0 ಡೌನ್‌ಲೋಡ್ ಆಗುತ್ತಿದೆ'), L('6.8 MB of 11 MB', '11 MB ನಲ್ಲಿ 6.8 MB'))}<div class="nt-bar" role="progressbar" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100"><i></i></div><p class="small muted">${L('You can keep using the app while it downloads.', 'ಡೌನ್‌ಲೋಡ್ ಆಗುವಾಗಲೂ ಆ್ಯಪ್ ಬಳಸಬಹುದು.')}</p>` });
        if (s === 'install') return page(ctx, { ...o, body: `${hero('shield-alert', L('Allow the install once', 'ಒಮ್ಮೆ ಇನ್‌ಸ್ಟಾಲ್ ಅನುಮತಿಸಿ'), L('The update comes from Honnavar, not the Play Store, so Android asks first.', 'ಅಪ್‌ಡೇಟ್ ಪ್ಲೇ ಸ್ಟೋರ್‌ನಿಂದಲ್ಲ, ಹೊನ್ನಾವರದಿಂದ ಬರುತ್ತದೆ, ಆದ್ದರಿಂದ Android ಮೊದಲು ಕೇಳುತ್ತದೆ.'), 'warn')}
            <div class="card pad"${P.tcAttr('TC-716')}><ol class="nt-steps"><li>${L('Tap Install update below', 'ಕೆಳಗಿನ “ಅಪ್‌ಡೇಟ್ ಇನ್‌ಸ್ಟಾಲ್” ಒತ್ತಿ')}</li><li>${L('Android shows “Install unknown apps”: turn on “Allow from this source” (only the first time)', 'Android “ಅಜ್ಞಾತ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್” ತೋರಿಸುತ್ತದೆ: “ಈ ಮೂಲದಿಂದ ಅನುಮತಿಸಿ” ಆನ್ ಮಾಡಿ (ಮೊದಲ ಬಾರಿ ಮಾತ್ರ)')}</li><li>${L('Tap Update; the app reopens on its own', '“ಅಪ್‌ಡೇಟ್” ಒತ್ತಿ; ಆ್ಯಪ್ ತಾನಾಗಿ ಮತ್ತೆ ತೆರೆಯುತ್ತದೆ')}</li></ol></div>
            ${P.btn(L('Install update', 'ಅಪ್‌ಡೇಟ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ'), { attrs: 'data-to-state="done"', block: true, lg: true, icon: 'package-check' })}` });
        if (s === 'required') return page(ctx, { ...o, body: `${hero('circle-alert', L('Update needed', 'ಅಪ್‌ಡೇಟ್ ಅಗತ್ಯ'), '', 'bad')}
            ${P.banner('err', `<b>${L('Version 1.0.0 no longer works', 'ಆವೃತ್ತಿ 1.0.0 ಇನ್ನು ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ')}</b><br>${L('Install version 1.2.0 to continue. Nothing can be ordered or changed on this version.', 'ಮುಂದುವರಿಯಲು ಆವೃತ್ತಿ 1.2.0 ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ. ಈ ಆವೃತ್ತಿಯಲ್ಲಿ ಆರ್ಡರ್ ಅಥವಾ ಬದಲಾವಣೆ ಸಾಧ್ಯವಿಲ್ಲ.')}`, { tc: 'TC-717', icon: 'shield-x' })}
            ${notes}${P.btn(L('Download version 1.2.0', 'ಆವೃತ್ತಿ 1.2.0 ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ'), { attrs: 'data-to-state="downloading"', block: true, lg: true, icon: 'download' })}
            <p class="small muted center">${L(`Need help? Call support on ${SUPPORT}.`, `ಸಹಾಯ ಬೇಕೇ? ಬೆಂಬಲಕ್ಕೆ ಕರೆ ಮಾಡಿ: ${SUPPORT}.`)}</p>` });
        if (s === 'done') return page(ctx, { ...o, body: `${P.ui.success({ icon: 'package-check', title: L('Updated to version 1.2.0', 'ಆವೃತ್ತಿ 1.2.0 ಗೆ ಅಪ್‌ಡೇಟ್ ಆಗಿದೆ'), body: L('You are still signed in.', 'ನೀವು ಇನ್ನೂ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ.'), action: P.btn(L('Open the app', 'ಆ್ಯಪ್ ತೆರೆಯಿರಿ'), { href: ctx.href(home), lg: true }) })}` });
        const sheet = P.ui.sheet(`<div class="stack" style="--g:14px"><h2 class="modal-h">${L('Update available: version 1.2.0', 'ಅಪ್‌ಡೇಟ್ ಲಭ್ಯ: ಆವೃತ್ತಿ 1.2.0')}</h2>
          <p class="small"${P.tcAttr('TC-716')}>${L('You have version 1.1.0. You can keep using the app and update later.', 'ನಿಮ್ಮಲ್ಲಿ ಆವೃತ್ತಿ 1.1.0 ಇದೆ. ಆ್ಯಪ್ ಬಳಸುತ್ತಾ ನಂತರ ಅಪ್‌ಡೇಟ್ ಮಾಡಬಹುದು.')}</p>${notes}
          <div class="row wrap" style="--g:8px;justify-content:flex-end">${P.btn(L('Later', 'ನಂತರ'), { kind: 'ghost', href: ctx.href(home) })}${P.btn(L('Download update', 'ಅಪ್‌ಡೇಟ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ'), { attrs: 'data-to-state="downloading"', icon: 'download' })}</div></div>`);
        return page(ctx, { ...o, body: hero('smartphone', L(...BRAND[app]), L('Your app opens as usual behind this message.', 'ಈ ಸಂದೇಶದ ಹಿಂದೆ ನಿಮ್ಮ ಆ್ಯಪ್ ಎಂದಿನಂತೆ ತೆರೆಯುತ್ತದೆ.'), 'sea'), overlay: sheet });
      },
    });
  });

  /* ======================================================================
     App opened with no internet (TC-719)
     ====================================================================== */
  const OFFLINE_NOTE = {
    customer: ['Your cart is kept on this phone. Ordering needs the internet, so nothing is placed until you are back online.', 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಈ ಫೋನ್‌ನಲ್ಲಿ ಉಳಿದಿದೆ. ಆರ್ಡರ್‌ಗೆ ಇಂಟರ್ನೆಟ್ ಬೇಕು, ಮತ್ತೆ ಆನ್‌ಲೈನ್ ಆಗುವವರೆಗೆ ಏನೂ ಆರ್ಡರ್ ಆಗುವುದಿಲ್ಲ.'],
    partner: ['New orders will ring again as soon as the connection is back. Keep the phone near the counter.', 'ಸಂಪರ್ಕ ಮರಳಿದ ತಕ್ಷಣ ಹೊಸ ಆರ್ಡರ್ ಮತ್ತೆ ರಿಂಗ್ ಆಗುತ್ತದೆ. ಫೋನ್ ಕೌಂಟರ್ ಬಳಿ ಇಡಿ.'],
    rider: ['Your pickup and delivery taps are saved on the phone and sent when the connection is back.', 'ನಿಮ್ಮ ಪಿಕ್ ಅಪ್ ಮತ್ತು ಡೆಲಿವರಿ ಒತ್ತುಗಳು ಫೋನ್‌ನಲ್ಲಿ ಉಳಿದು ಸಂಪರ್ಕ ಮರಳಿದಾಗ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.'],
  };
  PHONE_APPS.forEach((app) => {
    P.screen({
      id: app + '/no-internet', app, order: 0.7, flow: 'F-X05', features: ['F-X05'], title: ['No internet', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ'],
      roles: [P.apps[app]?.role || app], next: [P.apps[app]?.home || app + '/login'],
      states: [
        { id: 'offline', label: 'Opened with no internet (proposed)', kind: 'error', tcs: ['TC-719'] },
        { id: 'retrying', label: 'Trying again', kind: 'loading', tcs: [] },
        { id: 'back', label: 'Back online (proposed)', kind: 'success', tcs: ['TC-719'] },
      ],
      render(ctx) {
        const s = ctx.state, home = P.apps[app]?.home || app + '/login';
        const o = { title: L(...BRAND[app]) };
        if (s === 'retrying') return page(ctx, { ...o, body: `${hero('refresh-cw', L('Trying again…', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲಾಗುತ್ತಿದೆ…'), L('Looking for mobile data or Wi-Fi.', 'ಮೊಬೈಲ್ ಡೇಟಾ ಅಥವಾ ವೈ-ಫೈ ಹುಡುಕಲಾಗುತ್ತಿದೆ.'))}${P.ui.loading('list', 2)}` });
        if (s === 'back') return page(ctx, { ...o, body: `${P.ui.success({ icon: 'wifi', title: L('Back online', 'ಮತ್ತೆ ಆನ್‌ಲೈನ್'), body: L('The app continued by itself where you left it.', 'ನೀವು ಬಿಟ್ಟ ಜಾಗದಿಂದ ಆ್ಯಪ್ ತಾನಾಗಿ ಮುಂದುವರಿಯಿತು.'), tc: 'TC-719', action: P.btn(L('Continue', 'ಮುಂದುವರಿಸಿ'), { href: ctx.href(home), lg: true }) })}` });
        return page(ctx, { ...o, body: `${hero('wifi-off', L('No internet', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ'), L('Turn on mobile data or Wi-Fi. The app continues by itself when the connection is back.', 'ಮೊಬೈಲ್ ಡೇಟಾ ಅಥವಾ ವೈ-ಫೈ ಆನ್ ಮಾಡಿ. ಸಂಪರ್ಕ ಮರಳಿದಾಗ ಆ್ಯಪ್ ತಾನಾಗಿ ಮುಂದುವರಿಯುತ್ತದೆ.'), 'warn', 'TC-719')}
          ${P.banner('info', esc(L(...OFFLINE_NOTE[app])), { icon: 'info' })}
          ${P.btn(L('Try again', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ'), { attrs: 'data-to-state="retrying"', block: true, lg: true, icon: 'refresh-cw', tc: 'TC-719' })}` });
      },
    });
  });

  /* ======================================================================
     Rider permissions, step by step (TC-714, TC-715)
     ====================================================================== */
  const dots = (n) => `<div class="nt-dots" aria-hidden="true">${[1, 2, 3, 4].map((i) => `<i class="${i === n ? 'on' : ''}"></i>`).join('')}</div>`;
  const stepHead = (n, tc) => `<div class="stack center" style="--g:8px"${P.tcAttr(tc)}><span class="nt-step">${L(`Step ${n} of 4`, `ಹಂತ ${n} / 4`)}</span>${dots(n)}</div>`;
  const dialog = (q, opts, pick) => `<div class="nt-dialog"><div class="app">${ic('bike')}</div><div class="q">${esc(q)}</div>${opts.map((x, i) => `<button type="button" class="opt ${i === pick ? 'pick' : ''}" data-to-state="${x[1]}">${esc(x[0])}</button>`).join('')}</div>`;
  P.screen({
    id: 'rider/permissions', app: 'rider', order: 3, flow: 'F-A01', features: ['F-X06', 'F-C07', 'F-A01'], title: ['Set up the Rider app', 'ರೈಡರ್ ಆ್ಯಪ್ ಸಿದ್ಧಪಡಿಸಿ'],
    roles: ['Rider, first sign-in'], next: ['rider/jobs'],
    states: [
      { id: 'notifications', label: '1. Notifications (proposed)', kind: 'normal', tcs: ['TC-714'] },
      { id: 'location', label: '2. Location while using (proposed)', kind: 'normal', tcs: ['TC-714'] },
      { id: 'background', label: '3. Allow all the time (proposed)', kind: 'normal', tcs: ['TC-714'] },
      { id: 'battery', label: '4. Battery saving off (proposed)', kind: 'normal', tcs: ['TC-714'] },
      { id: 'done', label: 'Ready for jobs (proposed)', kind: 'success', tcs: ['TC-714'] },
      { id: 'refused', label: '“All the time” refused (proposed)', kind: 'edge', tcs: ['TC-715'] },
    ],
    render(ctx) {
      const s = ctx.state;
      const o = { title: L('Set up the Rider app', 'ರೈಡರ್ ಆ್ಯಪ್ ಸಿದ್ಧಪಡಿಸಿ'), sub: L('Kiran Naik · first sign-in', 'ಕಿರಣ್ ನಾಯ್ಕ್ · ಮೊದಲ ಸೈನ್ ಇನ್') };
      if (s === 'notifications') return page(ctx, { ...o, body: `${stepHead(1, 'TC-714')}${hero('bell-ring', L('Allow notifications', 'ನೋಟಿಫಿಕೇಶನ್ ಅನುಮತಿಸಿ'), L('So new jobs ring even when your phone is locked.', 'ಫೋನ್ ಲಾಕ್ ಆಗಿದ್ದರೂ ಹೊಸ ಕೆಲಸ ರಿಂಗ್ ಆಗಲು.'))}
        ${dialog(L('Allow Honnavar Rider to send you notifications?', 'ಹೊನ್ನಾವರ ರೈಡರ್ ನಿಮಗೆ ನೋಟಿಫಿಕೇಶನ್ ಕಳುಹಿಸಲು ಅನುಮತಿಸಬೇಕೇ?'), [[L('Allow', 'ಅನುಮತಿಸಿ'), 'location'], [L("Don't allow", 'ಅನುಮತಿಸಬೇಡಿ'), 'notifications']], 0)}` });
      if (s === 'location') return page(ctx, { ...o, body: `${stepHead(2, 'TC-714')}${hero('map-pin', L('Allow your location', 'ನಿಮ್ಮ ಸ್ಥಳ ಅನುಮತಿಸಿ'), L('Used only while you deliver an order, so the customer and the operator can see where the food is.', 'ನೀವು ಆರ್ಡರ್ ತಲುಪಿಸುವಾಗ ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ, ಊಟ ಎಲ್ಲಿದೆ ಎಂದು ಗ್ರಾಹಕ ಮತ್ತು ಆಪರೇಟರ್ ನೋಡಲು.'), 'sea')}
        ${dialog(L('Allow Honnavar Rider to access this device’s location?', 'ಹೊನ್ನಾವರ ರೈಡರ್ ಈ ಸಾಧನದ ಸ್ಥಳ ಬಳಸಲು ಅನುಮತಿಸಬೇಕೇ?'), [[L('While using the app', 'ಆ್ಯಪ್ ಬಳಸುವಾಗ'), 'background'], [L('Only this time', 'ಈ ಬಾರಿ ಮಾತ್ರ'), 'location'], [L("Don't allow", 'ಅನುಮತಿಸಬೇಡಿ'), 'refused']], 0)}` });
      if (s === 'background') return page(ctx, { ...o, body: `${stepHead(3, 'TC-714')}${hero('locate-fixed', L('Choose “Allow all the time”', '“ಯಾವಾಗಲೂ ಅನುಮತಿಸಿ” ಆರಿಸಿ'), L('Android needs this to keep sharing your location when the screen is off or Google Maps is open. It is used only during a delivery.', 'ಪರದೆ ಆಫ್ ಆಗಿದ್ದಾಗ ಅಥವಾ ಗೂಗಲ್ ಮ್ಯಾಪ್ ತೆರೆದಿದ್ದಾಗ ಸ್ಥಳ ಹಂಚಲು Android ಗೆ ಇದು ಬೇಕು. ಡೆಲಿವರಿ ಸಮಯದಲ್ಲಿ ಮಾತ್ರ ಬಳಕೆ.'), 'sea')}
        <div class="card pad"><div class="small muted" style="margin-bottom:6px">${L('Settings › Apps › Honnavar Rider › Location', 'ಸೆಟ್ಟಿಂಗ್ › ಆ್ಯಪ್ › ಹೊನ್ನಾವರ ರೈಡರ್ › ಸ್ಥಳ')}</div>
          <div class="nt-radio pick"${P.tcAttr('TC-714')}><span class="dot"></span><b>${L('Allow all the time', 'ಯಾವಾಗಲೂ ಅನುಮತಿಸಿ')}</b></div><div class="nt-radio"><span class="dot"></span>${L('Allow only while using the app', 'ಆ್ಯಪ್ ಬಳಸುವಾಗ ಮಾತ್ರ')}</div><div class="nt-radio"><span class="dot"></span>${L('Ask every time', 'ಪ್ರತಿ ಬಾರಿ ಕೇಳಿ')}</div><div class="nt-radio"><span class="dot"></span>${L("Don't allow", 'ಅನುಮತಿಸಬೇಡಿ')}</div></div>
        <div class="row wrap" style="--g:8px">${P.btn(L('Open settings', 'ಸೆಟ್ಟಿಂಗ್ ತೆರೆಯಿರಿ'), { attrs: 'data-to-state="battery"', icon: 'settings', lg: true })}${P.btn(L('Keep “while using” only', '“ಬಳಸುವಾಗ” ಮಾತ್ರ ಇರಲಿ'), { kind: 'ghost', attrs: 'data-to-state="refused"' })}</div>` });
      if (s === 'battery') return page(ctx, { ...o, body: `${stepHead(4, 'TC-714')}${hero('battery-full', L('Turn off battery saving for this app', 'ಈ ಆ್ಯಪ್‌ಗೆ ಬ್ಯಾಟರಿ ಉಳಿತಾಯ ಆಫ್ ಮಾಡಿ'), L('Some phones stop apps in the background. Set Honnavar Rider to “Unrestricted” so jobs and tracking keep working.', 'ಕೆಲವು ಫೋನ್‌ಗಳು ಹಿನ್ನೆಲೆಯ ಆ್ಯಪ್ ನಿಲ್ಲಿಸುತ್ತವೆ. ಕೆಲಸ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್ ನಡೆಯಲು ಹೊನ್ನಾವರ ರೈಡರ್ ಅನ್ನು “ನಿರ್ಬಂಧವಿಲ್ಲ” ಎಂದು ಹೊಂದಿಸಿ.'), 'warn')}
        <div class="card"><div class="list">${check('ok', 'smartphone', L('Xiaomi / Redmi', 'ಶಿಯೋಮಿ / ರೆಡ್‌ಮಿ'), L('Settings › Apps › Honnavar Rider › Battery saver › No restrictions; also turn on Autostart', 'ಸೆಟ್ಟಿಂಗ್ › ಆ್ಯಪ್ › ಹೊನ್ನಾವರ ರೈಡರ್ › ಬ್ಯಾಟರಿ ಸೇವರ್ › ನಿರ್ಬಂಧವಿಲ್ಲ; ಆಟೋಸ್ಟಾರ್ಟ್ ಆನ್ ಮಾಡಿ'), 'TC-714')}${check('ok', 'smartphone', L('Vivo / iQOO', 'ವಿವೊ / iQOO'), L('Settings › Battery › Background power use › Honnavar Rider › Allow', 'ಸೆಟ್ಟಿಂಗ್ › ಬ್ಯಾಟರಿ › ಹಿನ್ನೆಲೆ ವಿದ್ಯುತ್ ಬಳಕೆ › ಹೊನ್ನಾವರ ರೈಡರ್ › ಅನುಮತಿಸಿ'))}${check('ok', 'smartphone', L('Oppo / Realme', 'ಒಪ್ಪೊ / ರಿಯಲ್‌ಮಿ'), L('Settings › Battery › App battery management › Honnavar Rider › Allow background activity', 'ಸೆಟ್ಟಿಂಗ್ › ಬ್ಯಾಟರಿ › ಆ್ಯಪ್ ಬ್ಯಾಟರಿ ನಿರ್ವಹಣೆ › ಹೊನ್ನಾವರ ರೈಡರ್ › ಹಿನ್ನೆಲೆ ಚಟುವಟಿಕೆ ಅನುಮತಿಸಿ'))}${check('ok', 'smartphone', L('Samsung and others', 'ಸ್ಯಾಮ್‌ಸಂಗ್ ಮತ್ತು ಇತರೆ'), L('Settings › Apps › Honnavar Rider › Battery › Unrestricted', 'ಸೆಟ್ಟಿಂಗ್ › ಆ್ಯಪ್ › ಹೊನ್ನಾವರ ರೈಡರ್ › ಬ್ಯಾಟರಿ › ನಿರ್ಬಂಧವಿಲ್ಲ'))}</div></div>
        ${P.btn(L('Done: open settings for me', 'ಆಯಿತು: ಸೆಟ್ಟಿಂಗ್ ತೆರೆಯಿರಿ'), { attrs: 'data-to-state="done"', block: true, lg: true, icon: 'settings' })}` });
      if (s === 'refused') return page(ctx, { ...o, body: `${hero('map-pin-off', L('Location only while the app is open', 'ಆ್ಯಪ್ ತೆರೆದಾಗ ಮಾತ್ರ ಸ್ಥಳ'), '', 'warn')}
        ${P.banner('warn', `<b>${L('Customers will see “Location not available” when your phone is locked', 'ನಿಮ್ಮ ಫೋನ್ ಲಾಕ್ ಆದಾಗ ಗ್ರಾಹಕರು “ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ” ಎಂದು ನೋಡುತ್ತಾರೆ')}</b><br>${L('You can still take and deliver jobs. To fix it: Settings › Apps › Honnavar Rider › Location › Allow all the time.', 'ನೀವು ಕೆಲಸ ತೆಗೆದುಕೊಂಡು ತಲುಪಿಸಬಹುದು. ಸರಿಪಡಿಸಲು: ಸೆಟ್ಟಿಂಗ್ › ಆ್ಯಪ್ › ಹೊನ್ನಾವರ ರೈಡರ್ › ಸ್ಥಳ › ಯಾವಾಗಲೂ ಅನುಮತಿಸಿ.')}`, { tc: 'TC-715', icon: 'triangle-alert' })}
        <div class="card"><div class="list">${check('ok', 'circle-check', L('Notifications allowed', 'ನೋಟಿಫಿಕೇಶನ್ ಅನುಮತಿಸಲಾಗಿದೆ'), '')}${check('warn', 'map-pin', L('Location: only while using the app', 'ಸ್ಥಳ: ಆ್ಯಪ್ ಬಳಸುವಾಗ ಮಾತ್ರ'), L('The operator sees this on your rider card.', 'ಆಪರೇಟರ್ ಇದನ್ನು ನಿಮ್ಮ ರೈಡರ್ ಕಾರ್ಡ್‌ನಲ್ಲಿ ನೋಡುತ್ತಾರೆ.'), 'TC-715')}</div></div>
        <div class="row wrap" style="--g:8px">${P.btn(L('Fix in settings', 'ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಸರಿಪಡಿಸಿ'), { attrs: 'data-to-state="background"', icon: 'settings', lg: true })}${P.btn(L('Continue to jobs', 'ಕೆಲಸಗಳಿಗೆ ಮುಂದುವರಿಸಿ'), { kind: 'secondary', href: ctx.href('rider/jobs') })}</div>` });
      return page(ctx, { ...o, body: `${hero('circle-check-big', L('Ready for jobs', 'ಕೆಲಸಗಳಿಗೆ ಸಿದ್ಧ'), L('Everything is set. Go online from the Jobs screen when your shift starts.', 'ಎಲ್ಲವೂ ಸಿದ್ಧ. ಶಿಫ್ಟ್ ಆರಂಭವಾದಾಗ ಕೆಲಸಗಳ ಪರದೆಯಿಂದ ಆನ್‌ಲೈನ್ ಆಗಿ.'), 'sea', 'TC-714')}
        <div class="card"${P.tcAttr('TC-714')}><div class="list">${check('ok', 'bell-ring', L('Notifications allowed', 'ನೋಟಿಫಿಕೇಶನ್ ಅನುಮತಿಸಲಾಗಿದೆ'), L('New jobs ring on the lock screen', 'ಹೊಸ ಕೆಲಸ ಲಾಕ್ ಪರದೆಯಲ್ಲಿ ರಿಂಗ್ ಆಗುತ್ತದೆ'))}${check('ok', 'locate-fixed', L('Location: allowed all the time', 'ಸ್ಥಳ: ಯಾವಾಗಲೂ ಅನುಮತಿ'), L('Shared only during a delivery', 'ಡೆಲಿವರಿ ಸಮಯದಲ್ಲಿ ಮಾತ್ರ ಹಂಚಿಕೆ'))}${check('ok', 'battery-full', L('Battery: unrestricted', 'ಬ್ಯಾಟರಿ: ನಿರ್ಬಂಧವಿಲ್ಲ'), L('Jobs and tracking keep working in the background', 'ಕೆಲಸ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್ ಹಿನ್ನೆಲೆಯಲ್ಲಿ ನಡೆಯುತ್ತವೆ'))}</div></div>
        ${P.btn(L('Go to jobs', 'ಕೆಲಸಗಳಿಗೆ ಹೋಗಿ'), { href: ctx.href('rider/jobs'), block: true, lg: true })}` });
    },
  });

  /* ======================================================================
     Rider tracking during a delivery (TC-718)
     ====================================================================== */
  const lock = (time, note, tc) => `<div class="nt-lock"${P.tcAttr(tc)}><div class="clock">${time}</div><div class="date">${esc(L('Thursday, 17 December', 'ಗುರುವಾರ, ಡಿಸೆಂಬರ್ 17'))}</div>${note}</div>`;
  const lnote = (title, body, action) => `<div class="note"><div class="app">${P.logo}<span>${esc(L('Honnavar Rider · now', 'ಹೊನ್ನಾವರ ರೈಡರ್ · ಈಗ'))}</span></div><div class="title mt-2">${esc(title)}</div><div class="small muted">${esc(body)}</div>${action ? `<div class="mt-3">${action}</div>` : ''}</div>`;
  P.screen({
    id: 'rider/tracking', app: 'rider', order: 35, flow: 'F-A03', features: ['F-C07', 'F-A03'], title: ['Location during a delivery', 'ಡೆಲಿವರಿ ಸಮಯದ ಸ್ಥಳ'], tab: 'jobs',
    roles: ['Rider (own jobs only)'], next: ['rider/deliver'],
    states: [
      { id: 'sharing', label: 'Sharing location (phone locked)', kind: 'normal', tcs: [] },
      { id: 'paused', label: 'Tracking paused (proposed)', kind: 'edge', tcs: ['TC-718'] },
      { id: 'resumed', label: 'Tracking on again', kind: 'success', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const o = { title: L('Order #1027 · tracking', 'ಆರ್ಡರ್ #1027 · ಟ್ರ್ಯಾಕಿಂಗ್'), back: ctx.href('rider/job', { no: 1027 }), noTabs: false, tab: 'jobs' };
      if (s === 'paused') return page(ctx, { ...o, body: `${lock('15:42', lnote(L('Tracking paused: tap to resume', 'ಟ್ರ್ಯಾಕಿಂಗ್ ನಿಂತಿದೆ: ಮುಂದುವರಿಸಲು ಒತ್ತಿ'), L('Order #1027: the customer cannot see where the food is. Do not close the app during a delivery.', 'ಆರ್ಡರ್ #1027: ಊಟ ಎಲ್ಲಿದೆ ಎಂದು ಗ್ರಾಹಕರಿಗೆ ಕಾಣುತ್ತಿಲ್ಲ. ಡೆಲಿವರಿ ಸಮಯದಲ್ಲಿ ಆ್ಯಪ್ ಮುಚ್ಚಬೇಡಿ.'), P.btn(L('Resume tracking', 'ಟ್ರ್ಯಾಕಿಂಗ್ ಮುಂದುವರಿಸಿ'), { block: true, attrs: 'data-to-state="resumed"', icon: 'locate-fixed' })), 'TC-718')}
        <div class="card"><div class="list">${check('warn', 'layout-dashboard', L('Operator console', 'ಆಪರೇಟರ್ ಕನ್ಸೋಲ್'), L('Ravi Naik · #1027 · Location stopped 1 min ago', 'ರವಿ ನಾಯ್ಕ್ · #1027 · 1 ನಿಮಿಷದ ಹಿಂದೆ ಸ್ಥಳ ನಿಂತಿದೆ'), 'TC-718')}${check('warn', 'smartphone', L('Customer’s map', 'ಗ್ರಾಹಕರ ನಕ್ಷೆ'), L('Last position shown with “last seen 1 min ago”', 'ಕೊನೆಯ ಸ್ಥಳವನ್ನು “1 ನಿಮಿಷದ ಹಿಂದೆ ಕಂಡದ್ದು” ಎಂದು ತೋರಿಸಲಾಗುತ್ತದೆ'), 'TC-718')}</div></div>
        <p class="small muted">${L('Sent when no location has arrived for 60 seconds during a delivery, for example after the app was swiped away.', 'ಡೆಲಿವರಿ ಸಮಯದಲ್ಲಿ 60 ಸೆಕೆಂಡ್ ಸ್ಥಳ ಬಾರದಿದ್ದಾಗ ಕಳುಹಿಸಲಾಗುತ್ತದೆ, ಉದಾಹರಣೆಗೆ ಆ್ಯಪ್ ಸ್ವೈಪ್ ಮಾಡಿ ಮುಚ್ಚಿದಾಗ.')}</p>` });
      if (s === 'resumed') return page(ctx, { ...o, body: `${P.ui.success({ icon: 'locate-fixed', title: L('Tracking is on again', 'ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತೆ ಆನ್ ಆಗಿದೆ'), body: L('The customer and the operator see your live location for order #1027 again. Locations saved while you were offline were sent.', 'ಆರ್ಡರ್ #1027 ಗೆ ನಿಮ್ಮ ನೇರ ಸ್ಥಳ ಗ್ರಾಹಕ ಮತ್ತು ಆಪರೇಟರ್‌ಗೆ ಮತ್ತೆ ಕಾಣುತ್ತದೆ. ಆಫ್‌ಲೈನ್ ಸಮಯದ ಸ್ಥಳಗಳನ್ನು ಕಳುಹಿಸಲಾಗಿದೆ.'), action: P.btn(L('Back to the job', 'ಕೆಲಸಕ್ಕೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('rider/job', { no: 1027 }), lg: true }) })}` });
      return page(ctx, { ...o, body: `${lock('15:31', lnote(L('Delivery in progress · sharing location', 'ಡೆಲಿವರಿ ನಡೆಯುತ್ತಿದೆ · ಸ್ಥಳ ಹಂಚಿಕೆ'), L('Order #1027 to Mohammed Sheikh. Location is shared until the order is delivered.', 'ಮೊಹಮ್ಮದ್ ಶೇಖ್ ಅವರಿಗೆ ಆರ್ಡರ್ #1027. ಆರ್ಡರ್ ತಲುಪುವವರೆಗೆ ಸ್ಥಳ ಹಂಚಲಾಗುತ್ತದೆ.'), ''))}
        ${P.banner('info', L('This notice stays on the phone during a delivery, so Android keeps the app running with the screen off or Google Maps open.', 'ಡೆಲಿವರಿ ಸಮಯದಲ್ಲಿ ಈ ಸೂಚನೆ ಫೋನ್‌ನಲ್ಲಿ ಇರುತ್ತದೆ, ಆದ್ದರಿಂದ ಪರದೆ ಆಫ್ ಆಗಿದ್ದರೂ ಅಥವಾ ಗೂಗಲ್ ಮ್ಯಾಪ್ ತೆರೆದಿದ್ದರೂ Android ಆ್ಯಪ್ ನಡೆಸುತ್ತದೆ.'), { icon: 'info' })}` });
    },
  });
})();
