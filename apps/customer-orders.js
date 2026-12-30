/* Customer app after the order is placed: orders, live status, tracking, rating, help, cancel,
   saved addresses, account, messages and account deletion.
   Features F-C06..F-C12, F-X01, F-X04 and the access checks TC-671..674, TC-682, TC-683.
   Signed-in customer for the demo: CUS-001 Ganapati Hegde (9000002100). An order opened by number
   is shown as its own customer sees it; "denied" states show another customer trying. */
(function () {
  const P = window.P, { esc, icon: ic, L } = P;
  const D = P.D;
  const ME = P.customer('CUS-001');
  // The signed-in customer (existing Ganapati Hegde, or the new demo customer after a fresh sign-in).
  const meNow = () => { const p = P.person('customer'); return p && P.isFresh('customer') ? { id: p.id, name: p.name, phone: p.phone } : ME; };
  const SUPPORT = '9000000001';

  /* ---------- styles (scoped with co-) ---------- */
  if (!document.getElementById('co-css')) {
    const st = document.createElement('style'); st.id = 'co-css';
    st.textContent = `
.co-page { display:flex; flex-direction:column; gap:14px; }
@container app (max-width: 699px) { .co-page { padding: 12px var(--gutter) 28px; } }
.co-cols { align-items:start; --g:14px; }
.co-cols > .stack { --g:14px; min-width:0; }
.co-hero { padding:18px 18px 16px; }
.co-hero .top { display:flex; align-items:center; gap:14px; }
.co-hero .bigic { width:56px; height:56px; border-radius:18px; flex:none; display:grid; place-items:center; background:var(--bg); color:var(--fg); }
.co-hero .bigic .lucide { width:30px; height:30px; stroke-width:1.9; }
.co-hero h2 { font-size:27px; font-weight:800; font-stretch:var(--wdth-head); line-height:1.15; color:var(--fg); letter-spacing:-0.015em; }
.co-hero h2:lang(kn) { font-size:24px; line-height:1.45; letter-spacing:0; }
.co-hero .exp { display:flex; align-items:center; gap:8px; margin-top:12px; font-size:17px; font-weight:650; flex-wrap:wrap; }
.co-hero .exp .lucide { color:var(--tile-600); width:20px; height:20px; }
.co-hero .exp b { font-weight:800; font-variant-numeric:tabular-nums; }
.co-hero .why { margin-top:12px; font-size:15px; color:var(--ink-2); display:flex; flex-direction:column; gap:8px; }
.co-progress { display:grid; grid-template-columns:repeat(6,1fr); gap:4px; margin-top:14px; }
.co-progress span { height:6px; border-radius:3px; background:var(--line); }
.co-progress .done { background:var(--fg); }
.co-progress .now { background:linear-gradient(90deg, var(--fg) 50%, var(--bg) 50%); }
.co-plbl { display:flex; justify-content:space-between; margin-top:6px; font-size:12.5px; color:var(--ink-3); font-weight:600; }
.co-tl { padding:14px 16px 6px; }
.co-tl h3, .co-items h3, .co-card h3 { font-size:16px; font-weight:740; font-stretch:var(--wdth-head); margin-bottom:8px; }
.co-tl ol { list-style:none; margin:0; padding:0; }
.co-step { display:grid; grid-template-columns:28px 1fr auto; gap:0 12px; position:relative; min-height:46px; }
.co-step .nd { width:28px; height:28px; border-radius:50%; display:grid; place-items:center; position:relative; z-index:1; background:var(--success-bg); color:var(--success); }
.co-step .nd .lucide { width:16px; height:16px; stroke-width:2.6; }
.co-step::before { content:""; position:absolute; left:13px; top:28px; bottom:0; width:2px; background:var(--success); opacity:.35; }
.co-step:last-child::before { display:none; }
.co-step .t { font-size:15px; font-weight:600; line-height:1.3; padding:4px 0 8px; min-width:0; }
.co-step .t small { display:flex; align-items:center; gap:4px; font-size:12.5px; color:var(--ink-3); font-weight:600; margin-top:2px; }
.co-step .t small .lucide { width:13px; height:13px; flex:none; }
.co-step .w { font-size:13.5px; color:var(--ink-3); padding-top:5px; font-variant-numeric:tabular-nums; white-space:nowrap; }
.co-step.now .nd { background:var(--fg); color:#fff; box-shadow:0 0 0 4px var(--bg); }
.co-step.now .t, .co-step.now .w { color:var(--fg); font-weight:740; }
.co-step.now::before, .co-step.todo::before { background:var(--line-2); opacity:1; }
.co-step.todo .nd { background:var(--surface); color:var(--ink-3); box-shadow:inset 0 0 0 2px var(--line-2); }
.co-step.todo .t { color:var(--ink-2); font-weight:520; }
.co-step.bad .nd { background:var(--fg); color:#fff; }
.co-step.bad .t { color:var(--fg); font-weight:740; }
.co-krow { display:flex; flex-wrap:wrap; align-items:center; gap:12px; padding:12px 14px 14px; }
.co-krow .th { width:48px; height:48px; border-radius:12px; overflow:hidden; flex:none; background:var(--tile-50); }
.co-krow .th img { width:100%; height:100%; object-fit:cover; }
.co-krow .grow b { display:block; font-size:16px; font-weight:720; line-height:1.25; }
.co-krow .grow small { font-size:13.5px; color:var(--ink-2); }
.co-krow .co-call { flex:1 0 100%; }
.co-items { padding:14px 16px; display:grid; gap:8px; }
.co-items .it { display:flex; align-items:center; gap:8px; font-size:15.5px; }
.co-items .it .q { color:var(--ink-3); font-weight:650; min-width:26px; font-variant-numeric:tabular-nums; }
.co-items .it .p { margin-left:auto; font-weight:650; font-variant-numeric:tabular-nums; white-space:nowrap; }
.co-items .r { display:flex; justify-content:space-between; gap:10px; font-size:15px; color:var(--ink-2); }
.co-items .r span:last-child { color:var(--ink); font-weight:600; font-variant-numeric:tabular-nums; white-space:nowrap; }
.co-items .grand { border-top:1px dashed var(--line-2); padding-top:10px; font-size:18px; color:var(--ink); font-weight:760; }
.co-items .grand span:last-child { font-weight:800; }
.co-items .refund span:last-child { color:var(--success); }
.co-note { display:flex; gap:8px; align-items:flex-start; padding:8px 10px; border-radius:10px; background:#fff7ed; border:1px solid #fed7aa; font-size:14.5px; }
.co-note .lucide { color:#c2410c; flex:none; margin-top:2px; }
.co-pay { display:inline-flex; align-items:center; gap:8px; min-height:36px; padding:2px 12px 0; border-radius:var(--r-pill); background:var(--sea-50); color:var(--sea-700); font-weight:680; font-size:14.5px; width:fit-content; }
.co-pay .lucide { width:17px; height:17px; }
.co-addr { padding:14px 16px; display:flex; gap:12px; }
.co-aic { width:40px; height:40px; border-radius:12px; display:grid; place-items:center; background:var(--surface-2); color:var(--tile-600); flex:none; border:1px solid var(--line); }
.co-addr b { font-size:15.5px; font-weight:700; display:block; }
.co-addr p { font-size:14px; color:var(--ink-2); line-height:1.45; overflow-wrap:anywhere; }
.co-card { padding:14px 16px; }
.co-map { overflow:hidden; }
.co-map svg { display:block; width:100%; height:auto; }
.co-legend { display:flex; flex-wrap:wrap; gap:6px 16px; padding:10px 14px 12px; border-top:1px solid var(--line); font-size:13.5px; color:var(--ink-2); }
.co-legend span { display:inline-flex; align-items:center; gap:6px; }
.co-legend .lucide { width:16px; height:16px; }
.co-log .lr { display:grid; grid-template-columns:22px 1fr auto; gap:2px 10px; padding:9px 0; border-top:1px solid var(--line); font-size:14px; align-items:start; }
.co-log .lr:first-child { border-top:0; }
.co-log .lr > .lucide { width:18px; height:18px; color:var(--sea-600); margin-top:2px; }
.co-log .lr .w { color:var(--ink-3); font-size:13px; white-space:nowrap; }
.co-proof { padding:10px 12px; display:flex; flex-direction:column; gap:4px; }
.co-proof .in { overflow-wrap:anywhere; font-size:14px; }
.co-out { font-weight:650; display:flex; gap:6px; align-items:flex-start; font-size:14px; }
.co-out .lucide { margin-top:3px; flex:none; }
.co-out.ok { color:var(--success); } .co-out.bad { color:var(--danger); } .co-out.info { color:var(--sea-700); } .co-out.warn { color:var(--warning); }
.co-ocard { display:flex; flex-direction:column; gap:12px; padding:14px; }
.co-ocard .main { display:flex; gap:12px; align-items:center; color:inherit; }
.co-ocard .th { width:56px; height:56px; border-radius:12px; overflow:hidden; flex:none; background:var(--tile-50); }
.co-ocard .th img { width:100%; height:100%; object-fit:cover; }
.co-ocard b { font-size:16px; font-weight:720; display:block; line-height:1.3; }
.co-ocard .btns { display:flex; gap:8px; flex-wrap:wrap; }
.co-ocard .btns .btn { flex:1 1 auto; }
.co-ocard > .status { align-self:flex-start; }
.co-msg { padding:12px 14px; display:flex; flex-direction:column; gap:6px; }
.co-msg .hd { display:flex; align-items:center; gap:8px; font-size:13px; color:var(--ink-3); font-weight:650; flex-wrap:wrap; }
.co-msg .txt { font-size:15px; line-height:1.45; background:var(--surface-2); border-radius:4px 14px 14px 14px; padding:10px 12px; border:1px solid var(--line); overflow-wrap:anywhere; }
.co-chan { display:inline-flex; align-items:center; gap:5px; height:24px; padding:0 8px; border-radius:999px; font-size:12.5px; font-weight:750; background:var(--sea-100); color:var(--sea-700); white-space:nowrap; }
.co-chan.sms { background:var(--surface-2); color:var(--ink-2); border:1px solid var(--line); }
.co-chan .lucide { width:14px; height:14px; }
.co-voice { display:flex; align-items:center; gap:12px; padding:12px; border-radius:var(--r-md); border:1.5px dashed var(--line-2); background:var(--surface); }
.co-voice .mic { width:52px; height:52px; border-radius:50%; flex:none; display:grid; place-items:center; background:var(--tile-600); color:#fff; border:0; }
.co-voice .mic.sea { background:var(--sea-600); }
.co-voice .mic.rec { background:var(--danger); }
.co-voice .mic.off { background:var(--closed-bg); color:var(--closed); }
.co-voice .mic .lucide { width:24px; height:24px; }
.co-voice .bars { display:flex; align-items:center; gap:2px; height:26px; }
.co-voice .bars i { width:3px; border-radius:2px; background:var(--sea-600); display:block; }
.co-voice .meter { height:6px; border-radius:3px; background:var(--line); overflow:hidden; margin-top:6px; }
.co-voice .meter span { display:block; height:100%; background:var(--danger); }
.co-seg { display:flex; gap:8px; flex-wrap:wrap; }
.co-seg label { flex:1 1 0; min-width:88px; min-height:48px; display:flex; align-items:center; justify-content:center; gap:6px; border-radius:var(--r-md); border:1.5px solid var(--line-2); background:var(--surface); font-weight:650; cursor:pointer; padding:0 10px; }
.co-seg label:has(input:checked) { border-color:var(--tile-600); background:var(--tile-50); color:var(--tile-700); }
.co-seg .lucide { width:18px; height:18px; }
.co-rl { display:flex; align-items:center; gap:12px; padding:12px 16px; min-height:56px; color:inherit; }
.co-rl > .lucide:first-child { color:var(--tile-600); }
.co-rl .v { color:var(--ink-3); font-size:14px; white-space:nowrap; }
.co-rl > .lucide:last-child { color:var(--ink-3); width:18px; height:18px; }
.co-rl.danger, .co-rl.danger > .lucide:first-child { color:var(--danger); }
.co-wrapbtn { white-space:normal !important; text-align:center; height:auto; padding-top:8px !important; padding-bottom:8px; }
.co-starsrow { display:flex; gap:2px; color:var(--saffron-500); }
.co-starsrow .lucide { width:30px; height:30px; fill:currentColor; }
.co-starsrow.off { color:#d9c9b6; }
.co-starsrow.off .lucide, .co-starsrow .co-dim { fill:none; color:#d9c9b6; }
.co-sum { display:flex; flex-direction:column; gap:4px; font-size:14.5px; }
.co-mute-ic { color:var(--ink-3); }
`;
    document.head.appendChild(st);
  }

  /* ---------- time ---------- */
  const pad2 = (n) => String(n).padStart(2, '0');
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MON_KN = ['ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್'];
  function at(stamp, plus = 0) {
    const [d, t] = stamp.split(' '); const [h, m] = t.split(':').map(Number);
    const tot = h * 60 + m + plus; const mm = ((tot % 1440) + 1440) % 1440;
    return { day: Number(d.slice(8, 10)) + Math.floor(tot / 1440), mon: Number(d.slice(5, 7)), h: Math.floor(mm / 60), m: mm % 60 };
  }
  function tmIn(x, lg) {
    const h12 = x.h % 12 || 12;
    if (lg === 'kn') return `${x.h < 12 ? 'ಬೆಳಿಗ್ಗೆ' : x.h < 16 ? 'ಮಧ್ಯಾಹ್ನ' : x.h < 19 ? 'ಸಂಜೆ' : 'ರಾತ್ರಿ'} ${h12}:${pad2(x.m)}`;
    return `${h12}:${pad2(x.m)} ${x.h < 12 ? 'am' : 'pm'}`;
  }
  const lang = () => L('en', 'kn');
  const tm = (x) => tmIn(x, lang());
  const dt = (x) => L(`${x.day} ${MON[x.mon - 1]}`, `${x.day} ${MON_KN[x.mon - 1]}`);
  const T = (o, plus = 0) => tm(at(o.placedAt, plus));
  const DT = (o, plus = 0) => `${dt(at(o.placedAt, plus))}, ${T(o, plus)}`;
  const phoneFmt = (p) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;

  /* ---------- order data helpers ---------- */
  const SEQ = ['placed', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered'];
  const OFF = { placed: 0, accepted: 2, preparing: 5, ready: 22, picked_up: 26, delivered: 38 };
  const EXP = D.deliveryMinutes || 40;
  const STV = { placed: 'placed', accepted: 'accepted', preparing: 'preparing', ready: 'ready', picked_up: 'picked', delivered: 'delivered', rejected: 'rejected', cancelled: 'cancelled', could_not_deliver: 'rejected' };
  const STI = { placed: 'bell-ring', accepted: 'circle-check', preparing: 'chef-hat', ready: 'package-check', picked_up: 'bike', delivered: 'check-check', rejected: 'circle-x', cancelled: 'ban', could_not_deliver: 'circle-alert' };
  const STEP = { placed: ['Order placed', 'ಆರ್ಡರ್ ಮಾಡಲಾಗಿದೆ'], accepted: ['Accepted by the kitchen', 'ಅಡುಗೆಮನೆ ಒಪ್ಪಿಕೊಂಡಿದೆ'], preparing: ['Preparing', 'ತಯಾರಾಗುತ್ತಿದೆ'], ready: ['Ready for pickup', 'ಪಿಕ್ ಅಪ್‌ಗೆ ಸಿದ್ಧ'], picked_up: ['Picked up by the rider', 'ರೈಡರ್ ಪಿಕ್ ಅಪ್ ಮಾಡಿದ್ದಾರೆ'], delivered: ['Delivered', 'ತಲುಪಿಸಲಾಗಿದೆ'] };
  const REASON = {
    item_unavailable: ['An item you ordered is not available today', 'ನೀವು ಆರ್ಡರ್ ಮಾಡಿದ ಒಂದು ಪದಾರ್ಥ ಇಂದು ಲಭ್ಯವಿಲ್ಲ'],
    kitchen_busy: ['The kitchen is too busy right now', 'ಅಡುಗೆಮನೆ ಈಗ ತುಂಬಾ ಕಾರ್ಯನಿರತವಾಗಿದೆ'],
    kitchen_no_response: ['The kitchen did not answer within 10 minutes', 'ಅಡುಗೆಮನೆ 10 ನಿಮಿಷದೊಳಗೆ ಉತ್ತರಿಸಲಿಲ್ಲ'],
    no_agent: ['No rider was free to deliver it', 'ತಲುಪಿಸಲು ಯಾವುದೇ ರೈಡರ್ ಲಭ್ಯವಿರಲಿಲ್ಲ'],
    delivery_problem: ['A delivery problem came up', 'ತಲುಪಿಸುವಲ್ಲಿ ಸಮಸ್ಯೆ ಉಂಟಾಯಿತು'],
    other: ['Other reason', 'ಇತರ ಕಾರಣ'],
    customer_request: ['You cancelled it', 'ನೀವು ರದ್ದುಗೊಳಿಸಿದಿರಿ'],
  };
  const NOTE_KN = { 'Customer phone switched off, rider waited 15 min': 'ಗ್ರಾಹಕರ ಫೋನ್ ಸ್ವಿಚ್ ಆಫ್ ಆಗಿತ್ತು, ರೈಡರ್ 15 ನಿಮಿಷ ಕಾದರು' };
  const reasonText = (o) => o.reasonNote ? L(o.reasonNote, NOTE_KN[o.reasonNote] || o.reasonNote) : L(...(REASON[o.reason] || REASON.customer_request));
  const LABEL = { home: { icon: 'house', t: ['Home', 'ಮನೆ'] }, work: { icon: 'briefcase', t: ['Work', 'ಕೆಲಸ'] }, other: { icon: 'map-pin', t: ['Other', 'ಇತರ'] } };
  const kitchenOf = (o) => P.kitchen(o.kitchen);
  const kName = (o) => P.nm(kitchenOf(o).name);
  const kPhone = (k) => (k.contacts.find((c) => c.isPrimary) || k.contacts[0] || {}).phone;
  const dishOf = (o, it) => P.dishes(o.kitchen).find((d) => d.name.en === it.name);
  const itemName = (o, it) => P.nm(dishOf(o, it)?.name) || it.name;
  const nItems = (o) => o.items.reduce((a, it) => a + it.qty, 0);
  const itemsWord = (n) => L(`${n} item${n === 1 ? '' : 's'}`, `${n} ಪದಾರ್ಥ`);
  const pickOrder = (n) => P.order(n) || P.order(1021);
  const isActive = (o) => SEQ.includes(o.status) && o.status !== 'delivered';
  const opCancelled = (o) => o.status === 'cancelled' && o.reason && o.reason !== 'customer_request';
  const stStyle = (s) => `--fg:var(--st-${STV[s]});--bg:var(--st-${STV[s]}-bg)`;

  /* ---------- small builders ---------- */
  function page(ctx, o) { return P.shell(ctx, { ...o, body: `<div class="co-page">${o.body}</div>` }); }
  const cols = (left, right) => `<div class="grid t2 co-cols"><div class="stack">${left}</div><div class="stack">${right}</div></div>`;
  const proof = (tc, input, out, kind = 'ok') => `<div class="card flat co-proof"${P.tcAttr(tc)}><div class="in">${input}</div><div class="co-out ${kind}">${ic({ ok: 'check', bad: 'circle-alert', info: 'info', warn: 'triangle-alert' }[kind], 'i-14')}<span>${out}</span></div></div>`;
  const proofs = (title, rows) => `<div class="stack" style="--g:8px"><div class="eyebrow">${esc(title)}</div>${rows.join('')}</div>`;
  const tbc = () => L(' (to confirm)', ' (ದೃಢೀಕರಿಸಬೇಕು)');
  const asWho = (c) => `<div class="small muted center">${ic('user-round', 'i-14')} ${L('Signed in as', 'ಸೈನ್ ಇನ್ ಆದವರು')} ${esc(c.name)} (${c.id})</div>`;
  const backBtn = (ctx, id, params, label) => P.btn(label || L('Back', 'ಹಿಂದೆ'), { kind: 'secondary', href: ctx.href(id, params), icon: 'arrow-left' });
  const mini = (o) => `<div class="card flat co-krow" style="padding:12px 14px"><span class="th"><img src="${esc(kitchenOf(o).image)}" alt=""></span><div class="grow"><b>${esc(kName(o))}</b><small>${L('Order', 'ಆರ್ಡರ್')} #${o.no} · ${esc(itemsWord(nItems(o)))} · ${P.money(o.total)}</small></div>${P.status(o.status)}</div>`;

  function hero(o, opt = {}) {
    const s = opt.status || o.status; const idx = SEQ.indexOf(s);
    const prog = SEQ.map((_, i) => `<span class="${i < idx || (s === 'delivered') ? 'done' : i === idx ? 'now' : ''}"></span>`).join('');
    let exp = opt.exp;
    if (exp == null) exp = s === 'delivered' ? `${ic('check-check')}<span>${L('Delivered at', 'ತಲುಪಿದ ಸಮಯ')} <b>${T(o, OFF.delivered)}</b></span>` : idx >= 0 ? `${ic('clock')}<span>${L('Expected by', 'ಅಂದಾಜು ತಲುಪುವ ಸಮಯ')} <b>${T(o, EXP)}</b></span>` : '';
    return `<section class="card co-hero" style="${stStyle(s)}" aria-live="polite"${P.tcAttr(opt.tc)}>
      <div class="top"><span class="bigic">${ic(STI[s])}</span><div class="grow"><div class="eyebrow">${L('Order status', 'ಆರ್ಡರ್ ಸ್ಥಿತಿ')}</div><h2>${esc(opt.word || P.statusLabel(s))}</h2></div></div>
      ${exp ? `<div class="exp">${exp}</div>` : ''}
      ${idx >= 0 ? `<div class="co-progress" aria-hidden="true">${prog}</div><div class="co-plbl" aria-hidden="true"><span>${L('Placed', 'ಆರ್ಡರ್ ಆಗಿದೆ')}</span><span>${L('Delivered', 'ತಲುಪಿದೆ')}</span></div>` : ''}
      ${opt.extra ? `<div class="why">${opt.extra}</div>` : ''}</section>`;
  }

  const MSG_EV = ['placed', 'accepted', 'picked_up', 'delivered'];
  function steps(o) {
    const s = o.status;
    if (SEQ.includes(s)) {
      const idx = SEQ.indexOf(s);
      return SEQ.map((k, i) => ({ k, txt: L(...STEP[k]), w: i <= idx ? T(o, OFF[k]) : L('Waiting', 'ಕಾಯುತ್ತಿದೆ'), cls: i < idx || s === 'delivered' ? 'done' : i === idx ? 'now' : 'todo', msg: MSG_EV.includes(k) && i <= idx }));
    }
    const out = [{ k: 'placed', txt: L(...STEP.placed), w: T(o, 0), cls: 'done', msg: true }];
    if (s === 'rejected') out.push({ k: 'rejected', txt: L('Rejected by the kitchen', 'ಅಡುಗೆಮನೆ ತಿರಸ್ಕರಿಸಿದೆ'), sub: reasonText(o), w: T(o, o.reason === 'kitchen_no_response' ? 10 : 3), cls: 'bad', msg: true });
    else if (!opCancelled(o)) out.push({ k: 'cancelled', txt: L('Cancelled by you', 'ನೀವು ರದ್ದುಗೊಳಿಸಿದಿರಿ'), w: T(o, 2), cls: 'bad', msg: true });
    else {
      out.push({ k: 'accepted', txt: L(...STEP.accepted), w: T(o, 2), cls: 'done', msg: true }, { k: 'preparing', txt: L(...STEP.preparing), w: T(o, 5), cls: 'done' });
      out.push({ k: 'cancelled', txt: o.reason === 'other' ? L('Could not be delivered', 'ತಲುಪಿಸಲಾಗಲಿಲ್ಲ') : L('Cancelled by Honnavar Food', 'ಹೊನ್ನಾವರ ಫುಡ್ ರದ್ದುಗೊಳಿಸಿದೆ'), sub: reasonText(o), w: T(o, 10), cls: 'bad', msg: true });
    }
    return out;
  }
  function timeline(o, opt = {}) {
    const st = steps(o);
    const s = SEQ.includes(o.status) ? o.status : o.status;
    return `<section class="card co-tl" style="${stStyle(s)}" aria-label="${esc(L('Order status', 'ಆರ್ಡರ್ ಸ್ಥಿತಿ'))}"${P.tcAttr(opt.tc)}><h3>${L('Order status', 'ಆರ್ಡರ್ ಸ್ಥಿತಿ')}</h3><ol>${st.map((x) => `<li class="co-step ${x.cls}"><span class="nd">${ic(x.cls === 'done' ? 'check' : STI[x.k] || 'circle')}</span><span class="t">${esc(x.txt)}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}${x.msg && opt.msgs ? `<small>${ic('message-circle')}${L('WhatsApp sent', 'WhatsApp ಕಳುಹಿಸಲಾಗಿದೆ')}</small>` : ''}</span><span class="w">${esc(x.w)}</span></li>`).join('')}</ol>${opt.foot ? `<p class="cap muted" style="padding:4px 0 10px">${opt.foot}</p>` : ''}</section>`;
  }

  function kitchenRow(o, opt = {}) {
    const k = kitchenOf(o); const ph = kPhone(k);
    const call = opt.call === false ? '' : P.btn(L('Call kitchen', 'ಅಡುಗೆಮನೆಗೆ ಕರೆ ಮಾಡಿ'), { kind: 'sea', icon: 'phone', href: 'tel:' + ph, cls: 'co-call', tc: opt.tc, attrs: `aria-label="${esc(L('Call kitchen on', 'ಅಡುಗೆಮನೆಗೆ ಕರೆ') + ' ' + ph)}"` });
    return `<section class="card co-krow"><span class="th"><img src="${esc(k.image)}" alt=""></span><div class="grow"><b>${esc(P.nm(k.name))}</b><small>${esc(k.landmark)}</small></div>${call}${opt.after || ''}</section>`;
  }
  function riderCard(rid, opt = {}) {
    const r = P.rider(rid); if (!r) return '';
    const veh = r.vehicle === 'bicycle' ? L('Bicycle', 'ಸೈಕಲ್') : r.reg || L('Two-wheeler', 'ದ್ವಿಚಕ್ರ ವಾಹನ');
    return `<section class="card co-krow"${P.tcAttr(opt.tc)}><span class="avatar">${ic('bike')}</span><div class="grow"><b>${esc(r.name)}</b><small>${esc(opt.role || L('Your rider', 'ನಿಮ್ಮ ರೈಡರ್'))} · ${esc(veh)} · ${esc(r.phone)}</small></div>${P.btn(L('Call rider', 'ರೈಡರ್‌ಗೆ ಕರೆ ಮಾಡಿ'), { kind: 'sea', icon: 'phone', href: 'tel:' + r.phone, cls: 'co-call' })}</section>`;
  }
  function payChip(o) {
    return o.payment === 'cod' ? `<span class="co-pay">${ic('banknote')}${L('Cash on delivery', 'ತಲುಪಿದಾಗ ನಗದು')}</span>` : `<span class="co-pay">${ic('smartphone')}${L('Paid by UPI (demo)', 'UPI ಮೂಲಕ ಪಾವತಿ (ಡೆಮೊ)')}</span>`;
  }
  function bill(o, opt = {}) {
    const items = o.items.map((it) => `<div class="it">${P.vmark(it.veg)}<span class="q">${it.qty} ×</span><span class="grow">${esc(itemName(o, it))}</span><span class="p">${P.money(it.total)}</span></div>`).join('');
    const refund = opt.refund ? `<div class="r refund"><span>${L('Refund recorded', 'ಮರುಪಾವತಿ ದಾಖಲಾಗಿದೆ')}</span><span>${P.money(o.total)}</span></div>` : '';
    return `<section class="card co-items" aria-label="${esc(L('Items and bill', 'ಪದಾರ್ಥಗಳು ಮತ್ತು ಬಿಲ್'))}"${P.tcAttr(opt.tc)}><h3>${L('Items and bill', 'ಪದಾರ್ಥಗಳು ಮತ್ತು ಬಿಲ್')}</h3>${items}${o.note ? `<div class="co-note">${ic('chef-hat', 'i-16')}<span><b>${L('Note for the kitchen', 'ಅಡುಗೆಮನೆಗೆ ಸೂಚನೆ')}:</b> ${esc(o.note)}</span></div>` : ''}<hr class="hr" style="margin:4px 0">
      <div class="r"><span>${L('Item total', 'ಪದಾರ್ಥಗಳ ಮೊತ್ತ')}</span><span>${P.money(o.itemTotal)}</span></div><div class="r"><span>${L('Delivery fee', 'ಡೆಲಿವರಿ ಶುಲ್ಕ')}</span><span>${P.money(o.fee)}</span></div>
      <div class="r grand"><span>${L('Grand total', 'ಒಟ್ಟು ಮೊತ್ತ')}</span><span>${P.money(o.total)}</span></div>${refund}${payChip(o)}${o.payment === 'upi' ? `<p class="cap muted">${L('Nothing was charged in this demo.', 'ಈ ಡೆಮೊದಲ್ಲಿ ಯಾವುದೇ ಹಣ ಕಡಿತವಾಗಿಲ್ಲ.')}</p>` : ''}${opt.foot || ''}</section>`;
  }
  function addrCard(a, opt = {}) {
    const lb = LABEL[a.label] || LABEL.other;
    return `<section class="card co-addr"${P.tcAttr(opt.tc)}><span class="co-aic">${ic(lb.icon)}</span><div class="grow"><b>${esc(opt.title || L('Delivery address', 'ತಲುಪಿಸುವ ವಿಳಾಸ'))} · ${esc(L(...lb.t))}</b><p>${esc(a.house)}${a.street ? ', ' + esc(a.street) : ''}<br>${L('Landmark', 'ಹೆಗ್ಗುರುತು')}: ${esc(a.landmark)} · ${esc(a.pin)}</p>${opt.note && a.note ? `<p>${ic('message-square-text', 'i-14')} ${esc(a.note)}</p>` : ''}${opt.after || ''}</div></section>`;
  }

  /* messages sent for an order, in a chosen language */
  function msgText(ev, o, lg) {
    const k = kitchenOf(o); const kn = lg === 'kn'; const kname = kn ? k.name.kn : k.name.en; const r = P.rider(o.rider);
    const exp = tmIn(at(o.placedAt, EXP), lg);
    const m = {
      placed: [`Honnavar Food: your order #${o.no} from ${kname} is placed. Total ₹${o.total}. We will send updates here.`, `ಹೊನ್ನಾವರ ಫುಡ್: ${kname} ಇಂದ ನಿಮ್ಮ ಆರ್ಡರ್ #${o.no} ಆಗಿದೆ. ಒಟ್ಟು ₹${o.total}. ಮುಂದಿನ ಮಾಹಿತಿ ಇಲ್ಲೇ ಕಳುಹಿಸುತ್ತೇವೆ.`],
      accepted: [`${kname} accepted order #${o.no}. Expected by ${exp}.`, `${kname} ಆರ್ಡರ್ #${o.no} ಒಪ್ಪಿಕೊಂಡಿದೆ. ಅಂದಾಜು ಸಮಯ ${exp}.`],
      picked_up: [`${r ? r.name : 'Your rider'} picked up order #${o.no} and is on the way. Rider: ${r ? r.phone : ''}.`, `${r ? r.name : 'ರೈಡರ್'} ಆರ್ಡರ್ #${o.no} ಪಿಕ್ ಅಪ್ ಮಾಡಿ ದಾರಿಯಲ್ಲಿದ್ದಾರೆ. ರೈಡರ್: ${r ? r.phone : ''}.`],
      delivered: [`Order #${o.no} delivered. Enjoy your meal! Rate it in the app.`, `ಆರ್ಡರ್ #${o.no} ತಲುಪಿದೆ. ಊಟ ಸವಿಯಿರಿ! ಆ್ಯಪ್‌ನಲ್ಲಿ ರೇಟ್ ಮಾಡಿ.`],
      rejected: [`Sorry, ${kname} could not take order #${o.no}. Nothing to pay. Please try another kitchen.`, `ಕ್ಷಮಿಸಿ, ${kname} ಆರ್ಡರ್ #${o.no} ತೆಗೆದುಕೊಳ್ಳಲಾಗಲಿಲ್ಲ. ಯಾವುದೇ ಪಾವತಿ ಇಲ್ಲ. ಬೇರೆ ಅಡುಗೆಮನೆ ಪ್ರಯತ್ನಿಸಿ.`],
      cancelled: [`Order #${o.no} is cancelled.${o.payment === 'upi' ? ` Refund of ₹${o.total} recorded.` : ''}`, `ಆರ್ಡರ್ #${o.no} ರದ್ದಾಗಿದೆ.${o.payment === 'upi' ? ` ₹${o.total} ಮರುಪಾವತಿ ದಾಖಲಾಗಿದೆ.` : ''}`],
    }[ev];
    return kn ? m[1] : m[0];
  }
  const evOffset = (o, ev) => (ev === 'rejected' ? 3 : ev === 'cancelled' ? (opCancelled(o) ? 10 : 2) : OFF[ev]);
  function eventsOf(o) {
    if (SEQ.includes(o.status)) return MSG_EV.filter((e) => SEQ.indexOf(e) <= SEQ.indexOf(o.status));
    return opCancelled(o) ? ['placed', 'accepted', 'cancelled'] : ['placed', o.status];
  }
  const chan = (c) => c === 'sms' ? `<span class="co-chan sms">${ic('message-square')}SMS</span>` : `<span class="co-chan">${ic('message-circle')}WhatsApp</span>`;
  function updatesLog(ctx, o, opt = {}) {
    const evs = eventsOf(o);
    return `<section class="card co-card"${P.tcAttr(opt.tc)}><div class="row between" style="margin-bottom:6px"><h3 style="margin:0">${L('Updates sent to you', 'ನಿಮಗೆ ಕಳುಹಿಸಿದ ಮಾಹಿತಿ')}</h3>${chan(opt.channel || 'whatsapp')}</div><div class="co-log">${evs.map((e) => `<div class="lr">${ic(opt.channel === 'sms' ? 'message-square' : 'message-circle')}<span>${esc(msgText(e, o, lang()))}</span><span class="w">${esc(T(o, evOffset(o, e)))}</span></div>`).join('')}</div>${opt.extra || ''}<a class="btn btn-ghost mt-1" href="${ctx.href('customer/messages')}">${ic('messages-square')}${L('All messages', 'ಎಲ್ಲಾ ಸಂದೇಶಗಳು')}</a></section>`;
  }

  /* ---------- drawn map (Coast style, offline-safe) ---------- */
  const PIN_K = '<ellipse cx="20" cy="49" rx="8" ry="2.6" fill="rgb(43 27 18 / .22)"/><path d="M20 1.5C9.8 1.5 1.8 9.4 1.8 19.4c0 13 18.2 28.2 18.2 28.2s18.2-15.2 18.2-28.2C38.2 9.4 30.2 1.5 20 1.5Z" fill="#b8461a" stroke="#fff" stroke-width="2.4"/><circle cx="20" cy="19" r="11.5" fill="#fff6ea"/><path d="M12.6 18.4h14.8a7.4 7.4 0 0 1-14.8 0Z" fill="#b8461a"/><path d="M11 18.4h18" stroke="#b8461a" stroke-width="1.8" stroke-linecap="round"/><path d="M16.6 15.2c-.9-1 .9-1.8 0-3M20 15.2c-.9-1 .9-1.8 0-3M23.4 15.2c-.9-1 .9-1.8 0-3" stroke="#f2a541" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
  const PIN_H = '<ellipse cx="20" cy="49" rx="8" ry="2.6" fill="rgb(43 27 18 / .22)"/><path d="M20 1.5C9.8 1.5 1.8 9.4 1.8 19.4c0 13 18.2 28.2 18.2 28.2s18.2-15.2 18.2-28.2C38.2 9.4 30.2 1.5 20 1.5Z" fill="#0e6e67" stroke="#fff" stroke-width="2.4"/><circle cx="20" cy="19" r="11.5" fill="#eef8f6"/><path d="M13.2 19.2 20 13l6.8 6.2v6.6a.9.9 0 0 1-.9.9h-3.6v-4.4h-4.6v4.4h-3.6a.9.9 0 0 1-.9-.9Z" fill="#0e6e67"/>';
  function coMap(o = {}) {
    const K = [100, 150], H = o.homeAt || [290, 64];
    const road = (d, w = 7) => `<path d="${d}" stroke="#e6d6c2" stroke-width="${w}"/><path d="${d}" stroke="#fff" stroke-width="${w - 2.5}"/>`;
    const chip = (x, y, text, col) => { const w = Math.max(44, text.length * 6.4 + 16); return `<g transform="translate(${x - w / 2} ${y})"><rect width="${w}" height="20" rx="10" fill="#fff" stroke="${col === 'sea' ? '#b9e1db' : '#f6cdb4'}"/><text x="${w / 2}" y="14" text-anchor="middle" font-family="Anek Kannada, sans-serif" font-size="11.5" font-weight="700" fill="${col === 'sea' ? '#0b5a54' : '#9c3512'}">${esc(text)}</text></g>`; };
    const rider = o.rider ? `<g transform="translate(${o.rider[0]} ${o.rider[1]})" ${o.stale ? 'opacity=".6"' : ''}><circle r="17" fill="${o.stale ? '#7a675a' : '#0e6e67'}" stroke="#fff" stroke-width="3"/><g transform="translate(-9 -9) scale(.75)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${window.ICONS.bike || ''}</g></g>${o.riderLabel ? chip(o.rider[0], o.rider[1] + 21, o.riderLabel, 'sea') : ''}` : '';
    const cross = o.cross ? `<g transform="translate(180 110)"><circle r="22" fill="rgb(14 110 103 / .10)" stroke="#0e6e67" stroke-width="2" stroke-dasharray="4 4"/><path d="M-30 0h18M12 0h18M0 -30v18M0 12v18" stroke="#0e6e67" stroke-width="2" stroke-linecap="round"/></g>` : '';
    return `<svg viewBox="0 0 360 220" role="img" aria-label="${esc(o.aria || L('Map', 'ನಕ್ಷೆ'))}">
      <rect width="360" height="220" fill="#f6ecdf"/>
      <path d="M18 18C48 6 92 12 100 32C108 52 84 66 54 64C26 62 8 52 8 38C8 28 12 22 18 18Z" fill="#cfe8e3"/>
      <path d="M250 150C272 140 316 144 336 156C350 166 342 196 318 198C288 200 250 192 246 176C244 166 242 156 250 150Z" fill="#e4ead4"/>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">${road('M0 122C60 118 120 126 180 121S300 116 360 119')}${road('M200 0C198 40 204 80 200 121S196 190 200 220')}${road('M200 64C240 62 300 66 360 63', 6)}${road('M40 220C60 190 80 160 100 150', 6)}${road('M110 0C112 40 108 80 110 122', 6)}
        <path d="M0 184C90 178 180 190 360 174" stroke="#dcc5a8" stroke-width="11"/><path d="M0 184C90 178 180 190 360 174" stroke="#fff4dc" stroke-width="8"/><path d="M0 184C90 178 180 190 360 174" stroke="#f2c574" stroke-width="1.2" stroke-dasharray="5 5"/>
        ${o.route ? '<path d="M100 150L110 121L200 121L200 64L284 64" stroke="#b8461a" stroke-width="3.2" stroke-dasharray="1 7"/>' : ''}</g>
      ${o.kitchen ? `<g transform="translate(${K[0] - 20} ${K[1] - 48})">${PIN_K}</g>${o.kitchenLabel ? chip(K[0], K[1] + 6, o.kitchenLabel) : ''}` : ''}
      ${o.home ? `<g transform="translate(${H[0] - 20} ${H[1] - 48})">${PIN_H}</g>${o.homeLabel ? chip(H[0], H[1] + 6, o.homeLabel, 'sea') : ''}` : ''}
      ${cross}${rider}</svg>`;
  }
  const shortName = (s) => (s.length > 16 ? s.slice(0, 15) + '…' : s);
  function mapCard(o, opt = {}) {
    const legend = `<div class="co-legend">${opt.legend || `<span>${ic('chef-hat', 'co-mute-ic')}${L('Kitchen', 'ಅಡುಗೆಮನೆ')}: ${esc(kName(o))}</span><span>${ic('house', 'co-mute-ic')}${L('Your delivery location', 'ನಿಮ್ಮ ತಲುಪಿಸುವ ಸ್ಥಳ')}</span>`}</div>`;
    return `<section class="card co-map"${P.tcAttr(opt.tc)}>${coMap({ kitchen: true, home: true, route: true, kitchenLabel: shortName(P.nm(P.kitchen(o.kitchen).name)), homeLabel: L('You', 'ನೀವು'), ...opt.map })}${legend}${opt.foot ? `<div class="co-legend" style="border-top:0;padding-top:0">${opt.foot}</div>` : ''}</section>`;
  }

  /* voice note widget: state idle | recording | recorded | denied | error | uploading */
  function voiceBox(state, opt = {}) {
    const len = opt.len || '0:12';
    const bars = Array.from({ length: 22 }, (_, i) => `<i style="height:${6 + ((i * 7) % 18)}px"></i>`).join('');
    const label = opt.label || L('Voice note for the rider', 'ರೈಡರ್‌ಗೆ ಧ್ವನಿ ಸಂದೇಶ');
    const head = `<div class="flabel" style="font-size:14.5px;font-weight:680">${esc(label)} <span class="opt">${L('(optional)', '(ಐಚ್ಛಿಕ)')}</span></div>`;
    let inner;
    if (state === 'recording') inner = `<button type="button" class="mic rec" data-rec-stop aria-label="${esc(L('Stop', 'ನಿಲ್ಲಿಸಿ'))}">${ic('square')}</button><div class="grow"><b>${L('Recording', 'ರೆಕಾರ್ಡ್ ಆಗುತ್ತಿದೆ')} ${esc(opt.at || '0:08')} / 0:30</b><div class="meter"><span style="width:${opt.pct || 27}%"></span></div><div class="cap muted mt-1">${L('Stops by itself at 30 seconds', '30 ಸೆಕೆಂಡ್‌ನಲ್ಲಿ ತಾನಾಗಿಯೇ ನಿಲ್ಲುತ್ತದೆ')}</div></div>`;
    else if (state === 'recorded' || state === 'uploading') inner = `<button type="button" class="mic sea" aria-label="${esc(L('Play', 'ಪ್ಲೇ ಮಾಡಿ'))}">${ic('play')}</button><div class="grow" style="min-width:0"><div class="bars">${bars}</div><div class="cap muted">${esc(len)} · ${esc(opt.size || '96 KB')}${state === 'uploading' ? ' · ' + L('uploading 40%, retries by itself', '40% ಅಪ್‌ಲೋಡ್, ತಾನಾಗಿಯೇ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುತ್ತದೆ') : ''}</div></div><button type="button" class="icon-btn" data-rec-del aria-label="${esc(L('Delete voice note', 'ಧ್ವನಿ ಸಂದೇಶ ಅಳಿಸಿ'))}">${ic('trash')}</button>`;
    else if (state === 'denied') inner = `<span class="mic off">${ic('mic-off')}</span><div class="grow small"><b>${L('Microphone is blocked', 'ಮೈಕ್ರೊಫೋನ್ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ')}</b><br>${L('Allow the microphone in your phone settings to record. You can still save with the typed landmark.', 'ರೆಕಾರ್ಡ್ ಮಾಡಲು ಫೋನ್ ಸೆಟ್ಟಿಂಗ್‌ನಲ್ಲಿ ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿಸಿ. ಟೈಪ್ ಮಾಡಿದ ಹೆಗ್ಗುರುತಿನೊಂದಿಗೆ ಉಳಿಸಬಹುದು.')}</div>`;
    else inner = `<button type="button" class="mic" data-rec aria-label="${esc(L('Record a voice note', 'ಧ್ವನಿ ಸಂದೇಶ ರೆಕಾರ್ಡ್ ಮಾಡಿ'))}">${ic('mic')}</button><div class="grow small"><b>${L('Tap to record', 'ರೆಕಾರ್ಡ್ ಮಾಡಲು ಒತ್ತಿ')}</b><br><span class="muted">${esc(opt.hint || L('Up to 30 seconds, in any language. WebM, Ogg or MP4 audio, up to 600 KB.', '30 ಸೆಕೆಂಡ್‌ವರೆಗೆ, ಯಾವುದೇ ಭಾಷೆಯಲ್ಲಿ. WebM, Ogg ಅಥವಾ MP4 ಆಡಿಯೊ, 600 KB ವರೆಗೆ.'))}</span></div>`;
    const err = opt.error ? `<span class="err-msg" style="display:flex" role="alert">${ic('circle-alert')}<span>${esc(opt.error)}</span></span>` : '';
    return `<div class="field${opt.error ? ' invalid' : ''}" data-voice${P.tcAttr(opt.tc)}>${head}<div class="co-voice">${inner}</div>${err}</div>`;
  }
  function wireVoice(root) {
    root.addEventListener('click', (e) => {
      const box = e.target.closest('[data-voice]'); if (!box) return;
      if (e.target.closest('[data-rec]')) box.outerHTML = voiceBox('recording', { tc: null });
      else if (e.target.closest('[data-rec-stop]')) box.outerHTML = voiceBox('recorded', { len: '0:10', size: '80 KB' });
      else if (e.target.closest('[data-rec-del]')) box.outerHTML = voiceBox('idle');
    });
  }
  const starsRow = (n, off) => `<span class="co-starsrow ${off ? 'off' : ''}" role="img" aria-label="${n} / 5">${[1, 2, 3, 4, 5].map((i) => ic('star', i <= n ? '' : 'co-dim')).join('')}</span>`;

  P.co = { ME, SUPPORT, at, tm, T, DT, dt, phoneFmt, SEQ, OFF, EXP, STEP, REASON, LABEL, kitchenOf, kName, kPhone, itemName, nItems, itemsWord, pickOrder, isActive, opCancelled, reasonText, page, cols, proof, proofs, tbc, asWho, backBtn, mini, hero, timeline, kitchenRow, riderCard, payChip, bill, addrCard, msgText, eventsOf, evOffset, chan, updatesLog, coMap, mapCard, voiceBox, wireVoice, starsRow, lang };
  Object.defineProperty(P.co, 'ME', { enumerable: true, configurable: true, get: meNow });
})();

