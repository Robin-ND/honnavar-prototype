/* Rider (delivery agent) app: shift on/off, assigned jobs, pick up, proof of delivery,
   "could not deliver", cash collected, handover and daily earnings (F-A01 to F-A04),
   plus the rider access checks (TC-677, TC-684, TC-285).
   Signed-in rider: Ravi Naik (RDR-001, 9000000201) unless a test case needs another.
   Main path: jobs (offline) -> online -> new job -> accept -> job -> picked up -> deliver (code)
   -> cash -> delivered; job -> could not deliver -> done; cash -> handover -> done. */
(function () {
  const P = window.P, { esc, icon: ic, L } = P;

  /* ---------- local styles (rider app only) ---------- */
  const CSS = `
  .shell-m .rd-wrap { padding: 14px var(--gutter) 28px; }
  .bodyw:has(.rd-wrap) { display: flex; flex-direction: column; }
  .bodyw:has(.rd-wrap) > .inner { flex: 1 0 auto; width: 100%; }
  .rd-head h1 { font-size: 24px; }
  .rd-card { padding: 14px 16px; display: flex; flex-direction: column; gap: 12px; }
  .rd-r1 { display: flex; align-items: center; gap: 8px 10px; flex-wrap: wrap; }
  .rd-no { font-weight: 780; font-size: 20px; font-stretch: var(--wdth-head); font-variant-numeric: tabular-nums; }
  .rd-age { margin-left: auto; font-size: 13.5px; color: var(--ink-3); display: inline-flex; gap: 4px; align-items: center; font-weight: 600; }
  .rd-age .lucide { width: 15px; height: 15px; }
  .rd-legs { display: flex; flex-direction: column; gap: 10px; }
  .rd-leg { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 2px 10px; align-items: start; }
  .rd-leg .ic { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; background: var(--surface-2); color: var(--ink-2); border: 1px solid var(--line); }
  .rd-leg .ic.sea { color: var(--sea-600); }
  .rd-leg .ic .lucide { width: 18px; height: 18px; }
  .rd-leg b { font-weight: 720; display: block; line-height: 1.3; }
  .rd-leg .small { color: var(--ink-2); }
  .rd-r2 { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; font-size: 14.5px; color: var(--ink-2); }
  .rd-r2 > span { display: inline-flex; align-items: center; gap: 5px; }
  .rd-r2 .lucide { width: 16px; height: 16px; color: var(--ink-3); }
  .rd-r2 .money { color: var(--ink); font-size: 16px; }
  .rd-pay { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; color: var(--ink); }
  .rd-pay .lucide { width: 17px; height: 17px; }
  .rd-act { display: flex; gap: 10px; flex-wrap: wrap; }
  .rd-act > .btn { flex: 1 1 130px; }
  .rd-shift { display: flex; align-items: center; gap: 14px; padding: 16px; }
  .rd-shift .sic { width: 48px; height: 48px; border-radius: 16px; display: grid; place-items: center; background: var(--closed-bg); color: var(--closed); flex: none; }
  .rd-shift .sic.on { background: var(--open-bg); color: var(--open); }
  .rd-shift .sic .lucide { width: 24px; height: 24px; }
  .rd-big { font-size: 20px; font-weight: 760; font-stretch: var(--wdth-head); line-height: 1.25; }
  .rd-swbtn { border: 0; background: transparent; padding: 9px 0 9px 6px; min-height: 48px; display: inline-flex; align-items: center; }
  .rd-swbtn[disabled] { opacity: .5; }
  .rd-swbtn .switch { pointer-events: none; }
  .rd-sec { display: flex; flex-direction: column; gap: 10px; }
  .rd-sec-h { display: flex; align-items: center; gap: 8px; justify-content: space-between; flex-wrap: wrap; }
  .rd-addr { font-size: 15.5px; line-height: 1.45; }
  .rd-lm { display: flex; gap: 8px; align-items: flex-start; padding: 10px 12px; border-radius: var(--r-md); background: var(--surface-2); border: 1px solid var(--line); font-size: 15px; }
  .rd-lm .lucide { width: 18px; height: 18px; color: var(--sea-600); flex: none; margin-top: 2px; }
  .rd-lm b { font-weight: 720; }
  .rd-voice { display: flex; align-items: center; gap: 10px; padding: 8px 12px 8px 8px; border-radius: var(--r-md); background: var(--sea-50); border: 1px solid var(--sea-200); color: var(--sea-700); font-size: 14px; font-weight: 650; }
  .rd-voice .play { width: 40px; height: 40px; border-radius: 50%; border: 0; background: var(--sea-600); color: #fff; display: grid; place-items: center; flex: none; }
  .rd-voice .play .lucide { width: 18px; height: 18px; }
  .rd-voice .wave { flex: 1; min-width: 40px; height: 22px; background: repeating-linear-gradient(90deg, rgb(14 110 103 / .45) 0 3px, transparent 3px 6px); -webkit-mask: linear-gradient(0deg, transparent 0 20%, #000 20% 80%, transparent 80%); border-radius: 3px; }
  .rd-voice .wave.half { background: linear-gradient(90deg, transparent 0 45%, #fff0 45%), repeating-linear-gradient(90deg, rgb(14 110 103 / .9) 0 3px, transparent 3px 6px); }
  .rd-items { display: flex; flex-direction: column; gap: 4px; font-size: 14.5px; }
  .rd-items div { display: flex; gap: 8px; align-items: baseline; }
  .rd-items .q { font-weight: 760; min-width: 28px; font-variant-numeric: tabular-nums; }
  .rd-step { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; font-size: 13.5px; font-weight: 650; color: var(--ink-3); }
  .rd-step .on { color: var(--ink); }
  .rd-step .dn { color: var(--success); }
  .rd-step .lucide { width: 15px; height: 15px; }
  .rd-codein input { letter-spacing: .5em; font-size: 26px; font-weight: 760; text-align: center; }
  .rd-photo { min-height: 132px; border-radius: var(--r-md); border: 2px dashed var(--line-2); background: var(--surface-2); display: flex; flex-direction: column; gap: 6px; align-items: center; justify-content: center; color: var(--ink-3); font-weight: 650; font-size: 14.5px; padding: 12px; text-align: center; }
  .rd-photo .lucide { width: 30px; height: 30px; }
  .rd-photo.has { border-style: solid; border-color: var(--line); background: linear-gradient(160deg, #e9dccb, #d8c3a8); color: var(--ink); }
  .rd-tl { display: flex; flex-direction: column; gap: 2px; }
  .rd-tl > div { display: grid; grid-template-columns: 54px 20px minmax(0, 1fr); gap: 8px; align-items: center; font-size: 14px; min-height: 26px; }
  .rd-tl .t { font-variant-numeric: tabular-nums; color: var(--ink-3); font-weight: 650; }
  .rd-tl .lucide { width: 16px; height: 16px; color: var(--success); }
  .rd-sum { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 8px 14px; font-size: 15px; align-items: baseline; }
  .rd-sum .tot { font-weight: 780; font-size: 18px; }
  .rd-sum .r { text-align: right; font-variant-numeric: tabular-nums; font-weight: 700; }
  .rd-rows { display: flex; flex-direction: column; gap: 8px; }
  .rd-row { padding: 10px 12px; }
  .rd-ok { color: var(--success); font-weight: 700; }
  .rd-bad { color: var(--danger); font-weight: 700; }
  .rd-ok .lucide, .rd-bad .lucide { width: 15px; height: 15px; vertical-align: -2px; }
  .rd-kpis { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  @container app (min-width: 700px) { .rd-kpis { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  .rd-kpis .kpi .v { font-size: 24px; }
  .rd-reason { cursor: pointer; align-items: center; }
  .rd-reason input { position: absolute; opacity: 0; pointer-events: none; }
  .rd-reason .lucide { width: 20px; height: 20px; color: var(--ink-2); flex: none; }
  .rd-reason:has(input:checked) { border-color: var(--tile-600); background: var(--tile-50); }
  .rd-reason:has(input:checked) .radio { border-color: var(--tile-600); }
  .rd-reason:has(input:checked) .radio::after { content: ""; width: 10px; height: 10px; border-radius: 50%; background: var(--tile-600); }
  .rd-reasons { display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); }
  @container app (min-width: 700px) { .rd-reasons { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .field.invalid .rd-reason { border-color: var(--danger); }
  .rd-seg { width: 100%; }
  .rd-seg button .lucide { width: 18px; height: 18px; }
  .rd-hid { display: none !important; }
  .rd-alert { display: flex; gap: 10px; align-items: center; font-weight: 720; font-size: 15px; }
  .rd-alert .bell { width: 40px; height: 40px; border-radius: 13px; background: var(--saffron-100); color: var(--warning); display: grid; place-items: center; flex: none; }
  .rd-alert .bell .lucide { width: 22px; height: 22px; }
  .rd-hidden-box { display: flex; gap: 10px; align-items: flex-start; padding: 12px 14px; border-radius: var(--r-md); background: var(--closed-bg); color: var(--closed); font-size: 14.5px; }
  .rd-hidden-box .lucide { width: 20px; height: 20px; flex: none; margin-top: 1px; }
  .rd-e2e { padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; }
  .rd-chain { display: flex; flex-wrap: wrap; gap: 2px 6px; font-size: 13px; color: var(--ink-2); }
  .rd-chain span { white-space: nowrap; }
  .rd-chain .num { font-weight: 700; color: var(--ink); }
  `;
  if (!document.getElementById('rider-css')) { const s = document.createElement('style'); s.id = 'rider-css'; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- data + rules ---------- */
  // The signed-in rider: Ravi Naik (RDR-001), or the new demo rider Kiran Naik after a fresh sign-in.
  const ME = 'RDR-001';
  const me = () => (P.person('rider') || {}).id || ME;
  const PAY_PER = 30;          // pay per delivery (assumption, to confirm)
  const CASH_LIMIT = 5000;     // cash limit (assumption in TC-597)
  const TRIES = 3;             // delivery-code tries (assumption in TC-582)
  const OPS_PHONE = '9000000001';
  // 4-digit customer codes from the proof-of-delivery rows (POD-xxx); others are demo codes
  const CODES = { 1001: '4821', 1002: '7305', 1009: '3091', 1011: '5512', 1012: '8840', 1034: '6620' };
  const codeOf = (no) => CODES[no] || '2580';
  const TRY_STORE = (P.store.riderTries = P.store.riderTries || {});

  const order = (no) => P.order(no) || P.order(1009);
  const kit = (o) => P.kitchen(o.kitchen);
  const cust = (o) => P.customer(o.customer);
  const addr = (o) => P.address(o.address);
  const isCod = (o) => o.payment === 'cod';
  const nItems = (o) => o.items.reduce((n, i) => n + i.qty, 0);
  const dishKn = (o, name) => { const d = P.dishes(o.kitchen).find((x) => x.name.en === name); return d ? P.nm(d.name) : name; };
  const pad = (n) => String(n).padStart(2, '0');
  const at = (o, min) => { const d = new Date(o.placedAt.replace(' ', 'T') + ':00'); d.setMinutes(d.getMinutes() + min); return d; };
  const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const MON = [['Jan', 'ಜನ'], ['Feb', 'ಫೆಬ್ರ'], ['Mar', 'ಮಾರ್ಚ್'], ['Apr', 'ಏಪ್ರಿ'], ['May', 'ಮೇ'], ['Jun', 'ಜೂನ್'], ['Jul', 'ಜುಲೈ'], ['Aug', 'ಆಗ'], ['Sep', 'ಸೆಪ್ಟೆಂ'], ['Oct', 'ಅಕ್ಟೋ'], ['Nov', 'ನವೆಂ'], ['Dec', 'ಡಿಸೆಂ']];
  const dm = (d) => `${d.getDate()} ${L(...MON[d.getMonth()])}`;
  // Order history steps (minutes after placing), as in the end-to-end test cases
  const STEPS = [[0, 'Placed', 'ಆರ್ಡರ್ ಆಗಿದೆ'], [2, 'Restaurant accepted', 'ರೆಸ್ಟೋರೆಂಟ್ ಒಪ್ಪಿದೆ'], [3, 'Rider assigned', 'ರೈಡರ್ ನಿಯೋಜನೆ'], [6, 'Preparing', 'ತಯಾರಾಗುತ್ತಿದೆ'], [26, 'Ready', 'ಸಿದ್ಧವಾಗಿದೆ'], [30, 'Picked up', 'ಪಿಕ್ ಅಪ್ ಆಗಿದೆ'], [42, 'Delivered', 'ತಲುಪಿಸಲಾಗಿದೆ']];
  const EXPECT_MIN = P.D.deliveryMinutes || 40;
  const riderLine = (id) => { const r = P.rider(id); return r ? `${r.name} · ${r.id}` : id; };
  const toConfirm = () => L('(to confirm)', '(ದೃಢೀಕರಿಸಬೇಕು)');

  /* ---------- page wrapper ---------- */
  // Tab screens on the phone show the wordmark with the page heading in the body; pushed screens show a title + back.
  function page(ctx, o) {
    const m = ctx.device === 'mobile';
    const sub = o.sub ?? riderLine(o.who || me());
    const inHead = m && !o.back;
    const body = `<div class="rd-wrap stack" style="--g:16px">${inHead && o.title ? `<div class="rd-head"><h1 class="title">${esc(o.title)}</h1>${sub ? `<div class="small muted">${ic('user-round', 'i-14')} ${esc(sub)}</div>` : ''}</div>` : ''}${o.body}</div>`;
    return P.shell(ctx, { title: inHead ? '' : o.title, sub: inHead ? '' : sub, back: o.back, tab: o.tab, body, footer: o.footer, overlay: o.overlay, actions: o.actions, noTabs: o.noTabs ?? (m && !!o.back) });
  }
  const callBtn = (label, phone, o = {}) => P.btn(label, { kind: 'sea', icon: 'phone', href: 'tel:' + phone, tc: o.tc, block: o.block, attrs: `aria-label="${esc(label)} ${esc(phone)}"` });
  const callOps = (o = {}) => callBtn(L('Call operator', 'ಆಪರೇಟರ್‌ಗೆ ಕರೆ'), OPS_PHONE, o);
  const mapsUrl = (a) => `https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lng}`;
  const mapsBtn = (a, o = {}) => P.btn(L('Open in Google Maps', 'Google Maps ನಲ್ಲಿ ತೆರೆಯಿರಿ'), { kind: 'sea', icon: 'navigation', href: mapsUrl(a), block: o.block, tc: o.tc, attrs: 'target="_blank" rel="noopener"' });
  const payLine = (o, done) => isCod(o)
    ? `<span class="rd-pay">${ic('banknote')}${done ? L('Cash collected', 'ಪಡೆದ ನಗದು') : L('Collect cash', 'ನಗದು ಪಡೆಯಿರಿ')} <span class="money">${P.money(o.total)}</span></span>`
    : `<span class="rd-pay">${ic('smartphone')}${L('Paid by UPI · collect nothing', 'UPI ಮೂಲಕ ಪಾವತಿಯಾಗಿದೆ · ಏನೂ ಪಡೆಯಬೇಡಿ')}</span>`;
  const sumRow = (k, v, cls = '') => `<span class="${cls}">${k}</span><span class="r ${cls}">${v}</span>`;
  const rowCard = (tc, left, right) => `<div class="card flat rd-row"${P.tcAttr(tc)}><div class="row between wrap" style="--g:6px 12px"><span class="small">${left}</span><span class="small">${right}</span></div></div>`;
  const okTxt = (t) => `<span class="rd-ok">${ic('check')} ${esc(t)}</span>`;
  const badTxt = (t) => `<span class="rd-bad">${ic('circle-x')} ${esc(t)}</span>`;

  /* ---------- job card (list) ---------- */
  function legs(o, opt = {}) {
    const k = kit(o), a = addr(o);
    return `<div class="rd-legs">
      <div class="rd-leg"><span class="ic">${ic('chef-hat')}</span><div><b>${esc(P.nm(k.name))}</b><div class="small">${ic('map-pin', 'i-14')} ${esc(k.landmark)}</div></div></div>
      <div class="rd-leg"><span class="ic sea">${ic('house')}</span><div>${opt.hideCustomer ? `<b>${esc(a.street.split(',').pop().trim())}</b><div class="small">${L('Customer details hidden', 'ಗ್ರಾಹಕರ ವಿವರ ಮರೆಮಾಡಲಾಗಿದೆ')}</div>` : `<b>${esc(a.street)}</b><div class="small">${ic('map-pin', 'i-14')} ${esc(a.landmark)}</div>`}</div></div>
    </div>`;
  }
  function jobCard(ctx, no, opt = {}) {
    const o = order(no);
    const st = opt.status || o.status;
    return `<article class="card rd-card ${opt.attention ? 'attention' : ''}"${P.tcAttr(opt.tc)}>
      <div class="rd-r1"><span class="rd-no">#${o.no}</span>${P.status(st)}${opt.age ? `<span class="rd-age">${ic('clock')}${esc(opt.age)}</span>` : ''}</div>
      ${legs(o, opt)}
      <div class="rd-r2"><span>${ic('package')}${nItems(o)} ${L('items', 'ಐಟಂಗಳು')}</span><span class="money">${P.money(o.total)}</span>${payLine(o)}</div>
      ${opt.act ? `<div class="rd-act">${opt.act}</div>` : ''}
    </article>`;
  }

  /* ---------- shift card ---------- */
  function shiftCard(o) {
    const on = !!o.on;
    return `<section class="card rd-shift"${P.tcAttr(o.tc)}>
      <span class="sic ${on ? 'on' : ''}">${ic(on ? 'bike' : 'moon')}</span>
      <div class="grow"><div class="rd-big">${on ? L('You are online', 'ನೀವು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ') : L('You are offline', 'ನೀವು ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದೀರಿ')}</div><div class="small muted"${P.tcAttr(o.lineTc)}>${o.line || ''}</div></div>
      <button class="rd-swbtn" type="button" role="switch" aria-checked="${on}" aria-label="${on ? L('Go offline', 'ಆಫ್‌ಲೈನ್ ಆಗಿ') : L('Go online', 'ಆನ್‌ಲೈನ್ ಆಗಿ')}"${o.disabled ? ' disabled' : ''}${o.to ? ` data-to-state="${o.to}"` : ''}><span class="switch" aria-checked="${on}"></span></button>
    </section>`;
  }
  const onlineLine = () => L('Since 11:00 · the operator board shows you as Available', '11:00 ರಿಂದ · ಆಪರೇಟರ್ ಬೋರ್ಡ್‌ನಲ್ಲಿ ನೀವು ಲಭ್ಯ ಎಂದು ಕಾಣುತ್ತೀರಿ');

  /* =====================================================================
     rider/jobs : shift switch + assigned jobs (F-A01, F-A02)
     ===================================================================== */
  P.screen({
    id: 'rider/jobs', app: 'rider', fresh: 'off', order: 10, flow: 'F-A01', features: ['F-A01', 'F-A02', 'F-A04', 'F-X07'], tab: 'jobs', roles: ['Rider'],
    title: ['Jobs and shift', 'ಕೆಲಸ ಮತ್ತು ಶಿಫ್ಟ್'], next: ['rider/job'],
    states: [
      { id: 'normal', label: 'My jobs', kind: 'data', tcs: ['TC-146', 'TC-677'] },
      { id: 'off', label: 'Off shift', kind: 'normal', tcs: ['TC-149'] },
      { id: 'online', label: 'Online, no jobs yet', kind: 'empty', tcs: ['TC-146'] },
      { id: 'new-job', label: 'New job: accept or skip', kind: 'data', tcs: ['TC-153'] },
      { id: 'skip', label: 'Skip: confirm', kind: 'edge', tcs: ['TC-154'] },
      { id: 'skipped', label: 'Job skipped', kind: 'success', tcs: ['TC-154'] },
      { id: 'cant-offline', label: 'Go offline with an order', kind: 'validation', tcs: ['TC-148', 'TC-596'] },
      { id: 'race', label: 'Job arrives as you go offline', kind: 'edge', tcs: ['TC-600'] },
      { id: 'shift-edges', label: 'Shift edge cases', kind: 'edge', tcs: ['TC-151', 'TC-152', 'TC-557', 'TC-558'] },
      { id: 'inactive', label: 'Inactive rider', kind: 'denied', tcs: ['TC-147', 'TC-556', 'TC-156'] },
      { id: 'no-session', label: 'Not signed in', kind: 'denied', tcs: ['TC-150'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'offline', label: 'No network', kind: 'offline', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const T = L('Jobs', 'ಕೆಲಸಗಳು');
      const pg = (body, o = {}) => page(ctx, { title: T, tab: 'jobs', body, ...o });
      const histLink = `<a class="card flat li" href="${ctx.href('rider/history')}">${ic('list-clock')}<span class="grow">${L('Job history and order timelines', 'ಕೆಲಸದ ಇತಿಹಾಸ ಮತ್ತು ಆರ್ಡರ್ ಹಂತಗಳು')}</span>${ic('chevron-right')}</a>`;
      const openBtn = (no, label) => P.btn(label || L('Open job', 'ಕೆಲಸ ತೆರೆಯಿರಿ'), { href: ctx.href('rider/job', { no }), icon: 'arrow-right' });
      const onlineWait = (extra = '') => `${shiftCard({ on: true, line: onlineLine(), lineTc: s === 'online' ? 'TC-146' : null, to: 'off' })}
        ${P.ui.empty({ icon: 'package-search', title: L('Waiting for a job', 'ಕೆಲಸಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ'), body: L('The operator assigns jobs. A new job rings loudly, even with the screen off.', 'ಆಪರೇಟರ್ ಕೆಲಸ ನೀಡುತ್ತಾರೆ. ಹೊಸ ಕೆಲಸ ಬಂದಾಗ ಸ್ಕ್ರೀನ್ ಆಫ್ ಇದ್ದರೂ ಜೋರಾಗಿ ರಿಂಗ್ ಆಗುತ್ತದೆ.'), action: extra })}`;

      if (s === 'loading') return pg(shiftCard({ on: true, line: L('Checking your shift…', 'ನಿಮ್ಮ ಶಿಫ್ಟ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…'), disabled: true }) + P.ui.loading('list', 3));
      if (s === 'error') return pg(P.ui.error({ body: L('Your jobs could not be loaded. Check your internet and try again. Call the operator if a job is urgent.', 'ನಿಮ್ಮ ಕೆಲಸಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ತುರ್ತು ಇದ್ದರೆ ಆಪರೇಟರ್‌ಗೆ ಕರೆ ಮಾಡಿ.') }) + `<div class="center">${callOps()}</div>`);
      if (s === 'off') return pg(`${shiftCard({ on: false, line: L('Tap the switch to start your shift', 'ಶಿಫ್ಟ್ ಆರಂಭಿಸಲು ಸ್ವಿಚ್ ಒತ್ತಿ'), to: 'online' })}
        ${P.ui.empty({ icon: 'moon', title: L('No jobs while offline', 'ಆಫ್‌ಲೈನ್‌ನಲ್ಲಿ ಕೆಲಸಗಳಿಲ್ಲ'), body: L('The operator board shows you as Offline, so you are not offered any job until you go online.', 'ಆಪರೇಟರ್ ಬೋರ್ಡ್‌ನಲ್ಲಿ ನೀವು ಆಫ್‌ಲೈನ್ ಎಂದು ಕಾಣುತ್ತೀರಿ; ಆನ್‌ಲೈನ್ ಆಗುವವರೆಗೆ ಯಾವ ಕೆಲಸವೂ ಬರುವುದಿಲ್ಲ.'), tc: 'TC-149', action: P.btn(L('Go online', 'ಆನ್‌ಲೈನ್ ಆಗಿ'), { lg: true, icon: 'power', attrs: 'data-to-state="online"' }) })}${histLink}`);
      if (s === 'online') return pg(onlineWait(P.btn(L('New job arrives (demo)', 'ಹೊಸ ಕೆಲಸ ಬರುತ್ತದೆ (ಡೆಮೊ)'), { kind: 'secondary', icon: 'bell-ring', attrs: 'data-to-state="new-job"' })));
      if (s === 'new-job' || s === 'skip') {
        const o = order(1009), a = addr(o);
        const sheet = s === 'new-job'
          ? `<div class="stack" style="--g:14px"><div class="rd-alert"${P.tcAttr('TC-153')}><span class="bell">${ic('bell-ring')}</span><div class="grow">${L('New job from the operator', 'ಆಪರೇಟರ್‌ರಿಂದ ಹೊಸ ಕೆಲಸ')}<div class="small muted">${L('Push alert with a loud ring · 18:14', 'ಜೋರಾದ ರಿಂಗ್ ಜೊತೆ ಪುಶ್ ಅಲರ್ಟ್ · 18:14')}</div></div></div>
              ${jobCard(ctx, 1009, { status: 'ready', attention: true })}
              <div class="rd-lm"${P.tcAttr('TC-153')}>${ic('map-pin')}<div><b>${L('Landmark', 'ಹೆಗ್ಗುರುತು')}:</b> ${esc(a.landmark)}<div class="small muted">${esc(a.house)}, ${esc(a.street)}</div></div></div>
              <div class="rd-act">${P.btn(L('Skip', 'ಬಿಟ್ಟುಬಿಡಿ'), { kind: 'secondary', lg: true, attrs: 'data-to-state="skip"' })}${P.btn(L('Accept job', 'ಕೆಲಸ ಒಪ್ಪಿಕೊಳ್ಳಿ'), { lg: true, icon: 'check', href: ctx.href('rider/job', { no: 1009 }) })}</div></div>`
          : `<div class="stack" style="--g:14px"><h2 class="modal-h">${L('Skip job #1009?', 'ಕೆಲಸ #1009 ಬಿಟ್ಟುಬಿಡುವುದೇ?')}</h2>
              <p class="muted"${P.tcAttr('TC-154')}>${L('The order goes back to the operator, who assigns another rider. Your skip is recorded with the time.', 'ಆರ್ಡರ್ ಆಪರೇಟರ್‌ಗೆ ಹಿಂತಿರುಗುತ್ತದೆ; ಅವರು ಬೇರೆ ರೈಡರ್‌ಗೆ ನೀಡುತ್ತಾರೆ. ನೀವು ಬಿಟ್ಟಿದ್ದು ಸಮಯದೊಂದಿಗೆ ದಾಖಲಾಗುತ್ತದೆ.')}</p>
              <div class="rd-act">${P.btn(L('Back', 'ಹಿಂದೆ'), { kind: 'secondary', lg: true, attrs: 'data-to-state="new-job"' })}${P.btn(L('Skip job', 'ಕೆಲಸ ಬಿಟ್ಟುಬಿಡಿ'), { kind: 'danger', lg: true, attrs: 'data-to-state="skipped"' })}</div></div>`;
        return pg(onlineWait(), { overlay: P.ui.sheet(sheet) });
      }
      if (s === 'skipped') return pg(`${shiftCard({ on: true, line: onlineLine(), to: 'off' })}
        ${P.ui.success({ icon: 'undo-2', title: L('Job #1009 skipped', 'ಕೆಲಸ #1009 ಬಿಡಲಾಗಿದೆ'), body: L('Sent back to the operator at 18:15. Your skip is recorded on the order. You stay online for the next job.', '18:15 ಕ್ಕೆ ಆಪರೇಟರ್‌ಗೆ ಹಿಂತಿರುಗಿಸಲಾಗಿದೆ. ನೀವು ಬಿಟ್ಟಿದ್ದು ಆರ್ಡರ್‌ನಲ್ಲಿ ದಾಖಲಾಗಿದೆ. ಮುಂದಿನ ಕೆಲಸಕ್ಕೆ ಆನ್‌ಲೈನ್‌ನಲ್ಲೇ ಇದ್ದೀರಿ.'), tc: 'TC-154' })}`);
      if (s === 'inactive') return pg(`${shiftCard({ on: false, line: L('Account inactive', 'ಖಾತೆ ನಿಷ್ಕ್ರಿಯ'), disabled: true })}
        ${P.banner('err', `<b>${L('Refused: your account is inactive', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ನಿಮ್ಮ ಖಾತೆ ನಿಷ್ಕ್ರಿಯವಾಗಿದೆ')}</b><br>${L('Prakash Shet (RDR-003) cannot go online. Go online tapped at 11:00 on 12 Dec was not saved; no shift was started.', 'ಪ್ರಕಾಶ್ ಶೇಟ್ (RDR-003) ಆನ್‌ಲೈನ್ ಆಗಲಾಗದು. 12 ಡಿಸೆಂ 11:00 ಕ್ಕೆ ಒತ್ತಿದ ಆನ್‌ಲೈನ್ ಉಳಿಸಲಾಗಿಲ್ಲ; ಶಿಫ್ಟ್ ಆರಂಭವಾಗಿಲ್ಲ.')}`, { tc: ['TC-147', 'TC-556'], icon: 'shield-x' })}
        ${P.banner('info', L('While inactive the operator cannot assign you a job either: the assignment is refused with “rider inactive”.', 'ನಿಷ್ಕ್ರಿಯವಾಗಿರುವಾಗ ಆಪರೇಟರ್ ಕೂಡ ನಿಮಗೆ ಕೆಲಸ ನೀಡಲಾಗದು: “ರೈಡರ್ ನಿಷ್ಕ್ರಿಯ” ಎಂದು ತಿರಸ್ಕರಿಸಲಾಗುತ್ತದೆ.'), { tc: 'TC-156', icon: 'ban' })}
        <div>${callOps({ block: true })}</div>`, { who: 'RDR-003' });
      if (s === 'no-session') return pg(P.ui.denied({ title: L('Sign in to go online', 'ಆನ್‌ಲೈನ್ ಆಗಲು ಸೈನ್ ಇನ್ ಮಾಡಿ'), body: L('Refused: going online or offline needs a signed-in rider. Your status was not changed.', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆನ್‌ಲೈನ್ ಅಥವಾ ಆಫ್‌ಲೈನ್ ಆಗಲು ಸೈನ್ ಇನ್ ಆಗಿರಬೇಕು. ನಿಮ್ಮ ಸ್ಥಿತಿ ಬದಲಾಗಿಲ್ಲ.'), tc: 'TC-150', action: P.btn(L('Sign in', 'ಸೈನ್ ಇನ್'), { href: ctx.href('rider/login'), lg: true, icon: 'log-in' }) }), { sub: L('Not signed in', 'ಸೈನ್ ಇನ್ ಆಗಿಲ್ಲ'), noTabs: true });
      if (s === 'cant-offline') return pg(`${P.banner('err', `<b>${L('You cannot go offline yet', 'ನೀವು ಈಗ ಆಫ್‌ಲೈನ್ ಆಗಲಾಗದು')}</b><br>${L('Refused: order #1029 is still with you (picked up 12:45). Deliver it, or mark could not deliver, then go offline.', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆರ್ಡರ್ #1029 ಇನ್ನೂ ನಿಮ್ಮ ಬಳಿ ಇದೆ (12:45 ಕ್ಕೆ ಪಿಕ್ ಅಪ್). ಅದನ್ನು ತಲುಪಿಸಿ ಅಥವಾ ತಲುಪಿಸಲಾಗಲಿಲ್ಲ ಎಂದು ಗುರುತಿಸಿ, ನಂತರ ಆಫ್‌ಲೈನ್ ಆಗಿ.')}`, { tc: ['TC-148', 'TC-596'], icon: 'circle-alert' })}
        ${shiftCard({ on: true, line: L('Go offline tapped at 12:20: not saved', '12:20 ಕ್ಕೆ ಆಫ್‌ಲೈನ್ ಒತ್ತಲಾಗಿದೆ: ಉಳಿಸಲಾಗಿಲ್ಲ') })}
        <div class="rd-sec"><div class="section-title">${L('With you now', 'ಈಗ ನಿಮ್ಮ ಬಳಿ')}</div>${jobCard(ctx, 1029, { age: L('picked up 12:45', '12:45 ಕ್ಕೆ ಪಿಕ್ ಅಪ್'), act: openBtn(1029, L('Deliver #1029', '#1029 ತಲುಪಿಸಿ')) })}</div>`, { who: 'RDR-006' });
      if (s === 'race') return pg(`${P.banner('warn', `<b>${L('New job #1010 arrived as you tapped Go offline', 'ಆಫ್‌ಲೈನ್ ಒತ್ತಿದಾಗಲೇ ಹೊಸ ಕೆಲಸ #1010 ಬಂತು')}</b><br>${L('The assignment wins: deliver #1010 first. You can go offline after it is delivered.', 'ನಿಯೋಜನೆಗೆ ಆದ್ಯತೆ: ಮೊದಲು #1010 ತಲುಪಿಸಿ. ತಲುಪಿಸಿದ ನಂತರ ಆಫ್‌ಲೈನ್ ಆಗಬಹುದು.')}`, { tc: 'TC-600', icon: 'triangle-alert' })}
        ${shiftCard({ on: true, line: L('Online since 18:00 · 1 job to finish', '18:00 ರಿಂದ ಆನ್‌ಲೈನ್ · 1 ಕೆಲಸ ಬಾಕಿ') })}
        ${jobCard(ctx, 1010, { status: 'ready', age: L('assigned 21:34', '21:34 ಕ್ಕೆ ನಿಯೋಜನೆ'), act: openBtn(1010) })}`, { who: 'RDR-002' });
      if (s === 'shift-edges') {
        const rows = [
          ['TC-558', L('Go online tapped again while already online (11:00)', 'ಆನ್‌ಲೈನ್ ಇರುವಾಗಲೇ ಮತ್ತೆ ಆನ್‌ಲೈನ್ ಒತ್ತಲಾಗಿದೆ (11:00)'), okTxt(L('Ignored: still one shift', 'ನಿರ್ಲಕ್ಷಿಸಲಾಗಿದೆ: ಒಂದೇ ಶಿಫ್ಟ್'))],
          ['TC-152', L('Shift 18:00 to 00:30 for a late order', 'ತಡ ಆರ್ಡರ್‌ಗಾಗಿ 18:00 ರಿಂದ 00:30 ಶಿಫ್ಟ್'), okTxt(L('Shift and cash recorded on the starting day', 'ಶಿಫ್ಟ್ ಮತ್ತು ನಗದು ಆರಂಭದ ದಿನದಲ್ಲಿ ದಾಖಲು'))],
          ['TC-557', L('Shift record: online 18:00, offline 17:00 (RDR-002, 12 Dec)', 'ಶಿಫ್ಟ್ ದಾಖಲೆ: ಆನ್‌ಲೈನ್ 18:00, ಆಫ್‌ಲೈನ್ 17:00 (RDR-002, 12 ಡಿಸೆಂ)'), badTxt(L('Refused: offline before online', 'ತಿರಸ್ಕೃತ: ಆನ್‌ಲೈನ್‌ಗಿಂತ ಮೊದಲು ಆಫ್‌ಲೈನ್'))],
          ['TC-151', L('App closed while online', 'ಆನ್‌ಲೈನ್ ಇರುವಾಗ ಆ್ಯಪ್ ಮುಚ್ಚಲಾಗಿದೆ'), `<span class="tag warn">${ic('circle-question-mark')}${L('Behaviour to be decided (open question)', 'ನಡವಳಿಕೆ ನಿರ್ಧರಿಸಬೇಕು (ಮುಕ್ತ ಪ್ರಶ್ನೆ)')}</span>`],
        ];
        return pg(`${shiftCard({ on: true, line: onlineLine(), to: 'off' })}
          <div class="rd-sec"><div class="eyebrow">${L('How the shift switch behaves', 'ಶಿಫ್ಟ್ ಸ್ವಿಚ್ ಹೇಗೆ ವರ್ತಿಸುತ್ತದೆ')}</div><div class="rd-rows">${rows.map(([tc, l, r]) => rowCard(tc, esc(l), r)).join('')}</div></div>`);
      }
      // normal (and offline: saved copy)
      const off = s === 'offline';
      return pg(`${off ? P.banner('off', L('Going online or offline needs the internet. Your jobs below are the last saved copy; calls and maps still work.', 'ಆನ್‌ಲೈನ್ ಅಥವಾ ಆಫ್‌ಲೈನ್ ಆಗಲು ಇಂಟರ್ನೆಟ್ ಬೇಕು. ಕೆಳಗಿನ ಕೆಲಸಗಳು ಕೊನೆಯದಾಗಿ ಉಳಿಸಿದ ಪ್ರತಿ; ಕರೆ ಮತ್ತು ನಕ್ಷೆ ಕೆಲಸ ಮಾಡುತ್ತವೆ.')) : ''}
        ${shiftCard({ on: true, line: onlineLine(), lineTc: off ? null : 'TC-146', to: 'off', disabled: off })}
        <div class="rd-sec"><div class="rd-sec-h"><div class="section-title">${L('Assigned to you', 'ನಿಮಗೆ ನೀಡಿದ ಕೆಲಸಗಳು')} (2)</div><span class="small muted"${P.tcAttr(off ? null : 'TC-677')}>${ic('shield-check', 'i-14')} ${L('Only jobs assigned to you (RDR-001) are shown', 'ನಿಮಗೆ (RDR-001) ನೀಡಿದ ಕೆಲಸಗಳು ಮಾತ್ರ ಕಾಣುತ್ತವೆ')}</span></div>
          <div class="grid t2">${jobCard(ctx, 1009, { status: 'ready', age: L('ready 18:37', '18:37 ಕ್ಕೆ ಸಿದ್ಧ'), act: openBtn(1009, L('Go to kitchen', 'ಅಡುಗೆಮನೆಗೆ ಹೋಗಿ')) })}
          ${jobCard(ctx, 1025, { status: 'ready', age: L('ready 14:16', '14:16 ಕ್ಕೆ ಸಿದ್ಧ'), act: P.btn(L('Open job', 'ಕೆಲಸ ತೆರೆಯಿರಿ'), { href: ctx.href('rider/job', { no: 1025 }), kind: 'secondary', icon: 'arrow-right' }) })}</div></div>
        ${histLink}`);
    },
  });

  /* =====================================================================
     rider/job : job detail, pick up (F-A02, F-A03, F-X07)
     ===================================================================== */
  const JOB_FIXED = { 'not-ready': 1021, reassigned: 1025, delivered: 1001, 'phone-died': 1028, 'other-rider': 1001 };
  const JOB_WHO = { 'not-ready': 'RDR-006', 'phone-died': 'RDR-005', 'other-rider': 'RDR-002' };
  P.screen({
    id: 'rider/job', app: 'rider', order: 20, flow: 'F-A02', features: ['F-A02', 'F-A03', 'F-X07'], tab: 'jobs', roles: ['Rider (own jobs only)'],
    title: ['Job detail and pick up', 'ಕೆಲಸದ ವಿವರ ಮತ್ತು ಪಿಕ್ ಅಪ್'], next: ['rider/deliver', 'rider/could-not-deliver'],
    states: [
      { id: 'normal', label: 'Go to kitchen', kind: 'data', tcs: ['TC-153'] },
      { id: 'picked', label: 'Picked up, on the way', kind: 'success', tcs: [] },
      { id: 'not-ready', label: 'Pick up before ready', kind: 'validation', tcs: ['TC-161'] },
      { id: 'far-pin', label: 'Pin far from landmark', kind: 'edge', tcs: ['TC-157'] },
      { id: 'no-maps', label: 'Google Maps not installed', kind: 'edge', tcs: ['TC-158'] },
      { id: 'voice', label: 'Remote farmhouse, voice note', kind: 'edge', tcs: ['TC-159'] },
      { id: 'phone-died', label: 'Phone died after pickup', kind: 'edge', tcs: ['TC-588'] },
      { id: 'delivered', label: 'After delivery: details hidden', kind: 'edge', tcs: ['TC-684'] },
      { id: 'reassigned', label: 'Order moved to another rider', kind: 'denied', tcs: ['TC-577'] },
      { id: 'other-rider', label: "Another rider's job", kind: 'denied', tcs: ['TC-155', 'TC-677', 'TC-285', 'TC-162'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'offline', label: 'No network', kind: 'offline', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const no = JOB_FIXED[s] || Number(ctx.q.no) || 1009;
      const o = order(no), k = kit(o), c = cust(o), a = addr(o);
      const who = JOB_WHO[s] || o.rider || me();
      const back = ctx.href('rider/jobs');
      const title = s === 'voice' ? L('Job · ADR-032', 'ಕೆಲಸ · ADR-032') : `${L('Job', 'ಕೆಲಸ')} #${o.no}`;
      const pg = (body, extra = {}) => page(ctx, { title, back, tab: 'jobs', who, body, ...extra });

      if (s === 'loading') return pg(P.ui.loading('detail', 2));
      if (s === 'error') return pg(P.ui.error({ body: L('The job could not be loaded. Try again, or call the operator for the address.', 'ಕೆಲಸ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ವಿಳಾಸಕ್ಕಾಗಿ ಆಪರೇಟರ್‌ಗೆ ಕರೆ ಮಾಡಿ.') }) + `<div class="center">${callOps()}</div>`);
      if (s === 'other-rider') return pg(`${P.ui.denied({ title: L('Not your job', 'ಇದು ನಿಮ್ಮ ಕೆಲಸವಲ್ಲ'), body: L('Refused: order #1001 is assigned to another rider. You can open only jobs assigned to you.', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆರ್ಡರ್ #1001 ಬೇರೆ ರೈಡರ್‌ಗೆ ನೀಡಲಾಗಿದೆ. ನಿಮಗೆ ನೀಡಿದ ಕೆಲಸಗಳನ್ನು ಮಾತ್ರ ತೆರೆಯಬಹುದು.'), tc: ['TC-155', 'TC-677'], action: P.btn(L('Back to my jobs', 'ನನ್ನ ಕೆಲಸಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' }) })}
        <div class="rd-rows">${rowCard('TC-285', esc(L('Changed the id in the link to rider/job?no=1001', 'ಲಿಂಕ್‌ನಲ್ಲಿ id ಬದಲಿಸಿ rider/job?no=1001 ತೆರೆಯಲಾಗಿದೆ')), badTxt(L('Refused', 'ತಿರಸ್ಕೃತ')))}${rowCard('TC-162', esc(L('Tried to mark #1001 delivered (assigned to RDR-001)', '#1001 ತಲುಪಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸಲು ಪ್ರಯತ್ನ (RDR-001 ಗೆ ನೀಡಿದೆ)')), badTxt(L('Refused', 'ತಿರಸ್ಕೃತ')))}</div>
        <p class="small muted center">${L('No customer name, phone or address is shown.', 'ಗ್ರಾಹಕರ ಹೆಸರು, ಫೋನ್ ಅಥವಾ ವಿಳಾಸ ತೋರಿಸಲಾಗುವುದಿಲ್ಲ.')}</p>`);
      if (s === 'reassigned') return pg(`${P.ui.denied({ title: L('Order moved to another rider', 'ಆರ್ಡರ್ ಬೇರೆ ರೈಡರ್‌ಗೆ ಹೋಗಿದೆ'), body: L('Refused: the operator moved #1025 to Suresh Gouda (RDR-002). Your “Picked up” at 13:55 was not saved. Do not collect the food.', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆಪರೇಟರ್ #1025 ಅನ್ನು ಸುರೇಶ್ ಗೌಡ (RDR-002) ಅವರಿಗೆ ನೀಡಿದ್ದಾರೆ. 13:55 ರ ನಿಮ್ಮ “ಪಿಕ್ ಅಪ್” ಉಳಿಸಲಾಗಿಲ್ಲ. ಆಹಾರ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.'), tc: 'TC-577', action: `<div class="row wrap" style="justify-content:center">${P.btn(L('Back to my jobs', 'ನನ್ನ ಕೆಲಸಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' })}${callOps()}</div>` })}`);

      // a job page (kitchen + customer + map + actions)
      const picked = s === 'picked' || s === 'phone-died';
      const status = s === 'not-ready' ? 'preparing' : s === 'delivered' ? 'delivered' : picked ? 'picked_up' : 'ready';
      const stepper = `<div class="rd-step"><span class="${picked || status === 'delivered' ? 'dn' : 'on'}">${ic(picked || status === 'delivered' ? 'circle-check' : 'circle-dot')}1 · ${L('Pick up', 'ಪಿಕ್ ಅಪ್')}</span>${ic('chevron-right')}<span class="${status === 'delivered' ? 'dn' : picked ? 'on' : ''}">${ic(status === 'delivered' ? 'circle-check' : picked ? 'circle-dot' : 'circle')}2 · ${L('Deliver', 'ತಲುಪಿಸಿ')}</span></div>`;
      const head = `<section class="card rd-card"><div class="rd-r1"><span class="rd-no">#${o.no}</span>${P.status(status)}<span class="rd-age">${ic('clock')}${status === 'delivered' ? `${L('delivered', 'ತಲುಪಿಸಿದ್ದು')} ${hm(at(o, 42))}` : `${L('expected by', 'ತಲುಪಬೇಕಾದ ಸಮಯ')} ${hm(at(o, EXPECT_MIN))}`}</span></div>${stepper}<div class="rd-r2">${payLine(o, status === 'delivered')}</div></section>`;
      const items = `<div class="rd-items">${o.items.map((i) => `<div><span class="q">${i.qty} ×</span><span>${esc(dishKn(o, i.name))}</span></div>`).join('')}</div>`;
      const kitchen = `<section class="card pad stack" style="--g:10px"><div class="eyebrow">${L('Pick up from', 'ಇಲ್ಲಿಂದ ಪಿಕ್ ಅಪ್')}</div>
        <div class="rd-leg"><span class="ic">${ic('chef-hat')}</span><div><b>${esc(P.nm(k.name))}</b><div class="small">${esc(k.address)}</div></div></div>
        <div class="rd-lm">${ic('map-pin')}<div><b>${L('Landmark', 'ಹೆಗ್ಗುರುತು')}:</b> ${esc(k.landmark)}</div></div>
        ${items}<div class="rd-act">${callBtn(L('Call kitchen', 'ಅಡುಗೆಮನೆಗೆ ಕರೆ'), k.contacts[0].phone)}</div></section>`;
      const voice = (tc, kn) => `<div class="rd-voice"${P.tcAttr(tc)}><button class="play" type="button" aria-label="${L('Play voice note', 'ಧ್ವನಿ ಸಂದೇಶ ಕೇಳಿ')}">${ic(kn ? 'pause' : 'play')}</button><span class="wave ${kn ? 'half' : ''}" aria-hidden="true"></span><span>${kn ? L('Kannada voice note · playing 0:09 / 0:24', 'ಕನ್ನಡ ಧ್ವನಿ ಸಂದೇಶ · 0:09 / 0:24 ಕೇಳುತ್ತಿದೆ') : L('Voice note · 0:12', 'ಧ್ವನಿ ಸಂದೇಶ · 0:12')}</span></div>`;

      let customer;
      if (s === 'delivered') {
        customer = `<section class="card pad stack" style="--g:10px"><div class="eyebrow">${L('Delivered to', 'ಇಲ್ಲಿಗೆ ತಲುಪಿಸಲಾಗಿದೆ')}</div>
          <div class="rd-leg"><span class="ic sea">${ic('house')}</span><div><b>${esc(a.street.split(',').pop().trim())}</b><div class="small">${L('Area only', 'ಪ್ರದೇಶ ಮಾತ್ರ')}</div></div></div>
          <div class="rd-hidden-box"${P.tcAttr('TC-684')}>${ic('eye-off')}<div><b>${L('Customer phone and address hidden', 'ಗ್ರಾಹಕರ ಫೋನ್ ಮತ್ತು ವಿಳಾಸ ಮರೆಮಾಡಲಾಗಿದೆ')}</b><br>${L('The job is finished. You see the customer’s details only while the job is active', 'ಕೆಲಸ ಮುಗಿದಿದೆ. ಕೆಲಸ ಸಕ್ರಿಯವಾಗಿರುವಾಗ ಮಾತ್ರ ಗ್ರಾಹಕರ ವಿವರ ಕಾಣುತ್ತದೆ')} ${toConfirm()}.</div></div></section>`;
      } else if (s === 'voice') {
        customer = `<section class="card pad stack" style="--g:10px"><div class="eyebrow">${L('Deliver to', 'ಇಲ್ಲಿಗೆ ತಲುಪಿಸಿ')}</div>
          <div class="rd-leg"><span class="ic sea">${ic('house')}</span><div><b>${L('Farmhouse, Kaikondrahalli lake road', 'ಫಾರ್ಮ್‌ಹೌಸ್, ಕೈಕೊಂಡ್ರಹಳ್ಳಿ ಕೆರೆ ರಸ್ತೆ')}</b><div class="small">ADR-032 · ${L('remote, no house number', 'ದೂರದ ಸ್ಥಳ, ಮನೆ ಸಂಖ್ಯೆ ಇಲ್ಲ')}</div></div></div>
          <div class="rd-lm">${ic('map-pin')}<div><b>${L('Landmark', 'ಹೆಗ್ಗುರುತು')}:</b> ${L('Kaikondrahalli lake, past the last bus stop', 'ಕೈಕೊಂಡ್ರಹಳ್ಳಿ ಕೆರೆ, ಕೊನೆಯ ಬಸ್ ನಿಲ್ದಾಣದ ನಂತರ')}</div></div>
          ${voice('TC-159', true)}
          <div class="rd-act">${callBtn(L('Call customer', 'ಗ್ರಾಹಕರಿಗೆ ಕರೆ'), c.phone, { tc: 'TC-159' })}${mapsBtn(a)}</div></section>`;
      } else {
        customer = `<section class="card pad stack" style="--g:10px"${P.tcAttr(s === 'normal' ? 'TC-153' : null)}><div class="eyebrow">${L('Deliver to', 'ಇಲ್ಲಿಗೆ ತಲುಪಿಸಿ')}</div>
          <div class="rd-leg"><span class="ic sea">${ic('house')}</span><div><b>${esc(c.name)}</b><div class="small rd-addr">${esc(a.house)}, ${esc(a.street)} ${esc(a.pin)}</div></div></div>
          <div class="rd-lm">${ic('map-pin')}<div><b>${L('Landmark', 'ಹೆಗ್ಗುರುತು')}:</b> ${esc(a.landmark)}${a.note ? `<div class="small muted mt-1">${ic('message-square-quote', 'i-14')} ${L('Rider note', 'ರೈಡರ್‌ಗೆ ಸೂಚನೆ')}: “${esc(a.note)}”</div>` : ''}</div></div>
          ${voice()}
          <div class="rd-act">${callBtn(L('Call customer', 'ಗ್ರಾಹಕರಿಗೆ ಕರೆ'), c.phone)}${mapsBtn(a)}</div></section>`;
      }
      let map;
      if (s === 'far-pin') map = `${P.ui.map([{ x: 30, y: 40, icon: 'chef-hat' }, { x: 82, y: 78, sea: true, icon: 'map-pin' }, { x: 60, y: 22, icon: 'flag' }], { h: 200, label: L('Pin (teal) and landmark (flag) about 2 km apart', 'ಪಿನ್ (ಹಸಿರು-ನೀಲಿ) ಮತ್ತು ಹೆಗ್ಗುರುತು (ಧ್ವಜ) ಸುಮಾರು 2 ಕಿ.ಮೀ ದೂರ') })}
        ${P.banner('warn', `<b>${L('The map pin is about 2 km from the landmark', 'ನಕ್ಷೆಯ ಪಿನ್ ಹೆಗ್ಗುರುತಿನಿಂದ ಸುಮಾರು 2 ಕಿ.ಮೀ ದೂರದಲ್ಲಿದೆ')}</b><br>${L('Both are shown. Call the customer to check which is right before you ride.', 'ಎರಡನ್ನೂ ತೋರಿಸಲಾಗಿದೆ. ಹೊರಡುವ ಮೊದಲು ಯಾವುದು ಸರಿ ಎಂದು ಗ್ರಾಹಕರಿಗೆ ಕರೆ ಮಾಡಿ ಕೇಳಿ.')}<div class="mt-2">${callBtn(L('Call customer', 'ಗ್ರಾಹಕರಿಗೆ ಕರೆ'), c.phone)}</div>`, { tc: 'TC-157', icon: 'map-pin-x' })}`;
      else map = P.ui.map([{ x: 26, y: 38, icon: 'chef-hat' }, { x: 78, y: 70, sea: true, icon: 'house' }], { h: 180, label: L('Kitchen to customer (prototype map)', 'ಅಡುಗೆಮನೆಯಿಂದ ಗ್ರಾಹಕರವರೆಗೆ (ಮಾದರಿ ನಕ್ಷೆ)') });

      let banner = '';
      if (s === 'not-ready') banner = P.banner('err', `<b>${L('Refused: order not ready', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆರ್ಡರ್ ಸಿದ್ಧವಾಗಿಲ್ಲ')}</b><br>${L('Pingar Dhaba is still preparing #1021. You can mark it picked up once the kitchen marks it Ready.', 'ಪಿಂಗಾರ ಢಾಬಾ ಇನ್ನೂ #1021 ತಯಾರಿಸುತ್ತಿದೆ. ಅಡುಗೆಮನೆ ಸಿದ್ಧ ಎಂದು ಗುರುತಿಸಿದ ನಂತರ ಪಿಕ್ ಅಪ್ ಮಾಡಬಹುದು.')}`, { tc: 'TC-161', icon: 'chef-hat' });
      if (s === 'no-maps') banner = P.banner('info', `<b>${L('Google Maps app is not installed', 'Google Maps ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿಲ್ಲ')}</b><br>${L('The map opened in your browser at the customer’s pin instead.', 'ಬದಲಿಗೆ ಗ್ರಾಹಕರ ಪಿನ್‌ನಲ್ಲಿ ನಕ್ಷೆ ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ತೆರೆಯಿತು.')}<div class="small mt-1">google.com/maps · ${esc(a.lat)}, ${esc(a.lng)}</div>`, { tc: 'TC-158', icon: 'globe' });
      if (s === 'phone-died') banner = P.banner('warn', `<b>${L('Your phone was off after pickup (15:00)', 'ಪಿಕ್ ಅಪ್ ನಂತರ ನಿಮ್ಮ ಫೋನ್ ಆಫ್ ಆಗಿತ್ತು (15:00)')}</b><br>${L('The operator calls you first. They reassign #1028 only if the food can be collected from you', 'ಆಪರೇಟರ್ ಮೊದಲು ನಿಮಗೆ ಕರೆ ಮಾಡುತ್ತಾರೆ. ಆಹಾರವನ್ನು ನಿಮ್ಮಿಂದ ಪಡೆಯಲು ಸಾಧ್ಯವಾದರೆ ಮಾತ್ರ #1028 ಬೇರೆಯವರಿಗೆ ನೀಡುತ್ತಾರೆ')} ${toConfirm()}.<div class="mt-2">${callOps()}</div>`, { tc: 'TC-588', icon: 'battery-warning' });
      if (s === 'picked') banner = P.ui.toast(L('Picked up at 18:41. Customer told by SMS.', '18:41 ಕ್ಕೆ ಪಿಕ್ ಅಪ್. ಗ್ರಾಹಕರಿಗೆ SMS ಕಳುಹಿಸಲಾಗಿದೆ.'));
      if (s === 'offline') banner = P.banner('off', L('Saved copy of this job. Calls and Google Maps work; “Picked up” is sent when the network returns.', 'ಈ ಕೆಲಸದ ಉಳಿಸಿದ ಪ್ರತಿ. ಕರೆ ಮತ್ತು Google Maps ಕೆಲಸ ಮಾಡುತ್ತವೆ; ನೆಟ್‌ವರ್ಕ್ ಬಂದಾಗ “ಪಿಕ್ ಅಪ್” ಕಳುಹಿಸಲಾಗುತ್ತದೆ.'));

      let footer;
      if (s === 'delivered') footer = P.btn(L('Back to my jobs', 'ನನ್ನ ಕೆಲಸಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary', lg: true });
      else if (picked || s === 'voice') footer = `${P.btn(L('Could not deliver', 'ತಲುಪಿಸಲಾಗಲಿಲ್ಲ'), { href: ctx.href('rider/could-not-deliver', { no: o.no }), kind: 'secondary', lg: true })}${P.btn(L('Deliver', 'ತಲುಪಿಸಿ'), { href: ctx.href('rider/deliver', { no: o.no }), lg: true, icon: 'package-check' })}`;
      else if (s === 'not-ready') footer = P.btn(L('Picked up: wait for Ready', 'ಪಿಕ್ ಅಪ್: ಸಿದ್ಧವಾಗುವವರೆಗೆ ಕಾಯಿರಿ'), { lg: true, disabled: true, icon: 'hourglass' });
      else footer = P.btn(L('Picked up', 'ಪಿಕ್ ಅಪ್ ಮಾಡಿದೆ'), { lg: true, icon: 'package-check', attrs: 'data-to-state="picked"' });

      const toast = s === 'picked' ? banner : '';
      if (s === 'picked') banner = '';
      const left = picked || s === 'voice' ? customer + kitchen : kitchen + customer;
      const body = `${banner}${head}<div class="grid t2" style="align-items:start"><div class="stack" style="--g:14px">${left}</div><div class="stack" style="--g:14px">${map}${s !== 'voice' && s !== 'delivered' ? `<div class="hide-m">${mapsBtn(a, { block: true })}</div>` : ''}</div></div>`;
      return pg(body, { footer, overlay: toast });
    },
  });

  /* =====================================================================
     rider/deliver : proof of delivery, cash confirmation (F-A03, F-A04)
     ===================================================================== */
  const DEL_FIXED = { photo: 1004, 'wrong-code': 1011, 'code-format': 1012, 'no-photo': 1012, 'big-note': 1002, 'upload-later': 1007, 'not-yours': 1001, cancelled: 1034, 'too-many': 1009, 'no-cash': 1009 };
  const DEL_WHO = { 'not-yours': 'RDR-002', cancelled: ME };
  P.screen({
    id: 'rider/deliver', app: 'rider', order: 30, flow: 'F-A03', features: ['F-A03', 'F-A04', 'F-X07'], tab: 'jobs', roles: ['Rider (own jobs only)'],
    title: ['Deliver: proof and cash', 'ತಲುಪಿಸಿ: ಪುರಾವೆ ಮತ್ತು ನಗದು'], next: ['rider/jobs', 'rider/cash'],
    states: [
      { id: 'normal', label: 'Enter customer code', kind: 'data', tcs: [] },
      { id: 'cash', label: 'Confirm cash collected', kind: 'data', tcs: [] },
      { id: 'done', label: 'Delivered with code', kind: 'success', tcs: ['TC-160', 'TC-576'] },
      { id: 'photo', label: 'Photo proof (neighbour)', kind: 'data', tcs: ['TC-167', 'TC-589'] },
      { id: 'done-photo', label: 'Delivered with photo', kind: 'success', tcs: ['TC-167', 'TC-576', 'TC-589'] },
      { id: 'wrong-code', label: 'Wrong code', kind: 'validation', tcs: ['TC-163', 'TC-578', 'TC-585'] },
      { id: 'code-format', label: 'Code not 4 digits', kind: 'validation', tcs: ['TC-579'] },
      { id: 'no-photo', label: 'Photo method, no photo', kind: 'validation', tcs: ['TC-164', 'TC-580'] },
      { id: 'no-cash', label: 'Cash not confirmed', kind: 'validation', tcs: ['TC-166', 'TC-169'] },
      { id: 'too-many', label: 'Too many wrong codes', kind: 'error', tcs: ['TC-582'] },
      { id: 'big-note', label: '₹2000 note for a ₹1230 bill', kind: 'edge', tcs: ['TC-174'] },
      { id: 'upload-later', label: 'Photo upload fails', kind: 'edge', tcs: ['TC-592'] },
      { id: 'cancelled', label: 'Order cancelled on the way', kind: 'error', tcs: ['TC-586'] },
      { id: 'not-yours', label: "Another rider's order", kind: 'denied', tcs: ['TC-583', 'TC-162'] },
      { id: 'saving', label: 'Saving', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not save', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const no = DEL_FIXED[s] || Number(ctx.q.no) || (s === 'done-photo' ? 1004 : 1009);
      const o = order(no), c = cust(o), a = addr(o);
      const who = DEL_WHO[s] || o.rider || me();
      const back = ctx.href('rider/job', { no: o.no, state: 'picked' });
      const pg = (body, extra = {}) => page(ctx, { title: `${L('Deliver', 'ತಲುಪಿಸಿ')} #${o.no}`, back, tab: 'jobs', who, body, ...extra });
      const summary = `<section class="card rd-card"><div class="rd-r1"><span class="rd-no">#${o.no}</span>${P.status(s === 'done' || s === 'done-photo' || s === 'upload-later' ? 'delivered' : s === 'cancelled' ? 'cancelled' : 'picked_up')}<span class="rd-age">${ic('package')}${nItems(o)} ${L('items', 'ಐಟಂಗಳು')}</span></div>
        <div class="rd-leg"><span class="ic sea">${ic('house')}</span><div><b>${esc(c.name)}</b><div class="small">${esc(a.house)}, ${esc(a.street)}</div></div></div><div class="rd-r2">${payLine(o, ['done', 'done-photo', 'upload-later'].includes(s))}</div></section>`;
      const codeField = (value, error, tc, disabled) => `<div class="rd-codein">${P.field({ name: 'code', label: L('Customer’s 4-digit code', 'ಗ್ರಾಹಕರ 4 ಅಂಕಿಯ ಕೋಡ್'), required: true, pattern: '[0-9]{4}', maxlength: 4, inputmode: 'numeric', autocomplete: 'one-time-code', value, error, tc, hint: L(`The customer got this code by SMS. ${TRIES} tries.`, `ಗ್ರಾಹಕರಿಗೆ ಈ ಕೋಡ್ SMS ಮೂಲಕ ಬಂದಿದೆ. ${TRIES} ಪ್ರಯತ್ನಗಳು.`), msgs: { required: ['Enter the 4-digit code', '4 ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ'], pattern: ['Code must be 4 digits', 'ಕೋಡ್ 4 ಅಂಕಿಗಳಿರಬೇಕು'] }, attrs: disabled ? 'disabled' : '' })}</div>`;
      const seg = (m) => `<div class="field"><span class="flabel">${L('Proof of delivery', 'ತಲುಪಿಸಿದ ಪುರಾವೆ')}</span><div class="seg rd-seg" role="radiogroup">${[['code', 'key-round', L('Code', 'ಕೋಡ್')], ['photo', 'camera', L('Photo', 'ಫೋಟೋ')]].map(([v, i, l]) => `<button type="button" role="radio" aria-checked="${m === v}" data-method="${v}">${ic(i)}${l}</button>`).join('')}</div></div>`;
      const photoField = (has, error, tc) => `<div class="field${error ? ' invalid' : ''}"${P.tcAttr(tc)}><span class="flabel">${L('Photo of the food at the door', 'ಬಾಗಿಲಲ್ಲಿ ಆಹಾರದ ಫೋಟೋ')} <span class="req" aria-hidden="true">*</span></span>
        <input type="text" name="photo" required class="sr-only" tabindex="-1" aria-label="${L('Photo', 'ಫೋಟೋ')}" value="${has ? 'IMG_1605.jpg' : ''}" data-msgs="${esc(JSON.stringify({ required: ['Take a photo first', 'ಮೊದಲು ಫೋಟೋ ತೆಗೆಯಿರಿ'] }))}">
        <button type="button" class="rd-photo ${has ? 'has' : ''}" data-take-photo>${ic(has ? 'image' : 'camera')}<span data-photo-lbl>${has ? L('Photo taken 16:05 · tap to retake', '16:05 ಕ್ಕೆ ಫೋಟೋ ತೆಗೆಯಲಾಗಿದೆ · ಮತ್ತೆ ತೆಗೆಯಲು ಒತ್ತಿ') : L('Tap to take a photo', 'ಫೋಟೋ ತೆಗೆಯಲು ಒತ್ತಿ')}</span></button>
        <span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(error || '')}</span></span></div>`;
      const noteField = (value) => P.field({ name: 'note', type: 'textarea', rows: 2, label: L('Note for the customer and operator', 'ಗ್ರಾಹಕರು ಮತ್ತು ಆಪರೇಟರ್‌ಗೆ ಸೂಚನೆ'), value, maxlength: 200, placeholder: L('e.g. Left with the neighbour', 'ಉದಾ: ನೆರೆಯವರಿಗೆ ಕೊಡಲಾಗಿದೆ'), msgs: { maxlength: ['At most 200 characters', 'ಗರಿಷ್ಠ 200 ಅಕ್ಷರಗಳು'] } });
      const confirm = (label) => P.btn(label || L('Confirm delivery', 'ತಲುಪಿಸಿದ್ದು ದೃಢೀಕರಿಸಿ'), { type: 'submit', lg: true, block: true, icon: 'check' });
      const proofForm = (m, o2 = {}) => `<form data-validate="manual" data-deliver data-no="${o.no}" data-method="${m}" data-cod="${isCod(o) ? 1 : 0}" class="stack card pad" style="--g:14px">${P.errSummary()}${seg(m)}
        <div class="stack ${m === 'code' ? '' : 'rd-hid'}" style="--g:10px" data-sec="code">${codeField(o2.code ?? '', o2.codeErr, o2.codeTc)}${o2.demo !== false ? `<p class="small muted">${L('Demo code', 'ಡೆಮೊ ಕೋಡ್')}: <b class="num">${codeOf(o.no)}</b> <span class="demo-tag">${L('Demo', 'ಡೆಮೊ')}</span></p>` : ''}</div>
        <div class="stack ${m === 'photo' ? '' : 'rd-hid'}" style="--g:10px" data-sec="photo">${photoField(!!o2.photo, o2.photoErr, o2.photoTc)}${noteField(o2.note || '')}</div>
        ${confirm(isCod(o) ? L('Next: collect cash', 'ಮುಂದೆ: ನಗದು ಪಡೆಯಿರಿ') : '')}</form>`;
      const cashForm = (o2 = {}) => {
        const tot = o.total;
        const msg = [`Cash must equal the bill ${P.money(tot)}`, `ನಗದು ಬಿಲ್ ${P.money(tot)} ಗೆ ಸಮನಾಗಿರಬೇಕು`];
        return `<form data-validate data-success="${ctx.q.m === 'photo' || s === 'photo' ? 'done-photo' : 'done'}" class="stack card pad ${o2.tried ? 'tried' : ''}" style="--g:14px">${o2.tried ? P.errSummary().replace('err-summary"', 'err-summary show"') : P.errSummary()}
          <div class="rd-big">${L('Collect', 'ಪಡೆಯಿರಿ')} ${P.money(tot)} ${L('in cash', 'ನಗದು')}</div>
          ${P.field({ name: 'cash', type: 'number', label: L('Cash received (₹)', 'ಪಡೆದ ನಗದು (₹)'), required: true, min: tot, max: tot, value: o2.amount ?? tot, inputmode: 'numeric', prefix: '₹', hint: L('Exactly the bill. Give any change from your own cash; change is not recorded.', 'ಬಿಲ್‌ನಷ್ಟೇ. ಚಿಲ್ಲರೆ ನಿಮ್ಮ ಹಣದಿಂದ ಕೊಡಿ; ಚಿಲ್ಲರೆ ದಾಖಲಾಗುವುದಿಲ್ಲ.'), msgs: { required: ['Enter the cash received', 'ಪಡೆದ ನಗದು ನಮೂದಿಸಿ'], min: msg, max: msg }, error: o2.amountErr, tc: o2.amountTc })}
          <div class="field${o2.tickErr ? ' invalid' : ''}"${P.tcAttr(o2.tickTc)}><label class="check"><input type="checkbox" name="cashok" required ${o2.ticked === false ? '' : o2.ticked ? 'checked' : ''} data-msgs="${esc(JSON.stringify({ required: ['Confirm the cash first', 'ಮೊದಲು ನಗದು ದೃಢೀಕರಿಸಿ'] }))}"><span>${L(`I have received ${P.money(tot)} in cash from the customer`, `ಗ್ರಾಹಕರಿಂದ ${P.money(tot)} ನಗದು ಪಡೆದಿದ್ದೇನೆ`)}</span></label><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(o2.tickErr || '')}</span></span></div>
          ${confirm(L('Confirm cash and deliver', 'ನಗದು ದೃಢೀಕರಿಸಿ ತಲುಪಿಸಿ'))}</form>`;
      };
      const done = (photo) => {
        const d = at(o, 42);
        return `${P.ui.success({ icon: 'check-check', title: `${L('Order', 'ಆರ್ಡರ್')} #${o.no} ${L('delivered', 'ತಲುಪಿಸಲಾಗಿದೆ')}`, body: L('The customer has been told by SMS and WhatsApp.', 'ಗ್ರಾಹಕರಿಗೆ SMS ಮತ್ತು WhatsApp ಮೂಲಕ ತಿಳಿಸಲಾಗಿದೆ.'), tc: photo ? null : 'TC-160' })}
          <section class="card pad rd-sum"${P.tcAttr(photo ? ['TC-576', 'TC-167', 'TC-589'] : 'TC-576')}>
            ${sumRow(L('Proof', 'ಪುರಾವೆ'), photo ? `${ic('camera', 'i-14')} ${L('Photo + note', 'ಫೋಟೋ + ಸೂಚನೆ')}` : `${ic('key-round', 'i-14')} ${L('Code', 'ಕೋಡ್')} ${codeOf(o.no)} ✓`)}
            ${photo ? `<span class="small muted" style="grid-column:1/-1">“${L('Customer at the temple; left with neighbour Mrs Gunaga', 'ಗ್ರಾಹಕರು ದೇವಸ್ಥಾನದಲ್ಲಿ; ನೆರೆಯ ಶ್ರೀಮತಿ ಗುನಗಾ ಅವರಿಗೆ ಕೊಡಲಾಗಿದೆ')}”</span>` : ''}
            ${sumRow(L('Cash collected', 'ಪಡೆದ ನಗದು'), isCod(o) ? P.money(o.total) : L('None (UPI)', 'ಇಲ್ಲ (UPI)'))}
            ${sumRow(L('Delivered at (server time)', 'ತಲುಪಿಸಿದ ಸಮಯ (ಸರ್ವರ್ ಸಮಯ)'), `${dm(d)} ${hm(d)}`)}
          </section>
          <div class="rd-act">${P.btn(L('Back to jobs', 'ಕೆಲಸಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('rider/jobs'), kind: 'secondary', lg: true })}${isCod(o) ? P.btn(L('See cash today', 'ಇಂದಿನ ನಗದು ನೋಡಿ'), { href: ctx.href('rider/cash'), lg: true, icon: 'banknote' }) : ''}</div>`;
      };
      const two = (l, r) => `<div class="grid t2" style="align-items:start"><div class="stack" style="--g:14px">${l}</div><div class="stack" style="--g:14px">${r}</div></div>`;

      if (s === 'saving') return pg(two(summary, `<div class="card pad stack" style="--g:12px">${codeField(codeOf(o.no))}${P.btn(L('Saving…', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…'), { lg: true, block: true, disabled: true, icon: 'loader-circle' })}</div>`));
      if (s === 'error') return pg(two(summary, P.banner('err', `<b>${L('Not saved: no network', 'ಉಳಿಸಲಾಗಿಲ್ಲ: ನೆಟ್‌ವರ್ಕ್ ಇಲ್ಲ')}</b><br>${L('The delivery was not recorded. Your code is still here; try again or call the operator.', 'ತಲುಪಿಸಿದ್ದು ದಾಖಲಾಗಿಲ್ಲ. ನಿಮ್ಮ ಕೋಡ್ ಇಲ್ಲೇ ಇದೆ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಆಪರೇಟರ್‌ಗೆ ಕರೆ ಮಾಡಿ.')}`) + proofForm('code', { code: codeOf(o.no) })));
      if (s === 'done') return pg(done(false));
      if (s === 'done-photo') return pg(done(true));
      if (s === 'not-yours') return pg(`${P.ui.denied({ title: L('Not your order', 'ಇದು ನಿಮ್ಮ ಆರ್ಡರ್ ಅಲ್ಲ'), body: L('Refused: order #1001 is assigned to Ravi Naik (RDR-001). Even the right code (4821) cannot deliver another rider’s order.', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆರ್ಡರ್ #1001 ರವಿ ನಾಯ್ಕ್ (RDR-001) ಅವರಿಗೆ ನೀಡಲಾಗಿದೆ. ಸರಿಯಾದ ಕೋಡ್ (4821) ಇದ್ದರೂ ಬೇರೆ ರೈಡರ್‌ನ ಆರ್ಡರ್ ತಲುಪಿಸಲಾಗದು.'), tc: ['TC-583', 'TC-162'], action: P.btn(L('Back to my jobs', 'ನನ್ನ ಕೆಲಸಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('rider/jobs'), kind: 'secondary' }) })}`, { back: ctx.href('rider/jobs') });
      if (s === 'cancelled') return pg(two(summary, `${P.banner('err', `<b>${L('Refused: order cancelled', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆರ್ಡರ್ ರದ್ದಾಗಿದೆ')}</b><br>${L('#1034 was cancelled while you were on the way. The code 6620 is right, but the order cannot be delivered. Keep the food and call the operator.', 'ನೀವು ದಾರಿಯಲ್ಲಿದ್ದಾಗ #1034 ರದ್ದಾಯಿತು. ಕೋಡ್ 6620 ಸರಿ, ಆದರೆ ಆರ್ಡರ್ ತಲುಪಿಸಲಾಗದು. ಆಹಾರ ಇಟ್ಟುಕೊಂಡು ಆಪರೇಟರ್‌ಗೆ ಕರೆ ಮಾಡಿ.')}`, { tc: 'TC-586', icon: 'ban' })}<div class="card pad stack" style="--g:12px">${codeField('6620', null, null, true)}${callOps({ block: true })}</div>`));
      if (s === 'too-many') return pg(two(summary, `${P.banner('err', `<b>${L('Too many wrong codes', 'ಹಲವು ತಪ್ಪು ಕೋಡ್‌ಗಳು')}</b><br>${L(`Refused: ${TRIES} tries are used (last: 3099). Call the operator to finish this delivery.`, `ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ${TRIES} ಪ್ರಯತ್ನಗಳು ಮುಗಿದಿವೆ (ಕೊನೆಯದು: 3099). ಈ ಡೆಲಿವರಿ ಮುಗಿಸಲು ಆಪರೇಟರ್‌ಗೆ ಕರೆ ಮಾಡಿ.`)}`, { tc: 'TC-582', icon: 'lock' })}<div class="card pad stack" style="--g:12px">${codeField('3099', null, null, true)}${callOps({ block: true })}${P.btn(L('Use photo proof instead', 'ಬದಲಿಗೆ ಫೋಟೋ ಪುರಾವೆ ಬಳಸಿ'), { kind: 'secondary', block: true, icon: 'camera', disabled: true })}<p class="small muted">${L('Photo proof also needs the operator once the code is locked (to confirm).', 'ಕೋಡ್ ಲಾಕ್ ಆದ ನಂತರ ಫೋಟೋ ಪುರಾವೆಗೂ ಆಪರೇಟರ್ ಬೇಕು (ದೃಢೀಕರಿಸಬೇಕು).')}</p></div>`));
      if (s === 'wrong-code') return pg(two(summary, `${proofForm('code', { code: '5521', codeErr: L(`Wrong code. ${TRIES - 1} tries left.`, `ತಪ್ಪು ಕೋಡ್. ಇನ್ನೂ ${TRIES - 1} ಪ್ರಯತ್ನಗಳಿವೆ.`), codeTc: ['TC-163', 'TC-578'], demo: false })}
        <div class="rd-rows"><div class="eyebrow">${L('Also refused as a wrong code', 'ತಪ್ಪು ಕೋಡ್ ಎಂದು ತಿರಸ್ಕೃತ')}</div>${rowCard('TC-585', `#1002 · ${L('entered 4821 (the code of #1001, already used)', '4821 ನಮೂದಿಸಲಾಗಿದೆ (#1001 ರ ಕೋಡ್, ಈಗಾಗಲೇ ಬಳಸಲಾಗಿದೆ)')}`, badTxt(L('Wrong code', 'ತಪ್ಪು ಕೋಡ್')))}</div>`));
      if (s === 'code-format') return pg(two(summary, proofForm('code', { code: '884', codeErr: L('Code must be 4 digits', 'ಕೋಡ್ 4 ಅಂಕಿಗಳಿರಬೇಕು'), codeTc: 'TC-579', demo: false })));
      if (s === 'no-photo') return pg(two(summary, proofForm('photo', { photo: false, photoErr: L('Refused: take a photo first', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಮೊದಲು ಫೋಟೋ ತೆಗೆಯಿರಿ'), photoTc: ['TC-164', 'TC-580'] })));
      if (s === 'photo') return pg(two(summary, `${P.banner('info', L('Customer asked you to leave the food with the neighbour. Take a photo and add a note.', 'ಆಹಾರವನ್ನು ನೆರೆಯವರಿಗೆ ಕೊಡಲು ಗ್ರಾಹಕರು ಹೇಳಿದ್ದಾರೆ. ಫೋಟೋ ತೆಗೆದು ಸೂಚನೆ ಸೇರಿಸಿ.'), { icon: 'users' })}${proofForm('photo', { photo: true, photoTc: ['TC-167', 'TC-589'], note: L('Customer at the temple; left with neighbour Mrs Gunaga', 'ಗ್ರಾಹಕರು ದೇವಸ್ಥಾನದಲ್ಲಿ; ನೆರೆಯ ಶ್ರೀಮತಿ ಗುನಗಾ ಅವರಿಗೆ ಕೊಡಲಾಗಿದೆ') })}`));
      if (s === 'cash') return pg(two(summary + P.banner('ok', ctx.q.m === 'photo' ? L('Photo saved.', 'ಫೋಟೋ ಉಳಿಸಲಾಗಿದೆ.') : L(`Code ${codeOf(o.no)} matched.`, `ಕೋಡ್ ${codeOf(o.no)} ಹೊಂದಿಕೆಯಾಗಿದೆ.`)), isCod(o) ? cashForm({ ticked: false }) : P.ui.success({ title: L('No cash to collect: paid by UPI', 'ಪಡೆಯಬೇಕಾದ ನಗದು ಇಲ್ಲ: UPI ಮೂಲಕ ಪಾವತಿ'), action: P.btn(L('Confirm delivery', 'ತಲುಪಿಸಿದ್ದು ದೃಢೀಕರಿಸಿ'), { lg: true, attrs: 'data-to-state="done"' }) })));
      if (s === 'no-cash') return pg(two(summary, cashForm({ amount: o.total - 50, amountErr: L(`Refused: cash must equal the bill ${P.money(o.total)} (₹50 less entered)`, `ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ನಗದು ಬಿಲ್ ${P.money(o.total)} ಗೆ ಸಮನಾಗಿರಬೇಕು (₹50 ಕಡಿಮೆ ನಮೂದಿಸಲಾಗಿದೆ)`), amountTc: 'TC-169', ticked: false, tickErr: L('Refused: confirm the cash first', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಮೊದಲು ನಗದು ದೃಢೀಕರಿಸಿ'), tickTc: 'TC-166', tried: true })));
      if (s === 'big-note') return pg(two(summary, `${cashForm({ ticked: true })}<section class="card pad rd-sum"${P.tcAttr('TC-174')}>${sumRow(L('Bill', 'ಬಿಲ್'), P.money(1230))}${sumRow(L('Customer gave', 'ಗ್ರಾಹಕರು ಕೊಟ್ಟಿದ್ದು'), `${P.money(2000)} ${L('note', 'ನೋಟು')}`)}${sumRow(L('Change (outside the app)', 'ಚಿಲ್ಲರೆ (ಆ್ಯಪ್‌ನ ಹೊರಗೆ)'), P.money(770))}${sumRow(`<b>${L('Cash recorded', 'ದಾಖಲಾದ ನಗದು')}</b>`, `<b>${P.money(1230)}</b>`, 'tot')}<span class="small muted" style="grid-column:1/-1">${L('Cash is recorded as exactly the bill; the change you give is not recorded.', 'ನಗದು ಬಿಲ್‌ನಷ್ಟೇ ದಾಖಲಾಗುತ್ತದೆ; ನೀವು ಕೊಡುವ ಚಿಲ್ಲರೆ ದಾಖಲಾಗುವುದಿಲ್ಲ.')}</span></section>`));
      if (s === 'upload-later') return pg(two(summary, `${P.ui.success({ icon: 'check-check', title: L('Order #1007 delivered', 'ಆರ್ಡರ್ #1007 ತಲುಪಿಸಲಾಗಿದೆ'), body: L('Saved on your phone.', 'ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.') })}${P.banner('warn', `<b>${L('Photo waiting to upload', 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್‌ಗೆ ಕಾಯುತ್ತಿದೆ')}</b><br>${L('Weak network at the door. The delivery is saved; the photo uploads by itself when the network returns', 'ಬಾಗಿಲಲ್ಲಿ ದುರ್ಬಲ ನೆಟ್‌ವರ್ಕ್. ತಲುಪಿಸಿದ್ದು ಉಳಿಸಲಾಗಿದೆ; ನೆಟ್‌ವರ್ಕ್ ಬಂದಾಗ ಫೋಟೋ ತಾನಾಗಿ ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತದೆ')} ${toConfirm()}.`, { tc: 'TC-592', icon: 'cloud-upload' })}`));
      // normal: code entry
      return pg(two(summary, proofForm('code')));
    },
    mount(root, ctx) {
      const f = root.querySelector('form[data-deliver]'); if (!f) return;
      const no = Number(f.dataset.no);
      const setMethod = (m) => {
        f.dataset.method = m;
        f.querySelectorAll('[data-method]').forEach((b) => b.tagName === 'BUTTON' && b.setAttribute('aria-checked', String(b.dataset.method === m)));
        f.querySelectorAll('[data-sec]').forEach((sec) => { const on = sec.dataset.sec === m; sec.classList.toggle('rd-hid', !on); sec.querySelectorAll('input,textarea').forEach((i) => { i.disabled = !on; }); });
      };
      f.querySelectorAll('button[data-method]').forEach((b) => b.addEventListener('click', () => setMethod(b.dataset.method)));
      setMethod(f.dataset.method);
      const ph = f.querySelector('[data-take-photo]');
      if (ph) ph.addEventListener('click', () => {
        const inp = f.querySelector('input[name=photo]'); inp.value = 'IMG_1605.jpg';
        ph.classList.add('has'); ph.querySelector('[data-photo-lbl]').textContent = L('Photo taken 16:05 · tap to retake', '16:05 ಕ್ಕೆ ಫೋಟೋ ತೆಗೆಯಲಾಗಿದೆ · ಮತ್ತೆ ತೆಗೆಯಲು ಒತ್ತಿ');
        const fld = ph.closest('.field'); fld.classList.remove('invalid');
      });
      const code = f.querySelector('input[name=code]');
      if (code) code.addEventListener('input', () => code.setCustomValidity(''));
      P.validate(f, (vals) => {
        const m = f.dataset.method;
        if (m === 'code' && vals.code !== codeOf(no)) {
          TRY_STORE[no] = (TRY_STORE[no] || 0) + 1;
          const left = TRIES - TRY_STORE[no];
          if (left <= 0) { TRY_STORE[no] = 0; P.setQ({ state: 'too-many' }); return; }
          const msg = L(`Wrong code. ${left} ${left === 1 ? 'try' : 'tries'} left.`, `ತಪ್ಪು ಕೋಡ್. ಇನ್ನೂ ${left} ಪ್ರಯತ್ನ ಬಾಕಿ ಇದೆ.`);
          code.setCustomValidity(msg);
          const fld = code.closest('.field'); fld.classList.add('invalid'); fld.querySelector('.err-msg span').textContent = msg; code.focus();
          return;
        }
        TRY_STORE[no] = 0;
        if (f.dataset.cod === '1') P.setQ({ state: 'cash', no, m });
        else P.setQ({ state: m === 'photo' ? 'done-photo' : 'done', no });
      });
    },
  });

  /* =====================================================================
     rider/could-not-deliver (F-A03)
     ===================================================================== */
  const CND_FIXED = { invalid: 1013, 'refused-cash': 1006, 'refused-upi': 1028, 'already-delivered': 1002 };
  const REASONS = [['unreachable', 'phone-missed', 'Customer unreachable', 'ಗ್ರಾಹಕರು ಸಿಗುತ್ತಿಲ್ಲ'], ['refused', 'hand', 'Customer refused the order at the door', 'ಬಾಗಿಲಲ್ಲಿ ಗ್ರಾಹಕರು ಆರ್ಡರ್ ನಿರಾಕರಿಸಿದರು'], ['address', 'map-pin-x', 'Address not found', 'ವಿಳಾಸ ಸಿಗಲಿಲ್ಲ'], ['other', 'ellipsis', 'Other (write a note)', 'ಬೇರೆ (ಸೂಚನೆ ಬರೆಯಿರಿ)']];
  P.screen({
    id: 'rider/could-not-deliver', app: 'rider', order: 40, flow: 'F-A03', features: ['F-A03'], tab: 'jobs', roles: ['Rider (own jobs only)'],
    title: ['Could not deliver', 'ತಲುಪಿಸಲಾಗಲಿಲ್ಲ'], next: ['rider/jobs'],
    states: [
      { id: 'normal', label: 'Choose a reason', kind: 'data', tcs: [] },
      { id: 'invalid', label: 'No reason chosen', kind: 'validation', tcs: ['TC-165', 'TC-581'] },
      { id: 'done', label: 'Customer unreachable: done', kind: 'success', tcs: ['TC-590'] },
      { id: 'refused-cash', label: 'Refused at door: cash order', kind: 'success', tcs: ['TC-591'] },
      { id: 'refused-upi', label: 'Refused at door: paid by UPI', kind: 'success', tcs: ['TC-686'] },
      { id: 'already-delivered', label: 'Order already delivered', kind: 'error', tcs: ['TC-584'] },
      { id: 'sending', label: 'Sending', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not send', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const live = !!ctx.q.rr; // submitted from the form: use the rider's own order, reason and note
      const no = (live ? 0 : CND_FIXED[s]) || Number(ctx.q.no) || (s === 'done' ? 1014 : 1009);
      const o = order(no), c = cust(o), a = addr(o);
      const who = o.rider || me();
      const back = ctx.href('rider/job', { no: o.no, state: 'picked' });
      const pg = (body, extra = {}) => page(ctx, { title: `${L('Could not deliver', 'ತಲುಪಿಸಲಾಗಲಿಲ್ಲ')} #${o.no}`, back, tab: 'jobs', who, body, ...extra });
      const summary = `<section class="card rd-card"><div class="rd-r1"><span class="rd-no">#${o.no}</span>${P.status(s === 'already-delivered' ? 'delivered' : ['done', 'refused-cash', 'refused-upi'].includes(s) ? 'could_not_deliver' : 'picked_up')}</div>
        <div class="rd-leg"><span class="ic sea">${ic('house')}</span><div><b>${esc(c.name)}</b><div class="small">${esc(a.landmark)}</div></div></div><div class="rd-r2">${payLine(o)}</div>
        ${s === 'normal' || s === 'invalid' ? `<div class="rd-act">${callBtn(L('Call customer', 'ಗ್ರಾಹಕರಿಗೆ ಕರೆ'), c.phone)}${callOps()}</div>` : ''}</section>`;
      const reasonField = (val, err, tc) => `<div class="field${err ? ' invalid' : ''}"${P.tcAttr(tc)}><span class="flabel">${L('Reason', 'ಕಾರಣ')} <span class="req" aria-hidden="true">*</span></span><div class="rd-reasons" role="radiogroup">${REASONS.map(([v, i, en, kn]) => `<label class="radio-card rd-reason"><input type="radio" name="reason" value="${v}" required ${val === v ? 'checked' : ''} data-msgs="${esc(JSON.stringify({ required: ['Choose a reason', 'ಕಾರಣ ಆಯ್ಕೆಮಾಡಿ'] }))}"><span class="radio"></span>${ic(i)}<span>${esc(L(en, kn))}</span></label>`).join('')}</div><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(err || '')}</span></span></div>`;
      const form = (o2 = {}) => `<form data-validate="manual" data-cnd class="stack card pad ${o2.tried ? 'tried' : ''}" style="--g:14px">${o2.tried ? P.errSummary().replace('err-summary"', 'err-summary show"') : P.errSummary()}${reasonField(o2.reason, o2.err, o2.tc)}
        ${P.field({ name: 'note', type: 'textarea', rows: 2, label: L('Note for the operator', 'ಆಪರೇಟರ್‌ಗೆ ಸೂಚನೆ'), maxlength: 200, placeholder: L('e.g. Called 3 times, waited 15 min', 'ಉದಾ: 3 ಬಾರಿ ಕರೆ ಮಾಡಿದೆ, 15 ನಿಮಿಷ ಕಾದೆ'), value: o2.note || '', msgs: { maxlength: ['At most 200 characters', 'ಗರಿಷ್ಠ 200 ಅಕ್ಷರಗಳು'] } })}
        <div class="field"><span class="flabel">${L('Photo at the door', 'ಬಾಗಿಲಲ್ಲಿ ಫೋಟೋ')} <span class="opt">${L('(optional)', '(ಐಚ್ಛಿಕ)')}</span></span><button type="button" class="rd-photo" data-take-photo>${ic('camera')}<span data-photo-lbl>${L('Tap to take a photo', 'ಫೋಟೋ ತೆಗೆಯಲು ಒತ್ತಿ')}</span></button></div>
        ${P.banner('info', isCod(o) ? L('Cash order: do not collect any money. Keep the food until the operator tells you what to do.', 'ನಗದು ಆರ್ಡರ್: ಯಾವ ಹಣವನ್ನೂ ಪಡೆಯಬೇಡಿ. ಆಪರೇಟರ್ ಹೇಳುವವರೆಗೆ ಆಹಾರ ಇಟ್ಟುಕೊಳ್ಳಿ.') : L(`Paid ${P.money(o.total)} by UPI: the operator is told about the payment.`, `UPI ಮೂಲಕ ${P.money(o.total)} ಪಾವತಿಯಾಗಿದೆ: ಪಾವತಿಯ ಬಗ್ಗೆ ಆಪರೇಟರ್‌ಗೆ ತಿಳಿಸಲಾಗುತ್ತದೆ.`), { icon: isCod(o) ? 'banknote' : 'smartphone' })}
        ${P.btn(L('Confirm: could not deliver', 'ದೃಢೀಕರಿಸಿ: ತಲುಪಿಸಲಾಗಲಿಲ್ಲ'), { type: 'submit', kind: 'danger', lg: true, block: true })}</form>`;
      const two = (l, r) => `<div class="grid t2" style="align-items:start"><div class="stack" style="--g:14px">${l}</div><div class="stack" style="--g:14px">${r}</div></div>`;
      const result = (tc, reasonTxt, note, lines) => two(summary, `${P.ui.success({ icon: 'circle-alert', title: L('Marked could not deliver', 'ತಲುಪಿಸಲಾಗಲಿಲ್ಲ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ'), body: L('The operator has been told and decides the next step.', 'ಆಪರೇಟರ್‌ಗೆ ತಿಳಿಸಲಾಗಿದೆ; ಮುಂದಿನ ಹೆಜ್ಜೆ ಅವರು ನಿರ್ಧರಿಸುತ್ತಾರೆ.') })}
        <section class="card pad rd-sum"${P.tcAttr(tc)}>${sumRow(L('Reason', 'ಕಾರಣ'), esc(reasonTxt))}${note ? `<span class="small muted" style="grid-column:1/-1">“${esc(note)}”</span>` : ''}${lines}</section>
        <div class="rd-act">${P.btn(L('Back to jobs', 'ಕೆಲಸಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('rider/jobs'), kind: 'secondary', lg: true })}${callOps()}</div>`);

      if (s === 'sending') return pg(two(summary, `<div class="card pad stack" style="--g:12px">${reasonField('unreachable')}${P.btn(L('Sending…', 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…'), { lg: true, block: true, disabled: true, icon: 'loader-circle' })}</div>`));
      if (s === 'error') return pg(two(summary, P.banner('err', `<b>${L('Not sent: no network', 'ಕಳುಹಿಸಲಾಗಿಲ್ಲ: ನೆಟ್‌ವರ್ಕ್ ಇಲ್ಲ')}</b><br>${L('Your reason is kept. Try again, or call the operator now.', 'ನಿಮ್ಮ ಕಾರಣ ಉಳಿದಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಈಗ ಆಪರೇಟರ್‌ಗೆ ಕರೆ ಮಾಡಿ.')}`) + form({ reason: 'unreachable' })));
      if (s === 'invalid') return pg(two(summary, form({ tried: true, err: L('Refused: choose a reason', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಕಾರಣ ಆಯ್ಕೆಮಾಡಿ'), tc: ['TC-165', 'TC-581'] })));
      if (s === 'already-delivered') return pg(two(summary, `${P.banner('err', `<b>${L('Refused: order already delivered', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆರ್ಡರ್ ಈಗಾಗಲೇ ತಲುಪಿಸಲಾಗಿದೆ')}</b><br>${L(`#1002 was delivered at ${hm(at(o, 42))}. “Customer unreachable” cannot be sent after delivery.`, `#1002 ಅನ್ನು ${hm(at(o, 42))} ಕ್ಕೆ ತಲುಪಿಸಲಾಗಿದೆ. ತಲುಪಿಸಿದ ನಂತರ “ಗ್ರಾಹಕರು ಸಿಗುತ್ತಿಲ್ಲ” ಕಳುಹಿಸಲಾಗದು.`)}`, { tc: 'TC-584', icon: 'check-check' })}${P.btn(L('Back to jobs', 'ಕೆಲಸಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('rider/jobs'), kind: 'secondary', lg: true, block: true })}`), { who: 'RDR-002' });
      const rsn = REASONS.find((x) => x[0] === (ctx.q.rr || 'unreachable')) || REASONS[0], rTxt = L(rsn[2], rsn[3]);
      const liveNote = (ctx.q.rn || '').trim(), photoOk = live ? ctx.q.ph === '1' : no === 1014;
      if (s === 'done') return pg(result('TC-590', rTxt, live ? liveNote : no === 1014 ? L('Called 3 times, waited 15 min', '3 ಬಾರಿ ಕರೆ ಮಾಡಿದೆ, 15 ನಿಮಿಷ ಕಾದೆ') : '', `${sumRow(L('Photo', 'ಫೋಟೋ'), photoOk ? okTxt(L('Attached', 'ಲಗತ್ತಿಸಲಾಗಿದೆ')) : L('None', 'ಇಲ್ಲ'))}${sumRow(L('Cash collected', 'ಪಡೆದ ನಗದು'), P.money(0))}${sumRow(L('Next step', 'ಮುಂದಿನ ಹೆಜ್ಜೆ'), L('Operator decides', 'ಆಪರೇಟರ್ ನಿರ್ಧರಿಸುತ್ತಾರೆ'))}`));
      if (s === 'refused-cash') return pg(result('TC-591', L('Customer refused the order at the door', 'ಬಾಗಿಲಲ್ಲಿ ಗ್ರಾಹಕರು ಆರ್ಡರ್ ನಿರಾಕರಿಸಿದರು'), liveNote || L('Cash order; no money collected', 'ನಗದು ಆರ್ಡರ್; ಹಣ ಪಡೆದಿಲ್ಲ'), `${sumRow(L('Cash collected', 'ಪಡೆದ ನಗದು'), `<b>${P.money(0)}</b>`)}${sumRow(L('The food', 'ಆಹಾರ'), L('Operator decides what happens to it', 'ಏನು ಮಾಡಬೇಕೆಂದು ಆಪರೇಟರ್ ನಿರ್ಧರಿಸುತ್ತಾರೆ'))}`));
      if (s === 'refused-upi') return pg(result('TC-686', L('Customer refused the order at the door', 'ಬಾಗಿಲಲ್ಲಿ ಗ್ರಾಹಕರು ಆರ್ಡರ್ ನಿರಾಕರಿಸಿದರು'), liveNote || L('UPI order, already paid', 'UPI ಆರ್ಡರ್, ಈಗಾಗಲೇ ಪಾವತಿಸಲಾಗಿದೆ'), `${sumRow(L('Cash collected', 'ಪಡೆದ ನಗದು'), `<b>${P.money(0)}</b>`)}${sumRow(L('Paid by UPI', 'UPI ಪಾವತಿ'), `${P.money(o.total)} · <span class="tag warn">${ic('flag')}${L('Flagged for operator', 'ಆಪರೇಟರ್‌ಗೆ ಗುರುತಿಸಲಾಗಿದೆ')}</span>`)}${sumRow(L('Refund', 'ಮರುಪಾವತಿ'), L('Decision to confirm (open question 42)', 'ನಿರ್ಧಾರ ದೃಢೀಕರಿಸಬೇಕು (ಮುಕ್ತ ಪ್ರಶ್ನೆ 42)'))}`));
      return pg(two(summary, form()));
    },
    mount(root, ctx) {
      const ph = root.querySelector('[data-take-photo]');
      if (ph) ph.addEventListener('click', () => { ph.classList.add('has'); ph.querySelector('[data-photo-lbl]').textContent = L('Photo taken · tap to retake', 'ಫೋಟೋ ತೆಗೆಯಲಾಗಿದೆ · ಮತ್ತೆ ತೆಗೆಯಲು ಒತ್ತಿ'); });
      const f = root.querySelector('form[data-cnd]');
      if (f) P.validate(f, (d) => {
        const o = order(Number(ctx.q.no) || 1009);
        const state = d.reason === 'refused' ? (isCod(o) ? 'refused-cash' : 'refused-upi') : 'done';
        P.setQ({ state, no: o.no, rr: d.reason, rn: (d.note || '').trim(), ph: ph && ph.classList.contains('has') ? '1' : '' });
      });
    },
  });

  /* =====================================================================
     rider/cash : cash collected today (F-A04)
     ===================================================================== */
  P.screen({
    id: 'rider/cash', app: 'rider', fresh: 'empty', order: 50, flow: 'F-A04', features: ['F-A04', 'F-A01', 'F-X07'], tab: 'cash', roles: ['Rider (own cash only)'],
    title: ['Cash collected today', 'ಇಂದು ಪಡೆದ ನಗದು'], next: ['rider/handover'],
    states: [
      { id: 'normal', label: 'Cash today', kind: 'data', tcs: ['TC-599'] },
      { id: 'empty', label: 'No cash yet', kind: 'empty', tcs: [] },
      { id: 'limit', label: 'Above the ₹5,000 limit', kind: 'edge', tcs: ['TC-173', 'TC-597'] },
      { id: 'midnight', label: 'Shift past midnight', kind: 'edge', tcs: ['TC-152', 'TC-598'] },
      { id: 'tip', label: 'Cash tip from customer', kind: 'edge', tcs: ['TC-602'] },
      { id: 'other-rider', label: "Another rider's cash", kind: 'denied', tcs: ['TC-172', 'TC-285'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'offline', label: 'No network', kind: 'offline', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const T = L('Cash', 'ನಗದು');
      const pg = (body, o = {}) => page(ctx, { title: T, tab: 'cash', body, ...o });
      const handBtn = (dis) => P.btn(L('Hand over to operator', 'ಆಪರೇಟರ್‌ಗೆ ಹಸ್ತಾಂತರಿಸಿ'), { href: dis ? null : ctx.href('rider/handover'), lg: true, block: true, icon: 'hand-coins', disabled: dis });
      const total = (amt, n, o2 = {}) => `<section class="card pad stack" style="--g:6px"${P.tcAttr(o2.tc)}><div class="eyebrow">${o2.label || L('Cash with you today', 'ಇಂದು ನಿಮ್ಮ ಬಳಿ ಇರುವ ನಗದು')}</div><div class="display num">${P.money(amt)}</div><div class="small muted">${n} ${L(n === 1 ? 'cash order' : 'cash orders', 'ನಗದು ಆರ್ಡರ್')} · ${L('limit', 'ಮಿತಿ')} ${P.money(CASH_LIMIT)} ${L('(assumption)', '(ಊಹೆ)')}</div>${o2.extra || ''}</section>`;
      const line = (o, extra = '') => { const d = at(o, 42); return `<div class="li"><span class="rd-no" style="font-size:16px">#${o.no}</span><div class="grow"><b>${esc(P.nm(kit(o).name))}</b><div class="small muted">${L('Delivered', 'ತಲುಪಿಸಲಾಗಿದೆ')} ${hm(d)}${extra}</div></div><span class="money">${P.money(o.total)}</span></div>`; };
      if (s === 'loading') return pg(P.ui.loading('list', 3));
      if (s === 'error') return pg(P.ui.error({ body: L('Your cash total could not be loaded. Nothing is lost; try again.', 'ನಿಮ್ಮ ನಗದು ಮೊತ್ತ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಏನೂ ಕಳೆದುಹೋಗಿಲ್ಲ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.') }));
      if (s === 'empty') return pg(`${total(0, 0)}${P.ui.empty({ icon: 'banknote', title: L('No cash collected today', 'ಇಂದು ಯಾವ ನಗದೂ ಪಡೆದಿಲ್ಲ'), body: L('Cash-on-delivery orders you deliver appear here. UPI orders add no cash.', 'ನೀವು ತಲುಪಿಸುವ ನಗದು ಆರ್ಡರ್‌ಗಳು ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ. UPI ಆರ್ಡರ್‌ಗಳಿಂದ ನಗದು ಬರುವುದಿಲ್ಲ.') })}${handBtn(true)}`);
      if (s === 'other-rider') return pg(P.ui.denied({ title: L('Not your cash page', 'ಇದು ನಿಮ್ಮ ನಗದು ಪುಟವಲ್ಲ'), body: L('Refused: rider/cash?rider=RDR-002 belongs to another rider. You can see only your own cash and earnings.', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: rider/cash?rider=RDR-002 ಬೇರೆ ರೈಡರ್‌ನದು. ನಿಮ್ಮ ಸ್ವಂತ ನಗದು ಮತ್ತು ಗಳಿಕೆ ಮಾತ್ರ ನೋಡಬಹುದು.'), tc: ['TC-172', 'TC-285'], action: P.btn(L('My cash', 'ನನ್ನ ನಗದು'), { href: ctx.href('rider/cash'), kind: 'secondary' }) }));
      if (s === 'limit') return pg(`${P.banner('warn', `<b>${L('Over the cash limit', 'ನಗದು ಮಿತಿ ಮೀರಿದೆ')}</b><br>${L(`You hold ${P.money(6200)}, above the ${P.money(CASH_LIMIT)} limit. The operator has been alerted to collect cash from you.`, `ನಿಮ್ಮ ಬಳಿ ${P.money(6200)} ಇದೆ, ${P.money(CASH_LIMIT)} ಮಿತಿಗಿಂತ ಹೆಚ್ಚು. ನಿಮ್ಮಿಂದ ನಗದು ಪಡೆಯಲು ಆಪರೇಟರ್‌ಗೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಲಾಗಿದೆ.`)}`, { tc: ['TC-173', 'TC-597'], icon: 'siren' })}${total(6200, 3, { label: L('Cash with you · 14 Dec', 'ನಿಮ್ಮ ಬಳಿ ನಗದು · 14 ಡಿಸೆಂ') })}${handBtn()}`, { who: 'RDR-004' });
      if (s === 'midnight') return pg(`${P.banner('info', `<b>${L('Shift 13 Dec 18:00 to 14 Dec 00:30', 'ಶಿಫ್ಟ್ 13 ಡಿಸೆಂ 18:00 ರಿಂದ 14 ಡಿಸೆಂ 00:30')}</b><br>${L('Order 1054 was delivered after midnight. The shift and its cash are recorded on 13 Dec, the day the shift started.', 'ಆರ್ಡರ್ 1054 ಮಧ್ಯರಾತ್ರಿಯ ನಂತರ ತಲುಪಿಸಲಾಯಿತು. ಶಿಫ್ಟ್ ಮತ್ತು ಅದರ ನಗದು ಶಿಫ್ಟ್ ಆರಂಭವಾದ 13 ಡಿಸೆಂ ರಂದು ದಾಖಲಾಗುತ್ತದೆ.')}`, { tc: ['TC-152', 'TC-598'], icon: 'moon-star' })}
        ${total(5030, 1, { label: L('Cash for the shift of 13 Dec', '13 ಡಿಸೆಂ ಶಿಫ್ಟ್‌ನ ನಗದು') })}
        ${P.banner('warn', L(`Above the ${P.money(CASH_LIMIT)} limit: the operator has been alerted to collect cash.`, `${P.money(CASH_LIMIT)} ಮಿತಿಗಿಂತ ಹೆಚ್ಚು: ನಗದು ಪಡೆಯಲು ಆಪರೇಟರ್‌ಗೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಲಾಗಿದೆ.`), { tc: 'TC-598', icon: 'siren' })}${handBtn()}`, { sub: 'RDR-011' });
      const o = order(1009);
      const tip = s === 'tip';
      return pg(`${s === 'offline' ? P.banner('off', L('Saved copy. Handover needs the internet.', 'ಉಳಿಸಿದ ಪ್ರತಿ. ಹಸ್ತಾಂತರಕ್ಕೆ ಇಂಟರ್ನೆಟ್ ಬೇಕು.')) : ''}
        <div class="grid t2" style="align-items:start"><div class="stack" style="--g:14px">${total(o.total, 1, { tc: s === 'normal' ? 'TC-599' : null, extra: s === 'normal' ? `<div class="small rd-ok mt-1">${ic('check')} ${L('Single large cash order (₹1,410): accepted', 'ಒಂದೇ ದೊಡ್ಡ ನಗದು ಆರ್ಡರ್ (₹1,410): ಸ್ವೀಕೃತ')}</div>` : '' })}
        ${tip ? P.banner('info', `<b>${L('₹50 tip from the customer', 'ಗ್ರಾಹಕರಿಂದ ₹50 ಟಿಪ್')}</b><br>${L('The tip is yours to keep. It is not recorded in the app and is not part of the handover', 'ಟಿಪ್ ನಿಮ್ಮದೇ. ಅದು ಆ್ಯಪ್‌ನಲ್ಲಿ ದಾಖಲಾಗುವುದಿಲ್ಲ ಮತ್ತು ಹಸ್ತಾಂತರದ ಭಾಗವಲ್ಲ')} ${toConfirm()}.`, { tc: 'TC-602', icon: 'hand-coins' }) : ''}
        ${handBtn(s === 'offline')}</div>
        <section class="card"><div class="p" style="padding-bottom:0"><div class="section-title">${L('Per order', 'ಪ್ರತಿ ಆರ್ಡರ್')}</div></div><div class="list">${line(o, tip ? ` · ${L('tip ₹50 not recorded', 'ಟಿಪ್ ₹50 ದಾಖಲಾಗಿಲ್ಲ')}` : '')}<div class="li"><span class="grow b">${L('Total to hand over', 'ಹಸ್ತಾಂತರಿಸಬೇಕಾದ ಒಟ್ಟು')}</span><span class="money" style="font-size:18px">${P.money(o.total)}</span></div></div></section></div>`);
    },
  });

  /* =====================================================================
     rider/handover : cash handover to the operator (F-A04)
     ===================================================================== */
  const HAND_WHO = { short: 'RDR-005', 'upi-part': 'RDR-004' };
  P.screen({
    id: 'rider/handover', app: 'rider', order: 60, flow: 'F-A04', features: ['F-A04'], tab: 'cash', roles: ['Rider', 'Operator records it'],
    title: ['Cash handover', 'ನಗದು ಹಸ್ತಾಂತರ'], next: ['rider/cash', 'rider/earnings'],
    states: [
      { id: 'normal', label: 'Hand over cash', kind: 'data', tcs: [] },
      { id: 'invalid', label: 'Form errors', kind: 'validation', tcs: [] },
      { id: 'short', label: 'Handed over less', kind: 'validation', tcs: ['TC-170', 'TC-594'] },
      { id: 'done', label: 'Handover recorded', kind: 'success', tcs: ['TC-168', 'TC-593'] },
      { id: 'upi-part', label: 'Part paid by UPI', kind: 'edge', tcs: ['TC-601'] },
      { id: 'twice', label: 'Recorded twice', kind: 'error', tcs: ['TC-171', 'TC-595'] },
      { id: 'saving', label: 'Saving', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not save', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const who = HAND_WHO[s] || me();
      const back = ctx.href('rider/cash');
      const pg = (body, o = {}) => page(ctx, { title: L('Hand over cash', 'ನಗದು ಹಸ್ತಾಂತರಿಸಿ'), back, tab: 'cash', who, body, ...o });
      const collected = s === 'short' ? 980 : s === 'upi-part' ? 2500 : s === 'twice' ? 210 : 1410;
      const amtMsgs = { required: ['Enter the amount you hand over', 'ಹಸ್ತಾಂತರಿಸುವ ಮೊತ್ತ ನಮೂದಿಸಿ'], min: ['Enter at least ₹1', 'ಕನಿಷ್ಠ ₹1 ನಮೂದಿಸಿ'], max: [`Cannot be more than the ${P.money(collected)} collected`, `ಪಡೆದ ${P.money(collected)} ಗಿಂತ ಹೆಚ್ಚು ಆಗಬಾರದು`], type: ['Enter the amount in rupees', 'ಮೊತ್ತವನ್ನು ರೂಪಾಯಿಗಳಲ್ಲಿ ನಮೂದಿಸಿ'] };
      const steps = `<ol class="small muted stack" style="--g:4px;padding-left:20px;margin:0"><li>${L('Count the cash in front of the operator.', 'ಆಪರೇಟರ್ ಮುಂದೆ ನಗದು ಎಣಿಸಿ.')}</li><li>${L('Enter what you hand over and confirm.', 'ಹಸ್ತಾಂತರಿಸುವ ಮೊತ್ತ ನಮೂದಿಸಿ ದೃಢೀಕರಿಸಿ.')}</li><li>${L('The operator records it; you both see the same total.', 'ಆಪರೇಟರ್ ದಾಖಲಿಸುತ್ತಾರೆ; ಇಬ್ಬರಿಗೂ ಒಂದೇ ಮೊತ್ತ ಕಾಣುತ್ತದೆ.')}</li></ol>`;
      const head = (date) => `<section class="card pad rd-sum">${sumRow(L('Date', 'ದಿನಾಂಕ'), date || L('Today', 'ಇಂದು'))}${sumRow(L('Cash collected', 'ಪಡೆದ ನಗದು'), P.money(collected), 'tot')}</section>`;
      const form = (o2 = {}) => `<form data-validate="manual" data-handover data-collected="${collected}" class="stack card pad ${o2.tried ? 'tried' : ''}" style="--g:14px">${o2.tried ? P.errSummary().replace('err-summary"', 'err-summary show"') : P.errSummary()}
        ${P.field({ name: 'amount', type: 'number', label: L('Amount handed over (₹)', 'ಹಸ್ತಾಂತರಿಸಿದ ಮೊತ್ತ (₹)'), required: true, min: 1, max: collected, prefix: '₹', inputmode: 'numeric', value: o2.amount ?? '', placeholder: String(collected), msgs: amtMsgs, error: o2.amountErr, hint: L(`Must equal the cash collected (${P.money(collected)}). Less is flagged to the operator.`, `ಪಡೆದ ನಗದಿಗೆ (${P.money(collected)}) ಸಮನಾಗಿರಬೇಕು. ಕಡಿಮೆ ಇದ್ದರೆ ಆಪರೇಟರ್‌ಗೆ ಗುರುತಿಸಲಾಗುತ್ತದೆ.`) })}
        ${P.field({ name: 'operator', type: 'select', label: L('Handed to', 'ಯಾರಿಗೆ ಕೊಟ್ಟಿದ್ದು'), required: true, placeholder: L('Choose the operator', 'ಆಪರೇಟರ್ ಆಯ್ಕೆಮಾಡಿ'), options: P.D.staff.filter((x) => x.role === 'operator').map((x) => [x.id, `${x.name} (${x.id})`]), value: o2.operator ?? '', error: o2.opErr, msgs: { required: ['Choose who received the cash', 'ನಗದು ಯಾರು ಪಡೆದರು ಎಂದು ಆಯ್ಕೆಮಾಡಿ'] } })}
        ${P.field({ name: 'upiref', label: L('UPI reference, if part was paid by UPI', 'ಭಾಗ UPI ಮೂಲಕ ಪಾವತಿಸಿದ್ದರೆ UPI ರೆಫರೆನ್ಸ್'), pattern: '[0-9]{12}', maxlength: 12, inputmode: 'numeric', value: o2.upi ?? '', hint: L('12 digits', '12 ಅಂಕಿಗಳು'), msgs: { pattern: ['UPI reference is 12 digits', 'UPI ರೆಫರೆನ್ಸ್ 12 ಅಂಕಿಗಳು'] }, error: o2.upiErr })}
        <div class="banner warn rd-hid" data-short role="status">${ic('triangle-alert')}<div data-short-txt></div></div>
        ${P.btn(L('Confirm handover', 'ಹಸ್ತಾಂತರ ದೃಢೀಕರಿಸಿ'), { type: 'submit', lg: true, block: true, icon: 'hand-coins' })}</form>`;
      const two = (l, r) => `<div class="grid t2" style="align-items:start"><div class="stack" style="--g:14px">${l}</div><div class="stack" style="--g:14px">${r}</div></div>`;

      if (s === 'saving') return pg(two(head() + steps, `<div class="card pad stack" style="--g:12px">${P.field({ name: 'amount', label: L('Amount handed over (₹)', 'ಹಸ್ತಾಂತರಿಸಿದ ಮೊತ್ತ (₹)'), value: '1410', prefix: '₹', required: true })}${P.btn(L('Saving…', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…'), { lg: true, block: true, disabled: true, icon: 'loader-circle' })}</div>`));
      if (s === 'error') return pg(two(head() + steps, P.banner('err', `<b>${L('Handover not saved', 'ಹಸ್ತಾಂತರ ಉಳಿಸಲಾಗಿಲ್ಲ')}</b><br>${L('No network. Keep the cash until it is recorded; try again.', 'ನೆಟ್‌ವರ್ಕ್ ಇಲ್ಲ. ದಾಖಲಾಗುವವರೆಗೆ ನಗದು ನಿಮ್ಮ ಬಳಿಯೇ ಇರಲಿ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.')}`) + form({ amount: 1410, operator: 'STF-001' })));
      if (s === 'invalid') return pg(two(head() + steps, form({ tried: true, amount: '', amountErr: L('Enter the amount you hand over', 'ಹಸ್ತಾಂತರಿಸುವ ಮೊತ್ತ ನಮೂದಿಸಿ'), opErr: L('Choose who received the cash', 'ನಗದು ಯಾರು ಪಡೆದರು ಎಂದು ಆಯ್ಕೆಮಾಡಿ'), upi: '41234', upiErr: L('UPI reference is 12 digits', 'UPI ರೆಫರೆನ್ಸ್ 12 ಅಂಕಿಗಳು') })));
      if (s === 'twice') return pg(two(head(L('10 Dec', '10 ಡಿಸೆಂ')), `${P.banner('err', `<b>${L('Refused: handover already recorded', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಹಸ್ತಾಂತರ ಈಗಾಗಲೇ ದಾಖಲಾಗಿದೆ')}</b><br>${L('The ₹210 handover for 10 Dec was recorded at 22:35. One handover per rider per day; nothing new was saved.', '10 ಡಿಸೆಂ ರ ₹210 ಹಸ್ತಾಂತರ 22:35 ಕ್ಕೆ ದಾಖಲಾಗಿದೆ. ಪ್ರತಿ ರೈಡರ್‌ಗೆ ದಿನಕ್ಕೆ ಒಂದು ಹಸ್ತಾಂತರ; ಹೊಸದೇನೂ ಉಳಿಸಲಾಗಿಲ್ಲ.')}`, { tc: ['TC-171', 'TC-595'], icon: 'copy-x' })}${P.btn(L('See earnings', 'ಗಳಿಕೆ ನೋಡಿ'), { href: ctx.href('rider/earnings'), kind: 'secondary', lg: true, block: true })}`));
      if (s === 'short') {
        const mine = ctx.q.amt != null && ctx.q.amt !== '';
        const col = mine ? 1410 : 980, amt = mine ? Number(ctx.q.amt) : 900;
        return pg(two(`<section class="card pad rd-sum">${sumRow(L('Date', 'ದಿನಾಂಕ'), mine ? L('Today', 'ಇಂದು') : L('13 Dec', '13 ಡಿಸೆಂ'))}${sumRow(L('Cash collected', 'ಪಡೆದ ನಗದು'), P.money(col))}${sumRow(L('Handed over', 'ಹಸ್ತಾಂತರಿಸಿದ್ದು'), P.money(amt))}${sumRow(`<b>${L('Short by', 'ಕೊರತೆ')}</b>`, `<b class="rd-bad">${P.money(col - amt)}</b>`, 'tot')}</section>`,
          `${P.banner('warn', `<b>${L(`Shortfall ${P.money(col - amt)} flagged to the operator`, `${P.money(col - amt)} ಕೊರತೆ ಆಪರೇಟರ್‌ಗೆ ಗುರುತಿಸಲಾಗಿದೆ`)}</b><br>${L('The handover is recorded with the difference. The operator will call you about it.', 'ವ್ಯತ್ಯಾಸದೊಂದಿಗೆ ಹಸ್ತಾಂತರ ದಾಖಲಾಗಿದೆ. ಇದರ ಬಗ್ಗೆ ಆಪರೇಟರ್ ನಿಮಗೆ ಕರೆ ಮಾಡುತ್ತಾರೆ.')}`, { tc: ['TC-170', 'TC-594'], icon: 'flag' })}${P.btn(L('Back to cash', 'ನಗದಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary', lg: true, block: true })}`), mine ? { who: ME } : {});
      }
      if (s === 'upi-part') return pg(two(head(L('12 Dec', '12 ಡಿಸೆಂ')), `<section class="card pad rd-sum"${P.tcAttr('TC-601')}>${sumRow(L('Cash notes', 'ನಗದು ನೋಟುಗಳು'), P.money(2000))}${sumRow(L('By UPI', 'UPI ಮೂಲಕ'), `${P.money(500)} · ${L('ref', 'ರೆಫ್')} 412345678901`)}${sumRow(`<b>${L('Handed over', 'ಹಸ್ತಾಂತರಿಸಿದ್ದು')}</b>`, `<b>${P.money(2500)}</b>`, 'tot')}<span class="small rd-ok" style="grid-column:1/-1">${ic('check')} ${L('Accepted with the UPI reference recorded', 'UPI ರೆಫರೆನ್ಸ್ ದಾಖಲಿಸಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ')} ${toConfirm()}</span></section>${P.btn(L('Back to cash', 'ನಗದಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary', lg: true, block: true })}`));
      if (s === 'done') return pg(two(`${P.ui.success({ icon: 'hand-coins', title: L('Handover recorded', 'ಹಸ್ತಾಂತರ ದಾಖಲಾಗಿದೆ'), body: L('Operations Admin (STF-001) recorded it at 22:35. Cash collected and handed over match.', 'ಆಪರೇಷನ್ಸ್ ಅಡ್ಮಿನ್ (STF-001) 22:35 ಕ್ಕೆ ದಾಖಲಿಸಿದ್ದಾರೆ. ಪಡೆದ ಮತ್ತು ಹಸ್ತಾಂತರಿಸಿದ ನಗದು ಹೊಂದಿಕೆಯಾಗಿದೆ.') })}`,
        `<section class="card pad rd-sum"${P.tcAttr(['TC-168', 'TC-593'])}>${sumRow(L('Cash collected', 'ಪಡೆದ ನಗದು'), P.money(1410))}${sumRow(L('Handed over', 'ಹಸ್ತಾಂತರಿಸಿದ್ದು'), P.money(1410))}${sumRow(`<b>${L('Difference', 'ವ್ಯತ್ಯಾಸ')}</b>`, `<b class="rd-ok">${P.money(0)}</b>`, 'tot')}${sumRow(L('Earnings', 'ಗಳಿಕೆ'), `1 × ${P.money(PAY_PER)} = ${P.money(PAY_PER)}`)}<span class="small muted" style="grid-column:1/-1">${L('Earnings = deliveries × pay per delivery (₹30, to confirm)', 'ಗಳಿಕೆ = ಡೆಲಿವರಿಗಳು × ಪ್ರತಿ ಡೆಲಿವರಿ ಪಾವತಿ (₹30, ದೃಢೀಕರಿಸಬೇಕು)')}</span></section>
        <div class="rd-act">${P.btn(L('See earnings', 'ಗಳಿಕೆ ನೋಡಿ'), { href: ctx.href('rider/earnings'), lg: true, icon: 'indian-rupee' })}${P.btn(L('Back to jobs', 'ಕೆಲಸಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('rider/jobs'), kind: 'secondary', lg: true })}</div>`));
      return pg(two(head() + steps, form()));
    },
    mount(root) {
      const f = root.querySelector('form[data-handover]'); if (!f) return;
      const col = Number(f.dataset.collected);
      const amt = f.querySelector('input[name=amount]'), box = f.querySelector('[data-short]'), txt = f.querySelector('[data-short-txt]');
      const upd = () => { const v = Number(amt.value); const sh = amt.value !== '' && v > 0 && v < col; box.classList.toggle('rd-hid', !sh); if (sh) txt.innerHTML = `<b>${esc(L(`${P.money(col - v)} short`, `${P.money(col - v)} ಕೊರತೆ`))}</b><br>${esc(L('If you confirm, the shortfall is flagged to the operator.', 'ದೃಢೀಕರಿಸಿದರೆ ಕೊರತೆಯನ್ನು ಆಪರೇಟರ್‌ಗೆ ಗುರುತಿಸಲಾಗುತ್ತದೆ.'))}`; };
      amt.addEventListener('input', upd); upd();
      P.validate(f, (vals) => { const v = Number(vals.amount); if (v === col) P.setQ({ state: 'done' }); else P.setQ({ state: 'short', amt: v }); });
    },
  });

  /* =====================================================================
     rider/earnings : daily earnings and history (F-A04)
     ===================================================================== */
  P.screen({
    id: 'rider/earnings', app: 'rider', fresh: 'empty', order: 70, flow: 'F-A04', features: ['F-A04'], tab: 'earnings', roles: ['Rider (own earnings only)'],
    title: ['Earnings', 'ಗಳಿಕೆ'], next: ['rider/history'],
    states: [
      { id: 'normal', label: 'Today and this week', kind: 'data', tcs: ['TC-593'] },
      { id: 'empty', label: 'No deliveries yet', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const pg = (body) => page(ctx, { title: L('Earnings', 'ಗಳಿಕೆ'), tab: 'earnings', body });
      if (s === 'loading') return pg(P.ui.loading('cards', 2));
      if (s === 'error') return pg(P.ui.error({ body: L('Earnings could not be loaded. Try again.', 'ಗಳಿಕೆ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.') }));
      const kpi = (v, k) => `<div class="card kpi"><div class="v">${v}</div><div class="k">${k}</div></div>`;
      const empty = s === 'empty';
      const today = empty ? { n: 0, cash: 0, hand: 0 } : { n: 1, cash: 1410, hand: 1410 };
      const kpis = `<div class="rd-kpis">${kpi(today.n, L('Deliveries today', 'ಇಂದಿನ ಡೆಲಿವರಿ'))}${kpi(P.money(today.n * PAY_PER), L('Earned today', 'ಇಂದಿನ ಗಳಿಕೆ'))}${kpi(P.money(today.cash), L('Cash collected', 'ಪಡೆದ ನಗದು'))}${kpi(P.money(today.hand), L('Handed over', 'ಹಸ್ತಾಂತರಿಸಿದ್ದು'))}</div>`;
      if (empty) return pg(`${kpis}${P.ui.empty({ icon: 'indian-rupee', title: L('No earnings yet today', 'ಇಂದು ಇನ್ನೂ ಗಳಿಕೆ ಇಲ್ಲ'), body: L('Go online to get jobs. Each delivery adds your pay here.', 'ಕೆಲಸ ಪಡೆಯಲು ಆನ್‌ಲೈನ್ ಆಗಿ. ಪ್ರತಿ ಡೆಲಿವರಿಯ ಪಾವತಿ ಇಲ್ಲಿ ಸೇರುತ್ತದೆ.'), action: P.btn(L('Go to jobs', 'ಕೆಲಸಗಳಿಗೆ ಹೋಗಿ'), { href: ctx.href('rider/jobs') }) })}`);
      const days = [[L('Today', 'ಇಂದು'), 1, 1410, 1410, '#1009', '11:00–22:30'], [L('12 Dec', '12 ಡಿಸೆಂ'), 0, 0, 0, '', L('Off', 'ರಜೆ')], [L('11 Dec', '11 ಡಿಸೆಂ'), 0, 0, 0, '', L('Off', 'ರಜೆ')], [L('10 Dec', '10 ಡಿಸೆಂ'), 1, 210, 210, '#1001', '11:00–22:30']];
      return pg(`${kpis}
        <section class="card pad rd-sum"${P.tcAttr('TC-593')}>${sumRow(L('Deliveries × pay per delivery', 'ಡೆಲಿವರಿ × ಪ್ರತಿ ಡೆಲಿವರಿ ಪಾವತಿ'), `1 × ${P.money(PAY_PER)}`)}${sumRow(`<b>${L('Earned today', 'ಇಂದಿನ ಗಳಿಕೆ')}</b>`, `<b>${P.money(PAY_PER)}</b>`, 'tot')}${sumRow(L('Cash handed over = cash collected', 'ಹಸ್ತಾಂತರ = ಪಡೆದ ನಗದು'), okTxt(`${P.money(1410)} = ${P.money(1410)}`))}<span class="small muted" style="grid-column:1/-1">${L('Pay per delivery ₹30 is an assumption (to confirm).', 'ಪ್ರತಿ ಡೆಲಿವರಿಗೆ ₹30 ಎಂಬುದು ಊಹೆ (ದೃಢೀಕರಿಸಬೇಕು).')}</span></section>
        <section class="card"><div class="p rd-sec-h" style="padding-bottom:4px"><div class="section-title">${L('This week', 'ಈ ವಾರ')}</div><span class="small muted">${L('2 deliveries · ₹60', '2 ಡೆಲಿವರಿ · ₹60')}</span></div>
          <div class="list">${days.map(([d, n, cash, hand, ords, sh]) => `<div class="li"><div class="grow"><b>${esc(d)}</b><div class="small muted">${L('Shift', 'ಶಿಫ್ಟ್')} ${esc(sh)}${ords ? ` · ${ords}` : ''}</div></div><div style="text-align:right"><div class="money">${P.money(n * PAY_PER)}</div><div class="small muted">${n} ${L('del.', 'ಡೆಲಿ.')} · ${L('cash', 'ನಗದು')} ${P.money(cash)}${n ? ` ${cash === hand ? '✓' : ''}` : ''}</div></div></div>`).join('')}</div></section>
        <a class="card flat li" href="${ctx.href('rider/history')}">${ic('list-clock')}<span class="grow">${L('Job history and order timelines', 'ಕೆಲಸದ ಇತಿಹಾಸ ಮತ್ತು ಆರ್ಡರ್ ಹಂತಗಳು')}</span>${ic('chevron-right')}</a>`);
    },
  });

  /* =====================================================================
     rider/history : completed jobs with their order history (F-A03 end-to-end cases)
     ===================================================================== */
  const E2E = [[1001, 'TC-559'], [1002, 'TC-560'], [1003, 'TC-561'], [1004, 'TC-562'], [1005, 'TC-563'], [1006, 'TC-564'], [1007, 'TC-565'], [1008, 'TC-566'], [1009, 'TC-567'], [1010, 'TC-568'], [1011, 'TC-569'], [1012, 'TC-570'], [1013, 'TC-571'], [1014, 'TC-572'], [1027, 'TC-573'], [1028, 'TC-574'], [1029, 'TC-575']];
  function e2eCard(no, tc, full) {
    const o = order(no), last = o.status === 'delivered' ? 7 : 6;
    const steps = STEPS.slice(0, last);
    const exp = at(o, EXPECT_MIN);
    const chain = full
      ? `<div class="rd-tl">${steps.map(([m, en, kn]) => `<div><span class="t">${hm(at(o, m))}</span>${ic('circle-check')}<span>${esc(L(en, kn))}</span></div>`).join('')}</div>`
      : `<div class="rd-chain">${steps.map(([m, en, kn], i) => `<span>${i ? '› ' : ''}<span class="num">${hm(at(o, m))}</span> ${esc(L(en, kn))}</span>`).join('')}</div>`;
    return `<article class="card ${full ? '' : 'flat'} rd-e2e"${P.tcAttr(tc)}>
      <div class="rd-r1"><span class="rd-no" style="font-size:17px">#${o.no}</span>${P.status(o.status)}<span class="rd-age">${ic('user-round')}${esc(riderLine(o.rider))}</span></div>
      <div class="rd-r2"><span>${esc(P.nm(kit(o).name))}</span><span>${P.money(o.itemTotal)} + ${P.money(o.fee)} ${L('fee', 'ಶುಲ್ಕ')} = <b class="money">${P.money(o.total)}</b></span><span>${isCod(o) ? (o.status === 'delivered' ? `${ic('banknote')}${L('cash collected', 'ಪಡೆದ ನಗದು')} ${P.money(o.total)}` : `${ic('banknote')}${L('cash to collect', 'ಪಡೆಯಬೇಕಾದ ನಗದು')} ${P.money(o.total)}`) : `${ic('smartphone')}UPI`}</span></div>
      <div class="small muted">${L('Expected by', 'ತಲುಪಬೇಕಾದ ಸಮಯ')} ${dm(exp)} ${hm(exp)} · ${L('steps in order', 'ಹಂತಗಳು ಕ್ರಮವಾಗಿ')}</div>${chain}</article>`;
  }
  P.screen({
    id: 'rider/history', app: 'rider', fresh: 'empty', order: 80, flow: 'F-A03', features: ['F-A03', 'F-X07'], tab: 'earnings', roles: ['Rider (own jobs only)'],
    title: ['Job history and order timeline', 'ಕೆಲಸದ ಇತಿಹಾಸ ಮತ್ತು ಆರ್ಡರ್ ಹಂತಗಳು'], next: ['rider/jobs'],
    states: [
      { id: 'normal', label: 'My delivered jobs', kind: 'data', tcs: ['TC-559', 'TC-567'] },
      { id: 'all', label: 'End-to-end check: every rider', kind: 'edge', tcs: E2E.map((x) => x[1]).concat(['TC-587']) },
      { id: 'empty', label: 'No jobs yet', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const pg = (body, o = {}) => page(ctx, { title: L('Job history', 'ಕೆಲಸದ ಇತಿಹಾಸ'), back: ctx.href('rider/earnings'), tab: 'earnings', body, ...o });
      if (s === 'loading') return pg(P.ui.loading('list', 3));
      if (s === 'error') return pg(P.ui.error({ body: L('Your job history could not be loaded. Try again.', 'ನಿಮ್ಮ ಕೆಲಸದ ಇತಿಹಾಸ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.') }));
      if (s === 'empty') return pg(P.ui.empty({ icon: 'list-clock', title: L('No jobs yet', 'ಇನ್ನೂ ಕೆಲಸಗಳಿಲ್ಲ'), body: L('Jobs you deliver appear here with every step and time.', 'ನೀವು ತಲುಪಿಸಿದ ಕೆಲಸಗಳು ಪ್ರತಿ ಹಂತ ಮತ್ತು ಸಮಯದೊಂದಿಗೆ ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ.'), action: P.btn(L('Go to jobs', 'ಕೆಲಸಗಳಿಗೆ ಹೋಗಿ'), { href: ctx.href('rider/jobs') }) }));
      if (s === 'all') return pg(`${P.banner('info', L('Each order as its own assigned rider sees it in the Rider app. A rider never sees another rider’s rows.', 'ಪ್ರತಿ ಆರ್ಡರ್ ಅದರ ರೈಡರ್‌ಗೆ ರೈಡರ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಕಾಣುವಂತೆ. ಒಬ್ಬ ರೈಡರ್ ಬೇರೆ ರೈಡರ್‌ನ ಸಾಲುಗಳನ್ನು ನೋಡುವುದಿಲ್ಲ.'), { icon: 'shield-check' })}
        <div class="grid t2 w3">${E2E.map(([no, tc]) => e2eCard(no, tc, false)).join('')}</div>
        <div class="card flat rd-row"${P.tcAttr('TC-587')}><div class="row wrap" style="--g:6px 12px">${ic('clock-alert')}<span class="small grow"><b>#1002 · Suresh Gouda (RDR-002)</b> · ${L('phone clock 5 minutes behind (showed 21:30)', 'ಫೋನ್ ಗಡಿಯಾರ 5 ನಿಮಿಷ ಹಿಂದೆ (21:30 ತೋರಿಸಿತು)')}</span>${okTxt(L('Server time 21:35 recorded, not the phone’s', 'ಸರ್ವರ್ ಸಮಯ 21:35 ದಾಖಲು, ಫೋನ್‌ನದಲ್ಲ'))}</div></div>`, { sub: L('Test view: all riders', 'ಪರೀಕ್ಷಾ ನೋಟ: ಎಲ್ಲ ರೈಡರ್‌ಗಳು') });
      return pg(`<p class="small muted">${ic('shield-check', 'i-14')} ${L('Only your own jobs (RDR-001) are listed.', 'ನಿಮ್ಮ (RDR-001) ಕೆಲಸಗಳು ಮಾತ್ರ ಪಟ್ಟಿಯಲ್ಲಿವೆ.')}</p><div class="grid t2">${e2eCard(1009, 'TC-567', true)}${e2eCard(1001, 'TC-559', true)}</div>`);
    },
  });

  /* =====================================================================
     rider/profile
     ===================================================================== */
  const VEH = { two_wheeler: ['Two-wheeler', 'ದ್ವಿಚಕ್ರ ವಾಹನ', 'bike'], bicycle: ['Bicycle', 'ಸೈಕಲ್', 'bike'], other: ['Other', 'ಇತರೆ', 'car'] };
  P.screen({
    id: 'rider/profile', app: 'rider', order: 90, flow: 'F-A01', features: ['F-A01', 'F-C01'], tab: 'profile', roles: ['Rider'],
    title: ['Rider profile', 'ರೈಡರ್ ಪ್ರೊಫೈಲ್'], next: ['rider/login'],
    states: [
      { id: 'normal', label: 'Profile', kind: 'data', tcs: [] },
      { id: 'signout', label: 'Sign out: confirm', kind: 'edge', tcs: [] },
      { id: 'signout-busy', label: 'Sign out with a job', kind: 'validation', tcs: ['TC-148'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const r = P.rider(me()), v = VEH[r.vehicle] || VEH.other, fresh = ctx.fresh && !ctx.q.state;
      const pg = (body, o = {}) => page(ctx, { title: L('Profile', 'ಪ್ರೊಫೈಲ್'), tab: 'profile', body, ...o });
      if (s === 'loading') return pg(P.ui.loading('detail', 1));
      if (s === 'error') return pg(P.ui.error({ body: L('Your profile could not be loaded. Try again.', 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.') }));
      const body = `<div class="grid t2" style="align-items:start"><section class="card pad stack" style="--g:14px">
          <div class="row"><span class="avatar" style="width:56px;height:56px;font-size:20px">${esc(P.initials(r.name))}</span><div class="grow"><div class="rd-big">${esc(r.name)}</div><div class="small muted">${esc(r.id)} · ${L('Rider', 'ರೈಡರ್')}</div></div><span class="tag ok">${ic('circle-check')}${L('Active', 'ಸಕ್ರಿಯ')}</span></div>
          <dl class="kv"><dt>${L('Mobile', 'ಮೊಬೈಲ್')}</dt><dd>+91 ${esc(r.phone.replace(/(\d{5})(\d{5})/, '$1 $2'))}</dd><dt>${L('Vehicle', 'ವಾಹನ')}</dt><dd>${ic(v[2], 'i-16')} ${esc(L(v[0], v[1]))}</dd><dt>${L('Registration', 'ನೋಂದಣಿ')}</dt><dd>${esc(r.reg || L('Not needed', 'ಅಗತ್ಯವಿಲ್ಲ'))}</dd><dt>${L('Shift', 'ಶಿಫ್ಟ್')}</dt><dd>${fresh ? L('Offline · first day', 'ಆಫ್‌ಲೈನ್ · ಮೊದಲ ದಿನ') : L('Online since 11:00', '11:00 ರಿಂದ ಆನ್‌ಲೈನ್')}</dd></dl>
          <p class="small muted">${L('Only the operator can change these details.', 'ಈ ವಿವರಗಳನ್ನು ಆಪರೇಟರ್ ಮಾತ್ರ ಬದಲಾಯಿಸಬಹುದು.')}</p></section>
        <section class="card"><div class="list">
          <div class="li">${ic('languages')}<span class="grow">${L('Language', 'ಭಾಷೆ')}</span><button class="btn btn-secondary" type="button" data-lang-toggle>${ctx.lang === 'kn' ? 'English' : 'ಕನ್ನಡ'}</button></div>
          <a class="li link" href="tel:${OPS_PHONE}">${ic('headset')}<span class="grow">${L('Call the operator', 'ಆಪರೇಟರ್‌ಗೆ ಕರೆ')}<div class="small muted">${OPS_PHONE}</div></span>${ic('phone')}</a>
          <a class="li link" href="${ctx.href('rider/earnings')}">${ic('indian-rupee')}<span class="grow">${L('Earnings', 'ಗಳಿಕೆ')}</span>${ic('chevron-right')}</a>
          <a class="li link" href="#" data-to-state="signout" style="color:var(--danger)">${ic('log-out')}<span class="grow b">${L('Sign out', 'ಸೈನ್ ಔಟ್')}</span></a>
        </div></section></div>`;
      if (s === 'signout') return pg(body, { overlay: P.ui.sheet(`<div class="stack" style="--g:14px"><h2 class="modal-h">${L('Sign out of the Rider app?', 'ರೈಡರ್ ಆ್ಯಪ್‌ನಿಂದ ಸೈನ್ ಔಟ್ ಆಗುವುದೇ?')}</h2><p class="muted">${L('You go offline and stop getting jobs. Sign in again with your number and a code.', 'ನೀವು ಆಫ್‌ಲೈನ್ ಆಗುತ್ತೀರಿ, ಕೆಲಸಗಳು ಬರುವುದಿಲ್ಲ. ನಿಮ್ಮ ಸಂಖ್ಯೆ ಮತ್ತು ಕೋಡ್‌ನಿಂದ ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.')}</p><div class="rd-act">${P.btn(L('Cancel', 'ರದ್ದು'), { kind: 'secondary', lg: true, attrs: 'data-to-state="normal"' })}${P.btn(L('Sign out', 'ಸೈನ್ ಔಟ್'), { kind: 'danger', lg: true, icon: 'log-out', href: ctx.href('rider/login') })}</div></div>`) });
      if (s === 'signout-busy') return pg(body, { overlay: P.ui.sheet(`<div class="stack" style="--g:14px"><h2 class="modal-h">${L('Finish your job first', 'ಮೊದಲು ನಿಮ್ಮ ಕೆಲಸ ಮುಗಿಸಿ')}</h2>${P.banner('err', L('Refused: order #1009 is still with you. You cannot go offline or sign out until it is delivered or marked could not deliver.', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆರ್ಡರ್ #1009 ಇನ್ನೂ ನಿಮ್ಮ ಬಳಿ ಇದೆ. ತಲುಪಿಸುವವರೆಗೆ ಅಥವಾ ತಲುಪಿಸಲಾಗಲಿಲ್ಲ ಎಂದು ಗುರುತಿಸುವವರೆಗೆ ಆಫ್‌ಲೈನ್ ಅಥವಾ ಸೈನ್ ಔಟ್ ಆಗಲಾಗದು.'), { tc: 'TC-148' })}<div class="rd-act">${P.btn(L('Back', 'ಹಿಂದೆ'), { kind: 'secondary', lg: true, attrs: 'data-to-state="normal"' })}${P.btn(L('Open job #1009', 'ಕೆಲಸ #1009 ತೆರೆಯಿರಿ'), { lg: true, href: ctx.href('rider/job', { no: 1009, state: 'picked' }) })}</div></div>`) });
      return pg(body);
    },
  });
})();