/* ---------- Orders list and order status (F-C06) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co, D = P.D;

  function orderCard(ctx, o, big) {
    const k = C.kitchenOf(o);
    const link = ctx.href('customer/order', { no: o.no });
    const idx = C.SEQ.indexOf(o.status);
    const prog = big ? `<div class="co-progress" style="--fg:var(--st-${{ picked_up: 'picked' }[o.status] || o.status});--bg:var(--tile-50);margin-top:0" aria-hidden="true">${C.SEQ.map((_, i) => `<span class="${i < idx ? 'done' : i === idx ? 'now' : ''}"></span>`).join('')}</div>` : '';
    const btns = [];
    if (big) btns.push(P.btn(o.status === 'picked_up' ? L('Track rider', 'ರೈಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ') : L('View order', 'ಆರ್ಡರ್ ನೋಡಿ'), { href: o.status === 'picked_up' ? ctx.href('customer/track', { no: o.no }) : link, icon: o.status === 'picked_up' ? 'navigation' : 'receipt-text' }));
    else if (o.status === 'delivered') btns.push(P.btn(L('Rate', 'ರೇಟ್ ಮಾಡಿ'), { kind: 'tonal', icon: 'star', href: ctx.href('customer/rate', { no: o.no }) }), P.btn(L('Order again', 'ಮತ್ತೆ ಆರ್ಡರ್ ಮಾಡಿ'), { kind: 'secondary', icon: 'rotate-ccw', href: ctx.href('customer/cart', { reorder: o.no }) }));
    return `<div class="card co-ocard"><a class="main" href="${link}"><span class="th"><img src="${esc(k.image)}" alt=""></span><div class="grow"><b>${esc(P.nm(k.name))}</b><div class="small muted">#${o.no} · ${esc(C.itemsWord(C.nItems(o)))} · ${P.money(o.total)}</div><div class="cap muted">${big ? `${L('Expected by', 'ಅಂದಾಜು ಸಮಯ')} ${esc(C.T(o, C.EXP))}` : esc(C.DT(o))}</div></div>${ic('chevron-right', 'co-mute-ic')}</a>${P.status(o.status)}${prog}${btns.length ? `<div class="btns">${btns.join('')}</div>` : ''}</div>`;
  }

  P.screen({
    id: 'customer/orders', app: 'customer', order: 40, fresh: () => (D.orders.some((o) => o.customer === P.co.ME.id) ? 'normal' : 'empty'), flow: 'F-C06', features: ['F-C06', 'F-X07'], title: ['My orders', 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು'], tab: 'orders', roles: ['Customer'], next: ['customer/order'],
    states: [
      { id: 'normal', label: 'Ongoing and past', kind: 'data', tcs: ['TC-671'] },
      { id: 'all', label: 'Every seeded order (1001-1036)', kind: 'data', tcs: [] },
      { id: 'empty', label: 'No orders yet', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'offline', label: 'Offline', kind: 'offline', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const wrap = (body) => C.page(ctx, { title: L('My orders', 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು'), tab: 'orders', body });
      if (s === 'loading') return wrap(P.ui.loading('list', 4));
      if (s === 'error') return wrap(P.ui.error({ title: L('Could not load your orders', 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ') }));
      if (s === 'empty') return wrap(P.ui.empty({ icon: 'receipt-text', title: L('No orders yet', 'ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್ ಇಲ್ಲ'), body: L('Your orders will show here with their live status.', 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳು ಅವುಗಳ ಲೈವ್ ಸ್ಥಿತಿಯೊಂದಿಗೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.'), action: P.btn(L('Find food near you', 'ಹತ್ತಿರದ ಊಟ ಹುಡುಕಿ'), { href: ctx.href('customer/home'), icon: 'search', lg: true }) }));
      const list = s === 'all' ? D.orders : D.orders.filter((o) => o.customer === C.ME.id);
      const on = list.filter(C.isActive), past = list.filter((o) => !C.isActive(o));
      const sec = (title, n, html) => `<div class="row between"><h2 class="section-title">${esc(title)}</h2><span class="tag">${n}</span></div><div class="grid t2" style="--g:12px">${html}</div>`;
      const top = s === 'all' ? P.banner('info', L('Test view: all 36 seeded orders. Each opens as its own customer sees it.', 'ಪರೀಕ್ಷಾ ನೋಟ: ಎಲ್ಲಾ 36 ಆರ್ಡರ್‌ಗಳು. ಪ್ರತಿಯೊಂದೂ ಅದರ ಗ್ರಾಹಕರು ನೋಡುವಂತೆ ತೆರೆಯುತ್ತದೆ.'), { icon: 'list-checks' })
        : `<div class="small muted"${P.tcAttr('TC-671')}>${ic('user-round', 'i-14')} ${L('Showing only your orders', 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸಲಾಗುತ್ತಿದೆ')}: ${esc(C.ME.name)} · ${esc(C.ME.phone)}</div>`;
      return wrap(top + (on.length ? sec(L('Ongoing', 'ನಡೆಯುತ್ತಿರುವ'), on.length, on.map((o) => orderCard(ctx, o, true)).join('')) : '') + sec(L('Past orders', 'ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು'), past.length, past.map((o) => orderCard(ctx, o, false)).join('')));
    },
  });

  /* ---------- order status ---------- */
  const DEF = { placed: 1015, 'kitchen-alert': 1016, accepted: 1019, 'rider-changed': 1019, ready: 1024, picked: 1027, delivered: 1001, rejected: 1032, cancelled: 1033, 'op-1034': 1034, 'op-1035': 1035, 'not-delivered': 1036, offline: 1021, other: 1001, 'deleted-customer': 1036 };
  P.screen({
    id: 'customer/order', app: 'customer', order: 41, flow: 'F-C06', features: ['F-C06', 'F-C07', 'F-C09', 'F-C10', 'F-X01', 'F-X07'], title: ['Order status', 'ಆರ್ಡರ್ ಸ್ಥಿತಿ'], tab: 'orders', roles: ['Customer (own orders only)'],
    next: ['customer/track', 'customer/rate', 'customer/help', 'customer/cancel'],
    states: [
      { id: 'normal', label: 'Live: preparing', kind: 'data', tcs: ['TC-671', 'TC-245'] },
      { id: 'placed', label: 'Placed (can cancel)', kind: 'data', tcs: ['TC-080', 'TC-434'] },
      { id: 'kitchen-alert', label: 'Kitchen not answering', kind: 'edge', tcs: ['TC-426'] },
      { id: 'accepted', label: 'Accepted', kind: 'data', tcs: ['TC-063'] },
      { id: 'rider-changed', label: 'Rider replaced', kind: 'edge', tcs: ['TC-061'] },
      { id: 'ready', label: 'Ready for pickup', kind: 'data', tcs: [] },
      { id: 'picked', label: 'Picked up', kind: 'data', tcs: [] },
      { id: 'delivered', label: 'Delivered', kind: 'success', tcs: ['TC-053', 'TC-085'] },
      { id: 'rejected', label: 'Rejected with reason', kind: 'edge', tcs: ['TC-057'] },
      { id: 'cancelled', label: 'Cancelled by you (1033)', kind: 'edge', tcs: ['TC-456'] },
      { id: 'op-1034', label: 'Cancelled: no rider (1034)', kind: 'edge', tcs: ['TC-457'] },
      { id: 'op-1035', label: 'Cancelled: delivery problem (1035)', kind: 'edge', tcs: ['TC-458'] },
      { id: 'not-delivered', label: 'Could not deliver (1036)', kind: 'edge', tcs: ['TC-459'] },
      { id: 'offline', label: 'Connection lost', kind: 'offline', tcs: ['TC-059'] },
      { id: 'msgs-delayed', label: 'SMS and WhatsApp delayed (proposed)', kind: 'edge', tcs: ['TC-712'] },
      { id: 'other', label: "Another customer's order", kind: 'denied', tcs: ['TC-058', 'TC-672'] },
      { id: 'deleted-customer', label: "Deleted customer's order", kind: 'denied', tcs: ['TC-682', 'TC-502'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const o = s === 'normal' ? C.pickOrder(ctx.q.no || 1021) : C.pickOrder(DEF[s] || 1021);
      const back = ctx.href('customer/orders');
      const wrap = (body, title) => C.page(ctx, { title: title || L(`Order #${o.no}`, `ಆರ್ಡರ್ #${o.no}`), sub: title ? '' : C.kName(o), back, tab: 'orders', body });
      if (s === 'loading') return wrap(P.ui.loading('detail', 3));
      if (s === 'error') return wrap(P.ui.error({ title: L('Could not load this order', 'ಈ ಆರ್ಡರ್ ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ') }));
      if (s === 'other') return wrap(P.ui.denied({ title: L('Order not found', 'ಆರ್ಡರ್ ಸಿಗಲಿಲ್ಲ'), body: L('Order #1001 is not on your account, so no details are shown.', 'ಆರ್ಡರ್ #1001 ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಇಲ್ಲ, ಆದ್ದರಿಂದ ಯಾವುದೇ ವಿವರ ತೋರಿಸುವುದಿಲ್ಲ.'), tc: ['TC-058', 'TC-672'], action: P.btn(L('My orders', 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು'), { href: back, icon: 'receipt-text' }) }) + C.asWho(P.customer('CUS-002')), L('Order', 'ಆರ್ಡರ್'));
      if (s === 'deleted-customer') return wrap(P.ui.denied({ title: L('Order not found', 'ಆರ್ಡರ್ ಸಿಗಲಿಲ್ಲ'), body: L('This link is for an order from a deleted account.', 'ಈ ಲಿಂಕ್ ಅಳಿಸಿದ ಖಾತೆಯ ಆರ್ಡರ್‌ನದು.') })
        + `<div class="card co-card" ${P.tcAttr(['TC-682', 'TC-502'])}><h3>${L('How the kitchen and operator see order #1036', 'ಅಡುಗೆಮನೆ ಮತ್ತು ಆಪರೇಟರ್ ಆರ್ಡರ್ #1036 ಅನ್ನು ಹೇಗೆ ನೋಡುತ್ತಾರೆ')}</h3><dl class="kv"><dt>${L('Customer', 'ಗ್ರಾಹಕರು')}</dt><dd>${L('Deleted customer', 'ಅಳಿಸಿದ ಗ್ರಾಹಕ')}</dd><dt>${L('Phone', 'ಫೋನ್')}</dt><dd>${L('Hidden', 'ಮರೆಮಾಡಲಾಗಿದೆ')}</dd><dt>${L('Total', 'ಒಟ್ಟು')}</dt><dd>${P.money(o.total)}</dd></dl><p class="cap muted mt-2">${L('No name or phone is shown to anyone once the account is deleted (CUS-016).', 'ಖಾತೆ ಅಳಿಸಿದ ನಂತರ ಯಾರಿಗೂ ಹೆಸರು ಅಥವಾ ಫೋನ್ ತೋರಿಸುವುದಿಲ್ಲ (CUS-016).')}</p></div>`, L('Order', 'ಆರ್ಡರ್'));

      const a = P.address(o.address); const k = C.kitchenOf(o);
      const help = P.btn(L('Help with this order', 'ಈ ಆರ್ಡರ್‌ಗೆ ಸಹಾಯ'), { kind: 'secondary', icon: 'life-buoy', href: ctx.href('customer/help', { no: o.no }), block: true });
      let left = '', right = '';
      if (C.isActive(o)) {
        const banners = [];
        if (s === 'kitchen-alert') banners.push(P.banner('warn', `<b>${L('The kitchen has not opened your order yet', 'ಅಡುಗೆಮನೆ ಇನ್ನೂ ನಿಮ್ಮ ಆರ್ಡರ್ ತೆರೆದಿಲ್ಲ')}</b><br>${L(`${C.kName(o)}'s app is signed out, so our team has been alerted and is phoning the kitchen now.`, `${C.kName(o)} ಆ್ಯಪ್ ಸೈನ್ ಔಟ್ ಆಗಿದೆ, ಆದ್ದರಿಂದ ನಮ್ಮ ತಂಡಕ್ಕೆ ಎಚ್ಚರಿಕೆ ಬಂದಿದೆ ಮತ್ತು ಅಡುಗೆಮನೆಗೆ ಈಗ ಕರೆ ಮಾಡುತ್ತಿದೆ.`)}`, { tc: 'TC-426', icon: 'phone-call' }));
        if (s === 'rider-changed') banners.push(P.banner('info', `<b>${L('Your rider changed', 'ನಿಮ್ಮ ರೈಡರ್ ಬದಲಾಗಿದ್ದಾರೆ')}</b><br>${L('Ravi Naik was reassigned by our team. Manjunath Harikantra (9000000204) is now bringing your order.', 'ನಮ್ಮ ತಂಡ ರವಿ ನಾಯ್ಕ್ ಅವರನ್ನು ಬೇರೆ ಕೆಲಸಕ್ಕೆ ಕಳುಹಿಸಿದೆ. ಈಗ ಮಂಜುನಾಥ್ ಹರಿಕಾಂತ್ರ (9000000204) ನಿಮ್ಮ ಆರ್ಡರ್ ತರುತ್ತಿದ್ದಾರೆ.')}`, { tc: 'TC-061', icon: 'repeat' }));
        if (s === 'msgs-delayed') banners.push(P.banner('info', `<b>${L('SMS and WhatsApp updates are delayed', 'SMS ಮತ್ತು WhatsApp ಮಾಹಿತಿ ತಡವಾಗಿದೆ')}</b><br>${L('Our message services are down for a few minutes. Your order is going ahead as normal and this screen stays up to date. Each missed update reaches you once, in order, when the service is back.', 'ನಮ್ಮ ಸಂದೇಶ ಸೇವೆ ಕೆಲವು ನಿಮಿಷ ಸ್ಥಗಿತವಾಗಿದೆ. ನಿಮ್ಮ ಆರ್ಡರ್ ಎಂದಿನಂತೆ ನಡೆಯುತ್ತಿದೆ, ಈ ಪರದೆ ತಾಜಾ ಆಗಿರುತ್ತದೆ. ತಪ್ಪಿದ ಪ್ರತಿ ಮಾಹಿತಿ ಸೇವೆ ಮರಳಿದಾಗ ಕ್ರಮವಾಗಿ ಒಮ್ಮೆ ತಲುಪುತ್ತದೆ.')}`, { tc: 'TC-712', icon: 'message-square-warning' }));
        if (s === 'offline') banners.push(P.banner('off', `<b>${L('Connection lost', 'ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡಿದೆ')}</b><br>${L(`Showing the last status from ${C.T(o, 6)}. It refreshes by itself when you are back online.`, `${C.T(o, 6)} ರ ಕೊನೆಯ ಸ್ಥಿತಿ ತೋರಿಸಲಾಗುತ್ತಿದೆ. ಮತ್ತೆ ಆನ್‌ಲೈನ್ ಬಂದಾಗ ತಾನಾಗಿಯೇ ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತದೆ.`)}`, { tc: 'TC-059', icon: 'wifi-off' }));
        const st = o.status;
        const showRider = ['picked_up'].includes(st);
        const mapFoot = st === 'placed' ? '' : showRider ? `<span>${ic('bike', 'co-mute-ic')}${L('Rider on the way', 'ರೈಡರ್ ದಾರಿಯಲ್ಲಿದ್ದಾರೆ')}</span>` : `<span${P.tcAttr(s === 'accepted' ? 'TC-063' : null)}>${ic('info', 'co-mute-ic')}${L('The rider’s location shows here after pickup', 'ಪಿಕ್ ಅಪ್ ನಂತರ ರೈಡರ್ ಸ್ಥಳ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ')}</span>`;
        left = C.hero(o) + banners.join('') + (st === 'placed' ? '' : C.mapCard(o, { map: showRider ? { rider: [200, 96], riderLabel: P.rider(o.rider)?.name.split(' ')[0] } : {}, foot: mapFoot })) + C.timeline(o, { msgs: true });
        const acts = [];
        if (st === 'placed') acts.push(P.btn(L('Cancel order', 'ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ'), { kind: 'secondary', icon: 'ban', href: ctx.href('customer/cancel', { no: o.no }), block: true }), `<p class="cap muted">${L(`You can cancel until the kitchen accepts (within ${D.acceptWindowMin} minutes).`, `ಅಡುಗೆಮನೆ ಒಪ್ಪುವವರೆಗೆ (${D.acceptWindowMin} ನಿಮಿಷದೊಳಗೆ) ರದ್ದುಮಾಡಬಹುದು.`)}</p>`);
        if (st === 'picked_up') acts.push(P.btn(L('Track rider live', 'ರೈಡರ್ ಅನ್ನು ಲೈವ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ'), { icon: 'navigation', href: ctx.href('customer/track', { no: o.no }), block: true, lg: true }));
        if (st !== 'placed') acts.push(P.btn(L('Cancel order', 'ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ'), { kind: 'secondary', icon: 'ban', href: ctx.href('customer/cancel', { no: o.no }), block: true }), `<p class="cap muted">${L('The kitchen has started, but you can still cancel: tell us why, and the kitchen and our team are told at once.', 'ಅಡುಗೆಮನೆ ಆರಂಭಿಸಿದೆ, ಆದರೂ ರದ್ದುಮಾಡಬಹುದು: ಕಾರಣ ತಿಳಿಸಿ; ಅಡುಗೆಮನೆ ಮತ್ತು ನಮ್ಮ ತಂಡಕ್ಕೆ ತಕ್ಷಣ ತಿಳಿಸಲಾಗುತ್ತದೆ.')}</p>`);
        acts.push(help);
        const riderId = s === 'rider-changed' ? 'RDR-004' : o.rider;
        const rider = riderId && st !== 'placed' ? C.riderCard(riderId, { tc: s === 'rider-changed' ? 'TC-061' : null }) : `<div class="card flat co-card small"${P.tcAttr(st === 'placed' ? 'TC-080' : null)}>${ic('bike', 'i-14')} ${L('No rider assigned yet, so there is no Call rider button. One is assigned after the kitchen accepts.', 'ಇನ್ನೂ ರೈಡರ್ ನಿಯೋಜನೆ ಆಗಿಲ್ಲ, ಆದ್ದರಿಂದ ರೈಡರ್‌ಗೆ ಕರೆ ಬಟನ್ ಇಲ್ಲ. ಅಡುಗೆಮನೆ ಒಪ್ಪಿದ ನಂತರ ರೈಡರ್ ನಿಯೋಜನೆ ಆಗುತ್ತಾರೆ.')}</div>`;
        const told = st === 'placed' && s === 'placed' ? `<div class="card flat co-card small"${P.tcAttr('TC-434')}><b>${L('Kitchen alerted', 'ಅಡುಗೆಮನೆಗೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಲಾಗಿದೆ')}</b><p class="muted mt-1">${L(`A loud alert is ringing on ${C.kName(o)}'s phone that is signed in to the Restaurant app. Signed-out staff phones do not ring.`, `ರೆಸ್ಟೋರೆಂಟ್ ಆ್ಯಪ್‌ಗೆ ಸೈನ್ ಇನ್ ಆಗಿರುವ ${C.kName(o)} ಫೋನ್‌ನಲ್ಲಿ ಜೋರಾದ ಎಚ್ಚರಿಕೆ ರಿಂಗ್ ಆಗುತ್ತಿದೆ. ಸೈನ್ ಔಟ್ ಆದ ಫೋನ್‌ಗಳು ರಿಂಗ್ ಆಗುವುದಿಲ್ಲ.`)}</p></div>` : '';
        right = `<div class="stack" style="--g:8px">${acts.join('')}</div>` + rider + told + C.kitchenRow(o) + C.bill(o, { tc: s === 'normal' ? 'TC-245' : null, foot: s === 'normal' ? `<p class="cap muted"${P.tcAttr('TC-245')}>${L('Prices use the same digits and ₹ sign in English and Kannada.', 'ಬೆಲೆಗಳು ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡದಲ್ಲಿ ಒಂದೇ ಅಂಕಿ ಮತ್ತು ₹ ಚಿಹ್ನೆ ಬಳಸುತ್ತವೆ.')}</p>` : '' }) + C.addrCard(a) + C.updatesLog(ctx, o);
        if (s === 'normal') left = `<div class="small muted"${P.tcAttr('TC-671')}>${ic('shield-check', 'i-14')} ${L('Your order', 'ನಿಮ್ಮ ಆರ್ಡರ್')} · ${esc(P.customer(o.customer).name)}</div>` + left;
      } else if (o.status === 'delivered') {
        const rate = `<a class="card co-card row between" href="${ctx.href('customer/rate', { no: o.no })}" style="color:inherit"><div><b>${L('How was your food?', 'ಊಟ ಹೇಗಿತ್ತು?')}</b><div class="cap muted">${L('Rate the food and the delivery', 'ಊಟ ಮತ್ತು ಡೆಲಿವರಿಗೆ ರೇಟ್ ಮಾಡಿ')}</div></div>${C.starsRow(0, true)}</a>`;
        left = C.hero(o) + rate + C.timeline(o, { msgs: true, tc: s === 'delivered' ? 'TC-053' : null, foot: L('Each step showed here within 10 seconds. WhatsApp updates went out at placed, accepted, picked up and delivered.', 'ಪ್ರತಿ ಹಂತ 10 ಸೆಕೆಂಡ್‌ನೊಳಗೆ ಇಲ್ಲಿ ಕಾಣಿಸಿತು. ಆರ್ಡರ್, ಒಪ್ಪಿಗೆ, ಪಿಕ್ ಅಪ್ ಮತ್ತು ತಲುಪಿದಾಗ WhatsApp ಮಾಹಿತಿ ಕಳುಹಿಸಲಾಗಿದೆ.') });
        right = `<div class="stack" style="--g:8px">${P.btn(L('Order again', 'ಮತ್ತೆ ಆರ್ಡರ್ ಮಾಡಿ'), { icon: 'rotate-ccw', href: ctx.href('customer/cart', { reorder: o.no }), block: true, lg: true })}${help}<p class="cap muted"${P.tcAttr(s === 'delivered' ? 'TC-085' : null)}>${ic('info', 'i-14')} ${L('Delivered orders have no Cancel button. For a problem, use Help.', 'ತಲುಪಿದ ಆರ್ಡರ್‌ಗೆ ರದ್ದುಮಾಡುವ ಬಟನ್ ಇಲ್ಲ. ಸಮಸ್ಯೆ ಇದ್ದರೆ ಸಹಾಯ ಬಳಸಿ.')}</p></div>` + C.riderCard(o.rider, { role: L('Delivered by', 'ತಲುಪಿಸಿದವರು') }) + C.kitchenRow(o) + C.bill(o) + C.addrCard(a) + C.updatesLog(ctx, o);
      } else {
        const refund = o.payment === 'upi';
        const tcs = { cancelled: 'TC-456', 'op-1034': 'TC-457', 'op-1035': 'TC-458', 'not-delivered': 'TC-459', rejected: 'TC-057' }[s];
        const word = o.status === 'rejected' ? L('Rejected', 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ') : o.reason === 'other' ? L('Could not deliver', 'ತಲುಪಿಸಲಾಗಲಿಲ್ಲ') : L('Cancelled', 'ರದ್ದಾಗಿದೆ');
        const who = o.status === 'rejected' ? L('Reason from the kitchen', 'ಅಡುಗೆಮನೆ ನೀಡಿದ ಕಾರಣ') : C.opCancelled(o) ? L('Cancelled by Honnavar Food', 'ಹೊನ್ನಾವರ ಫುಡ್ ರದ್ದುಗೊಳಿಸಿದೆ') : L('You cancelled before the kitchen accepted', 'ಅಡುಗೆಮನೆ ಒಪ್ಪುವ ಮೊದಲು ನೀವು ರದ್ದುಗೊಳಿಸಿದಿರಿ');
        const money = refund ? L(`Paid by UPI: a refund of ${P.money(o.total)} is recorded (demo).`, `UPI ಮೂಲಕ ಪಾವತಿ: ${P.money(o.total)} ಮರುಪಾವತಿ ದಾಖಲಾಗಿದೆ (ಡೆಮೊ).`) : L('Cash on delivery: you pay nothing.', 'ತಲುಪಿದಾಗ ನಗದು: ನೀವು ಏನೂ ಪಾವತಿಸಬೇಕಿಲ್ಲ.');
        const extra = `<div><b>${esc(who)}</b>${o.status === 'rejected' || C.opCancelled(o) ? `: ${esc(C.reasonText(o))}` : ''}</div><div class="co-sum"><span>${L('Item total', 'ಪದಾರ್ಥಗಳ ಮೊತ್ತ')} ${P.money(o.itemTotal)} + ${L('fee', 'ಶುಲ್ಕ')} ${P.money(o.fee)} = <b>${P.money(o.total)}</b></span><span>${L('Was expected by', 'ಅಂದಾಜು ಸಮಯವಾಗಿತ್ತು')} ${esc(C.DT(o, C.EXP))}</span><span>${esc(money)}</span></div>
          <div><b>${L('What you can do next', 'ಮುಂದೆ ಏನು ಮಾಡಬಹುದು')}</b></div><div class="row wrap" style="--g:8px">${P.btn(L('Order from another kitchen', 'ಬೇರೆ ಅಡುಗೆಮನೆಯಿಂದ ಆರ್ಡರ್ ಮಾಡಿ'), { href: ctx.href('customer/home'), icon: 'utensils' })}${P.btn(L('Call support', 'ಸಹಾಯವಾಣಿಗೆ ಕರೆ'), { kind: 'sea', icon: 'phone', href: 'tel:' + C.SUPPORT })}</div>`;
        left = C.hero(o, { word, exp: '', extra, tc: tcs }) + C.timeline(o, { msgs: true, tc: tcs });
        right = C.kitchenRow(o, { call: false }) + C.bill(o, { refund }) + C.addrCard(a) + C.updatesLog(ctx, o) + help;
      }
      return wrap(C.cols(left, right));
    },
  });
})();

/* ---------- Live tracking (F-C07) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co;
  const DEF = { normal: 1027, before: 1019, 'no-location': 1028, stale: 1029, delivered: 1001, other: 1002, loading: 1027, error: 1027 };
  P.screen({
    id: 'customer/track', app: 'customer', order: 42, flow: 'F-C07', features: ['F-C07', 'F-X07'], title: ['Track your rider', 'ನಿಮ್ಮ ರೈಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ'], tab: 'orders', roles: ['Customer (own orders only)'], next: ['customer/order'],
    states: [
      { id: 'normal', label: 'Rider moving', kind: 'data', tcs: ['TC-062', 'TC-065'] },
      { id: 'before', label: 'Before pickup', kind: 'empty', tcs: ['TC-063'] },
      { id: 'no-location', label: 'Location not available', kind: 'error', tcs: ['TC-064'] },
      { id: 'stale', label: 'No signal (last seen)', kind: 'edge', tcs: ['TC-068'] },
      { id: 'delivered', label: 'After delivery', kind: 'success', tcs: ['TC-066'] },
      { id: 'other', label: "Another customer's rider", kind: 'denied', tcs: ['TC-067'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const o = C.pickOrder(s === 'normal' && ctx.q.no && P.order(ctx.q.no)?.status === 'picked_up' ? ctx.q.no : DEF[s]);
      const back = ctx.href('customer/order', { no: o.no });
      const wrap = (body) => C.page(ctx, { title: L('Track your rider', 'ನಿಮ್ಮ ರೈಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ'), sub: L(`Order #${o.no}`, `ಆರ್ಡರ್ #${o.no}`), back, tab: 'orders', body });
      if (s === 'loading') return wrap(P.ui.loading('cards', 2));
      if (s === 'error') return wrap(P.ui.error({ title: L('Could not load the map', 'ನಕ್ಷೆ ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ') }));
      if (s === 'other') return wrap(P.ui.denied({ title: L('Tracking not available', 'ಟ್ರ್ಯಾಕಿಂಗ್ ಲಭ್ಯವಿಲ್ಲ'), body: L('Order #1002 is not on your account. Its rider’s location is not shown.', 'ಆರ್ಡರ್ #1002 ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಇಲ್ಲ. ಅದರ ರೈಡರ್ ಸ್ಥಳ ತೋರಿಸುವುದಿಲ್ಲ.'), tc: 'TC-067', action: P.btn(L('My orders', 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು'), { href: ctx.href('customer/orders'), icon: 'receipt-text' }) }) + C.asWho(C.ME));
      const r = P.rider(o.rider);
      const first = r ? r.name.split(' ')[0] : '';
      let mapOpt = {}, info = '';
      if (s === 'normal') {
        mapOpt = { rider: [200, 96], riderLabel: `${first} · 1.2 km` };
        info = `<div class="card co-card"${P.tcAttr(['TC-062', 'TC-065'])}><div class="row between"><b>${L('Live', 'ಲೈವ್')}</b><span class="tag ok">${ic('refresh-cw')}${L('Updated 8 s ago', '8 ಸೆಕೆಂಡ್ ಹಿಂದೆ ಅಪ್‌ಡೇಟ್')}</span></div><p class="small muted mt-1">${L('The rider’s position refreshes about every 15 seconds, even when the rider’s phone screen is locked.', 'ರೈಡರ್ ಸ್ಥಳ ಸುಮಾರು ಪ್ರತಿ 15 ಸೆಕೆಂಡ್‌ಗೆ ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತದೆ, ರೈಡರ್ ಫೋನ್ ಸ್ಕ್ರೀನ್ ಲಾಕ್ ಆಗಿದ್ದರೂ ಸಹ.')}</p></div>`;
      } else if (s === 'before') info = P.banner('info', `<b>${L('No rider location yet', 'ಇನ್ನೂ ರೈಡರ್ ಸ್ಥಳ ಇಲ್ಲ')}</b><br>${L('Your order is Accepted. The rider shows on the map after pickup.', 'ನಿಮ್ಮ ಆರ್ಡರ್ ಒಪ್ಪಿಕೊಳ್ಳಲಾಗಿದೆ. ಪಿಕ್ ಅಪ್ ನಂತರ ರೈಡರ್ ನಕ್ಷೆಯಲ್ಲಿ ಕಾಣಿಸುತ್ತಾರೆ.')}`, { tc: 'TC-063', icon: 'clock' });
      else if (s === 'no-location') info = P.banner('warn', `<b>${L('Location not available', 'ಸ್ಥಳ ಲಭ್ಯವಿಲ್ಲ')}</b><br>${L('The rider’s phone is not sharing location. Their app has asked them to allow it. You can call the rider.', 'ರೈಡರ್ ಫೋನ್ ಸ್ಥಳ ಹಂಚುತ್ತಿಲ್ಲ. ಅನುಮತಿ ನೀಡಲು ಅವರ ಆ್ಯಪ್ ಕೇಳಿದೆ. ನೀವು ರೈಡರ್‌ಗೆ ಕರೆ ಮಾಡಬಹುದು.')}`, { tc: 'TC-064', icon: 'map-pin-off' });
      else if (s === 'stale') { mapOpt = { rider: [150, 121], stale: true, riderLabel: L('4 min ago', '4 ನಿಮಿಷ ಹಿಂದೆ') }; info = P.banner('warn', `<b>${L('Last seen 4 min ago', '4 ನಿಮಿಷ ಹಿಂದೆ ಕೊನೆಯದಾಗಿ ಕಂಡಿದೆ')}</b><br>${L('No signal near the Silk Board underpass. The map shows the last known position.', 'ಸಿಲ್ಕ್ ಬೋರ್ಡ್ ಅಂಡರ್‌ಪಾಸ್ ಬಳಿ ಸಿಗ್ನಲ್ ಇಲ್ಲ. ನಕ್ಷೆ ಕೊನೆಯ ಸ್ಥಳ ತೋರಿಸುತ್ತಿದೆ.')}`, { tc: 'TC-068', icon: 'signal-low' }); }
      else if (s === 'delivered') info = P.banner('ok', `<b>${L(`Delivered at ${C.T(o, C.OFF.delivered)}`, `${C.T(o, C.OFF.delivered)} ಕ್ಕೆ ತಲುಪಿದೆ`)}</b><br>${L('Live tracking has stopped. The rider’s location is no longer shown or kept.', 'ಲೈವ್ ಟ್ರ್ಯಾಕಿಂಗ್ ನಿಂತಿದೆ. ರೈಡರ್ ಸ್ಥಳವನ್ನು ಇನ್ನು ತೋರಿಸುವುದಿಲ್ಲ ಅಥವಾ ಉಳಿಸುವುದಿಲ್ಲ.')}`, { tc: 'TC-066', icon: 'check-check' });
      const map = C.mapCard(o, { map: mapOpt, legend: `<span>${ic('chef-hat', 'co-mute-ic')}${esc(C.kName(o))}</span><span>${ic('house', 'co-mute-ic')}${L('You', 'ನೀವು')}</span>${mapOpt.rider ? `<span>${ic('bike', 'co-mute-ic')}${esc(r ? r.name : '')}</span>` : ''}` });
      const eta = s === 'delivered' ? '' : `<div class="card co-card row between"><span class="muted">${L('Arriving by', 'ತಲುಪುವ ಸಮಯ')}</span><b class="title">${esc(C.T(o, C.EXP))}</b></div>`;
      const right = info + eta + (r && s !== 'before' ? C.riderCard(o.rider) : '') + C.addrCard(P.address(o.address)) + P.btn(L('Back to order', 'ಆರ್ಡರ್‌ಗೆ ಹಿಂತಿರುಗಿ'), { kind: 'secondary', href: back, icon: 'receipt-text', block: true });
      return wrap(C.cols(map, right));
    },
  });
})();

/* ---------- Rating (F-C08) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co;
  const starField = (name, label, value, error, tc) => `<div class="field${error ? ' invalid' : ''}" data-stars${P.tcAttr(tc)}><span class="flabel" style="font-size:14.5px;font-weight:680">${esc(label)} <span class="req" aria-hidden="true">*</span></span><div class="stars" role="radiogroup" aria-label="${esc(label)}">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" class="${value >= n ? 'on' : ''}" role="radio" aria-checked="${value === n}" aria-label="${n}">${ic('star')}</button>`).join('')}</div><input class="sr-only" type="number" id="f-${name}" name="${name}" min="1" max="5" required value="${value > 0 && value <= 5 ? value : ''}" data-msgs="${esc(JSON.stringify({ required: ['Choose 1 to 5 stars', '1 ರಿಂದ 5 ನಕ್ಷತ್ರ ಆಯ್ಕೆಮಾಡಿ'], min: ['Stars must be 1 to 5', 'ನಕ್ಷತ್ರ 1 ರಿಂದ 5 ಇರಬೇಕು'], max: ['Stars must be 1 to 5', 'ನಕ್ಷತ್ರ 1 ರಿಂದ 5 ಇರಬೇಕು'] }))}"><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(error || '')}</span></span></div>`;
  P.screen({
    id: 'customer/rate', app: 'customer', order: 43, flow: 'F-C08', features: ['F-C08', 'F-X04', 'F-X07'], title: ['Rate your order', 'ನಿಮ್ಮ ಆರ್ಡರ್ ರೇಟ್ ಮಾಡಿ'], tab: 'orders', roles: ['Customer (own delivered orders)'], next: ['customer/order'],
    states: [
      { id: 'normal', label: 'Rate a delivered order', kind: 'normal', tcs: [] },
      { id: 'filled', label: '4 stars and a note', kind: 'data', tcs: [] },
      { id: 'invalid', label: 'Stars and note errors', kind: 'validation', tcs: ['TC-071', 'TC-442', 'TC-443', 'TC-073', 'TC-445', 'TC-074', 'TC-446'] },
      { id: 'done', label: 'Rating saved', kind: 'success', tcs: ['TC-069', 'TC-440', 'TC-450', 'TC-075', 'TC-451', 'TC-453', 'TC-455'] },
      { id: 'not-delivered', label: 'Not delivered yet', kind: 'edge', tcs: ['TC-070', 'TC-441', 'TC-448'] },
      { id: 'already', label: 'Already rated', kind: 'edge', tcs: ['TC-072', 'TC-444', 'TC-454'] },
      { id: 'late', label: 'Rated 8 days later', kind: 'edge', tcs: ['TC-452'] },
      { id: 'other', label: "Another customer's order", kind: 'denied', tcs: ['TC-447', 'TC-683', 'TC-449'] },
      { id: 'saving', label: 'Sending', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not send', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const o = C.pickOrder(ctx.q.no && P.order(ctx.q.no)?.status === 'delivered' ? ctx.q.no : 1001);
      const r = P.rider(o.rider);
      const back = ctx.href('customer/order', { no: o.no });
      const wrap = (body) => C.page(ctx, { title: L('Rate your order', 'ನಿಮ್ಮ ಆರ್ಡರ್ ರೇಟ್ ಮಾಡಿ'), sub: L(`Order #${o.no}`, `ಆರ್ಡರ್ #${o.no}`), back, tab: 'orders', body: `<div class="stack" style="--g:14px;max-width:640px;width:100%;margin:0 auto">${body}</div>` });
      const form = (v = {}, err = {}, top = '') => `<form data-validate="manual" data-rate-form class="stack ${top ? 'tried' : ''}" style="--g:16px">${top ? P.errSummary().replace('err-summary"', 'err-summary show"') : P.errSummary()}
        ${C.mini(o)}
        ${starField('food', L(`Food from ${C.kName(o)}`, `${C.kName(o)} ಊಟ`), v.food || 0, err.food, err.foodTc)}
        ${starField('delivery', L(`Delivery by ${r.name}`, `${r.name} ಅವರ ಡೆಲಿವರಿ`), v.delivery || 0, err.delivery)}
        ${P.field({ name: 'note', label: L('Write a note', 'ಟಿಪ್ಪಣಿ ಬರೆಯಿರಿ'), type: 'textarea', rows: 3, maxlength: 500, value: v.note || '', error: err.note, tc: err.noteTc, hint: L('Up to 500 characters', '500 ಅಕ್ಷರಗಳವರೆಗೆ'), msgs: { maxlength: ['Note too long: at most 500 characters', 'ಟಿಪ್ಪಣಿ ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 500 ಅಕ್ಷರಗಳು'] } })}
        ${C.voiceBox(v.voice || 'idle', { label: L('Or record a voice note', 'ಅಥವಾ ಧ್ವನಿ ಸಂದೇಶ ರೆಕಾರ್ಡ್ ಮಾಡಿ'), hint: L('Up to 30 seconds, Kannada or any language', '30 ಸೆಕೆಂಡ್‌ವರೆಗೆ, ಕನ್ನಡ ಅಥವಾ ಯಾವುದೇ ಭಾಷೆ'), error: err.voice, tc: err.voiceTc, len: v.len })}
        ${P.btn(L('Send rating', 'ರೇಟಿಂಗ್ ಕಳುಹಿಸಿ'), { type: 'submit', block: true, lg: true, icon: 'send' })}</form>`;
      if (s === 'saving') return wrap(C.mini(o) + P.btn(L('Sending…', 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…'), { block: true, lg: true, disabled: true, icon: 'loader-circle' }));
      if (s === 'error') return wrap(P.banner('err', `<b>${L('Rating not sent', 'ರೇಟಿಂಗ್ ಕಳುಹಿಸಲಾಗಲಿಲ್ಲ')}</b><br>${L('No internet. Your stars and note are kept; try again.', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ನಿಮ್ಮ ನಕ್ಷತ್ರ ಮತ್ತು ಟಿಪ್ಪಣಿ ಉಳಿದಿವೆ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.')}`) + form({ food: 4, delivery: 5, note: 'Fish was fresh, well packed' }));
      if (s === 'filled') return wrap(form({ food: 4, delivery: 5, note: 'Fish was fresh, well packed' }));
      if (s === 'invalid') {
        const long = 'x'.repeat(501);
        return wrap(form({ food: 0, delivery: 4, note: long, voice: 'recorded', len: '0:35' }, { food: L('Stars must be 1 to 5', 'ನಕ್ಷತ್ರ 1 ರಿಂದ 5 ಇರಬೇಕು'), foodTc: 'TC-071', note: L('Note too long: at most 500 characters (501 typed)', 'ಟಿಪ್ಪಣಿ ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 500 ಅಕ್ಷರಗಳು (501 ಟೈಪ್ ಮಾಡಲಾಗಿದೆ)'), noteTc: ['TC-073', 'TC-445'], voice: L('Voice note too long: at most 30 seconds (35 s)', 'ಧ್ವನಿ ಸಂದೇಶ ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 30 ಸೆಕೆಂಡ್ (35 ಸೆ)'), voiceTc: 'TC-446' }, true)
          + C.proofs(L('Every rating refused, and why', 'ತಿರಸ್ಕರಿಸಿದ ರೇಟಿಂಗ್‌ಗಳು ಮತ್ತು ಕಾರಣ'), [
            C.proof('TC-442', L('Order 1005 (CUS-005): food 0 stars, delivery 4', 'ಆರ್ಡರ್ 1005 (CUS-005): ಊಟ 0 ನಕ್ಷತ್ರ, ಡೆಲಿವರಿ 4'), L('Refused: stars out of range', 'ತಿರಸ್ಕೃತ: ನಕ್ಷತ್ರ ವ್ಯಾಪ್ತಿಯ ಹೊರಗೆ'), 'bad'),
            C.proof('TC-443', L('Order 1005 (CUS-005): food 6 stars, delivery 4', 'ಆರ್ಡರ್ 1005 (CUS-005): ಊಟ 6 ನಕ್ಷತ್ರ, ಡೆಲಿವರಿ 4'), L('Refused: stars out of range', 'ತಿರಸ್ಕೃತ: ನಕ್ಷತ್ರ ವ್ಯಾಪ್ತಿಯ ಹೊರಗೆ'), 'bad'),
            C.proof('TC-445', L('Order 1008 (CUS-008): text note of 501 characters', 'ಆರ್ಡರ್ 1008 (CUS-008): 501 ಅಕ್ಷರಗಳ ಟಿಪ್ಪಣಿ'), L('Refused: note too long', 'ತಿರಸ್ಕೃತ: ಟಿಪ್ಪಣಿ ತುಂಬಾ ಉದ್ದ'), 'bad'),
            C.proof('TC-446', L('Order 1010 (CUS-010): voice note of 35 s', 'ಆರ್ಡರ್ 1010 (CUS-010): 35 ಸೆಕೆಂಡ್ ಧ್ವನಿ ಸಂದೇಶ'), L('Refused: voice note too long', 'ತಿರಸ್ಕೃತ: ಧ್ವನಿ ಸಂದೇಶ ತುಂಬಾ ಉದ್ದ'), 'bad'),
            C.proof('TC-074', L('Keep recording past 30 seconds in the app', 'ಆ್ಯಪ್‌ನಲ್ಲಿ 30 ಸೆಕೆಂಡ್ ಮೀರಿ ರೆಕಾರ್ಡ್ ಮಾಡುವುದು'), L('Recording stops at 30 seconds', 'ರೆಕಾರ್ಡಿಂಗ್ 30 ಸೆಕೆಂಡ್‌ನಲ್ಲಿ ನಿಲ್ಲುತ್ತದೆ'), 'info'),
          ]));
      }
      const liveRate = !!ctx.q.fs, fs = +ctx.q.fs || 4, dsr = +ctx.q.ds || 5;
      if (s === 'done' && liveRate) return wrap(P.ui.success({ title: L('Thank you! Rating saved', 'ಧನ್ಯವಾದ! ರೇಟಿಂಗ್ ಉಳಿಸಲಾಗಿದೆ'), body: `${C.starsRow(fs)}<br>${esc(L(`Food ${fs} stars, delivery ${dsr} stars. ${C.kName(o)} and our team can see it.`, `ಊಟ ${fs} ನಕ್ಷತ್ರ, ಡೆಲಿವರಿ ${dsr} ನಕ್ಷತ್ರ. ${C.kName(o)} ಮತ್ತು ನಮ್ಮ ತಂಡ ಇದನ್ನು ನೋಡಬಹುದು.`))}${ctx.q.rn ? `<br><i>“${esc(ctx.q.rn)}”</i>` : ''}`, action: P.btn(L('Back to order', 'ಆರ್ಡರ್‌ಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' }) }));
      if (s === 'done') return wrap(P.ui.success({ title: L('Thank you! Rating saved', 'ಧನ್ಯವಾದ! ರೇಟಿಂಗ್ ಉಳಿಸಲಾಗಿದೆ'), body: `${C.starsRow(4)}<br>${L(`Food 4 stars, delivery 5 stars. ${C.kName(o)} and our team can see it.`, `ಊಟ 4 ನಕ್ಷತ್ರ, ಡೆಲಿವರಿ 5 ನಕ್ಷತ್ರ. ${C.kName(o)} ಮತ್ತು ನಮ್ಮ ತಂಡ ಇದನ್ನು ನೋಡಬಹುದು.`)}`, tc: ['TC-069', 'TC-440'], action: P.btn(L('Back to order', 'ಆರ್ಡರ್‌ಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' }) })
        + C.proofs(L('Also accepted', 'ಇವೂ ಸ್ವೀಕೃತ'), [
          C.proof('TC-450', L('Order 1013 (CUS-013): 4 and 4 stars, no note', 'ಆರ್ಡರ್ 1013 (CUS-013): 4 ಮತ್ತು 4 ನಕ್ಷತ್ರ, ಟಿಪ್ಪಣಿ ಇಲ್ಲ'), L('Accepted: stars alone are enough', 'ಸ್ವೀಕೃತ: ನಕ್ಷತ್ರ ಮಾತ್ರ ಸಾಕು')),
          C.proof(['TC-451', 'TC-075'], L('Order 1014 (CUS-014): 5 and 5 stars, Kannada voice note of 28 s only, rated the next day', 'ಆರ್ಡರ್ 1014 (CUS-014): 5 ಮತ್ತು 5 ನಕ್ಷತ್ರ, 28 ಸೆಕೆಂಡ್ ಕನ್ನಡ ಧ್ವನಿ ಸಂದೇಶ ಮಾತ್ರ, ಮರುದಿನ'), L('Accepted; the operator can play the note', 'ಸ್ವೀಕೃತ; ಆಪರೇಟರ್ ಸಂದೇಶ ಕೇಳಬಹುದು')),
          C.proof('TC-453', L('Order 1054 (CUS-035), placed again after a failed payment: food 5, delivery 3, voice note 20 s', 'ಪಾವತಿ ವಿಫಲವಾಗಿ ಮತ್ತೆ ಮಾಡಿದ ಆರ್ಡರ್ 1054 (CUS-035): ಊಟ 5, ಡೆಲಿವರಿ 3, 20 ಸೆ ಧ್ವನಿ'), L('Accepted; the delivery rating goes to the rider who delivered (RDR-011)', 'ಸ್ವೀಕೃತ; ಡೆಲಿವರಿ ರೇಟಿಂಗ್ ತಲುಪಿಸಿದ ರೈಡರ್‌ಗೆ (RDR-011)')),
          C.proof('TC-455', L('Order 1011 (CUS-011): text note of exactly 500 characters', 'ಆರ್ಡರ್ 1011 (CUS-011): ನಿಖರವಾಗಿ 500 ಅಕ್ಷರಗಳ ಟಿಪ್ಪಣಿ'), L('Accepted', 'ಸ್ವೀಕೃತ')),
        ]));
      if (s === 'not-delivered') { const p = P.order(1015); return wrap(C.mini(p) + P.banner('warn', `<b>${L('Rating opens after delivery', 'ತಲುಪಿದ ನಂತರ ರೇಟಿಂಗ್ ತೆರೆಯುತ್ತದೆ')}</b><br>${L('Order #1015 is still Placed, so it cannot be rated yet.', 'ಆರ್ಡರ್ #1015 ಇನ್ನೂ ಆರ್ಡರ್ ಹಂತದಲ್ಲಿದೆ, ಆದ್ದರಿಂದ ಈಗ ರೇಟ್ ಮಾಡಲಾಗದು.')}`, { tc: ['TC-070', 'TC-441'], icon: 'hourglass' })
        + C.proofs(L('Also refused', 'ಇವೂ ತಿರಸ್ಕೃತ'), [C.proof('TC-441', L('CUS-015 rates order 1015 (placed): 4 and 4 stars', 'CUS-015 ಆರ್ಡರ್ 1015 (ಆರ್ಡರ್ ಹಂತ) ರೇಟ್: 4 ಮತ್ತು 4'), L('Refused: order not delivered', 'ತಿರಸ್ಕೃತ: ಆರ್ಡರ್ ತಲುಪಿಲ್ಲ'), 'bad'), C.proof('TC-448', L('CUS-013 rates order 1033 (cancelled)', 'CUS-013 ಆರ್ಡರ್ 1033 (ರದ್ದಾಗಿದೆ) ರೇಟ್'), L('Refused: only delivered orders can be rated', 'ತಿರಸ್ಕೃತ: ತಲುಪಿದ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾತ್ರ ರೇಟ್ ಮಾಡಬಹುದು'), 'bad')])); }
      if (s === 'already') return wrap(C.mini(o) + `<div class="card co-card"><b>${L('You rated this order on 11 Dec', 'ನೀವು ಈ ಆರ್ಡರ್ ಅನ್ನು 11 ಡಿಸೆಂಬರ್ ರಂದು ರೇಟ್ ಮಾಡಿದ್ದೀರಿ')}</b><div class="row wrap mt-2" style="--g:16px"><span>${L('Food', 'ಊಟ')} ${C.starsRow(4)}</span><span>${L('Delivery', 'ಡೆಲಿವರಿ')} ${C.starsRow(4)}</span></div></div>`
        + P.banner('err', `<b>${L('Already rated', 'ಈಗಾಗಲೇ ರೇಟ್ ಮಾಡಲಾಗಿದೆ')}</b><br>${L('A second rating (1 and 1 stars, “Changed my mind”) was refused. One rating per order.', 'ಎರಡನೇ ರೇಟಿಂಗ್ (1 ಮತ್ತು 1 ನಕ್ಷತ್ರ, “ಮನಸ್ಸು ಬದಲಾಯಿತು”) ತಿರಸ್ಕೃತ. ಒಂದು ಆರ್ಡರ್‌ಗೆ ಒಂದೇ ರೇಟಿಂಗ್.')}`, { tc: ['TC-072', 'TC-444'], icon: 'ban' })
        + C.proof('TC-454', L('Order 1002 (CUS-002): changed to food 3, delivery 5 within 24 hours, “curry was salty”', 'ಆರ್ಡರ್ 1002 (CUS-002): 24 ಗಂಟೆಯೊಳಗೆ ಊಟ 3, ಡೆಲಿವರಿ 5 ಗೆ ಬದಲಾವಣೆ'), L('Proposed: updated, and the latest rating counts', 'ಪ್ರಸ್ತಾವಿತ: ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತದೆ, ಇತ್ತೀಚಿನ ರೇಟಿಂಗ್ ಎಣಿಕೆ') + C.tbc(), 'info'));
      if (s === 'late') { const p = P.order(1009); return wrap(C.mini(p) + P.banner('info', `<b>${L('Rated 8 days after delivery', 'ತಲುಪಿದ 8 ದಿನಗಳ ನಂತರ ರೇಟಿಂಗ್')}</b><br>${L('Order 1009 was delivered on 13 Dec; rating sent on 21 Dec. Accepted or refused by the rating window. Proposed: ratings stay open for 7 days', 'ಆರ್ಡರ್ 1009 13 ಡಿಸೆಂಬರ್ ರಂದು ತಲುಪಿತು; 21 ಡಿಸೆಂಬರ್ ರಂದು ರೇಟಿಂಗ್. ರೇಟಿಂಗ್ ಅವಧಿಯ ಪ್ರಕಾರ ಸ್ವೀಕೃತ ಅಥವಾ ತಿರಸ್ಕೃತ. ಪ್ರಸ್ತಾವಿತ: 7 ದಿನ ತೆರೆದಿರುತ್ತದೆ')}${C.tbc()}.`, { tc: 'TC-452', icon: 'calendar' }) + P.btn(L('Rating closed', 'ರೇಟಿಂಗ್ ಮುಚ್ಚಿದೆ'), { block: true, lg: true, disabled: true, icon: 'lock' })); }
      if (s === 'other') return wrap(P.ui.denied({ title: L('You can rate only your own orders', 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾತ್ರ ರೇಟ್ ಮಾಡಬಹುದು'), body: L('Order #1001 belongs to another customer. Nothing was saved.', 'ಆರ್ಡರ್ #1001 ಬೇರೆ ಗ್ರಾಹಕರದು. ಏನೂ ಉಳಿಸಲಾಗಿಲ್ಲ.'), tc: ['TC-447', 'TC-683'] }) + C.asWho(P.customer('CUS-002'))
        + C.proofs(L('Also refused', 'ಇವೂ ತಿರಸ್ಕೃತ'), [C.proof('TC-683', L('CUS-001 rates or complains about order 1002 by changing the link', 'ಲಿಂಕ್ ಬದಲಿಸಿ CUS-001 ಆರ್ಡರ್ 1002 ಗೆ ರೇಟ್ ಅಥವಾ ದೂರು'), L('Refused', 'ತಿರಸ್ಕೃತ'), 'bad'), C.proof('TC-449', L('CUS-018’s new account (after deleting the old one) rates order 1018', 'ಹಳೆಯ ಖಾತೆ ಅಳಿಸಿದ ನಂತರ CUS-018 ಹೊಸ ಖಾತೆಯಿಂದ ಆರ್ಡರ್ 1018 ರೇಟ್'), L('Refused: this order is not on your account', 'ತಿರಸ್ಕೃತ: ಈ ಆರ್ಡರ್ ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಇಲ್ಲ'), 'bad')]));
      return wrap(form());
    },
    mount(root, ctx) {
      const f = root.querySelector('[data-rate-form]'); if (!f) return;
      f.querySelectorAll('[data-stars]').forEach((g) => g.addEventListener('click', (e) => {
        const b = e.target.closest('[data-star]'); if (!b) return;
        const n = Number(b.dataset.star); const inp = g.querySelector('input');
        inp.value = n; g.querySelectorAll('[data-star]').forEach((x) => { x.classList.toggle('on', Number(x.dataset.star) <= n); x.setAttribute('aria-checked', Number(x.dataset.star) === n); });
        g.classList.remove('invalid');
      }));
      C.wireVoice(f);
      P.validate(f, (d) => P.setQ({ state: 'done', no: ctx.q.no || '', fs: d.food, ds: d.delivery, rn: (d.note || '').trim() }));
    },
  });
})();

/* ---------- Help: call kitchen or support, missing or wrong items (F-C09) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co;
  P.screen({
    id: 'customer/help', app: 'customer', order: 44, flow: 'F-C09', features: ['F-C09', 'F-X07'], title: ['Help with an order', 'ಆರ್ಡರ್‌ಗೆ ಸಹಾಯ'], tab: 'orders', roles: ['Customer (own orders only)'], next: ['customer/order'],
    states: [
      { id: 'normal', label: 'Call kitchen or support', kind: 'data', tcs: ['TC-076', 'TC-082'] },
      { id: 'missing', label: 'Report missing or wrong items', kind: 'normal', tcs: [] },
      { id: 'missing-invalid', label: 'Nothing chosen', kind: 'validation', tcs: [] },
      { id: 'reported', label: 'Complaint sent', kind: 'success', tcs: ['TC-079'] },
      { id: 'no-primary', label: 'Kitchen has no contact', kind: 'edge', tcs: ['TC-077'] },
      { id: 'no-support', label: 'Support number not set', kind: 'edge', tcs: ['TC-078'] },
      { id: 'cancelled', label: 'Help on a cancelled order', kind: 'edge', tcs: ['TC-081'] },
      { id: 'other', label: "Another customer's order", kind: 'denied', tcs: ['TC-683'] },
      { id: 'sending', label: 'Sending', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not send', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const o = C.pickOrder(s === 'cancelled' ? 1033 : ctx.q.no || 1010);
      const k = C.kitchenOf(o);
      const back = ctx.href('customer/order', { no: o.no });
      const wrap = (body) => C.page(ctx, { title: L('Help with an order', 'ಆರ್ಡರ್‌ಗೆ ಸಹಾಯ'), sub: L(`Order #${o.no}`, `ಆರ್ಡರ್ #${o.no}`), back, tab: 'orders', body: `<div class="stack" style="--g:14px;max-width:640px;width:100%;margin:0 auto">${body}</div>` });
      if (s === 'other') return wrap(P.ui.denied({ title: L('You can get help only on your own orders', 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳಿಗೆ ಮಾತ್ರ ಸಹಾಯ ಪಡೆಯಬಹುದು'), body: L('Order #1002 is not on your account. No complaint was made.', 'ಆರ್ಡರ್ #1002 ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಇಲ್ಲ. ಯಾವುದೇ ದೂರು ದಾಖಲಾಗಿಲ್ಲ.'), tc: 'TC-683', action: P.btn(L('My orders', 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು'), { href: ctx.href('customer/orders'), icon: 'receipt-text' }) }) + C.asWho(C.ME));
      const support = (tc) => `<div class="card co-krow"${P.tcAttr(tc)}><span class="avatar">${ic('headset')}</span><div class="grow"><b>${L('Honnavar Food support', 'ಹೊನ್ನಾವರ ಫುಡ್ ಸಹಾಯವಾಣಿ')}</b><small>${L('Every day, 8 am to 11 pm', 'ಪ್ರತಿದಿನ, ಬೆಳಿಗ್ಗೆ 8 ರಿಂದ ರಾತ್ರಿ 11')} · ${C.SUPPORT}</small></div>${P.btn(L('Call support', 'ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ'), { kind: 'sea', icon: 'phone', href: 'tel:' + C.SUPPORT, cls: 'co-call' })}</div>`;
      const items = `<div class="card"><div class="list"><a class="co-rl" href="${ctx.href('customer/help', { no: o.no, state: 'missing' })}">${ic('package-x')}<span class="grow">${L('An item is missing', 'ಒಂದು ಪದಾರ್ಥ ಬಂದಿಲ್ಲ')}</span>${ic('chevron-right')}</a><a class="co-rl" href="${ctx.href('customer/help', { no: o.no, state: 'missing', kind: 'wrong' })}">${ic('repeat')}<span class="grow">${L('Wrong item came', 'ತಪ್ಪು ಪದಾರ್ಥ ಬಂದಿದೆ')}</span>${ic('chevron-right')}</a></div></div>`;
      if (s === 'sending') return wrap(C.mini(o) + P.btn(L('Sending…', 'ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…'), { block: true, lg: true, disabled: true, icon: 'loader-circle' }));
      const liveHelp = ctx.q.hi != null && ctx.q.hi !== '';
      if (s === 'reported' && liveHelp) {
        const its = ctx.q.hi.split('.').map((i) => o.items[+i]).filter(Boolean).map((it) => `${it.qty} × ${C.itemName(o, it)}`).join(', ');
        const wrong = ctx.q.hk === 'wrong';
        return wrap(P.ui.success({ title: L('Complaint sent to our team', 'ದೂರು ನಮ್ಮ ತಂಡಕ್ಕೆ ಕಳುಹಿಸಲಾಗಿದೆ'), body: esc(L(`Order #${o.no}: ${its} ${wrong ? 'came wrong' : 'missing'}.${ctx.q.hd ? ` Your note: “${ctx.q.hd}”.` : ''} The operator sees it now and will call you within 30 minutes. Refunds are decided by the operator.`, `ಆರ್ಡರ್ #${o.no}: ${its} ${wrong ? 'ತಪ್ಪಾಗಿ ಬಂದಿದೆ' : 'ಬಂದಿಲ್ಲ'}.${ctx.q.hd ? ` ನಿಮ್ಮ ಟಿಪ್ಪಣಿ: “${ctx.q.hd}”.` : ''} ಆಪರೇಟರ್ ಈಗ ನೋಡುತ್ತಾರೆ ಮತ್ತು 30 ನಿಮಿಷದೊಳಗೆ ಕರೆ ಮಾಡುತ್ತಾರೆ. ಮರುಪಾವತಿಯನ್ನು ಆಪರೇಟರ್ ನಿರ್ಧರಿಸುತ್ತಾರೆ.`)), action: P.btn(L('Back to order', 'ಆರ್ಡರ್‌ಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' }) }));
      }
      if (s === 'reported') return wrap(P.ui.success({ title: L('Complaint sent to our team', 'ದೂರು ನಮ್ಮ ತಂಡಕ್ಕೆ ಕಳುಹಿಸಲಾಗಿದೆ'), body: L(`Order #${o.no}: 1 × Prawns Ghee Roast missing. The operator sees it now and will call you within 30 minutes. Refunds are decided by the operator.`, `ಆರ್ಡರ್ #${o.no}: 1 × ಪ್ರಾನ್ಸ್ ಘೀ ರೋಸ್ಟ್ ಬಂದಿಲ್ಲ. ಆಪರೇಟರ್ ಈಗ ನೋಡುತ್ತಾರೆ ಮತ್ತು 30 ನಿಮಿಷದೊಳಗೆ ಕರೆ ಮಾಡುತ್ತಾರೆ. ಮರುಪಾವತಿಯನ್ನು ಆಪರೇಟರ್ ನಿರ್ಧರಿಸುತ್ತಾರೆ.`), tc: 'TC-079', action: P.btn(L('Back to order', 'ಆರ್ಡರ್‌ಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' }) }));
      if (s === 'missing' || s === 'missing-invalid' || s === 'error') {
        const bad = s === 'missing-invalid';
        const list = o.items.map((it, i) => `<label class="check"><input type="checkbox" name="item" value="${i}"${s === 'error' && i === 0 ? ' checked' : ''}${i === 0 ? ` id="f-item"` : ''}><span>${P.vmark(it.veg)} ${it.qty} × ${esc(C.itemName(o, it))}</span></label>`).join('');
        const formHtml = `<form data-validate="manual" data-help-form class="stack ${bad ? 'tried' : ''}" style="--g:14px">${bad ? P.errSummary().replace('err-summary"', 'err-summary show"') : P.errSummary()}${C.mini(o)}
          <div class="field"><span class="flabel" style="font-size:14.5px;font-weight:680">${L('What went wrong?', 'ಏನು ತಪ್ಪಾಯಿತು?')} <span class="req">*</span></span><div class="co-seg"><label><input class="sr-only" type="radio" name="kind" value="missing"${ctx.q.kind === 'wrong' ? '' : ' checked'}>${ic('package-x')}${L('Missing', 'ಬಂದಿಲ್ಲ')}</label><label><input class="sr-only" type="radio" name="kind" value="wrong"${ctx.q.kind === 'wrong' ? ' checked' : ''}>${ic('repeat')}${L('Wrong item', 'ತಪ್ಪು ಪದಾರ್ಥ')}</label></div></div>
          <div class="field${bad ? ' invalid' : ''}"><span class="flabel" style="font-size:14.5px;font-weight:680">${L('Which items?', 'ಯಾವ ಪದಾರ್ಥಗಳು?')} <span class="req">*</span></span><div class="card flat" style="padding:4px 12px">${list}</div><span class="err-msg" role="alert">${ic('circle-alert')}<span>${bad ? L('Choose the items that were missing or wrong', 'ಬಾರದ ಅಥವಾ ತಪ್ಪಾದ ಪದಾರ್ಥಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ') : ''}</span></span></div>
          ${P.field({ name: 'detail', label: L('Anything else?', 'ಬೇರೆ ಏನಾದರೂ?'), type: 'textarea', rows: 2, maxlength: 300, hint: L('Up to 300 characters', '300 ಅಕ್ಷರಗಳವರೆಗೆ') })}
          ${P.btn(L('Send to our team', 'ನಮ್ಮ ತಂಡಕ್ಕೆ ಕಳುಹಿಸಿ'), { type: 'submit', block: true, lg: true, icon: 'send' })}</form>`;
        return wrap((s === 'error' ? P.banner('err', `<b>${L('Not sent', 'ಕಳುಹಿಸಲಾಗಲಿಲ್ಲ')}</b><br>${L('No internet. Your choices are kept; try again, or call support.', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ನಿಮ್ಮ ಆಯ್ಕೆಗಳು ಉಳಿದಿವೆ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.')}`) : '') + formHtml);
      }
      if (s === 'cancelled') return wrap(C.mini(o) + P.banner('info', L('This order was cancelled. You can still call support about it, for example about a refund.', 'ಈ ಆರ್ಡರ್ ರದ್ದಾಗಿದೆ. ಇದರ ಬಗ್ಗೆ, ಉದಾಹರಣೆಗೆ ಮರುಪಾವತಿಗಾಗಿ, ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಬಹುದು.')) + support('TC-081'));
      let kitchen;
      if (s === 'no-primary') kitchen = `<div class="card co-card"${P.tcAttr('TC-077')}><div class="row">${ic('phone-off')}<b>${L(`${P.nm(k.name)} has no contact number set`, `${P.nm(k.name)} ಸಂಪರ್ಕ ಸಂಖ್ಯೆ ಇಲ್ಲ`)}</b></div><p class="small muted mt-1">${L('Call our support team instead; they will reach the kitchen.', 'ಬದಲಿಗೆ ನಮ್ಮ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ; ಅವರು ಅಡುಗೆಮನೆಯನ್ನು ಸಂಪರ್ಕಿಸುತ್ತಾರೆ.')}</p><div class="mt-3">${P.btn(L('Call support', 'ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ'), { kind: 'sea', icon: 'phone', href: 'tel:' + C.SUPPORT, block: true })}</div></div>`;
      else kitchen = C.kitchenRow(o, { tc: s === 'normal' ? 'TC-076' : null, after: `<p class="cap muted" style="flex:1 0 100%"${P.tcAttr(s === 'normal' ? ['TC-076', 'TC-082'] : null)}>${L(`Opens your phone dialler with the primary number ${C.kPhone(k)}. If the kitchen has two numbers, the primary one is dialled.`, `ಮುಖ್ಯ ಸಂಖ್ಯೆ ${C.kPhone(k)} ನೊಂದಿಗೆ ಫೋನ್ ಡಯಲರ್ ತೆರೆಯುತ್ತದೆ. ಅಡುಗೆಮನೆಗೆ ಎರಡು ಸಂಖ್ಯೆಗಳಿದ್ದರೆ ಮುಖ್ಯ ಸಂಖ್ಯೆಗೆ ಕರೆ ಹೋಗುತ್ತದೆ.`)}</p>` });
      const sup = s === 'no-support' ? `<p class="small muted"${P.tcAttr('TC-078')}>${ic('info', 'i-14')} ${L('Support calls are not available right now, so the Call support button is hidden. Call the kitchen instead.', 'ಈಗ ಸಹಾಯವಾಣಿ ಕರೆ ಲಭ್ಯವಿಲ್ಲ, ಆದ್ದರಿಂದ ಸಹಾಯವಾಣಿ ಬಟನ್ ಮರೆಮಾಡಲಾಗಿದೆ. ಬದಲಿಗೆ ಅಡುಗೆಮನೆಗೆ ಕರೆ ಮಾಡಿ.')}</p>` : support();
      return wrap(C.mini(o) + `<h2 class="section-title">${L('Talk to someone', 'ಯಾರೊಂದಿಗಾದರೂ ಮಾತನಾಡಿ')}</h2>` + kitchen + sup + `<h2 class="section-title">${L('Problem with the items', 'ಪದಾರ್ಥಗಳಲ್ಲಿ ಸಮಸ್ಯೆ')}</h2>` + items);
    },
    mount(root) {
      const f = root.querySelector('[data-help-form]'); if (!f) return;
            const set = () => { const msg = f.querySelector('input[name=item]:checked') ? '' : L('Choose the items that were missing or wrong', 'ಬಾರದ ಅಥವಾ ತಪ್ಪಾದ ಪದಾರ್ಥಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ'); f.querySelectorAll('input[name=item]').forEach((x) => x.setCustomValidity(msg)); };
      f.addEventListener('change', set); set();
      P.validate(f, () => P.setQ({ state: 'reported', hk: f.querySelector('input[name=kind]:checked')?.value || 'missing', hi: [...f.querySelectorAll('input[name=item]:checked')].map((x) => x.value).join('.'), hd: (f.querySelector('[name=detail]')?.value || '').trim() }));
    },
  });
})();

/* ---------- Cancel before acceptance; refunds (F-C10) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co;
  const cancelLive = (o) => {
    o.status = 'cancelled'; o.reason = '';
    try {
      const a = JSON.parse(localStorage.getItem('hp.cust.orders') || '[]');
      if (Array.isArray(a)) { a.forEach((x) => { if (x && x.no === o.no) { x.status = 'cancelled'; x.reason = ''; } }); localStorage.setItem('hp.cust.orders', JSON.stringify(a)); }
    } catch (e) { /* storage blocked: cancelled for this visit only */ }
  };
  P.screen({
    id: 'customer/cancel', app: 'customer', order: 45, flow: 'F-C10', features: ['F-C10', 'F-X07'], title: ['Cancel order', 'ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ'], tab: 'orders', roles: ['Customer (own orders only)'], next: ['customer/order'],
    states: [
      { id: 'normal', label: 'Confirm cancel', kind: 'normal', tcs: [] },
      { id: 'done', label: 'Cancelled, refund recorded', kind: 'success', tcs: ['TC-083', 'TC-089', 'TC-086'] },
      { id: 'accepted', label: 'After the kitchen accepted: reason needed', kind: 'edge', tcs: ['TC-084'] },
      { id: 'no-reason', label: 'No reason chosen', kind: 'validation', tcs: [] },
      { id: 'picked', label: 'After pickup: rider on the way', kind: 'edge', tcs: [] },
      { id: 'late-done', label: 'Cancelled after acceptance', kind: 'success', tcs: [] },
      { id: 'race', label: 'Cancel and accept together', kind: 'edge', tcs: ['TC-088'] },
      { id: 'already', label: 'Already cancelled (old screen)', kind: 'edge', tcs: ['TC-460'] },
      { id: 'other', label: "Another customer's order", kind: 'denied', tcs: ['TC-087'] },
      { id: 'cancelling', label: 'Cancelling', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not cancel', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      let s = ctx.state;
      const ACTIVE = ['placed', 'accepted', 'preparing', 'ready', 'picked_up'];
      // An order placed in this browser: cancelling it really cancels it (kept with the other live orders).
      const qo = ctx.q.no ? P.order(ctx.q.no) : null, live = !!(qo && qo.live), doneish = s === 'done' || s === 'late-done';
      if (live && doneish && ACTIVE.includes(qo.status)) cancelLive(qo);
      if (live && !doneish && qo.status === 'cancelled') s = 'already';
      const fixed = { accepted: 1019, 'no-reason': 1019, picked: 1027, 'late-done': 1019, race: 1018, already: 1033 }[s];
      const o = live ? qo : C.pickOrder(fixed || (qo && ACTIVE.includes(qo.status) ? qo.no : 1015));
      const late = o.status !== 'placed';
      const back = ctx.href('customer/order', { no: o.no });
      const wrap = (body) => C.page(ctx, { title: L('Cancel order', 'ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ'), sub: L(`Order #${o.no}`, `ಆರ್ಡರ್ #${o.no}`), back, tab: 'orders', body: `<div class="stack" style="--g:14px;max-width:640px;width:100%;margin:0 auto">${body}</div>` });
      const upi = o.payment === 'upi';
      const refundTxt = upi ? L(`You paid ${P.money(o.total)} by UPI. A refund is recorded as soon as you cancel.`, `ನೀವು UPI ಮೂಲಕ ${P.money(o.total)} ಪಾವತಿಸಿದ್ದೀರಿ. ರದ್ದುಮಾಡಿದ ತಕ್ಷಣ ಮರುಪಾವತಿ ದಾಖಲಾಗುತ್ತದೆ.`) : L('Cash on delivery: nothing to refund.', 'ತಲುಪಿದಾಗ ನಗದು: ಮರುಪಾವತಿ ಇಲ್ಲ.');
      const callSup = P.btn(L('Call support to cancel', 'ರದ್ದುಮಾಡಲು ಸಹಾಯವಾಣಿಗೆ ಕರೆ'), { kind: 'sea', icon: 'phone', href: 'tel:' + C.SUPPORT, block: true });
      if (s === 'other') return wrap(P.ui.denied({ title: L('You can cancel only your own orders', 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾತ್ರ ರದ್ದುಮಾಡಬಹುದು'), body: L('A cancel for order #1016 (another customer’s) was refused. Nothing changed.', 'ಆರ್ಡರ್ #1016 (ಬೇರೆ ಗ್ರಾಹಕರದು) ರದ್ದತಿ ತಿರಸ್ಕೃತ. ಏನೂ ಬದಲಾಗಿಲ್ಲ.'), tc: 'TC-087', action: P.btn(L('My orders', 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು'), { href: ctx.href('customer/orders'), icon: 'receipt-text' }) }) + C.asWho(C.ME));
      if (s === 'done' && !ctx.q.late) return wrap(P.ui.success({ title: L(`Order #${o.no} cancelled`, `ಆರ್ಡರ್ #${o.no} ರದ್ದಾಗಿದೆ`), body: L(`${C.kName(o)} has been told. You get one message about it.`, `${C.kName(o)} ಗೆ ತಿಳಿಸಲಾಗಿದೆ. ಇದರ ಬಗ್ಗೆ ನಿಮಗೆ ಒಂದು ಸಂದೇಶ ಬರುತ್ತದೆ.`), tc: 'TC-083', action: P.btn(L('Find something else', 'ಬೇರೆ ಏನಾದರೂ ಹುಡುಕಿ'), { href: ctx.href('customer/home'), icon: 'utensils' }) })
        + (upi ? `<div class="card co-card"${P.tcAttr(['TC-083', 'TC-089'])}><h3>${L('Refund', 'ಮರುಪಾವತಿ')}</h3><dl class="kv"><dt>${L('Amount', 'ಮೊತ್ತ')}</dt><dd>${P.money(o.total)}</dd><dt>${L('Status', 'ಸ್ಥಿತಿ')}</dt><dd>${L('Recorded', 'ದಾಖಲಾಗಿದೆ')}</dd><dt>${L('UPI refund reference', 'UPI ಮರುಪಾವತಿ ಉಲ್ಲೇಖ')}</dt><dd class="num">434812345678</dd></dl><p class="cap muted mt-2">${L(`Reference given by ${C.kName(o)} for its UPI refund (demo: no money moves).`, `${C.kName(o)} ನೀಡಿದ UPI ಮರುಪಾವತಿ ಉಲ್ಲೇಖ (ಡೆಮೊ: ಹಣ ವರ್ಗಾವಣೆ ಇಲ್ಲ).`)}</p></div>`
          : `<div class="card co-card"><h3>${L('Payment', 'ಪಾವತಿ')}</h3><dl class="kv"><dt>${L('Method', 'ವಿಧಾನ')}</dt><dd>${L('Cash on delivery', 'ತಲುಪಿದಾಗ ನಗದು')}</dd><dt>${L('Amount', 'ಮೊತ್ತ')}</dt><dd>${P.money(o.total)}</dd><dt>${L('Refund', 'ಮರುಪಾವತಿ')}</dt><dd>${L('Not needed', 'ಅಗತ್ಯವಿಲ್ಲ')}</dd></dl><p class="cap muted mt-2">${L('You chose cash on delivery and nothing was paid, so there is nothing to refund.', 'ನೀವು ತಲುಪಿದಾಗ ನಗದು ಆರಿಸಿದ್ದೀರಿ, ಏನೂ ಪಾವತಿಸಿಲ್ಲ; ಆದ್ದರಿಂದ ಮರುಪಾವತಿ ಇಲ್ಲ.')}</p></div>`)
        + (ctx.q.no ? '' : `<p class="small muted"${P.tcAttr('TC-086')}>${ic('info', 'i-14')} ${L('Cancel was tapped twice: only one cancellation and one message were made.', 'ರದ್ದುಮಾಡಿ ಎರಡು ಬಾರಿ ಒತ್ತಲಾಗಿದೆ: ಒಂದೇ ರದ್ದತಿ ಮತ್ತು ಒಂದೇ ಸಂದೇಶ.')}</p>`));
      const REASONS = [['changed', L('I changed my mind', 'ನನ್ನ ಮನಸ್ಸು ಬದಲಾಯಿತು')], ['mistake', L('Ordered by mistake', 'ತಪ್ಪಾಗಿ ಆರ್ಡರ್ ಮಾಡಿದೆ')], ['slow', L('It is taking too long', 'ತುಂಬಾ ಸಮಯ ಆಗುತ್ತಿದೆ')], ['address', L('Wrong delivery address', 'ತಪ್ಪು ಡೆಲಿವರಿ ವಿಳಾಸ')], ['other', L('Other reason', 'ಬೇರೆ ಕಾರಣ')]];
      const lateRefund = upi ? L(`You paid ${P.money(o.total)} by UPI. The kitchen has started, so our team decides the refund and tells you, usually within a day.`, `ನೀವು UPI ಮೂಲಕ ${P.money(o.total)} ಪಾವತಿಸಿದ್ದೀರಿ. ಅಡುಗೆಮನೆ ಆರಂಭಿಸಿರುವುದರಿಂದ ಮರುಪಾವತಿಯನ್ನು ನಮ್ಮ ತಂಡ ನಿರ್ಧರಿಸಿ ತಿಳಿಸುತ್ತದೆ, ಸಾಮಾನ್ಯವಾಗಿ ಒಂದು ದಿನದೊಳಗೆ.`) : L('Cash on delivery: you pay nothing.', 'ತಲುಪಿದಾಗ ನಗದು: ನೀವು ಏನೂ ಪಾವತಿಸಬೇಕಿಲ್ಲ.');
      if (s === 'late-done' || (s === 'done' && ctx.q.late)) return wrap(P.ui.success({ title: L(`Order #${o.no} cancelled`, `ಆರ್ಡರ್ #${o.no} ರದ್ದಾಗಿದೆ`), body: L(`${C.kName(o)}, the rider and our team have been told. You get one message about it.`, `${C.kName(o)}, ರೈಡರ್ ಮತ್ತು ನಮ್ಮ ತಂಡಕ್ಕೆ ತಿಳಿಸಲಾಗಿದೆ. ಇದರ ಬಗ್ಗೆ ನಿಮಗೆ ಒಂದು ಸಂದೇಶ ಬರುತ್ತದೆ.`), action: P.btn(L('Find something else', 'ಬೇರೆ ಏನಾದರೂ ಹುಡುಕಿ'), { href: ctx.href('customer/home'), icon: 'utensils' }) })
        + P.banner('info', esc(lateRefund), { icon: upi ? 'indian-rupee' : 'banknote' }));
      if (late && s !== 'race' && s !== 'already' && s !== 'other' && s !== 'done') {
        const noReason = s === 'no-reason';
        const pickedTxt = o.status === 'picked_up' ? `<p class="small muted mt-1">${L('The rider is already on the way. The rider is told to take the food back to the kitchen.', 'ರೈಡರ್ ಈಗಾಗಲೇ ದಾರಿಯಲ್ಲಿದ್ದಾರೆ. ಆಹಾರವನ್ನು ಅಡುಗೆಮನೆಗೆ ಹಿಂತಿರುಗಿಸಲು ರೈಡರ್‌ಗೆ ತಿಳಿಸಲಾಗುತ್ತದೆ.')}</p>` : '';
        const err = noReason ? L('Choose a reason', 'ಕಾರಣ ಆರಿಸಿ') : '';
        const opts = REASONS.map(([v, t]) => `<label class="radio-card"><input type="radio" name="reason" value="${v}" required data-msgs="${esc(JSON.stringify({ required: ['Choose a reason', 'ಕಾರಣ ಆರಿಸಿ'] }))}"><span class="radio"></span><span>${esc(t)}</span></label>`).join('');
        const form = `<form class="card co-card stack" style="--g:10px" data-cancel-form data-validate="cancel" novalidate${P.tcAttr(s === 'accepted' ? 'TC-084' : null)}>${P.errSummary()}
          <h3>${L('Cancel this order?', 'ಈ ಆರ್ಡರ್ ರದ್ದುಮಾಡಬೇಕೆ?')}</h3><p class="small muted">${L(`${C.kName(o)} has already accepted and may be cooking. You can still cancel; please tell us why.`, `${C.kName(o)} ಈಗಾಗಲೇ ಒಪ್ಪಿಕೊಂಡಿದೆ, ಅಡುಗೆ ಮಾಡುತ್ತಿರಬಹುದು. ಆದರೂ ರದ್ದುಮಾಡಬಹುದು; ಕಾರಣ ತಿಳಿಸಿ.`)}</p>${pickedTxt}
          <div class="field${noReason ? ' invalid' : ''}"><span class="flabel">${L('Why are you cancelling?', 'ಏಕೆ ರದ್ದುಮಾಡುತ್ತಿದ್ದೀರಿ?')} <span class="req" aria-hidden="true">*</span></span><div class="stack" style="--g:6px" role="radiogroup">${opts}</div><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(err)}</span></span></div>
          ${P.banner('info', esc(lateRefund), { icon: upi ? 'indian-rupee' : 'banknote' })}
          <div class="stack" style="--g:8px">${P.btn(L('Yes, cancel order', 'ಹೌದು, ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ'), { kind: 'danger', block: true, lg: true, icon: 'ban', type: 'submit' })}${P.btn(L('Keep my order', 'ನನ್ನ ಆರ್ಡರ್ ಇರಲಿ'), { kind: 'secondary', block: true, href: back })}</div></form>`;
        return wrap(C.mini(o) + form);
      }
      if (s === 'race') return wrap(C.mini(o) + P.banner('warn', `<b>${L('The kitchen accepted at the same moment', 'ಅದೇ ಕ್ಷಣದಲ್ಲಿ ಅಡುಗೆಮನೆ ಒಪ್ಪಿಕೊಂಡಿತು')}</b><br>${L('The kitchen’s acceptance reached us first, so your cancel did not go through. Your order is Accepted, and the kitchen sees the same.', 'ಅಡುಗೆಮನೆಯ ಒಪ್ಪಿಗೆ ಮೊದಲು ತಲುಪಿತು, ಆದ್ದರಿಂದ ನಿಮ್ಮ ರದ್ದತಿ ಆಗಲಿಲ್ಲ. ನಿಮ್ಮ ಆರ್ಡರ್ ಒಪ್ಪಿಕೊಳ್ಳಲಾಗಿದೆ, ಅಡುಗೆಮನೆಯೂ ಅದನ್ನೇ ನೋಡುತ್ತದೆ.')}`, { tc: 'TC-088', icon: 'repeat' }) + callSup);
      if (s === 'already') return wrap(C.mini(o) + P.banner('info', `<b>${L('Order already cancelled', 'ಆರ್ಡರ್ ಈಗಾಗಲೇ ರದ್ದಾಗಿದೆ')}</b><br>${L(`You cancelled it at ${C.T(o, 2)}. This older screen was tapped again at ${C.T(o, 4)}: nothing changed and no second cancel was made.`, `ನೀವು ${C.T(o, 2)} ಕ್ಕೆ ರದ್ದುಮಾಡಿದ್ದೀರಿ. ಹಳೆಯ ಪರದೆಯಲ್ಲಿ ${C.T(o, 4)} ಕ್ಕೆ ಮತ್ತೆ ಒತ್ತಲಾಗಿದೆ: ಏನೂ ಬದಲಾಗಿಲ್ಲ, ಎರಡನೇ ರದ್ದತಿ ಇಲ್ಲ.`)}`, { tc: 'TC-460', icon: 'ban' }) + P.btn(L('View order', 'ಆರ್ಡರ್ ನೋಡಿ'), { href: back, kind: 'secondary', block: true }));
      const body = C.mini(o) + `<div class="card co-card"><h3>${L('Cancel this order?', 'ಈ ಆರ್ಡರ್ ರದ್ದುಮಾಡಬೇಕೆ?')}</h3><p class="small muted">${L('The kitchen has not accepted yet, so you can cancel now. The kitchen is told straight away.', 'ಅಡುಗೆಮನೆ ಇನ್ನೂ ಒಪ್ಪಿಲ್ಲ, ಆದ್ದರಿಂದ ಈಗ ರದ್ದುಮಾಡಬಹುದು. ಅಡುಗೆಮನೆಗೆ ತಕ್ಷಣ ತಿಳಿಸಲಾಗುತ್ತದೆ.')}</p><div class="mt-2">${P.banner('info', esc(refundTxt), { icon: upi ? 'indian-rupee' : 'banknote' })}</div></div>`;
      if (s === 'cancelling') return wrap(body + P.btn(L('Cancelling…', 'ರದ್ದುಮಾಡಲಾಗುತ್ತಿದೆ…'), { kind: 'danger', block: true, lg: true, disabled: true, icon: 'loader-circle' }));
      const btns = `<div class="stack" style="--g:8px">${P.btn(L('Yes, cancel order', 'ಹೌದು, ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ'), { kind: 'danger', block: true, lg: true, icon: 'ban', attrs: 'data-to-state="done"' })}${P.btn(L('Keep my order', 'ನನ್ನ ಆರ್ಡರ್ ಇರಲಿ'), { kind: 'secondary', block: true, href: back })}</div>`;
      if (s === 'error') return wrap(P.banner('err', `<b>${L('Not cancelled yet', 'ಇನ್ನೂ ರದ್ದಾಗಿಲ್ಲ')}</b><br>${L('No internet. Your order is not cancelled. Try again, or call support.', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ನಿಮ್ಮ ಆರ್ಡರ್ ರದ್ದಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.')}`) + body + btns);
      return wrap(body + btns);
    },
    mount(root, ctx) {
      const f = root.querySelector('[data-cancel-form]'); if (!f) return;
      P.validate(f, () => { location.hash = ctx.href('customer/cancel', { state: 'done', no: ctx.q.no || 1019, late: 1 }); });
    },
  });
})();

/* ---------- Messages received by SMS / WhatsApp (F-C06, F-X01, F-C12 consent) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co;
  const bubble = (o, ev, ch, lg, extra = '', tc) => `<div class="card flat co-msg"${P.tcAttr(tc)}><div class="hd">${C.chan(ch)}<span>${L('Order', 'ಆರ್ಡರ್')} #${o.no}</span><span>·</span><span>${esc(C.T(o, C.evOffset(o, ev)))}</span>${extra}</div><div class="txt" lang="${lg}">${esc(C.msgText(ev, o, lg))}</div></div>`;
  P.screen({
    id: 'customer/messages', app: 'customer', order: 46, fresh: () => (D.orders.some((o) => o.customer === P.co.ME.id) ? 'normal' : 'empty'), flow: 'F-C06', features: ['F-C06', 'F-X01', 'F-C12'], title: ['Messages', 'ಸಂದೇಶಗಳು'], tab: 'account', roles: ['Customer'], next: ['customer/account'],
    states: [
      { id: 'normal', label: 'WhatsApp, chosen language', kind: 'data', tcs: ['TC-244', 'TC-422', 'TC-431'] },
      { id: 'sms', label: 'No WhatsApp: SMS', kind: 'edge', tcs: ['TC-054', 'TC-060', 'TC-430', 'TC-436', 'TC-437', 'TC-438'] },
      { id: 'opted-out', label: 'WhatsApp turned off', kind: 'edge', tcs: ['TC-055', 'TC-424', 'TC-102', 'TC-103'] },
      { id: 'fallback', label: 'Send failures and fallbacks', kind: 'error', tcs: ['TC-056', 'TC-423', 'TC-428', 'TC-425', 'TC-429', 'TC-427', 'TC-439', 'TC-435'] },
      { id: 'language-changed', label: 'Language changed mid-order', kind: 'edge', tcs: ['TC-432'] },
      { id: 'empty', label: 'No messages yet', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, lg = C.lang();
      const wrap = (body) => C.page(ctx, { title: L('Messages', 'ಸಂದೇಶಗಳು'), sub: L('Order updates by WhatsApp and SMS', 'WhatsApp ಮತ್ತು SMS ಮೂಲಕ ಆರ್ಡರ್ ಮಾಹಿತಿ'), back: ctx.href('customer/account'), tab: 'account', body: `<div class="stack" style="--g:12px;max-width:720px;width:100%;margin:0 auto">${body}</div>` });
      if (s === 'loading') return wrap(P.ui.loading('list', 4));
      if (s === 'error') return wrap(P.ui.error({ title: L('Could not load messages', 'ಸಂದೇಶಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ') }));
      if (s === 'empty') return wrap(P.ui.empty({ icon: 'message-circle', title: L('No messages yet', 'ಇನ್ನೂ ಸಂದೇಶಗಳಿಲ್ಲ'), body: L('When you order, every status update also reaches you here.', 'ನೀವು ಆರ್ಡರ್ ಮಾಡಿದಾಗ, ಪ್ರತಿ ಸ್ಥಿತಿಯ ಮಾಹಿತಿ ಇಲ್ಲಿಯೂ ಬರುತ್ತದೆ.') }));
      const o1 = P.order(1021), o2 = P.order(1001);
      const group = (o, ch, lgx = lg, tc) => C.eventsOf(o).slice().reverse().map((e, i) => bubble(o, e, ch, lgx, '', i === 0 ? tc : null)).join('');
      if (s === 'normal') return wrap(P.banner('info', L('Updates come by WhatsApp in English, the language you chose. Change it in Account.', 'ಮಾಹಿತಿ ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆ ಕನ್ನಡದಲ್ಲಿ WhatsApp ಮೂಲಕ ಬರುತ್ತದೆ. ಖಾತೆಯಲ್ಲಿ ಬದಲಿಸಬಹುದು.'), { tc: ['TC-244', 'TC-422'], icon: 'languages' })
        + group(o1, 'whatsapp', lg, 'TC-422') + group(o2, 'whatsapp')
        + `<p class="small muted"${P.tcAttr('TC-431')}>${ic('mail', 'i-14')} ${L('No email on your profile, so no email is sent; WhatsApp only.', 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಇಮೇಲ್ ಇಲ್ಲ, ಆದ್ದರಿಂದ ಇಮೇಲ್ ಕಳುಹಿಸುವುದಿಲ್ಲ; WhatsApp ಮಾತ್ರ.')}</p>`);
      if (s === 'sms') return wrap(P.banner('info', `<b>${L('This number is not on WhatsApp', 'ಈ ಸಂಖ್ಯೆ WhatsApp ನಲ್ಲಿ ಇಲ್ಲ')}</b><br>${L('The same updates reach you by SMS.', 'ಅದೇ ಮಾಹಿತಿ SMS ಮೂಲಕ ಬರುತ್ತದೆ.')}`, { tc: 'TC-054', icon: 'message-square' })
        + bubble(o1, 'accepted', 'sms', lg) + bubble(o1, 'placed', 'sms', lg)
        + bubble(P.order(1002), 'placed', 'sms', 'kn', `<span class="tag info">${L('Kannada SMS · 2 parts', 'ಕನ್ನಡ SMS · 2 ಭಾಗ')}</span>`, ['TC-060', 'TC-430'])
        + C.proofs(L('How SMS length is counted', 'SMS ಉದ್ದ ಹೇಗೆ ಎಣಿಸಲಾಗುತ್ತದೆ'), [
          C.proof('TC-438', L('English SMS of exactly 160 characters (order 1001)', 'ನಿಖರವಾಗಿ 160 ಅಕ್ಷರಗಳ ಇಂಗ್ಲಿಷ್ SMS (ಆರ್ಡರ್ 1001)'), L('Sent as 1 SMS; at 161 characters it becomes 2 parts', '1 SMS ಆಗಿ ಕಳುಹಿಸಲಾಗಿದೆ; 161 ಅಕ್ಷರಗಳಾದರೆ 2 ಭಾಗ'), 'info'),
          C.proof('TC-437', L('Kannada SMS of 140 characters (order 1006, picked up)', '140 ಅಕ್ಷರಗಳ ಕನ್ನಡ SMS (ಆರ್ಡರ್ 1006, ಪಿಕ್ ಅಪ್)'), L('Sent as 3 SMS parts (67 characters each)', '3 SMS ಭಾಗಗಳಾಗಿ ಕಳುಹಿಸಲಾಗಿದೆ (ಪ್ರತಿ ಭಾಗ 67 ಅಕ್ಷರ)'), 'info'),
          C.proof('TC-430', L('Kannada SMS for order 1002, placed (Kannada-only reader, no WhatsApp)', 'ಆರ್ಡರ್ 1002 ಕನ್ನಡ SMS (ಕನ್ನಡ ಮಾತ್ರ ಓದುವವರು, WhatsApp ಇಲ್ಲ)'), L('Sent in Kannada; counts as 2 SMS parts', 'ಕನ್ನಡದಲ್ಲಿ ಕಳುಹಿಸಲಾಗಿದೆ; 2 SMS ಭಾಗ'), 'info'),
          C.proof('TC-436', L('Number on Do Not Disturb (order 1002)', 'Do Not Disturb ನಲ್ಲಿರುವ ಸಂಖ್ಯೆ (ಆರ್ಡರ್ 1002)'), L('Order updates are still sent; offers are never sent', 'ಆರ್ಡರ್ ಮಾಹಿತಿ ಕಳುಹಿಸಲಾಗುತ್ತದೆ; ಆಫರ್‌ಗಳನ್ನು ಎಂದೂ ಕಳುಹಿಸುವುದಿಲ್ಲ'), 'info'),
        ]));
      if (s === 'opted-out') return wrap(P.banner('warn', `<b>${L('WhatsApp updates are off', 'WhatsApp ಮಾಹಿತಿ ಆಫ್ ಆಗಿದೆ')}</b><br>${L('No WhatsApp messages are sent. Order updates come by SMS only.', 'ಯಾವುದೇ WhatsApp ಸಂದೇಶ ಕಳುಹಿಸುವುದಿಲ್ಲ. ಆರ್ಡರ್ ಮಾಹಿತಿ SMS ಮೂಲಕ ಮಾತ್ರ.')}`, { tc: ['TC-055', 'TC-424'], icon: 'bell-off' })
        + bubble(P.order(1005), 'placed', 'sms', lg, `<span class="tag">${L('WhatsApp skipped: opted out', 'WhatsApp ಬಿಡಲಾಗಿದೆ: ಆಯ್ಕೆ ರದ್ದು')}</span>`, 'TC-424')
        + C.proof('TC-102', L('Signed up without ticking “WhatsApp updates”', '“WhatsApp ಮಾಹಿತಿ” ಆಯ್ಕೆ ಮಾಡದೆ ಸೈನ್ ಅಪ್'), L('No WhatsApp messages are sent until you turn it on', 'ಆನ್ ಮಾಡುವವರೆಗೆ ಯಾವುದೇ WhatsApp ಸಂದೇಶ ಕಳುಹಿಸುವುದಿಲ್ಲ'), 'info')
        + C.proof('TC-103', L('Turned WhatsApp updates off on 14 Dec', '14 ಡಿಸೆಂಬರ್ ರಂದು WhatsApp ಮಾಹಿತಿ ಆಫ್ ಮಾಡಲಾಗಿದೆ'), L('Messages stop from the next order', 'ಮುಂದಿನ ಆರ್ಡರ್‌ನಿಂದ ಸಂದೇಶಗಳು ನಿಲ್ಲುತ್ತವೆ'), 'info')
        + P.btn(L('Change in Account', 'ಖಾತೆಯಲ್ಲಿ ಬದಲಿಸಿ'), { kind: 'secondary', href: ctx.href('customer/account', { state: 'consent-off' }), icon: 'settings' }));
      if (s === 'fallback') return wrap(P.banner('ok', `<b>${L('Your order went ahead', 'ನಿಮ್ಮ ಆರ್ಡರ್ ಮುಂದುವರಿಯಿತು')}</b><br>${L('A message that fails never blocks the order: SMS is sent instead and the failure is logged.', 'ಸಂದೇಶ ವಿಫಲವಾದರೂ ಆರ್ಡರ್ ನಿಲ್ಲುವುದಿಲ್ಲ: ಬದಲಿಗೆ SMS ಕಳುಹಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ವಿಫಲತೆ ದಾಖಲಾಗುತ್ತದೆ.')}`, { tc: 'TC-056' })
        + bubble(P.order(1010), 'placed', 'sms', lg, `<span class="tag warn">${L('WhatsApp down: sent by SMS', 'WhatsApp ಸ್ಥಗಿತ: SMS ಮೂಲಕ')}</span>`, ['TC-428', 'TC-056'])
        + C.proofs(L('Delivery report for your messages', 'ನಿಮ್ಮ ಸಂದೇಶಗಳ ವಿತರಣಾ ವರದಿ'), [
          C.proof('TC-423', L('Order 1004, placed: number not on WhatsApp', 'ಆರ್ಡರ್ 1004: ಸಂಖ್ಯೆ WhatsApp ನಲ್ಲಿ ಇಲ್ಲ'), L('Fell back to SMS', 'SMS ಗೆ ಬದಲಾಯಿತು'), 'ok'),
          C.proof('TC-428', L('Order 1010, placed: WhatsApp service down', 'ಆರ್ಡರ್ 1010: WhatsApp ಸೇವೆ ಸ್ಥಗಿತ'), L('SMS sent instead; failure logged', 'ಬದಲಿಗೆ SMS ಕಳುಹಿಸಲಾಗಿದೆ; ವಿಫಲತೆ ದಾಖಲಾಗಿದೆ'), 'ok'),
          C.proof('TC-425', L('Order 1007, accepted: SMS text does not match the approved template', 'ಆರ್ಡರ್ 1007: SMS ಪಠ್ಯ ಅನುಮೋದಿತ ಮಾದರಿಗೆ ಹೊಂದುವುದಿಲ್ಲ'), L('Refused by the SMS provider; logged for our team to fix', 'SMS ಸೇವೆ ತಿರಸ್ಕರಿಸಿದೆ; ಸರಿಪಡಿಸಲು ದಾಖಲಾಗಿದೆ'), 'bad'),
          C.proof('TC-429', L('Order 1007, accepted: kitchen name of 40 characters in the SMS template', 'ಆರ್ಡರ್ 1007: SMS ಮಾದರಿಯಲ್ಲಿ 40 ಅಕ್ಷರಗಳ ಅಡುಗೆಮನೆ ಹೆಸರು'), L('Name cut to the provider’s limit before sending, so the SMS is not refused', 'ಕಳುಹಿಸುವ ಮೊದಲು ಹೆಸರನ್ನು ಮಿತಿಗೆ ಕತ್ತರಿಸಲಾಗುತ್ತದೆ, SMS ತಿರಸ್ಕೃತವಾಗುವುದಿಲ್ಲ') + C.tbc(), 'info'),
          C.proof('TC-427', L('Order 1009, delivered: email bounced', 'ಆರ್ಡರ್ 1009: ಇಮೇಲ್ ಹಿಂತಿರುಗಿದೆ'), L('Logged once; not retried again and again', 'ಒಮ್ಮೆ ದಾಖಲಾಗಿದೆ; ಮತ್ತೆ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವುದಿಲ್ಲ'), 'info'),
          C.proof('TC-439', L('Order 1003, delivered: provider timed out, the app retried, the first send had worked', 'ಆರ್ಡರ್ 1003: ಸೇವೆ ತಡವಾಯಿತು, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲಾಯಿತು, ಮೊದಲನೆಯದು ತಲುಪಿತ್ತು'), L('You got one message, not two', 'ನಿಮಗೆ ಒಂದೇ ಸಂದೇಶ ಬಂತು, ಎರಡಲ್ಲ'), 'ok'),
          C.proof('TC-435', L('Order 1006: accepted and preparing in the same second', 'ಆರ್ಡರ್ 1006: ಒಂದೇ ಸೆಕೆಂಡಿನಲ್ಲಿ ಒಪ್ಪಿಗೆ ಮತ್ತು ತಯಾರಿ'), L('Both sent in the right order, or only the later one', 'ಎರಡೂ ಸರಿಯಾದ ಕ್ರಮದಲ್ಲಿ, ಅಥವಾ ನಂತರದ್ದು ಮಾತ್ರ') + C.tbc(), 'info'),
        ]));
      const o6 = P.order(1006);
      return wrap(P.banner('info', `<b>${L('You switched to English during order #1006', 'ಆರ್ಡರ್ #1006 ನಡುವೆ ನೀವು ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಿಸಿದಿರಿ')}</b><br>${L('Messages from “Picked up” onwards come in English; earlier ones stay in Kannada.', '“ಪಿಕ್ ಅಪ್” ನಿಂದ ಮುಂದಿನ ಸಂದೇಶಗಳು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಬರುತ್ತವೆ; ಹಿಂದಿನವು ಕನ್ನಡದಲ್ಲೇ ಇರುತ್ತವೆ.')}`, { tc: 'TC-432', icon: 'languages' })
        + bubble(o6, 'delivered', 'whatsapp', 'en', '', 'TC-432') + bubble(o6, 'picked_up', 'whatsapp', 'en') + bubble(o6, 'accepted', 'whatsapp', 'kn') + bubble(o6, 'placed', 'whatsapp', 'kn'));
    },
  });
})();

/* ---------- Account (F-C12, F-X01, F-X04 prompts) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co;
  P.screen({
    id: 'customer/account', app: 'customer', order: 60, flow: 'F-C12', features: ['F-C12', 'F-X01', 'F-X04', 'F-C11'], title: ['Account', 'ಖಾತೆ'], tab: 'account', roles: ['Customer'], next: ['customer/addresses', 'customer/messages', 'customer/delete-account', 'customer/session'],
    states: [
      { id: 'normal', label: 'Profile and settings', kind: 'data', tcs: [] },
      { id: 'language', label: 'Choose language', kind: 'edge', tcs: ['TC-240', 'TC-241', 'TC-242', 'TC-243', 'TC-267'] },
      { id: 'consent-off', label: 'WhatsApp updates off', kind: 'edge', tcs: ['TC-102', 'TC-103'] },
      { id: 'signout', label: 'Sign out?', kind: 'normal', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, me = C.ME;
      const wrap = (body, overlay) => C.page(ctx, { title: L('Account', 'ಖಾತೆ'), tab: 'account', body, overlay });
      if (s === 'loading') return wrap(P.ui.loading('detail', 2));
      if (s === 'error') return wrap(P.ui.error({ title: L('Could not load your account', 'ನಿಮ್ಮ ಖಾತೆ ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ') }));
      const wa = s !== 'consent-off';
      const nAddr = P.D.addresses.filter((a) => a.customer === me.id).length;
      const row = (icon, label, value, href, attrs = '') => `<a class="co-rl" href="${href}"${attrs}>${ic(icon)}<span class="grow">${esc(label)}</span>${value ? `<span class="v">${esc(value)}</span>` : ''}${ic('chevron-right')}</a>`;
      const profile = `<div class="card co-card row" style="--g:14px"><span class="avatar" style="width:56px;height:56px;font-size:20px">${esc(P.initials(me.name))}</span><div class="grow"><b class="title" style="font-size:20px">${esc(me.name)}</b><div class="muted">${esc(C.phoneFmt(me.phone))}</div><div class="cap muted">${L('Signed in on this phone', 'ಈ ಫೋನ್‌ನಲ್ಲಿ ಸೈನ್ ಇನ್ ಆಗಿದೆ')}</div></div></div>`;
      const waRow = `<div class="co-rl">${ic('message-circle')}<span class="grow">${L('WhatsApp updates', 'WhatsApp ಮಾಹಿತಿ')}<span class="cap muted" style="display:block">${wa ? L('On. SMS if WhatsApp fails.', 'ಆನ್. WhatsApp ವಿಫಲವಾದರೆ SMS.') : L('Off. Order updates by SMS only.', 'ಆಫ್. ಆರ್ಡರ್ ಮಾಹಿತಿ SMS ಮೂಲಕ ಮಾತ್ರ.')}</span></span><button class="switch" role="switch" aria-checked="${wa}" aria-label="${esc(L('WhatsApp updates', 'WhatsApp ಮಾಹಿತಿ'))}" data-to-state="${wa ? 'consent-off' : 'normal'}"></button></div>`;
      const settings = `<div class="card"><div class="list">${row('languages', L('Language', 'ಭಾಷೆ'), L('English', 'ಕನ್ನಡ'), ctx.href('customer/account', { state: 'language' }))}${waRow}${row('messages-square', L('Messages', 'ಸಂದೇಶಗಳು'), '', ctx.href('customer/messages'))}</div></div>`;
      const more = `<div class="card"><div class="list">${row('map-pin', L('Saved addresses', 'ಉಳಿಸಿದ ವಿಳಾಸಗಳು'), String(nAddr), ctx.href('customer/addresses'))}${row('heart', L('Favourite kitchens', 'ಮೆಚ್ಚಿನ ಅಡುಗೆಮನೆಗಳು'), '', ctx.href('customer/home', { state: 'favourites' }))}${row('receipt-text', L('My orders', 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು'), '', ctx.href('customer/orders'))}<a class="co-rl" href="tel:${C.SUPPORT}">${ic('headset')}<span class="grow">${L('Call support', 'ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ')}</span><span class="v">${C.SUPPORT}</span>${ic('phone')}</a></div></div>
        <div class="card"><div class="list">${row('shield-check', L('Privacy and your data', 'ಗೌಪ್ಯತೆ ಮತ್ತು ನಿಮ್ಮ ಮಾಹಿತಿ'), '', ctx.href('customer/delete-account'))}${row('log-out', L('Sign out', 'ಸೈನ್ ಔಟ್'), '', ctx.href('customer/account', { state: 'signout' }))}<a class="co-rl danger" href="${ctx.href('customer/delete-account')}">${ic('user-round-x')}<span class="grow">${L('Delete account', 'ಖಾತೆ ಅಳಿಸಿ')}</span>${ic('chevron-right')}</a></div></div>`;
      let top = '';
      if (s === 'consent-off') top = P.banner('warn', `<b>${L('WhatsApp updates turned off', 'WhatsApp ಮಾಹಿತಿ ಆಫ್ ಮಾಡಲಾಗಿದೆ')}</b><br>${L('Messages on WhatsApp stop from your next order; order updates come by SMS.', 'ನಿಮ್ಮ ಮುಂದಿನ ಆರ್ಡರ್‌ನಿಂದ WhatsApp ಸಂದೇಶಗಳು ನಿಲ್ಲುತ್ತವೆ; ಆರ್ಡರ್ ಮಾಹಿತಿ SMS ಮೂಲಕ ಬರುತ್ತದೆ.')}`, { tc: 'TC-103', icon: 'bell-off' }) + `<p class="small muted"${P.tcAttr('TC-102')}>${ic('info', 'i-14')} ${L('If you did not tick WhatsApp updates at sign-up, no WhatsApp messages are sent until you turn this on.', 'ಸೈನ್ ಅಪ್ ವೇಳೆ WhatsApp ಮಾಹಿತಿ ಆಯ್ಕೆ ಮಾಡದಿದ್ದರೆ, ಇದನ್ನು ಆನ್ ಮಾಡುವವರೆಗೆ WhatsApp ಸಂದೇಶ ಕಳುಹಿಸುವುದಿಲ್ಲ.')}</p>`;
      const body = top + C.cols(profile + settings, more);
      if (s === 'signout') return wrap(body, P.ui.sheet(`<div class="stack" style="--g:12px"><h2 class="modal-h">${L('Sign out of this phone?', 'ಈ ಫೋನ್‌ನಿಂದ ಸೈನ್ ಔಟ್ ಆಗಬೇಕೆ?')}</h2><p class="muted">${L('Your orders and addresses stay saved. You can keep browsing kitchens; sign in again with your number and a code to order.', 'ನಿಮ್ಮ ಆರ್ಡರ್ ಮತ್ತು ವಿಳಾಸಗಳು ಉಳಿದಿರುತ್ತವೆ. ಅಡುಗೆಮನೆಗಳನ್ನು ನೋಡುತ್ತಾ ಇರಬಹುದು; ಆರ್ಡರ್ ಮಾಡಲು ನಿಮ್ಮ ಸಂಖ್ಯೆ ಮತ್ತು ಕೋಡ್‌ನೊಂದಿಗೆ ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.')}</p>${P.btn(L('Sign out', 'ಸೈನ್ ಔಟ್'), { kind: 'danger', block: true, lg: true, icon: 'log-out', attrs: 'data-signout' })}${P.btn(L('Stay signed in', 'ಸೈನ್ ಇನ್ ಆಗಿರಿ'), { kind: 'secondary', block: true, attrs: 'data-to-state="normal"' })}</div>`));
      if (s === 'language') {
        const opt = (code, name, sub) => `<a class="radio-card" role="radio" aria-checked="${C.lang() === code}" href="${ctx.href('customer/account', { state: 'language', lang: code })}" style="color:inherit"><span class="radio"></span><span class="grow"><b lang="${code}">${name}</b><span class="cap muted" style="display:block">${esc(sub)}</span></span></a>`;
        return wrap(body, P.ui.sheet(`<div class="stack" style="--g:12px"><h2 class="modal-h">${L('Language', 'ಭಾಷೆ')}</h2>
          <div class="stack" style="--g:8px" role="radiogroup"${P.tcAttr('TC-240')}>${opt('kn', 'ಕನ್ನಡ', L('Default the first time the app opens', 'ಆ್ಯಪ್ ಮೊದಲ ಬಾರಿ ತೆರೆದಾಗ ಇದೇ'))}${opt('en', 'English', L('One tap away', 'ಒಂದೇ ಒತ್ತಿನಲ್ಲಿ'))}</div>
          <p class="small muted"${P.tcAttr('TC-240')}>${L('Your choice is remembered on this phone and used for WhatsApp and SMS too.', 'ನಿಮ್ಮ ಆಯ್ಕೆಯನ್ನು ಈ ಫೋನ್ ನೆನಪಿಡುತ್ತದೆ ಮತ್ತು WhatsApp, SMS ಗೂ ಬಳಸುತ್ತದೆ.')}</p>
          <p class="small muted"${P.tcAttr('TC-241')}>${ic('check', 'i-14')} ${L('Every screen shows one language only. Names of people, kitchens and places stay as written.', 'ಪ್ರತಿ ಪರದೆ ಒಂದೇ ಭಾಷೆಯಲ್ಲಿ. ಜನರು, ಅಡುಗೆಮನೆ ಮತ್ತು ಸ್ಥಳಗಳ ಹೆಸರುಗಳು ಬರೆದಂತೆಯೇ ಇರುತ್ತವೆ.')}</p>
          <p class="small muted"${P.tcAttr('TC-242')}>${ic('check', 'i-14')} ${L('If a Kannada text is ever missing, the English text shows, never a code like orders.title.', 'ಕನ್ನಡ ಪಠ್ಯ ಇಲ್ಲದಿದ್ದರೆ ಇಂಗ್ಲಿಷ್ ಪಠ್ಯ ಕಾಣಿಸುತ್ತದೆ, orders.title ನಂತಹ ಕೋಡ್ ಎಂದೂ ಅಲ್ಲ.')}</p>
          <div${P.tcAttr('TC-243')}>${P.btn(L('Order again and deliver to my saved address', 'ಮತ್ತೆ ಆರ್ಡರ್ ಮಾಡಿ ಮತ್ತು ನನ್ನ ಉಳಿಸಿದ ವಿಳಾಸಕ್ಕೆ ತಲುಪಿಸಿ'), { kind: 'tonal', block: true, cls: 'co-wrapbtn' })}<p class="cap muted mt-1">${L('Long labels wrap onto two lines; nothing is cut off.', 'ಉದ್ದದ ಲೇಬಲ್‌ಗಳು ಎರಡು ಸಾಲಿಗೆ ಹೋಗುತ್ತವೆ; ಏನೂ ಕತ್ತರಿಸುವುದಿಲ್ಲ.')}</p></div>
          <div class="co-rl card flat"${P.tcAttr('TC-267')}>${ic('volume-2')}<span class="grow">${L('Read key steps aloud in Kannada', 'ಮುಖ್ಯ ಹಂತಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ಓದಿ ಹೇಳು')}<span class="cap muted" style="display:block">${L('Coming later (G37)', 'ನಂತರ ಬರಲಿದೆ (G37)')}</span></span><button class="switch" role="switch" aria-checked="false" disabled aria-label="${esc(L('Voice prompts', 'ಧ್ವನಿ ಸೂಚನೆಗಳು'))}"></button></div>
          ${P.btn(L('Done', 'ಮುಗಿಯಿತು'), { block: true, lg: true, attrs: 'data-to-state="normal"' })}</div>`));
      }
      return wrap(body);
    },
  });
})();

/* ---------- Saved addresses (F-C11) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co, D = P.D;
  const voiceChip = (len) => `<span class="tag info">${ic('mic')}${L('Voice note', 'ಧ್ವನಿ ಸಂದೇಶ')} ${esc(len)}</span>`;
  function addrItem(ctx, a, opt = {}) {
    const lb = C.LABEL[a.label] || C.LABEL.other;
    const name = a.labelName || L(...lb.t);
    const sel = opt.pick ? `<span class="radio" style="width:22px;height:22px;border-radius:50%;border:2px solid ${opt.checked ? 'var(--tile-600)' : 'var(--line-2)'};display:grid;place-items:center;flex:none">${opt.checked ? '<span style="width:10px;height:10px;border-radius:50%;background:var(--tile-600)"></span>' : ''}</span>` : '';
    const acts = opt.pick ? '' : `<div class="row wrap mt-2" style="--g:8px">${P.btn(L('Edit', 'ತಿದ್ದಿ'), { kind: 'secondary', icon: 'pencil', href: ctx.href('customer/address-edit', { id: a.id, state: 'edit' }) })}${P.btn(L('Delete', 'ಅಳಿಸಿ'), { kind: 'ghost', icon: 'trash', href: ctx.href('customer/addresses', { state: 'confirm-delete' }) })}</div>`;
    return `<div class="card co-addr${opt.checked ? '' : ''}"${P.tcAttr(opt.tc)} style="${opt.checked ? 'box-shadow:0 0 0 2px var(--tile-600)' : ''}">${sel}<span class="co-aic">${ic(lb.icon)}</span><div class="grow"><div class="row wrap" style="--g:8px"><b>${esc(name)}</b>${opt.badge || ''}</div><p>${esc(a.house)}${a.street ? ', ' + esc(a.street) : ''} · ${esc(a.pin)}</p><p><b style="display:inline;font-size:14px">${L('Landmark', 'ಹೆಗ್ಗುರುತು')}:</b> ${esc(a.landmark)}</p>${a.note ? `<p>${ic('message-square-text', 'i-14')} ${esc(a.note)}</p>` : ''}<div class="row wrap mt-1" style="--g:6px"><span class="tag">${ic('map-pin')}${esc(a.lat)}, ${esc(a.lng)}</span>${a.id === 'ADR-001' ? voiceChip('0:12') : ''}</div>${acts}</div></div>`;
  }
  P.screen({
    id: 'customer/addresses', app: 'customer', order: 61, fresh: () => (D.addresses.some((a) => a.customer === P.co.ME.id) ? 'normal' : 'empty'), flow: 'F-C11', features: ['F-C11', 'F-X04'], title: ['Saved addresses', 'ಉಳಿಸಿದ ವಿಳಾಸಗಳು'], tab: 'account', roles: ['Customer (own addresses)'], next: ['customer/address-edit', 'customer/checkout'],
    states: [
      { id: 'normal', label: 'Saved addresses', kind: 'data', tcs: [] },
      { id: 'pick', label: 'Choose for checkout', kind: 'data', tcs: [] },
      { id: 'saved', label: 'Address saved', kind: 'success', tcs: ['TC-090'] },
      { id: 'every', label: 'Every valid address saved', kind: 'data', tcs: ['TC-461'] },
      { id: 'limit', label: '10 addresses: limit', kind: 'edge', tcs: ['TC-095', 'TC-482'] },
      { id: 'confirm-delete', label: 'Delete?', kind: 'normal', tcs: [] },
      { id: 'deleted', label: 'Deleted', kind: 'success', tcs: ['TC-478'] },
      { id: 'empty', label: 'No addresses', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const pick = ctx.q.pick === '1' || s === 'pick';
      const mine = D.addresses.filter((a) => a.customer === C.ME.id);
      const add = P.btn(L('Add new address', 'ಹೊಸ ವಿಳಾಸ ಸೇರಿಸಿ'), { kind: 'tonal', icon: 'plus', block: true, href: ctx.href('customer/address-edit', pick ? { pick: 1 } : {}) });
      const wrap = (body, overlay) => C.page(ctx, { title: pick ? L('Deliver to', 'ಎಲ್ಲಿಗೆ ತಲುಪಿಸಬೇಕು') : L('Saved addresses', 'ಉಳಿಸಿದ ವಿಳಾಸಗಳು'), back: ctx.href(pick ? 'customer/checkout' : 'customer/account'), tab: pick ? 'cart' : 'account', body: `<div class="stack" style="--g:12px;max-width:760px;width:100%;margin:0 auto">${body}</div>`, overlay });
      if (s === 'loading') return wrap(P.ui.loading('list', 3));
      if (s === 'error') return wrap(P.ui.error({ title: L('Could not load your addresses', 'ನಿಮ್ಮ ವಿಳಾಸಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ') }));
      if (s === 'empty') return wrap(P.ui.empty({ icon: 'map-pin', title: L('No saved addresses', 'ಉಳಿಸಿದ ವಿಳಾಸಗಳಿಲ್ಲ'), body: L('Add your home with a landmark and a map pin so riders find you easily.', 'ರೈಡರ್‌ಗಳು ಸುಲಭವಾಗಿ ಹುಡುಕಲು ಹೆಗ್ಗುರುತು ಮತ್ತು ನಕ್ಷೆ ಪಿನ್‌ನೊಂದಿಗೆ ಮನೆ ವಿಳಾಸ ಸೇರಿಸಿ.'), action: P.btn(L('Add address', 'ವಿಳಾಸ ಸೇರಿಸಿ'), { icon: 'plus', lg: true, href: ctx.href('customer/address-edit') }) }));
      const count0 = () => `<div class="row between"><span class="small muted">${L(`${mine.length} of 10 saved`, `10 ರಲ್ಲಿ ${mine.length} ಉಳಿಸಲಾಗಿದೆ`)}</span></div>`;
      let count = count0();
      if (pick && !mine.length) return wrap(P.ui.empty({ icon: 'map-pin', title: L('No saved addresses yet', 'ಇನ್ನೂ ಉಳಿಸಿದ ವಿಳಾಸಗಳಿಲ್ಲ'), body: L('Add the address for this order: a landmark and a map pin help the rider find you.', 'ಈ ಆರ್ಡರ್‌ಗೆ ವಿಳಾಸ ಸೇರಿಸಿ: ಹೆಗ್ಗುರುತು ಮತ್ತು ನಕ್ಷೆ ಪಿನ್ ರೈಡರ್‌ಗೆ ನಿಮ್ಮನ್ನು ಹುಡುಕಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.'), action: P.btn(L('Add address', 'ವಿಳಾಸ ಸೇರಿಸಿ'), { icon: 'plus', lg: true, href: ctx.href('customer/address-edit', { pick: 1 }) }) }));
      if (pick) return wrap(`<p class="muted">${L('Choose where this order goes', 'ಈ ಆರ್ಡರ್ ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು ಆಯ್ಕೆಮಾಡಿ')}</p>` + mine.map((a, i) => `<a href="${ctx.href('customer/checkout', { adr: a.id })}" style="color:inherit">${addrItem(ctx, a, { pick: true, checked: i === 0 })}</a>`).join('') + add + P.btn(L('Deliver here', 'ಇಲ್ಲಿಗೆ ತಲುಪಿಸಿ'), { lg: true, block: true, icon: 'check', href: ctx.href('customer/checkout', { adr: mine[0].id }) }));
      if (s === 'every') {
        const rows = D.addresses.filter((a) => a.id !== 'ADR-001');
        return wrap(P.banner('ok', L(`All ${rows.length} valid addresses (ADR-002 to ADR-027) saved, each in its own customer's list. Bengaluru PIN codes and map pins are stored as entered.`, `ಎಲ್ಲಾ ${rows.length} ಸರಿಯಾದ ವಿಳಾಸಗಳು (ADR-002 ರಿಂದ ADR-027) ಆಯಾ ಗ್ರಾಹಕರ ಪಟ್ಟಿಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಬೆಂಗಳೂರು ಪಿನ್ ಕೋಡ್ ಮತ್ತು ನಕ್ಷೆ ಪಿನ್ ನಮೂದಿಸಿದಂತೆಯೇ ಉಳಿದಿವೆ.`), { tc: 'TC-461' })
          + `<div class="card"><div class="list">${rows.map((a) => `<div class="li" style="align-items:flex-start"${a.id === 'ADR-002' ? P.tcAttr('TC-461') : ''}><span class="co-aic">${ic(C.LABEL[a.label].icon)}</span><div class="grow small"><b>${a.id} · ${a.customer}</b><div class="muted">${esc(a.landmark)} · ${esc(a.pin)}</div><div class="cap muted">${esc(a.lat)}, ${esc(a.lng)}</div></div><span class="tag ok">${ic('check')}${L('Saved', 'ಉಳಿಸಲಾಗಿದೆ')}</span></div>`).join('')}</div></div>`);
      }
      if (s === 'limit') {
        const tenth = { id: 'ADR-051', label: 'other', labelName: 'Office 10', house: 'Door 10', street: 'Jakkasandra Main Road', pin: '560034', landmark: "Opposite St. John's Hospital gate", note: '', lat: '12.930065', lng: '77.61929' };
        return wrap(P.banner('warn', `<b>${L('Address limit reached', 'ವಿಳಾಸ ಮಿತಿ ತಲುಪಿದೆ')}</b><br>${L('You have 10 saved addresses, the most allowed. Delete one to add another; an 11th is refused.', 'ನೀವು 10 ವಿಳಾಸಗಳನ್ನು ಉಳಿಸಿದ್ದೀರಿ, ಇದು ಗರಿಷ್ಠ. ಇನ್ನೊಂದು ಸೇರಿಸಲು ಒಂದನ್ನು ಅಳಿಸಿ; 11ನೇ ವಿಳಾಸ ತಿರಸ್ಕೃತ.')}`, { tc: 'TC-095', icon: 'ban' })
          + `<div class="small muted">${L('10 of 10 saved (CUS-009)', '10 ರಲ್ಲಿ 10 ಉಳಿಸಲಾಗಿದೆ (CUS-009)')}</div>` + addrItem(ctx, tenth, { tc: 'TC-482', badge: `<span class="tag ok">${ic('check')}${L('10th address: accepted', '10ನೇ ವಿಳಾಸ: ಸ್ವೀಕೃತ')}</span>` })
          + P.btn(L('Add new address', 'ಹೊಸ ವಿಳಾಸ ಸೇರಿಸಿ'), { kind: 'tonal', icon: 'plus', block: true, disabled: true }));
      }
      if (s === 'saved') {
        let na = P.store.newAddr;
        if (!na) { try { na = JSON.parse(sessionStorage.getItem('hp.newAddr') || 'null'); } catch (e) { na = null; } }
        // A new customer opening this state directly (no address typed yet) sees a sample new address.
        if (!na && !mine.length) na = { id: 'ADR-NEW', label: 'home', labelName: '', house: 'Flat 4B, Lakshmi Residency', street: '8th Main Road, Koramangala 3rd Block', pin: '560034', landmark: 'Opposite Jyoti Nivas College', note: '', lat: '12.9334', lng: '77.6189' };
        if (na) { const i = mine.findIndex((x) => x.id === na.id); if (i >= 0) mine.splice(i, 1); mine.unshift(na); count = count0(); }
        const a = mine[0];
        return wrap(P.banner('ok', `<b>${L('Address saved', 'ವಿಳಾಸ ಉಳಿಸಲಾಗಿದೆ')}</b><br>${L('Ready to choose at checkout.', 'ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಆಯ್ಕೆ ಮಾಡಲು ಸಿದ್ಧ.')}`, { tc: 'TC-090' }) + addrItem(ctx, a, { badge: `<span class="tag ok">${L('Saved just now', 'ಈಗ ಉಳಿಸಲಾಗಿದೆ')}</span>` })
          + `<div class="card co-card"${P.tcAttr('TC-090')}><h3>${L('What the rider sees', 'ರೈಡರ್ ಏನು ನೋಡುತ್ತಾರೆ')}</h3><dl class="kv"><dt>${L('House', 'ಮನೆ')}</dt><dd>${esc(a.house)}</dd><dt>${L('Landmark', 'ಹೆಗ್ಗುರುತು')}</dt><dd>${esc(a.landmark)}</dd><dt>${L('PIN code', 'ಪಿನ್ ಕೋಡ್')}</dt><dd>${esc(a.pin)}</dd><dt>${L('Map pin', 'ನಕ್ಷೆ ಪಿನ್')}</dt><dd>${esc(a.lat)}, ${esc(a.lng)}</dd><dt>${L('Note', 'ಟಿಪ್ಪಣಿ')}</dt><dd>${esc(a.note || '-')}</dd></dl>${na ? '' : `<div class="mt-2">${C.voiceBox('recorded', { label: L('Voice note', 'ಧ್ವನಿ ಸಂದೇಶ') })}</div>`}</div>`
          + count + mine.slice(1).map((x) => addrItem(ctx, x)).join('') + P.btn(L('Use at checkout', 'ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಬಳಸಿ'), { lg: true, block: true, icon: 'shopping-bag', href: ctx.href('customer/checkout', { adr: a.id }) }));
      }
      if (s === 'deleted') return wrap(P.banner('ok', `<b>${L('Work address deleted', 'ಕೆಲಸದ ವಿಳಾಸ ಅಳಿಸಲಾಗಿದೆ')}</b><br>${L('House 33, Ganesh Nilaya is gone from your list. Past orders delivered there still show the address.', 'ಹೌಸ್ 33, ಗಣೇಶ ನಿಲಯ ನಿಮ್ಮ ಪಟ್ಟಿಯಿಂದ ತೆಗೆಯಲಾಗಿದೆ. ಅಲ್ಲಿಗೆ ತಲುಪಿದ ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು ಈ ವಿಳಾಸವನ್ನು ತೋರಿಸುತ್ತವೆ.')}`, { tc: 'TC-478', icon: 'trash' }) + (mine.length ? `<div class="small muted">${L('1 of 10 saved', '10 ರಲ್ಲಿ 1 ಉಳಿಸಲಾಗಿದೆ')}</div>` + addrItem(ctx, mine[0]) : `<div class="small muted">${L('0 of 10 saved', '10 ರಲ್ಲಿ 0 ಉಳಿಸಲಾಗಿದೆ')}</div>`) + add);
      const body = count + mine.map((a) => addrItem(ctx, a)).join('') + add;
      if (s === 'confirm-delete') return wrap(body, P.ui.sheet(`<div class="stack" style="--g:12px"><h2 class="modal-h">${L('Delete the Work address?', 'ಕೆಲಸದ ವಿಳಾಸ ಅಳಿಸಬೇಕೆ?')}</h2><p class="muted">${L('House 33, Ganesh Nilaya, Ejipura Main Road. Orders already placed keep their own copy of the address.', 'ಹೌಸ್ 33, ಗಣೇಶ ನಿಲಯ, ಈಜಿಪುರ ಮುಖ್ಯ ರಸ್ತೆ. ಈಗಾಗಲೇ ಮಾಡಿದ ಆರ್ಡರ್‌ಗಳು ವಿಳಾಸದ ಸ್ವಂತ ಪ್ರತಿ ಉಳಿಸಿಕೊಳ್ಳುತ್ತವೆ.')}</p>${P.btn(L('Delete address', 'ವಿಳಾಸ ಅಳಿಸಿ'), { kind: 'danger', block: true, lg: true, icon: 'trash', attrs: 'data-to-state="deleted"' })}${P.btn(L('Keep it', 'ಇರಲಿ'), { kind: 'secondary', block: true, attrs: 'data-to-state="normal"' })}</div>`));
      return wrap(body);
    },
  });
})();

/* ---------- Add / edit address (F-C11, F-X04, F-X01 language switch, TC-673/674) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co;
  const MSG = {
    house: { required: ['House or door number required', 'ಮನೆ ಅಥವಾ ಬಾಗಿಲು ಸಂಖ್ಯೆ ಕಡ್ಡಾಯ'], maxlength: ['Too long: at most 100 characters', 'ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 100 ಅಕ್ಷರಗಳು'] },
    street: { maxlength: ['Too long: at most 100 characters', 'ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 100 ಅಕ್ಷರಗಳು'] },
    pin: { required: ['Enter the 6-digit PIN code', '6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ'], pattern: ['PIN code must be 6 digits', 'ಪಿನ್ ಕೋಡ್ 6 ಅಂಕಿಗಳಿರಬೇಕು'] },
    landmark: { required: ['Landmark required', 'ಹೆಗ್ಗುರುತು ಕಡ್ಡಾಯ'], maxlength: ['Too long: at most 100 characters', 'ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 100 ಅಕ್ಷರಗಳು'] },
    note: { maxlength: ['Too long: at most 200 characters', 'ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 200 ಅಕ್ಷರಗಳು'] },
    at: { required: ['Place the pin on the map', 'ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇರಿಸಿ'] },
    other: { required: ['Give this address a name, like Amma’s house', 'ಈ ವಿಳಾಸಕ್ಕೆ ಹೆಸರು ನೀಡಿ, ಉದಾ. ಅಮ್ಮನ ಮನೆ'] },
  };
  const long = (ch, n) => `${ch.repeat(8)}… (${n} ${L('characters', 'ಅಕ್ಷರಗಳು')})`;
  function mapField(v, err, tc, ctx) {
    const placed = !!v.at;
    const home = v.homeAt || [180, 110];
    return `<div class="field${err ? ' invalid' : ''}" data-pinfield${P.tcAttr(tc)}><label for="f-at">${L('Map pin', 'ನಕ್ಷೆ ಪಿನ್')} <span class="req" aria-hidden="true">*</span></label><span class="hint">${L('Drag the map so the pin sits on your gate', 'ಪಿನ್ ನಿಮ್ಮ ಗೇಟ್ ಮೇಲೆ ಬರುವಂತೆ ನಕ್ಷೆ ಸರಿಸಿ')}</span>
      <div class="card flat co-map" data-pinmap>${C.coMap(placed ? { home: true, homeAt: [home[0], home[1] + 24] } : { cross: true })}</div>
      <div class="row wrap" style="--g:8px">${P.btn(L('Use my location', 'ನನ್ನ ಸ್ಥಳ ಬಳಸಿ'), { kind: 'sea', icon: 'locate-fixed', attrs: 'data-place-pin' })}${P.btn(L('Place pin here', 'ಇಲ್ಲಿ ಪಿನ್ ಇರಿಸಿ'), { kind: 'secondary', icon: 'map-pin', attrs: 'data-place-pin' })}<span class="small muted" data-pin-txt>${placed ? esc(v.at) : L('Pin not placed yet', 'ಇನ್ನೂ ಪಿನ್ ಇರಿಸಿಲ್ಲ')}</span></div>
      <input class="sr-only" id="f-at" name="at" required value="${esc(v.at || '')}" tabindex="-1" data-msgs="${esc(JSON.stringify(MSG.at))}"><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(err || '')}</span></span></div>`;
  }
  function form(ctx, v = {}, err = {}, o = {}) {
    const lbl = v.label || 'home';
    const seg = `<div class="field${err.label ? ' invalid' : ''}"${P.tcAttr(err.labelTc)}><span class="flabel" style="font-size:14.5px;font-weight:680">${L('Save as', 'ಹೀಗೆ ಉಳಿಸಿ')} <span class="req">*</span></span><div class="co-seg" role="radiogroup">${['home', 'work', 'other'].map((k) => `<label><input class="sr-only" type="radio" name="label" value="${k}" required${lbl === k ? ' checked' : ''}>${ic(C.LABEL[k].icon)}${esc(L(...C.LABEL[k].t))}</label>`).join('')}</div><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(err.label || '')}</span></span></div>`;
    const tried = o.tried ? ' tried' : '';
    const next = ctx.q.pick === '1' ? ctx.href('customer/checkout') : ctx.href('customer/addresses', { state: 'saved' });
    return `<form data-validate="manual" data-addr-form data-next="${next}" class="stack${tried}" style="--g:14px">${o.tried ? P.errSummary().replace('err-summary"', 'err-summary show"') : P.errSummary()}${o.top || ''}
      <div class="grid t2" style="--g:14px;align-items:start"><div class="stack" style="--g:14px">
      ${seg}
      ${P.field({ name: 'other', label: L('Name for Other', 'ಇತರ ವಿಳಾಸದ ಹೆಸರು'), value: v.other || '', maxlength: 40, placeholder: L('e.g. Amma’s house', 'ಉದಾ. ಅಮ್ಮನ ಮನೆ'), hint: L('Needed when you choose Other', 'ಇತರ ಆಯ್ಕೆ ಮಾಡಿದಾಗ ಬೇಕು'), msgs: MSG.other, required: lbl === 'other' })}
      ${P.field({ name: 'house', label: L('House, flat or door number', 'ಮನೆ, ಫ್ಲ್ಯಾಟ್ ಅಥವಾ ಬಾಗಿಲು ಸಂಖ್ಯೆ'), required: true, maxlength: 100, value: v.house ?? '', error: err.house, tc: err.houseTc, msgs: MSG.house, icon: 'house' })}
      ${P.field({ name: 'street', label: L('Street or area', 'ರಸ್ತೆ ಅಥವಾ ಪ್ರದೇಶ'), maxlength: 100, value: v.street ?? '', msgs: MSG.street })}
      ${P.field({ name: 'pin', label: L('PIN code', 'ಪಿನ್ ಕೋಡ್'), required: true, inputmode: 'numeric', pattern: '[0-9]{6}', maxlength: 6, value: v.pin ?? '', error: err.pin, tc: err.pinTc, msgs: MSG.pin, hint: L('6 digits, e.g. 560034', '6 ಅಂಕಿಗಳು, ಉದಾ. 560034') })}
      ${P.field({ name: 'landmark', label: L('Landmark', 'ಹೆಗ್ಗುರುತು'), required: true, maxlength: 100, value: v.landmark ?? '', error: err.landmark, tc: err.landmarkTc, msgs: MSG.landmark, icon: 'flag', hint: L('Riders find you by this: a temple, shop, school or bus stop', 'ರೈಡರ್ ಇದರಿಂದ ಹುಡುಕುತ್ತಾರೆ: ದೇವಸ್ಥಾನ, ಅಂಗಡಿ, ಶಾಲೆ ಅಥವಾ ಬಸ್ ನಿಲ್ದಾಣ') })}
      </div><div class="stack" style="--g:14px">
      ${mapField(v, err.at, err.atTc, ctx)}
      ${P.field({ name: 'note', label: L('Note for the rider', 'ರೈಡರ್‌ಗೆ ಟಿಪ್ಪಣಿ'), type: 'textarea', rows: 2, maxlength: 200, value: v.note ?? '', error: err.note, tc: err.noteTc, msgs: MSG.note, hint: L('Up to 200 characters', '200 ಅಕ್ಷರಗಳವರೆಗೆ') })}
      ${C.voiceBox(v.voice || 'idle', { error: err.voice, tc: err.voiceTc, len: v.len, size: v.size, at: v.recAt, pct: v.recPct })}
      </div></div>
      ${o.after || ''}
      ${o.saving ? P.btn(L('Saving…', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…'), { block: true, lg: true, disabled: true, icon: 'loader-circle' }) : P.btn(L('Save address', 'ವಿಳಾಸ ಉಳಿಸಿ'), { type: 'submit', block: true, lg: true, icon: 'check' })}</form>`;
  }
  const A1 = () => P.address('ADR-001');
  const filled = () => { const a = A1(); return { label: a.label, house: a.house, street: a.street, pin: a.pin, landmark: a.landmark, note: a.note, at: `${a.lat}, ${a.lng}`, voice: 'recorded' }; };
  P.screen({
    id: 'customer/address-edit', app: 'customer', order: 62, flow: 'F-C11', features: ['F-C11', 'F-X04', 'F-X01', 'F-X07'], title: ['Add or edit address', 'ವಿಳಾಸ ಸೇರಿಸಿ ಅಥವಾ ತಿದ್ದಿ'], tab: 'account', roles: ['Customer (own addresses)'], next: ['customer/addresses'],
    states: [
      { id: 'normal', label: 'Add address', kind: 'normal', tcs: [] },
      { id: 'edit', label: 'Edit (order on the way)', kind: 'data', tcs: ['TC-477'] },
      { id: 'invalid', label: 'Form errors', kind: 'validation', tcs: ['TC-091', 'TC-092', 'TC-093', 'TC-094', 'TC-096', 'TC-462', 'TC-463', 'TC-464', 'TC-465', 'TC-466', 'TC-467'] },
      { id: 'accepted', label: 'Unusual inputs accepted', kind: 'edge', tcs: ['TC-097', 'TC-098', 'TC-473', 'TC-474', 'TC-475', 'TC-476', 'TC-479', 'TC-481', 'TC-483', 'TC-484', 'TC-485', 'TC-488', 'TC-489'] },
      { id: 'lake', label: 'Pin on a lake', kind: 'edge', tcs: ['TC-480'] },
      { id: 'outside', label: 'Outside delivery areas', kind: 'edge', tcs: ['TC-486', 'TC-487'] },
      { id: 'recording', label: 'Recording a voice note', kind: 'edge', tcs: ['TC-261', 'TC-263', 'TC-491', 'TC-490'] },
      { id: 'voice-errors', label: 'Voice note refused', kind: 'validation', tcs: ['TC-264', 'TC-265', 'TC-469', 'TC-470', 'TC-471', 'TC-472'] },
      { id: 'mic-denied', label: 'Microphone blocked', kind: 'edge', tcs: ['TC-262', 'TC-492'] },
      { id: 'slow', label: 'Weak 2G signal', kind: 'edge', tcs: ['TC-268'] },
      { id: 'lang-switch', label: 'Language switched mid-form', kind: 'edge', tcs: ['TC-246'] },
      { id: 'gone', label: 'Deleted on another phone', kind: 'error', tcs: ['TC-468'] },
      { id: 'other', label: "Another customer's address", kind: 'denied', tcs: ['TC-673', 'TC-674', 'TC-266'] },
      { id: 'saving', label: 'Saving', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not save', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const editing = ['edit', 'gone', 'lang-switch', 'slow', 'error', 'saving'].includes(s);
      const back = ctx.href('customer/addresses', ctx.q.pick === '1' ? { pick: 1 } : {});
      const wrap = (body) => C.page(ctx, { title: editing ? L('Edit address', 'ವಿಳಾಸ ತಿದ್ದಿ') : L('Add address', 'ವಿಳಾಸ ಸೇರಿಸಿ'), back, tab: 'account', body: `<div class="stack" style="--g:14px;max-width:960px;width:100%;margin:0 auto">${body}</div>` });
      if (s === 'other') return wrap(P.ui.denied({ title: L('Address not found', 'ವಿಳಾಸ ಸಿಗಲಿಲ್ಲ'), body: L('ADR-001 is not one of your addresses, so it cannot be opened or changed.', 'ADR-001 ನಿಮ್ಮ ವಿಳಾಸಗಳಲ್ಲಿ ಇಲ್ಲ, ಆದ್ದರಿಂದ ತೆರೆಯಲು ಅಥವಾ ಬದಲಿಸಲು ಆಗದು.'), tc: 'TC-673', action: P.btn(L('My addresses', 'ನನ್ನ ವಿಳಾಸಗಳು'), { href: ctx.href('customer/addresses'), icon: 'map-pin' }) }) + C.asWho(P.customer('CUS-002'))
        + C.proof('TC-674', L('Play the voice note link of ADR-001 (belongs to CUS-001)', 'ADR-001 ಧ್ವನಿ ಸಂದೇಶ ಲಿಂಕ್ ಪ್ಲೇ (CUS-001 ಅವರದು)'), L('Refused: only the customer, the assigned rider and the operator can play it', 'ತಿರಸ್ಕೃತ: ಗ್ರಾಹಕ, ನಿಯೋಜಿತ ರೈಡರ್ ಮತ್ತು ಆಪರೇಟರ್ ಮಾತ್ರ ಕೇಳಬಹುದು'), 'bad')
        + C.proof('TC-266', L('Another rider opens the same voice note link', 'ಬೇರೆ ರೈಡರ್ ಅದೇ ಧ್ವನಿ ಸಂದೇಶ ಲಿಂಕ್ ತೆರೆಯುತ್ತಾರೆ'), L('Refused: not the assigned rider', 'ತಿರಸ್ಕೃತ: ನಿಯೋಜಿತ ರೈಡರ್ ಅಲ್ಲ'), 'bad'));
      if (s === 'gone') return wrap(P.ui.error({ icon: 'map-pin-off', title: L('This address no longer exists', 'ಈ ವಿಳಾಸ ಈಗ ಇಲ್ಲ'), body: L('ADR-047 (House 33, Ganesh Nilaya) was deleted on your other phone. Nothing was saved.', 'ADR-047 (ಹೌಸ್ 33, ಗಣೇಶ ನಿಲಯ) ನಿಮ್ಮ ಇನ್ನೊಂದು ಫೋನ್‌ನಲ್ಲಿ ಅಳಿಸಲಾಗಿದೆ. ಏನೂ ಉಳಿಸಲಾಗಿಲ್ಲ.'), tc: 'TC-468', action: P.btn(L('Back to addresses', 'ವಿಳಾಸಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' }) }));
      if (s === 'edit') return wrap(form(ctx, filled(), {}, { top: P.banner('info', `<b>${L('Order #1021 is on its way to this address', 'ಆರ್ಡರ್ #1021 ಈ ವಿಳಾಸಕ್ಕೆ ಬರುತ್ತಿದೆ')}</b><br>${L('You can edit it; that order keeps the address it was placed with.', 'ನೀವು ತಿದ್ದಬಹುದು; ಆ ಆರ್ಡರ್ ಮಾಡಿದಾಗಿನ ವಿಳಾಸವನ್ನೇ ಉಳಿಸಿಕೊಳ್ಳುತ್ತದೆ.')}`, { tc: 'TC-477', icon: 'bike' }) }));
      if (s === 'saving') return wrap(form(ctx, filled(), {}, { saving: true }));
      if (s === 'error') return wrap(form(ctx, filled(), {}, { top: P.banner('err', `<b>${L('Address not saved', 'ವಿಳಾಸ ಉಳಿಸಲಾಗಲಿಲ್ಲ')}</b><br>${L('No internet. Everything you typed is still here; try again.', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ನೀವು ಟೈಪ್ ಮಾಡಿದ್ದೆಲ್ಲ ಇಲ್ಲೇ ಇದೆ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.')}`) }));
      if (s === 'lang-switch') return wrap(form(ctx, filled(), {}, { top: P.banner('ok', L('Language changed to English. Everything you typed is kept.', 'ಭಾಷೆ ಕನ್ನಡಕ್ಕೆ ಬದಲಾಗಿದೆ. ನೀವು ಟೈಪ್ ಮಾಡಿದ್ದೆಲ್ಲ ಉಳಿದಿದೆ.'), { tc: 'TC-246', icon: 'languages' }) }));
      if (s === 'slow') return wrap(form(ctx, { ...filled(), voice: 'uploading', len: '0:25', size: '200 KB' }, {}, { top: P.banner('warn', `<b>${L('Weak signal (2G)', 'ದುರ್ಬಲ ಸಿಗ್ನಲ್ (2G)')}</b><br>${L('The address is saved. The 25-second Kannada voice note keeps uploading and retries by itself; the rider can play it once it is up.', 'ವಿಳಾಸ ಉಳಿಸಲಾಗಿದೆ. 25 ಸೆಕೆಂಡ್ ಕನ್ನಡ ಧ್ವನಿ ಸಂದೇಶ ಅಪ್‌ಲೋಡ್ ಆಗುತ್ತಲೇ ಇದೆ, ತಾನಾಗಿಯೇ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುತ್ತದೆ; ಅಪ್‌ಲೋಡ್ ಆದ ನಂತರ ರೈಡರ್ ಕೇಳಬಹುದು.')}`, { tc: 'TC-268', icon: 'signal-low' }) }));
      if (s === 'invalid') return wrap(form(ctx, { label: 'home', house: '', street: '', pin: '56010', landmark: '', note: 'N'.repeat(201), at: '' },
        { house: L('House or door number required', 'ಮನೆ ಅಥವಾ ಬಾಗಿಲು ಸಂಖ್ಯೆ ಕಡ್ಡಾಯ'), houseTc: 'TC-092', pin: L('PIN code must be 6 digits', 'ಪಿನ್ ಕೋಡ್ 6 ಅಂಕಿಗಳಿರಬೇಕು'), pinTc: 'TC-466', landmark: L('Landmark required', 'ಹೆಗ್ಗುರುತು ಕಡ್ಡಾಯ'), landmarkTc: 'TC-091', at: L('Place the pin on the map', 'ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇರಿಸಿ'), atTc: 'TC-094', note: L('Too long: at most 200 characters (201 typed)', 'ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 200 ಅಕ್ಷರಗಳು (201 ಟೈಪ್ ಮಾಡಲಾಗಿದೆ)'), noteTc: 'TC-463' }, { tried: true })
        + C.proofs(L('Every input refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ನಮೂದುಗಳು ಮತ್ತು ತೋರಿಸುವ ಸಂದೇಶ'), [
          C.proof('TC-093', `${L('House', 'ಮನೆ')}: ${long('H', 101)}`, L('Too long: at most 100 characters', 'ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 100 ಅಕ್ಷರಗಳು'), 'bad'),
          C.proof('TC-462', `${L('Landmark', 'ಹೆಗ್ಗುರುತು')}: ${long('L', 101)} (CUS-003)`, L('Too long: at most 100 characters', 'ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 100 ಅಕ್ಷರಗಳು'), 'bad'),
          C.proof('TC-463', `${L('Rider note', 'ರೈಡರ್ ಟಿಪ್ಪಣಿ')}: ${long('N', 201)} (CUS-004)`, L('Too long: at most 200 characters', 'ತುಂಬಾ ಉದ್ದ: ಗರಿಷ್ಠ 200 ಅಕ್ಷರಗಳು'), 'bad'),
          C.proof('TC-465', `${L('Label', 'ಲೇಬಲ್')}: “office” (CUS-005)`, L('Invalid label: choose Home, Work or Other', 'ತಪ್ಪು ಲೇಬಲ್: ಮನೆ, ಕೆಲಸ ಅಥವಾ ಇತರ ಆಯ್ಕೆಮಾಡಿ'), 'bad'),
          C.proof('TC-466', `${L('PIN code', 'ಪಿನ್ ಕೋಡ್')}: 56010 (CUS-010)`, L('PIN code must be 6 digits', 'ಪಿನ್ ಕೋಡ್ 6 ಅಂಕಿಗಳಿರಬೇಕು'), 'bad'),
          C.proof('TC-467', `${L('PIN code', 'ಪಿನ್ ಕೋಡ್')}: 560999 (CUS-013)`, L('Unknown PIN code', 'ಗೊತ್ತಿಲ್ಲದ ಪಿನ್ ಕೋಡ್') + C.tbc(), 'bad'),
          C.proof('TC-096', `${L('Map pin', 'ನಕ್ಷೆ ಪಿನ್')}: ${L('latitude', 'ಅಕ್ಷಾಂಶ')} 40.5`, L('Invalid location: the pin must be in India', 'ತಪ್ಪು ಸ್ಥಳ: ಪಿನ್ ಭಾರತದಲ್ಲಿರಬೇಕು'), 'bad'),
          C.proof('TC-464', `${L('Map pin', 'ನಕ್ಷೆ ಪಿನ್')}: 12.9719, 60.1 (CUS-005)`, L('Invalid location: longitude must be 68 to 98', 'ತಪ್ಪು ಸ್ಥಳ: ರೇಖಾಂಶ 68 ರಿಂದ 98 ಇರಬೇಕು'), 'bad'),
          C.proof(['TC-091', 'TC-092', 'TC-094'], L('Landmark empty · House empty · No map pin', 'ಹೆಗ್ಗುರುತು ಖಾಲಿ · ಮನೆ ಖಾಲಿ · ನಕ್ಷೆ ಪಿನ್ ಇಲ್ಲ'), L('“Landmark required” · “House or door number required” · “Place the pin on the map”', '“ಹೆಗ್ಗುರುತು ಕಡ್ಡಾಯ” · “ಮನೆ ಅಥವಾ ಬಾಗಿಲು ಸಂಖ್ಯೆ ಕಡ್ಡಾಯ” · “ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇರಿಸಿ”'), 'bad'),
        ]));
      if (s === 'accepted') {
        const ok = L('Saved', 'ಉಳಿಸಲಾಗಿದೆ');
        return wrap(P.banner('ok', L('All of these were saved. What is shown to riders and kitchens is plain text.', 'ಇವೆಲ್ಲವೂ ಉಳಿಸಲಾಗಿದೆ. ರೈಡರ್ ಮತ್ತು ಅಡುಗೆಮನೆಗೆ ಸರಳ ಪಠ್ಯವಾಗಿ ತೋರಿಸಲಾಗುತ್ತದೆ.')) + `<div class="grid t2" style="--g:8px">${[
          C.proof('TC-097', L('Landmark only: “end of the mud road behind Kaikondrahalli lake”, no street, Kannada voice note (ADR-032)', 'ಹೆಗ್ಗುರುತು ಮಾತ್ರ: “end of the mud road behind Kaikondrahalli lake”, ರಸ್ತೆ ಇಲ್ಲ, ಕನ್ನಡ ಧ್ವನಿ ಸಂದೇಶ (ADR-032)'), L('Saved; the rider gets the landmark, pin and voice note', 'ಉಳಿಸಲಾಗಿದೆ; ರೈಡರ್‌ಗೆ ಹೆಗ್ಗುರುತು, ಪಿನ್ ಮತ್ತು ಧ್ವನಿ ಸಂದೇಶ ಸಿಗುತ್ತದೆ')),
          C.proof('TC-098', `<span lang="kn">ಬಾಗಿಲು 12, 5ನೇ ಮುಖ್ಯ ರಸ್ತೆ, ಕೋರಮಂಗಲ 4ನೇ ಬ್ಲಾಕ್</span> (ADR-029)`, L('Saved and shown correctly in Kannada script', 'ಉಳಿಸಲಾಗಿದೆ ಮತ್ತು ಕನ್ನಡ ಲಿಪಿಯಲ್ಲಿ ಸರಿಯಾಗಿ ತೋರಿಸಲಾಗಿದೆ')),
          C.proof('TC-473', L('Other: “Amma’s house”, Door 4-210, no street, 560068 (CUS-003)', 'ಇತರ: “Amma’s house”, Door 4-210, ರಸ್ತೆ ಇಲ್ಲ, 560068 (CUS-003)'), L('Accepted: street is optional; Other has its name', 'ಸ್ವೀಕೃತ: ರಸ್ತೆ ಐಚ್ಛಿಕ; ಇತರಕ್ಕೆ ಹೆಸರಿದೆ')),
          C.proof('TC-474', `${L('House', 'ಮನೆ')}: ${long('H', 100)} (CUS-008)`, L('Accepted at the 100-character limit', '100 ಅಕ್ಷರ ಮಿತಿಯಲ್ಲಿ ಸ್ವೀಕೃತ')),
          C.proof('TC-484', `${L('Rider note', 'ರೈಡರ್ ಟಿಪ್ಪಣಿ')}: ${long('N', 200)} (CUS-012)`, L('Accepted at the 200-character limit', '200 ಅಕ್ಷರ ಮಿತಿಯಲ್ಲಿ ಸ್ವೀಕೃತ')),
          C.proof('TC-475', L('Old farmhouse, landmark only, pin 12.9116, 77.6758, Kannada voice note, weak signal (CUS-035)', 'ಹಳೆಯ ತೋಟದ ಮನೆ, ಹೆಗ್ಗುರುತು ಮಾತ್ರ, ಪಿನ್ 12.9116, 77.6758, ಕನ್ನಡ ಧ್ವನಿ, ದುರ್ಬಲ ಸಿಗ್ನಲ್ (CUS-035)'), L('Accepted; about 4.0 km from the HSR Layout zone centre, on the zone edge', 'ಸ್ವೀಕೃತ; HSR ಲೇಔಟ್ ವಲಯ ಕೇಂದ್ರದಿಂದ ಸುಮಾರು 4.0 ಕಿಮೀ, ವಲಯದ ಅಂಚಿನಲ್ಲಿ')),
          C.proof('TC-476', L('PIN 560001 (MG Road) with the pin at Adugodi (CUS-011)', 'ಪಿನ್ 560001 (MG ರಸ್ತೆ), ನಕ್ಷೆ ಪಿನ್ ಅಡುಗೋಡಿಯಲ್ಲಿ (CUS-011)'), L('Accepted; the operator checks the PIN code against the map pin', 'ಸ್ವೀಕೃತ; ಆಪರೇಟರ್ ಪಿನ್ ಕೋಡ್ ಅನ್ನು ನಕ್ಷೆ ಪಿನ್‌ನೊಂದಿಗೆ ಪರಿಶೀಲಿಸುತ್ತಾರೆ') + C.tbc()),
          C.proof('TC-479', L('Pin 3.5 km from the typed landmark “Near Madiwala market” (CUS-003)', 'ಟೈಪ್ ಮಾಡಿದ ಹೆಗ್ಗುರುತಿನಿಂದ 3.5 ಕಿಮೀ ದೂರದ ಪಿನ್ (CUS-003)'), L('Accepted; the operator is warned', 'ಸ್ವೀಕೃತ; ಆಪರೇಟರ್‌ಗೆ ಎಚ್ಚರಿಕೆ') + C.tbc()),
          C.proof('TC-481', L('Rider note: “Call my son on 9000002104 when near” (CUS-005)', 'ರೈಡರ್ ಟಿಪ್ಪಣಿ: “Call my son on 9000002104 when near” (CUS-005)'), ok),
          C.proof('TC-483', L('Same address saved twice: House 33, Ganesh Nilaya (CUS-006)', 'ಅದೇ ವಿಳಾಸ ಎರಡು ಬಾರಿ: House 33, Ganesh Nilaya (CUS-006)'), L('Accepted, or the saved one is offered', 'ಸ್ವೀಕೃತ, ಅಥವಾ ಉಳಿಸಿದ್ದನ್ನು ಸೂಚಿಸಲಾಗುತ್ತದೆ') + C.tbc()),
          C.proof('TC-485', L('House “aaaa”, landmark “aaaa” (CUS-014)', 'ಮನೆ “aaaa”, ಹೆಗ್ಗುರುತು “aaaa” (CUS-014)'), L('Accepted today; the operator may ask for a real landmark', 'ಈಗ ಸ್ವೀಕೃತ; ಆಪರೇಟರ್ ನಿಜವಾದ ಹೆಗ್ಗುರುತು ಕೇಳಬಹುದು') + C.tbc()),
          C.proof('TC-488', L('Landmark “DIGIPIN 4P3-JK8-52C7” (CUS-017)', 'ಹೆಗ್ಗುರುತು “DIGIPIN 4P3-JK8-52C7” (CUS-017)'), L('Accepted as landmark text; the map pin is still required', 'ಹೆಗ್ಗುರುತು ಪಠ್ಯವಾಗಿ ಸ್ವೀಕೃತ; ನಕ್ಷೆ ಪಿನ್ ಇನ್ನೂ ಕಡ್ಡಾಯ') + C.tbc()),
          C.proof('TC-489', `${L('Landmark', 'ಹೆಗ್ಗುರುತು')}: <code>${esc('<script>alert(123)</script>')}</code> (CUS-018)`, L('Accepted; shown to the rider and kitchen as plain text, never run', 'ಸ್ವೀಕೃತ; ರೈಡರ್ ಮತ್ತು ಅಡುಗೆಮನೆಗೆ ಸರಳ ಪಠ್ಯವಾಗಿ, ಎಂದೂ ಚಲಿಸುವುದಿಲ್ಲ')),
        ].join('')}</div>`);
      }
      if (s === 'lake') return wrap(form(ctx, { label: 'home', house: 'Flat 304', street: 'Outer Ring Road, Bellandur', pin: '560103', landmark: 'Near Bellandur lake bund', at: '12.935, 77.66', homeAt: [54, 16] }, {}, { top: P.banner('warn', `<b>${L('Your pin is in Bellandur lake', 'ನಿಮ್ಮ ಪಿನ್ ಬೆಳ್ಳಂದೂರು ಕೆರೆಯಲ್ಲಿದೆ')}</b><br>${L('Move the pin onto your building so the rider can reach it', 'ರೈಡರ್ ತಲುಪಲು ಪಿನ್ ಅನ್ನು ನಿಮ್ಮ ಕಟ್ಟಡದ ಮೇಲೆ ಸರಿಸಿ')}${C.tbc()}.`, { tc: 'TC-480', icon: 'waves-horizontal' }) }));
      if (s === 'outside') return wrap(form(ctx, { label: 'home', house: 'House 21', street: '24th Main, JP Nagar 3rd Phase', pin: '560078', landmark: 'Near JP Nagar 3rd Phase bus stop', at: '12.9077, 77.5851' }, {}, { top: P.banner('err', `<b>${L('Outside our delivery areas', 'ನಮ್ಮ ಡೆಲಿವರಿ ಪ್ರದೇಶಗಳ ಹೊರಗೆ')}</b><br>${L('JP Nagar 3rd Phase is about 5.3 km from Koramangala, outside every zone. Refused once delivery zones are set (Part B).', 'JP ನಗರ 3ನೇ ಹಂತ ಕೋರಮಂಗಲದಿಂದ ಸುಮಾರು 5.3 ಕಿಮೀ, ಎಲ್ಲಾ ವಲಯಗಳ ಹೊರಗೆ. ಡೆಲಿವರಿ ವಲಯಗಳು ಸಿದ್ಧವಾದ ನಂತರ ತಿರಸ್ಕೃತ (ಭಾಗ B).')}`, { tc: 'TC-486', icon: 'map-pin-off' }) + C.proof('TC-487', L('Work: Office 4B, Outer Ring Road, Marathahalli, 560037 (CUS-016)', 'ಕೆಲಸ: Office 4B, Outer Ring Road, Marathahalli, 560037 (CUS-016)'), L('Refused once zones are set: about 6.5 km from Indiranagar, outside every zone', 'ವಲಯಗಳು ಸಿದ್ಧವಾದ ನಂತರ ತಿರಸ್ಕೃತ: ಇಂದಿರಾನಗರದಿಂದ ಸುಮಾರು 6.5 ಕಿಮೀ, ಎಲ್ಲಾ ವಲಯಗಳ ಹೊರಗೆ'), 'bad') }));
      if (s === 'recording') return wrap(form(ctx, { ...filled(), voice: 'recording', recAt: '0:30', recPct: 100 }, { voiceTc: ['TC-263', 'TC-491'] }, { top: P.banner('info', L('Recording stopped by itself at 30 seconds and the note was kept.', 'ರೆಕಾರ್ಡಿಂಗ್ 30 ಸೆಕೆಂಡ್‌ನಲ್ಲಿ ತಾನಾಗಿಯೇ ನಿಂತಿತು ಮತ್ತು ಸಂದೇಶ ಉಳಿಸಲಾಗಿದೆ.'), { tc: ['TC-263', 'TC-491'], icon: 'timer' }),
        after: C.proofs(L('Voice notes that save', 'ಉಳಿಯುವ ಧ್ವನಿ ಸಂದೇಶಗಳು'), [C.proof('TC-261', L('A 10-second note, saved with the address (ADR-032)', '10 ಸೆಕೆಂಡ್ ಸಂದೇಶ, ವಿಳಾಸದೊಂದಿಗೆ ಉಳಿಸಲಾಗಿದೆ (ADR-032)'), L('Saved; the rider can play it from the job', 'ಉಳಿಸಲಾಗಿದೆ; ರೈಡರ್ ಕೆಲಸದಿಂದ ಕೇಳಬಹುದು')), C.proof('TC-491', L('Customer keeps talking past 30 s (WebM, 130 KB)', 'ಗ್ರಾಹಕರು 30 ಸೆ ಮೀರಿ ಮಾತನಾಡುತ್ತಾರೆ (WebM, 130 KB)'), L('Stops at 30 s and is saved', '30 ಸೆ ನಲ್ಲಿ ನಿಂತು ಉಳಿಯುತ್ತದೆ')), C.proof('TC-490', L('WebM of exactly 600 KB (614,400 bytes), 30 s', 'ನಿಖರವಾಗಿ 600 KB (614,400 ಬೈಟ್) WebM, 30 ಸೆ'), L('Saved: 600 KB is the maximum', 'ಉಳಿಸಲಾಗಿದೆ: 600 KB ಗರಿಷ್ಠ'))]) }));
      if (s === 'voice-errors') return wrap(form(ctx, { ...filled(), voice: 'idle' }, { voice: L('Refused: the file is over 600 KB (614,401 bytes)', 'ತಿರಸ್ಕೃತ: ಫೈಲ್ 600 KB ಗಿಂತ ದೊಡ್ಡದು (614,401 ಬೈಟ್)'), voiceTc: ['TC-469', 'TC-264'] }, {
        after: C.proofs(L('Voice notes refused', 'ತಿರಸ್ಕರಿಸಿದ ಧ್ವನಿ ಸಂದೇಶಗಳು'), [
          C.proof(['TC-469', 'TC-264'], L('WebM of 614,401 bytes, 30 s', '614,401 ಬೈಟ್ WebM, 30 ಸೆ'), L('Refused: over 600 KB', 'ತಿರಸ್ಕೃತ: 600 KB ಮೀರಿದೆ'), 'bad'),
          C.proof('TC-470', L('MP3, 200 KB, 20 s', 'MP3, 200 KB, 20 ಸೆ'), L('Refused: only WebM, Ogg and MP4 audio', 'ತಿರಸ್ಕೃತ: WebM, Ogg ಮತ್ತು MP4 ಆಡಿಯೊ ಮಾತ್ರ'), 'bad'),
          C.proof(['TC-471', 'TC-265'], L('Says audio/webm but is a text file (5 KB)', 'audio/webm ಎಂದು ಹೇಳುವ ಪಠ್ಯ ಫೈಲ್ (5 KB)'), L('Refused: the content is checked, not the label', 'ತಿರಸ್ಕೃತ: ಲೇಬಲ್ ಅಲ್ಲ, ವಿಷಯ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ'), 'bad'),
          C.proof('TC-472', L('Empty recording, 0 bytes, 0 s', 'ಖಾಲಿ ರೆಕಾರ್ಡಿಂಗ್, 0 ಬೈಟ್, 0 ಸೆ'), L('Refused; the typed landmark still saves', 'ತಿರಸ್ಕೃತ; ಟೈಪ್ ಮಾಡಿದ ಹೆಗ್ಗುರುತು ಉಳಿಯುತ್ತದೆ'), 'bad'),
        ]) }));
      if (s === 'mic-denied') return wrap(form(ctx, { ...filled(), voice: 'denied' }, { voiceTc: ['TC-262', 'TC-492'] }, { after: P.banner('ok', L('You can still save this address: the typed landmark is enough.', 'ಈ ವಿಳಾಸ ಉಳಿಸಬಹುದು: ಟೈಪ್ ಮಾಡಿದ ಹೆಗ್ಗುರುತು ಸಾಕು.'), { tc: ['TC-262', 'TC-492'] }) }));
      return wrap(form(ctx, { label: 'home' }));
    },
    mount(root, ctx) {
      const f = root.querySelector('[data-addr-form]'); if (!f) return;
      const other = f.querySelector('input[name=other]');
      const syncOther = () => { const v = f.querySelector('input[name=label]:checked')?.value; if (other) other.required = v === 'other'; };
      f.addEventListener('change', (e) => { if (e.target.name === 'label') syncOther(); }); syncOther();
      f.querySelectorAll('[data-place-pin]').forEach((b) => b.addEventListener('click', () => {
        const inp = f.querySelector('input[name=at]'); inp.value = '12.935054, 77.61247';
        f.querySelector('[data-pinmap]').innerHTML = C.coMap({ home: true, homeAt: [180, 134] });
        f.querySelector('[data-pin-txt]').textContent = inp.value;
        const fld = f.querySelector('[data-pinfield]'); fld.classList.remove('invalid');
      }));
      // PIN codes are checked against the delivery city's range (Bengaluru in the test data: 560001 to 560299; ADR-054, DQ-21).
      const pin = f.querySelector('input[name=pin]');
      const syncPin = () => { const v = pin.value.trim(); pin.setCustomValidity(/^\d{6}$/.test(v) && !(+v >= 560001 && +v <= 560299) ? L('Unknown PIN code: Bengaluru PIN codes run from 560001 to 560299', 'ಗೊತ್ತಿಲ್ಲದ ಪಿನ್ ಕೋಡ್: ಬೆಂಗಳೂರು ಪಿನ್ ಕೋಡ್‌ಗಳು 560001 ರಿಂದ 560299') : ''); };
      if (pin) { pin.addEventListener('input', syncPin); syncPin(); }
      C.wireVoice(f);
      P.validate(f, (d) => {
        const at = String(d.at || '').split(',').map((x) => x.trim());
        const own = ctx.q.id && P.D.addresses.some((x) => x.id === ctx.q.id && x.customer === C.ME.id);
        P.store.newAddr = { id: own ? ctx.q.id : P.newAddrId(), label: d.label || 'home', labelName: d.label === 'other' ? (d.other || '').trim() : '', house: (d.house || '').trim(), street: (d.street || '').trim(), pin: (d.pin || '').trim(), landmark: (d.landmark || '').trim(), note: (d.note || '').trim(), lat: at[0] || '', lng: at[1] || '', customer: C.ME.id };
        P.store.newAddr.customer = C.ME.id;
        P.saveAddr(P.store.newAddr);
        if (P.setCustPrefs) P.setCustPrefs({ addr: P.store.newAddr.id });
        try { sessionStorage.setItem('hp.newAddr', JSON.stringify(P.store.newAddr)); } catch (e) { /* storage blocked */ }
        location.hash = f.dataset.next;
      });
    },
  });
})();

/* ---------- Delete account and data consent (F-C12, DPDP) ---------- */
(function () {
  const P = window.P, { esc, icon: ic, L } = P, C = P.co;
  P.screen({
    id: 'customer/delete-account', app: 'customer', order: 63, flow: 'F-C12', features: ['F-C12', 'F-C06', 'F-X07'], title: ['Delete account', 'ಖಾತೆ ಅಳಿಸಿ'], tab: 'account', roles: ['Customer (own account only)'], next: ['customer/login'],
    states: [
      { id: 'normal', label: 'What is deleted', kind: 'normal', tcs: [] },
      { id: 'unconfirmed', label: 'Not confirmed', kind: 'validation', tcs: ['TC-496'] },
      { id: 'confirm', label: 'Final confirm', kind: 'normal', tcs: [] },
      { id: 'done', label: 'Account deleted', kind: 'success', tcs: ['TC-099', 'TC-493', 'TC-433', 'TC-503'] },
      { id: 'active-order', label: 'Order on the way', kind: 'denied', tcs: ['TC-100', 'TC-494'] },
      { id: 'refund-pending', label: 'Refund pending', kind: 'edge', tcs: ['TC-501'] },
      { id: 'twice', label: 'Confirm tapped twice', kind: 'edge', tcs: ['TC-497'] },
      { id: 'shared', label: 'Number is also a restaurant login', kind: 'edge', tcs: ['TC-105', 'TC-499'] },
      { id: 'after', label: 'Signing in again', kind: 'edge', tcs: ['TC-101', 'TC-500', 'TC-504'] },
      { id: 'other-phone', label: 'Old session on a second phone', kind: 'denied', tcs: ['TC-498'] },
      { id: 'other', label: "Another customer's account", kind: 'denied', tcs: ['TC-104', 'TC-495'] },
      { id: 'deleting', label: 'Deleting', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not delete', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const back = ctx.href('customer/account');
      const wrap = (body, overlay, noTabs) => C.page(ctx, { title: L('Delete account', 'ಖಾತೆ ಅಳಿಸಿ'), back: noTabs ? null : back, tab: 'account', noTabs, overlay, body: `<div class="stack" style="--g:14px;max-width:640px;width:100%;margin:0 auto">${body}</div>` });
      const li = (icon, t) => `<li class="row top" style="--g:10px">${ic(icon, 'i-14')}<span>${t}</span></li>`;
      const what = `<div class="card co-card"><h3>${L('What happens', 'ಏನಾಗುತ್ತದೆ')}</h3><ul class="stack small" style="--g:8px;list-style:none;margin:0;padding:0">
        ${li('trash', L('Removed: your name, saved addresses and voice notes', 'ತೆಗೆಯಲಾಗುತ್ತದೆ: ನಿಮ್ಮ ಹೆಸರು, ಉಳಿಸಿದ ವಿಳಾಸಗಳು ಮತ್ತು ಧ್ವನಿ ಸಂದೇಶಗಳು'))}
        ${li('receipt-text', L('Kept: past orders, without your name or phone, for tax and refund records', 'ಉಳಿಯುತ್ತವೆ: ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು, ನಿಮ್ಮ ಹೆಸರು ಅಥವಾ ಫೋನ್ ಇಲ್ಲದೆ, ತೆರಿಗೆ ಮತ್ತು ಮರುಪಾವತಿ ದಾಖಲೆಗಾಗಿ'))}
        ${li('log-out', L('You are signed out on every phone', 'ಎಲ್ಲಾ ಫೋನ್‌ಗಳಲ್ಲಿ ಸೈನ್ ಔಟ್ ಆಗುತ್ತೀರಿ'))}
        ${li('bell-off', L('No more WhatsApp or SMS messages', 'ಇನ್ನು WhatsApp ಅಥವಾ SMS ಸಂದೇಶಗಳಿಲ್ಲ'))}</ul></div>`;
      const consent = `<div class="card co-card small"><h3>${L('Your consent', 'ನಿಮ್ಮ ಒಪ್ಪಿಗೆ')}</h3><p class="muted">${L('You agreed to the privacy notice when you signed in with 9000002100. WhatsApp updates: On. You can turn this off any time in Account.', '9000002100 ನೊಂದಿಗೆ ಸೈನ್ ಇನ್ ಆದಾಗ ಗೌಪ್ಯತಾ ಸೂಚನೆಗೆ ಒಪ್ಪಿದ್ದೀರಿ. WhatsApp ಮಾಹಿತಿ: ಆನ್. ಖಾತೆಯಲ್ಲಿ ಯಾವಾಗ ಬೇಕಾದರೂ ಆಫ್ ಮಾಡಬಹುದು.')}</p></div>`;
      const form = (bad, top = '') => `<form data-validate data-success="confirm" class="stack${bad ? ' tried' : ''}" style="--g:12px">${bad ? P.errSummary().replace('err-summary"', 'err-summary show"') : P.errSummary()}${top}
        <div class="field${bad ? ' invalid' : ''}"${P.tcAttr(bad ? 'TC-496' : null)}><label class="check"><input type="checkbox" id="f-understand" name="understand" required data-msgs="${esc(JSON.stringify({ required: ['Tick to confirm first', 'ಮೊದಲು ಗುರುತು ಹಾಕಿ ದೃಢೀಕರಿಸಿ'] }))}"><span>${L('I understand this cannot be undone', 'ಇದನ್ನು ಹಿಂಪಡೆಯಲು ಆಗುವುದಿಲ್ಲ ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ')} <span class="req">*</span></span></label><span class="err-msg" role="alert">${ic('circle-alert')}<span>${bad ? L('Tick to confirm first', 'ಮೊದಲು ಗುರುತು ಹಾಕಿ ದೃಢೀಕರಿಸಿ') : ''}</span></span></div>
        ${P.btn(L('Delete my account', 'ನನ್ನ ಖಾತೆ ಅಳಿಸಿ'), { type: 'submit', kind: 'danger', block: true, lg: true, icon: 'user-round-x' })}${P.btn(L('Keep my account', 'ನನ್ನ ಖಾತೆ ಇರಲಿ'), { kind: 'secondary', block: true, href: back })}</form>`;
      const refused = (title, body, tc, icon = 'ban') => P.banner('err', `<b>${esc(title)}</b><br>${body}`, { tc, icon });
      if (s === 'other') return wrap(P.ui.denied({ title: L('You can delete only your own account', 'ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಮಾತ್ರ ಅಳಿಸಬಹುದು'), body: L('A delete request sent with CUS-002’s id was refused. Nothing was deleted.', 'CUS-002 ಐಡಿಯೊಂದಿಗೆ ಕಳುಹಿಸಿದ ಅಳಿಸುವ ವಿನಂತಿ ತಿರಸ್ಕೃತ. ಏನೂ ಅಳಿಸಲಾಗಿಲ್ಲ.'), tc: ['TC-104', 'TC-495'] }) + C.asWho(C.ME));
      if (s === 'other-phone') return wrap(P.ui.denied({ title: L('This account was deleted', 'ಈ ಖಾತೆ ಅಳಿಸಲಾಗಿದೆ'), body: L('You have been signed out on this phone too. No orders, addresses or details are shown.', 'ಈ ಫೋನ್‌ನಲ್ಲೂ ಸೈನ್ ಔಟ್ ಆಗಿದ್ದೀರಿ. ಯಾವುದೇ ಆರ್ಡರ್, ವಿಳಾಸ ಅಥವಾ ವಿವರ ತೋರಿಸುವುದಿಲ್ಲ.'), tc: 'TC-498', action: P.btn(L('Sign in', 'ಸೈನ್ ಇನ್'), { href: ctx.href('customer/login'), lg: true }) }), null, true);
      if (s === 'done') return wrap(P.ui.success({ title: L('Account deleted', 'ಖಾತೆ ಅಳಿಸಲಾಗಿದೆ'), body: L('You are signed out. Your name, addresses and voice notes are removed. Past orders are kept without your name or phone.', 'ನೀವು ಸೈನ್ ಔಟ್ ಆಗಿದ್ದೀರಿ. ನಿಮ್ಮ ಹೆಸರು, ವಿಳಾಸಗಳು ಮತ್ತು ಧ್ವನಿ ಸಂದೇಶಗಳನ್ನು ತೆಗೆಯಲಾಗಿದೆ. ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು ನಿಮ್ಮ ಹೆಸರು ಅಥವಾ ಫೋನ್ ಇಲ್ಲದೆ ಉಳಿದಿವೆ.'), tc: ['TC-099', 'TC-493'], action: P.btn(L('Start a new account', 'ಹೊಸ ಖಾತೆ ಪ್ರಾರಂಭಿಸಿ'), { href: ctx.href('customer/login'), lg: true }) })
        + `<p class="small muted"${P.tcAttr('TC-433')}>${ic('bell-off', 'i-14')} ${L('No more messages go to this number: the “order 1001 delivered” WhatsApp was not sent.', 'ಈ ಸಂಖ್ಯೆಗೆ ಇನ್ನು ಸಂದೇಶ ಹೋಗುವುದಿಲ್ಲ: “ಆರ್ಡರ್ 1001 ತಲುಪಿದೆ” WhatsApp ಕಳುಹಿಸಲಾಗಿಲ್ಲ.')}</p>`
        + `<p class="small muted"${P.tcAttr('TC-503')}>${ic('undo-2', 'i-14')} ${L('Undo is not possible in the app. Proposed: a 7-day grace period by calling support', 'ಆ್ಯಪ್‌ನಲ್ಲಿ ಹಿಂಪಡೆಯಲು ಆಗದು. ಪ್ರಸ್ತಾವಿತ: ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ 7 ದಿನಗಳ ಅವಕಾಶ')}${C.tbc()}.</p>`, null, true);
      if (s === 'twice') return wrap(P.ui.success({ icon: 'info', title: L('Account already deleted', 'ಖಾತೆ ಈಗಾಗಲೇ ಅಳಿಸಲಾಗಿದೆ'), body: L('Confirm was tapped again after the account was gone (CUS-020). Nothing else happened.', 'ಖಾತೆ ಅಳಿದ ನಂತರ ಮತ್ತೆ ದೃಢೀಕರಿಸಿ ಒತ್ತಲಾಗಿದೆ (CUS-020). ಬೇರೇನೂ ಆಗಿಲ್ಲ.'), tc: 'TC-497' }), null, true);
      if (s === 'after') return wrap(P.ui.success({ icon: 'user-round', title: L('Welcome! This is a new account', 'ಸ್ವಾಗತ! ಇದು ಹೊಸ ಖಾತೆ'), body: L('Signed in again with 9000002117 a week after deleting. Old orders are not shown.', 'ಅಳಿಸಿದ ಒಂದು ವಾರದ ನಂತರ 9000002117 ನೊಂದಿಗೆ ಮತ್ತೆ ಸೈನ್ ಇನ್. ಹಳೆಯ ಆರ್ಡರ್‌ಗಳು ತೋರಿಸುವುದಿಲ್ಲ.'), tc: ['TC-101', 'TC-500'] })
        + `<div class="grid t2" style="--g:10px"><div class="card co-card"${P.tcAttr(['TC-101', 'TC-500'])}><b>${L('My orders', 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು')}</b><p class="small muted">${L('No orders yet', 'ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್ ಇಲ್ಲ')}</p></div><div class="card co-card"><b>${L('Saved addresses', 'ಉಳಿಸಿದ ವಿಳಾಸಗಳು')}</b><p class="small muted">${L('None', 'ಯಾವುದೂ ಇಲ್ಲ')}</p></div></div>`
        + C.proof('TC-504', L('Sign-in code asked for just before deletion (CUS-019), typed just after it', 'ಅಳಿಸುವ ಮೊದಲು ಕೇಳಿದ ಕೋಡ್ (CUS-019), ನಂತರ ಟೈಪ್ ಮಾಡಲಾಗಿದೆ'), L('Code refused; a new code starts a fresh account', 'ಕೋಡ್ ತಿರಸ್ಕೃತ; ಹೊಸ ಕೋಡ್ ಹೊಸ ಖಾತೆ ಪ್ರಾರಂಭಿಸುತ್ತದೆ') + C.tbc(), 'bad'));
      if (s === 'active-order') return wrap(refused(L('Not yet: you have an order on the way', 'ಈಗ ಆಗದು: ನಿಮ್ಮ ಆರ್ಡರ್ ದಾರಿಯಲ್ಲಿದೆ'), L('Order #1015 is still Placed. You can delete your account once it is finished.', 'ಆರ್ಡರ್ #1015 ಇನ್ನೂ ಆರ್ಡರ್ ಹಂತದಲ್ಲಿದೆ. ಅದು ಮುಗಿದ ನಂತರ ಖಾತೆ ಅಳಿಸಬಹುದು.'), ['TC-100', 'TC-494'], 'bike') + C.mini(P.order(1015)) + P.btn(L('View order', 'ಆರ್ಡರ್ ನೋಡಿ'), { href: ctx.href('customer/order', { no: 1015 }), kind: 'secondary', block: true }) + P.btn(L('Delete my account', 'ನನ್ನ ಖಾತೆ ಅಳಿಸಿ'), { kind: 'danger', block: true, lg: true, disabled: true, icon: 'lock' }));
      if (s === 'refund-pending') return wrap(P.banner('warn', `<b>${L('A refund is still being processed', 'ಮರುಪಾವತಿ ಇನ್ನೂ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿದೆ')}</b><br>${L('₹270 for order #1033 (CUS-013). Proposed: deletion waits until the refund finishes, or the account is deleted and the refund record is kept', 'ಆರ್ಡರ್ #1033 ಗೆ ₹270 (CUS-013). ಪ್ರಸ್ತಾವಿತ: ಮರುಪಾವತಿ ಮುಗಿಯುವವರೆಗೆ ಅಳಿಸುವುದು ಕಾಯುತ್ತದೆ, ಅಥವಾ ಖಾತೆ ಅಳಿಸಿ ಮರುಪಾವತಿ ದಾಖಲೆ ಉಳಿಸಲಾಗುತ್ತದೆ')}${C.tbc()}.`, { tc: 'TC-501', icon: 'indian-rupee' }) + C.mini(P.order(1033)) + what);
      if (s === 'shared') return wrap(P.banner('info', `<b>${L('9000000399 is also a restaurant login', '9000000399 ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಕೂಡ ಆಗಿದೆ')}</b><br>${L('A son is deleting his mother’s customer account on her phone. Only the customer account is deleted; his restaurant login on the same number keeps working.', 'ಮಗ ತನ್ನ ತಾಯಿಯ ಫೋನ್‌ನಲ್ಲಿ ಅವರ ಗ್ರಾಹಕ ಖಾತೆ ಅಳಿಸುತ್ತಿದ್ದಾರೆ. ಗ್ರಾಹಕ ಖಾತೆ ಮಾತ್ರ ಅಳಿಯುತ್ತದೆ; ಅದೇ ಸಂಖ್ಯೆಯ ಅವರ ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಕೆಲಸ ಮಾಡುತ್ತಲೇ ಇರುತ್ತದೆ.')}`, { tc: ['TC-105', 'TC-499'], icon: 'store' }) + what + form(false));
      if (s === 'deleting') return wrap(what + P.btn(L('Deleting…', 'ಅಳಿಸಲಾಗುತ್ತಿದೆ…'), { kind: 'danger', block: true, lg: true, disabled: true, icon: 'loader-circle' }));
      if (s === 'error') return wrap(what + form(false, P.banner('err', `<b>${L('Not deleted', 'ಅಳಿಸಲಾಗಿಲ್ಲ')}</b><br>${L('No internet. Your account is unchanged. Try again.', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ನಿಮ್ಮ ಖಾತೆ ಬದಲಾಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.')}`)));
      if (s === 'unconfirmed') return wrap(what + form(true, refused(L('Refused: confirm first', 'ತಿರಸ್ಕೃತ: ಮೊದಲು ದೃಢೀಕರಿಸಿ'), L('The delete request came without the confirmation step, so nothing was deleted.', 'ದೃಢೀಕರಣ ಹಂತವಿಲ್ಲದೆ ವಿನಂತಿ ಬಂದಿದೆ, ಆದ್ದರಿಂದ ಏನೂ ಅಳಿಸಲಾಗಿಲ್ಲ.'), 'TC-496')));
      const body = what + consent + form(false);
      if (s === 'confirm') return wrap(body, P.ui.sheet(`<div class="stack" style="--g:12px"><h2 class="modal-h">${L('Delete the account for 9000002100?', '9000002100 ಖಾತೆ ಅಳಿಸಬೇಕೆ?')}</h2><p class="muted">${L('Ganapati Hegde, 2 saved addresses and 1 voice note will be removed. This cannot be undone.', 'ಗಣಪತಿ ಹೆಗಡೆ, 2 ಉಳಿಸಿದ ವಿಳಾಸಗಳು ಮತ್ತು 1 ಧ್ವನಿ ಸಂದೇಶ ತೆಗೆಯಲಾಗುತ್ತದೆ. ಇದನ್ನು ಹಿಂಪಡೆಯಲಾಗದು.')}</p>${P.btn(L('Delete for good', 'ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ'), { kind: 'danger', block: true, lg: true, icon: 'user-round-x', attrs: 'data-to-state="done"' })}${P.btn(L('Keep my account', 'ನನ್ನ ಖಾತೆ ಇರಲಿ'), { kind: 'secondary', block: true, attrs: 'data-to-state="normal"' })}</div>`));
      return wrap(body);
    },
  });
})();

/* Screens that need a signed-in customer: a guest (browsing without sign-in) sees a sign-in prompt
   instead, unless the URL names a state. Home, search, kitchen menus and the cart stay open. */
(function () {
  ['customer/upi', 'customer/placed', 'customer/orders', 'customer/order', 'customer/track', 'customer/rate', 'customer/help', 'customer/cancel',
    'customer/messages', 'customer/account', 'customer/addresses', 'customer/address-edit', 'customer/delete-account', 'customer/session']
    .forEach((id) => { const s = window.P.byId[id]; if (s && !s.guest) s.guest = 'signin'; });
})();
