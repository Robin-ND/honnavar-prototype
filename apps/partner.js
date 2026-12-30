/* Restaurant (food partner) app: new orders with a loud alert and the 10-minute answer window,
   accept / reject, preparing and ready (F-P01, F-P02); menu, prices and availability (F-P03);
   opening hours and temporary closure (F-P04); today's orders and the weekly payout (F-P05);
   Android app and push alerts (F-X06); own-restaurant access checks (TC-675, TC-676).
   Signed in: Ganesh (9000000301) for Nagvekar's Restaurant. "Now" is Thursday 17 Dec 2026, 13:12,
   lunch service. Today's orders 1037-1045 and order 1040 use the order numbers from the test cases'
   order rows (ORD-038 to ORD-044) with real customers and real Nagvekar's dishes. */
(function () {
  'use strict';
  const P = window.P, { esc, icon: ic, L } = P, D = P.D;
  // KEY is Nagvekar's for the order data. K (name, menu, hours, profile) and ME follow the signed-in
  // demo user: Ganesh of Nagvekar's, or Vanita of Sharavathi Home Meals after a fresh sign-in.
  const KEY = 'nagvekars';
  const curK = () => P.kitchen((P.person('partner') || {}).kitchen || KEY) || P.kitchen(KEY);
  const K = new Proxy({}, { get: (_, p) => curK()[p], has: (_, p) => p in curK(), ownKeys: () => Reflect.ownKeys(curK()), getOwnPropertyDescriptor: (_, p) => ({ ...Reflect.getOwnPropertyDescriptor(curK(), p), configurable: true }) });
  const meNow = () => D.staff.find((s) => s.phone === ((P.person('partner') || {}).phone || '9000000301'));
  const OPS = D.staff.find((s) => s.role === 'operator');
  const NOW = '13:12', TODAY = D.today, WINDOW = D.acceptWindowMin * 60;

  /* ---------- styles for this app (Coast partner-orders mockup) ---------- */
  const CSS = `
  .pt-head{display:flex;align-items:center;gap:6px;padding:10px 6px 2px var(--gutter)}
  .pt-head .grow{flex:1;min-width:0}
  .pt-head h1{font-size:23px;font-weight:780;font-stretch:var(--wdth-head);line-height:1.15;letter-spacing:-.01em}
  .pt-head h1:lang(kn){line-height:1.4}
  .pt-upd{font-size:13px;color:var(--ink-3);display:flex;align-items:center;gap:4px;line-height:1.3}
  .pt-upd .lucide{width:13px;height:13px}
  .pt-sound{height:var(--tap);border:0;background:transparent;padding:0;display:inline-flex;align-items:center;flex:none;cursor:pointer}
  .pt-sound>span{display:inline-flex;align-items:center;gap:6px;height:36px;padding:2px 12px 0 10px;border-radius:999px;background:var(--sea-50);color:var(--sea-700);font-weight:700;font-size:14px;line-height:1;box-shadow:inset 0 0 0 1px var(--sea-200);white-space:nowrap}
  .pt-sound>span:lang(kn){line-height:1.4;padding-top:1px}
  .pt-sound .lucide{width:17px;height:17px;stroke-width:2.3}
  .pt-sound.off>span{background:var(--warning-bg);color:var(--warning);box-shadow:inset 0 0 0 1px #efcf8f}
  .pt-olist{display:flex;flex-direction:column;gap:12px;padding:8px var(--gutter) 24px}
  .pt-ghead{display:flex;align-items:center;gap:8px;font-weight:720;font-size:15px;color:var(--ink-2);margin-top:4px}
  .pt-ghead .tag{margin-left:2px}
  .pt-ocard{padding:14px 14px 14px 16px;display:block}
  .pt-r1{display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap}
  .pt-no{font-size:23px;font-weight:800;font-stretch:var(--wdth-head);font-variant-numeric:tabular-nums;letter-spacing:-.01em;line-height:1;padding-top:3px;color:var(--ink)}
  .pt-age{margin-left:auto;display:inline-flex;align-items:center;gap:5px;font-size:14px;color:var(--ink-2);font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}
  .pt-age .lucide{width:16px;height:16px;color:var(--ink-3)}
  .pt-r2{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin-top:10px;font-size:15px;color:var(--ink-2)}
  .pt-r2>span{display:inline-flex;align-items:center;gap:5px}
  .pt-r2 .lucide{width:16px;height:16px;color:var(--ink-3)}
  .pt-tot{font-size:17px;font-weight:800;color:var(--ink);font-variant-numeric:tabular-nums}
  .pt-pay{font-weight:650;color:var(--ink)}
  .pt-act{margin-top:12px;display:flex;gap:8px;flex-wrap:wrap}
  .pt-act .btn{flex:1 1 auto}
  .pt-act .btn-primary{flex-grow:1.7}
  .pt-act .btn .lucide{width:18px;height:18px}
  .pt-wait{margin-top:12px;min-height:44px;border-radius:var(--r-md);padding:6px 12px 4px;display:flex;align-items:center;gap:8px;background:var(--st-ready-bg);color:var(--st-ready);font-weight:680;font-size:14.5px;line-height:1.3}
  .pt-wait .lucide{width:18px;height:18px;flex:none}
  .pt-wait.bad{background:var(--danger-bg);color:var(--danger)}
  .pt-wait.gray{background:var(--closed-bg);color:var(--closed)}
  .pt-tleft{display:flex;align-items:center;gap:8px;margin-top:10px;color:var(--warning);font-weight:760;font-size:15.5px;line-height:1.3}
  .pt-tleft .lucide{width:18px;height:18px;stroke-width:2.4;flex:none}
  .pt-tleft b{font-variant-numeric:tabular-nums;font-weight:820}
  .pt-ocard .countdown{margin-top:8px}
  .pt-ilist{margin-top:8px;font-size:14.5px;color:var(--ink-2);line-height:1.4}
  .pt-note{display:flex;gap:8px;align-items:flex-start;margin-top:8px;padding:8px 10px;border-radius:10px;background:#fff7ed;border:1px solid #fed7aa;font-size:14.5px;line-height:1.4}
  .pt-note .lucide{color:#c2410c;flex:none;margin-top:2px}
  .pt-ilist:lang(kn){line-height:1.6}
  .btn-reject{background:var(--surface);color:var(--danger);border-color:#f2c4bf}
  .pt-board{display:grid;gap:14px;grid-template-columns:repeat(var(--bc,2),minmax(0,1fr));align-items:start}
  .pt-col{background:#f2ebe1;border-radius:var(--r-lg);display:flex;flex-direction:column;min-height:260px}
  .pt-col .group-head{flex-wrap:wrap}
  .pt-col .group-head b{font-size:15.5px}
  .pt-col .group-head .ringing{flex-basis:100%;padding-left:36px;margin-top:-2px}
  .pt-col .pt-cards{display:flex;flex-direction:column;gap:10px;padding:0 10px 12px}
  .pt-col .pt-empty{font-size:14px;color:var(--ink-3);padding:6px 14px 16px}
  .pt-col .pt-ocard{padding:12px}
  .pt-col .pt-no{font-size:20px}
  .pt-prompt{margin:10px var(--gutter) 4px;padding:18px;border-radius:var(--r-lg);background:linear-gradient(160deg,#0e6e67,#0b5a54);color:#fff;box-shadow:var(--e-3)}
  .pt-prompt .ic{width:52px;height:52px;border-radius:16px;background:rgb(255 255 255 / .14);display:grid;place-items:center}
  .pt-prompt .ic .lucide{width:28px;height:28px}
  .pt-prompt h2{font-size:21px;font-weight:780;font-stretch:var(--wdth-head);line-height:1.2;margin-top:12px}
  .pt-prompt h2:lang(kn){line-height:1.45}
  .pt-prompt p{font-size:15px;line-height:1.45;color:rgb(255 255 255 / .86);margin-top:6px}
  .pt-prompt .btn{margin-top:14px;background:#fff;color:var(--sea-700);width:100%}
  .pt-ring{position:absolute;inset:0;z-index:80;background:linear-gradient(170deg,#9c3512,#5a1e08);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px 24px;gap:12px}
  .pt-ring .bell{width:104px;height:104px;border-radius:50%;background:rgb(255 255 255 / .16);display:grid;place-items:center;animation:ptPulse 1.1s infinite}
  .pt-ring .bell .lucide{width:52px;height:52px}
  @keyframes ptPulse{0%{box-shadow:0 0 0 0 rgb(255 255 255 / .5)}100%{box-shadow:0 0 0 30px rgb(255 255 255 / 0)}}
  .pt-ring h2{font-size:30px;font-weight:800;font-stretch:var(--wdth-head);line-height:1.2}
  .pt-ring h2:lang(kn){line-height:1.45}
  .pt-ring p{color:rgb(255 255 255 / .9);font-size:16px;line-height:1.45}
  .pt-ring .countdown{width:220px;background:rgb(255 255 255 / .2);box-shadow:none}
  .pt-ring .countdown>span{background:#fff}
  .pt-ring .btn-white{background:#fff;color:var(--tile-700)}
  .pt-ring .btn-line{background:transparent;color:#fff;border-color:rgb(255 255 255 / .5)}
  .pt-ring .stack{width:100%;max-width:340px}
  .pt-reasons{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .pt-reason{position:relative;min-height:var(--tap);padding:8px 12px 6px;border-radius:var(--r-md);border:1.5px solid var(--line-2);background:var(--surface);display:flex;align-items:center;gap:8px;font-size:15px;font-weight:620;line-height:1.25;cursor:pointer}
  .pt-reason:lang(kn){line-height:1.45}
  .pt-reason input{position:absolute;opacity:0;pointer-events:none}
  .pt-reason .lucide{width:18px;height:18px;color:var(--ink-3);flex:none}
  .pt-reason:has(input:checked){border-color:var(--danger);background:var(--danger-bg);color:var(--danger);font-weight:720}
  .pt-reason:has(input:checked) .lucide{color:var(--danger)}
  .pt-reason:has(input:focus-visible){box-shadow:var(--focus)}
  .field.invalid .pt-reason{border-color:#f2c4bf}
  .pt-chips{display:flex;flex-wrap:wrap;gap:4px}
  .pt-chip{position:relative;height:var(--tap);display:inline-flex;align-items:center;cursor:pointer}
  .pt-chip input{position:absolute;opacity:0;pointer-events:none}
  .pt-chip .face{display:inline-flex;align-items:center;gap:6px;height:40px;padding:2px 16px 0;border-radius:999px;background:var(--surface);border:1px solid var(--line-2);font-size:15px;font-weight:650;white-space:nowrap}
  .pt-chip:has(input:checked) .face{background:var(--ink);border-color:var(--ink);color:#fff}
  .pt-sheet-sum{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--ink-2);font-weight:600;flex-wrap:wrap}
  .pt-sheet-sum b{color:var(--ink);font-size:16px;font-weight:800}
  .pt-sheet-sum .tl{margin-left:auto;color:var(--warning);display:inline-flex;align-items:center;gap:4px;font-weight:750;font-variant-numeric:tabular-nums}
  .pt-sheet-sum .tl .lucide{width:15px;height:15px}
  .pt-sheet-act{display:flex;gap:8px}
  .pt-sheet-act .btn{flex:1}
  .pt-sheet-act .btn-danger,.pt-sheet-act .btn-primary{flex:1.6}
  .pt-tl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
  .pt-tl li{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-height:30px}
  .pt-tl .t{font-variant-numeric:tabular-nums;font-weight:700;color:var(--ink)}
  .pt-tl li.todo{color:var(--ink-3);font-size:14px;font-weight:600;padding-left:4px}
  .pt-tl li.todo .lucide{width:18px;height:18px}
  .pt-sum{padding:12px 16px;border-top:1px solid var(--line);display:grid;grid-template-columns:1fr auto;gap:4px 12px;font-size:15px}
  .pt-sum .tot{font-weight:800;font-size:17px}
  .pt-li{display:flex;gap:12px;align-items:center;padding:10px 16px;min-height:60px}
  .pt-li .thumb{width:48px;height:48px}
  .pt-seen{display:grid;grid-template-columns:auto 1fr;gap:8px 12px;align-items:center;font-size:14.5px}
  .pt-seen .lucide{width:18px;height:18px;color:var(--ink-3)}
  .pt-cat-h{display:flex;align-items:center;gap:10px;padding:12px 8px 8px 16px}
  .pt-cat-h h2{flex:1;min-width:0}
  .pt-dish{display:flex;gap:12px;align-items:center;padding:10px 12px 10px 16px;min-height:76px}
  .pt-dish .thumb{width:60px;height:60px}
  .pt-dish .nm{font-weight:680;line-height:1.3;color:var(--ink)}
  .pt-dish .nm:lang(kn){line-height:1.5}
  .pt-dish.off .thumb img{filter:grayscale(1);opacity:.55}
  .pt-dish.off .nm{color:var(--ink-3)}
  .pt-dish.hl{background:var(--success-bg)}
  .pt-avail{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12.5px;font-weight:680;color:var(--open);min-width:72px;text-align:center;line-height:1.25}
  .pt-avail.off{color:var(--ink-3)}
  .pt-avail .switch{margin:4px 0 0}
  .pt-photo{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
  .pt-photo .prev{width:112px;height:84px;border-radius:var(--r-md);background:var(--tile-50);display:grid;place-items:center;overflow:hidden;color:var(--tile-600);flex:none;border:1.5px dashed var(--line-2)}
  .pt-photo .prev img{width:100%;height:100%;object-fit:cover}
  .pt-photo .prev .lucide{width:30px;height:30px}
  .pt-photo label.btn{cursor:pointer}
  .pt-vegq{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .pt-vegq .radio-card{cursor:pointer;align-items:center;position:relative}
  .pt-vegq .radio-card input{position:absolute;opacity:0;pointer-events:none}
  .pt-vegq .radio-card:has(input:checked){border-color:var(--tile-600);background:var(--tile-50)}
  .pt-vegq .radio-card:has(input:checked) .radio{border-color:var(--tile-600)}
  .pt-vegq .radio-card:has(input:checked) .radio::after{content:"";width:10px;height:10px;border-radius:50%;background:var(--tile-600)}
  .pt-vegq .radio-card:has(input:disabled){opacity:.7;cursor:not-allowed}
  .field.invalid .pt-vegq .radio-card{border-color:#f2c4bf}
  .pt-rowlist{display:flex;flex-direction:column;gap:8px}
  .pt-rowlist>div{padding:10px 12px}
  .pt-val{font-family:ui-monospace,Menlo,monospace;font-size:14px;font-weight:650;word-break:break-word}
  .pt-bad{color:var(--danger);font-weight:650;font-size:14px;display:flex;gap:6px;align-items:flex-start;margin-top:2px}
  .pt-ok{color:var(--success);font-weight:650;font-size:14px;display:flex;gap:6px;align-items:flex-start;margin-top:2px}
  .pt-bad .lucide,.pt-ok .lucide{width:16px;height:16px;flex:none;margin-top:2px}
  .pt-day{padding:12px 14px;display:grid;gap:10px}
  .pt-day.today{box-shadow:0 0 0 2px var(--ink),var(--e-1)}
  .pt-day .dn{font-weight:760;font-size:16.5px}
  .pt-ranges{display:grid;gap:10px}
  .pt-range{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:start}
  .pt-range .dash{padding-top:40px;color:var(--ink-3);font-weight:700}
  .pt-rl{grid-column:1/-1;font-size:13px;font-weight:700;color:var(--ink-3)}
  .pt-tf>label{font-size:13px;font-weight:650;color:var(--ink-2)}
  .pt-tf .ctl{min-height:48px;font-variant-numeric:tabular-nums;font-weight:650;text-align:center;padding:10px 8px}
  .pt-day .check{min-height:40px;padding-top:6px;font-size:14.5px}
  @container app (min-width: 700px){ .pt-ranges{grid-template-columns:1fr 1fr} .pt-day.wide{grid-template-columns:150px 1fr} .pt-day.wide .pt-ranges{grid-column:2} }
  .pt-lock{background:radial-gradient(120% 90% at 50% 0%,#3a2a20,#130d09);color:#fff;border-radius:28px;padding:22px 16px 18px;max-width:360px;margin:0 auto;width:100%}
  .pt-lock .clock{font-size:52px;font-weight:300;text-align:center;line-height:1}
  .pt-lock .date{font-size:14px;text-align:center;opacity:.8;margin-top:4px}
  .pt-lock .note{margin-top:18px;background:rgb(255 255 255 / .96);color:var(--ink);border-radius:18px;padding:14px}
  .pt-lock .note .app{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--ink-3);font-weight:700}
  .pt-lock .note .app svg:first-child{width:18px;height:18px}
  .pt-check{display:flex;gap:12px;align-items:flex-start;padding:12px 16px}
  .pt-check>.lucide{width:22px;height:22px;flex:none;margin-top:1px}
  .pt-check.ok>.lucide{color:var(--success)}
  .pt-check.bad>.lucide{color:var(--danger)}
  .pt-check.warn>.lucide{color:var(--warning)}
  .pt-orow{display:grid;grid-template-columns:52px 58px 1fr auto;gap:4px 10px;align-items:center;padding:10px 14px;min-height:56px}
  .pt-orow .no{font-weight:800;font-variant-numeric:tabular-nums}
  .pt-orow .t{font-variant-numeric:tabular-nums;color:var(--ink-2);font-weight:650}
  .pt-orow .v{font-weight:760;text-align:right;font-variant-numeric:tabular-nums}
  .pt-orow .v.strike{color:var(--ink-3);text-decoration:line-through;font-weight:600}
  .pt-orow .st{min-width:0}
  .pt-weekpick{display:flex;gap:4px;flex-wrap:wrap}
  .tbl td.r,.tbl th.r{text-align:right}
  .tbl tr.out td{color:var(--ink-3)}
  .pt-steps{margin:8px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:15px}
  .pt-e2e{padding:14px 16px}
  .pt-e2e .pt-tl{margin-top:10px}
  .pt-kv{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:14.5px;margin:0}
  .pt-kv dt{color:var(--ink-3)} .pt-kv dd{margin:0;font-weight:620;min-width:0;overflow-wrap:anywhere}
  .pt-prof-hero{display:flex;gap:14px;align-items:center}
  .pt-prof-hero img{width:88px;height:88px;border-radius:var(--r-md);object-fit:cover;flex:none}
  `;
  if (!document.getElementById('pt-style')) { const st = document.createElement('style'); st.id = 'pt-style'; st.textContent = CSS; document.head.appendChild(st); }

  /* ---------- helpers ---------- */
  const tm = (s) => { const [h, m] = String(s).split(':').map(Number); return h * 60 + m; };
  const hm = (n) => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  const plus = (s, m) => hm(tm(s) + m);
  const mmss = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const pay = (p) => P.t('paymentMethod.' + (p === 'upi' ? 'upi_demo' : p));
  const payIc = (p) => (p === 'cod' ? 'banknote' : 'smartphone');
  const reasonLabel = (r) => P.t('orderReason.' + r);
  const kname = (key) => P.nm(P.kitchen(key)?.name) || key;
  const staffOf = (key) => D.staff.find((s) => s.kitchen === key);
  const DAYS = [['Monday', 'ಸೋಮವಾರ'], ['Tuesday', 'ಮಂಗಳವಾರ'], ['Wednesday', 'ಬುಧವಾರ'], ['Thursday', 'ಗುರುವಾರ'], ['Friday', 'ಶುಕ್ರವಾರ'], ['Saturday', 'ಶನಿವಾರ'], ['Sunday', 'ಭಾನುವಾರ']];
  const dayName = (n) => L(...DAYS[n - 1]);
  const TODAY_N = 4; // Thursday
  const dDate = (iso) => { const [, m, d] = iso.split('-').map(Number); return L(`${d} Dec`, `ಡಿಸೆಂಬರ್ ${d}`) + (m !== 12 ? '' : ''); };
  const minsAgo = (t) => { const m = tm(NOW) - tm(t); return m < 2 ? L('just now', 'ಈಗಷ್ಟೇ') : L(`${m} min ago`, `${m} ನಿಮಿಷದ ಹಿಂದೆ`); };
  const okLine = (t) => `<div class="pt-ok">${ic('circle-check')}<span>${t}</span></div>`;
  const badLine = (t) => `<div class="pt-bad">${ic('circle-alert')}<span>${t}</span></div>`;
  const showSummary = () => P.errSummary().replace('err-summary"', 'err-summary show"');
  const toConfirm = () => L('(to confirm)', '(ದೃಢೀಕರಿಸಬೇಕು)');
  const dishByName = (key, en) => P.dishes(key).find((d) => d.name.en === en);

  function norm(o) {
    if (!o) return null;
    const items = o.items.map((i) => { const d = dishByName(o.kitchen, i.name); return { name: d ? d.name : { en: i.name, kn: i.name }, veg: i.veg, price: i.price, qty: i.qty, total: i.total, image: d && d.image }; });
    return { ...o, items, date: o.placedAt.slice(0, 10), time: o.placedAt.slice(11, 16) };
  }
  function live(no, cus, time, status, payment, list, extra = {}) {
    const items = list.map(([en, qty]) => { const d = dishByName(KEY, en); return { name: d.name, veg: d.isVeg, price: d.priceRupees, qty, total: d.priceRupees * qty, image: d.image }; });
    const itemTotal = items.reduce((a, i) => a + i.total, 0);
    const adr = D.addresses.find((a) => a.customer === cus);
    return { no, kitchen: KEY, customer: cus, address: adr && adr.id, status, payment, items, itemTotal, fee: D.deliveryFee, total: itemTotal + D.deliveryFee, rider: '', reason: '', date: TODAY, time, ...extra };
  }
  const LIVE = [
    live(1037, 'CUS-005', '11:40', 'delivered', 'upi', [["Nagvekar's Thali", 2]], { rider: 'RDR-002' }),
    live(1038, 'CUS-007', '12:02', 'rejected', 'cod', [['Chicken Biryani', 1], ['Ginger Kokum Soda', 1]], { reason: 'kitchen_no_response', auto: true }),
    live(1039, 'CUS-009', '12:20', 'cancelled', 'upi', [['Lady Fish Rava Fry', 1]], { cancelledBy: 'customer' }),
    live(1041, 'CUS-011', '12:38', 'ready', 'cod', [['Sea Food Thali', 1], ['Bangda Tawa Fry', 1]], { rider: 'RDR-007' }),
    live(1042, 'CUS-013', '12:50', 'preparing', 'upi', [['Prawns Ghee Roast', 1], ["Nagvekar's Thali", 1]]),
    live(1043, 'CUS-019', '13:02', 'accepted', 'cod', [['Chicken Ghee Roast', 1], ['Chicken Biryani', 2]]),
    live(1044, 'CUS-003', '13:11', 'placed', 'cod', [['Bangda Tawa Fry', 2]], { left: 552, note: 'Less spicy, please. Gravy in a separate box.' }),
    live(1045, 'CUS-014', '13:11', 'placed', 'upi', [['Sea Food Thali', 1], ['Ginger Kokum Soda', 2]], { left: 580 }),
  ];
  const O1040 = live(1040, 'CUS-001', '22:29', 'placed', 'cod', [["Nagvekar's Thali", 1], ['Ginger Kokum Soda', 1]], { date: '2026-12-16', left: 480 });
  const getOrder = (no) => LIVE.find((o) => o.no === Number(no)) || (Number(no) === 1040 ? O1040 : null) || norm(P.order(no));

  // Order history events for a status (live demo times: accepted +1, preparing +2, ready +22 ...)
  function events(o, status) {
    const T = o.time, ev = [['placed', T]];
    if (status === 'rejected') ev.push(['rejected', o.auto ? plus(T, 10) : plus(T, 3), reasonLabel(o.reason || 'item_unavailable') + (o.auto ? ' · ' + L('automatic, no answer in 10 min', 'ಸ್ವಯಂಚಾಲಿತ, 10 ನಿಮಿಷದಲ್ಲಿ ಉತ್ತರವಿಲ್ಲ') : '')]);
    else if (status === 'cancelled') ev.push(['cancelled', plus(T, 4), P.t('partnerOrders.cancelledBy.customer')]);
    else {
      const seq = ['placed', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered'], off = [0, 1, 2, 22, 30, 45];
      for (let i = 1; i <= seq.indexOf(status); i++) ev.push([seq[i], plus(T, off[i])]);
    }
    return ev;
  }
  function timeline(ev, final, tc) {
    const seq = ['placed', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered'];
    const done = ev.map((e) => e[0]);
    const rows = ev.map(([s, t, note]) => `<li>${s === 'rider' ? `<span class="tag info">${ic('bike')}${L('Rider assigned', 'ರೈಡರ್ ನೇಮಕ')}</span>` : P.status(s)}<span class="t">${esc(t)}</span>${note ? `<span class="small muted">${esc(note)}</span>` : ''}</li>`);
    if (!['rejected', 'cancelled'].includes(final)) seq.filter((s) => !done.includes(s)).forEach((s) => rows.push(`<li class="todo">${ic('circle-dashed')}<span>${esc(P.statusLabel(s))}</span></li>`));
    return `<ol class="pt-tl"${P.tcAttr(tc)}>${rows.join('')}</ol>`;
  }
  const itemsTxt = (o) => o.items.map((i) => `${P.nm(i.name)} × ${i.qty}`).join(' · ');
  const nItems = (o) => o.items.reduce((a, i) => a + i.qty, 0);
  const itemsWord = (n) => L(`${n} item${n === 1 ? '' : 's'}`, `${n} ಐಟಂ${n === 1 ? '' : 'ಗಳು'}`);

  const soundPill = (on = true) => `<button type="button" class="pt-sound ${on ? '' : 'off'}" data-sound aria-pressed="${on}"><span>${ic(on ? 'bell-ring' : 'bell-off')}<span data-sound-lbl>${esc(on ? P.t('alert.soundOnPill') : P.t('alert.tapForSoundPill'))}</span></span></button>`;
  const callOps = (label) => P.btn(label || L('Call Honnavar Food team', 'Honnavar Food ತಂಡಕ್ಕೆ ಕರೆ'), { kind: 'sea', icon: 'phone', href: 'tel:' + OPS.phone });

  // Ticking countdowns, sound pill and switches; shared by every partner screen's mount
  function wire(root) {
    clearInterval(P.store.ptTick);
    const els = [...root.querySelectorAll('[data-left]')];
    if (els.length) P.store.ptTick = setInterval(() => {
      if (!els[0].isConnected) { clearInterval(P.store.ptTick); return; }
      els.forEach((el) => {
        const v = Math.max(0, Number(el.dataset.left) - 1); el.dataset.left = v; el.textContent = mmss(v);
        const bar = el.closest('[data-cd]')?.querySelector('.countdown'); if (bar) bar.style.setProperty('--left', Math.round(v / WINDOW * 100) + '%');
      });
    }, 1000);
    root.querySelectorAll('[data-sound]').forEach((b) => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on); b.classList.toggle('off', !on);
      b.querySelector('[data-sound-lbl]').textContent = on ? P.t('alert.soundOnPill') : P.t('alert.tapForSoundPill');
      b.querySelector('svg').outerHTML = ic(on ? 'bell-ring' : 'bell-off');
      if (on) beep();
    }));
    root.querySelectorAll('[data-beep]').forEach((b) => b.addEventListener('click', beep));
    root.querySelectorAll('button.switch[data-avail]').forEach((sw) => sw.addEventListener('click', () => {
      const on = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', on);
      const box = sw.closest('.pt-avail'); box.classList.toggle('off', !on);
      box.querySelector('[data-av-lbl]').textContent = on ? P.t('menuEditor.available') : P.t('menu.notAvailable');
      sw.closest('.pt-dish')?.classList.toggle('off', !on);
    }));
  }
  function beep() {
    try {
      const A = window.AudioContext || window.webkitAudioContext; const a = new A();
      [0, 0.25, 0.5].forEach((t) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(0.25, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + t + 0.2); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.21); });
    } catch (e) { /* no audio in this browser */ }
  }

  /* ---------- order card (list and board) ---------- */
  function ocard(o, ctx, opt = {}) {
    const st = opt.status || o.status;
    const href = ctx.href('partner/order', { no: o.no });
    const to = (state) => ctx.href('partner/order', { no: o.no, state });
    let body = '';
    if (st === 'placed') body = `<div data-cd><div class="pt-tleft">${ic('timer')}<span>${P.t('partnerOrders.timeLeft', { time: `<b data-left="${o.left}">${mmss(o.left)}</b>` })}</span></div><div class="countdown" style="--left:${Math.round(o.left / WINDOW * 100)}%" aria-hidden="true"><span></span></div></div>`;
    const r2 = `<a class="pt-r2" href="${href}"><span>${ic('package')}${esc(itemsWord(nItems(o)))}</span><span class="pt-tot">${P.money(o.itemTotal)}</span><span class="pt-pay">${ic(payIc(o.payment))}${esc(pay(o.payment))}</span></a>`;
    const act = {
      placed: `<div class="pt-act">${P.btn(P.t('partnerOrders.reject'), { kind: 'secondary', cls: 'btn-reject', href: ctx.href('partner/order', { no: o.no, state: 'reject', live: 1 }) })}${P.btn(P.t('partnerOrders.accept'), { icon: 'check', href: to('accept') })}</div>`,
      accepted: `<div class="pt-act">${P.btn(P.t('partnerOrders.startPreparing'), { kind: 'tonal', icon: 'chef-hat', href: to('preparing') })}</div>`,
      preparing: `<div class="pt-act">${P.btn(P.t('partnerOrders.markReady'), { kind: 'tonal', icon: 'package-check', href: to('ready') })}</div>`,
      ready: `<div class="pt-wait">${ic('bike')}<span>${esc(P.t('partnerOrders.waitingPickup'))}${o.rider ? ': ' + esc(P.rider(o.rider).name) : ''}</span></div>`,
      rejected: `<div class="pt-wait bad"${P.tcAttr(opt.reasonTc)}>${ic('circle-x')}<span>${esc(reasonLabel(o.reason))}${o.auto ? ' · ' + esc(L('rejected automatically after 10 minutes with no answer. The customer was told by SMS.', '10 ನಿಮಿಷ ಉತ್ತರ ಇಲ್ಲದ್ದರಿಂದ ತಾನಾಗಿಯೇ ಬೇಡವಾಯಿತು. ಗ್ರಾಹಕರಿಗೆ SMS ಮೂಲಕ ತಿಳಿಸಲಾಗಿದೆ.')) : ''}</span></div>`,
      cancelled: `<div class="pt-wait gray">${ic('ban')}<span>${esc(P.t('partnerOrders.cancelledBy.customer'))}</span></div>`,
      delivered: '',
    }[st] || '';
    return `<article class="card pt-ocard ${st === 'placed' ? 'attention' : ''}"${P.tcAttr(opt.tc)} aria-label="#${o.no}, ${esc(P.statusLabel(st))}"><div class="pt-r1"><a class="pt-no" href="${href}">#${o.no}</a>${P.status(st)}<span class="pt-age">${ic('clock')}${esc(opt.age || minsAgo(o.time))}</span></div>${body}${r2}${st === 'placed' ? `<div class="pt-ilist">${esc(itemsTxt(o))}</div>` : ''}${o.note && ['placed', 'accepted', 'preparing'].includes(st) ? `<div class="pt-note">${ic('chef-hat', 'i-16')}<span>${esc(o.note)}</span></div>` : ''}${act}</article>`;
  }
  const GROUPS = [['placed', 'bell-ring', ['New orders', 'ಹೊಸ ಆರ್ಡರ್‌ಗಳು'], 'var(--st-placed)'], ['accepted', 'circle-check', ['Accepted', 'ಒಪ್ಪಿಕೊಂಡವು'], 'var(--st-accepted)'], ['preparing', 'chef-hat', ['Preparing', 'ತಯಾರಾಗುತ್ತಿವೆ'], 'var(--st-preparing)'], ['ready', 'package-check', ['Ready for pickup', 'ಪಿಕಪ್‌ಗೆ ರೆಡಿ'], 'var(--st-ready)']];
  const ghead = (g, n, tc) => `<div class="group-head"${P.tcAttr(tc)}><span class="group-ic" style="--acc:${g[3]}">${ic(g[1])}</span><b>${esc(L(...g[2]))}</b><span class="tag">${n}</span>${g[0] === 'placed' && n ? `<span class="small ringing" style="color:var(--warning);font-weight:700">${ic('volume-2', 'i-14')} ${esc(n > 1 ? L('all ringing', 'ಎಲ್ಲವೂ ರಿಂಗ್ ಆಗುತ್ತಿವೆ') : L('ringing', 'ರಿಂಗ್ ಆಗುತ್ತಿದೆ'))}</span>` : ''}</div>`;
  function board(ctx, orders, opt = {}) {
    const by = (s) => orders.filter((o) => o.status === s);
    const cardOpt = (o) => ({ age: opt.age && opt.age(o) });
    if (ctx.device === 'mobile') {
      return `<div class="pt-olist">${GROUPS.map((g) => by(g[0]).length ? `<div class="pt-ghead"${P.tcAttr(g[0] === 'placed' ? opt.newTc : null)}>${esc(L(...g[2]))}<span class="tag">${by(g[0]).length}</span>${g[0] === 'placed' && by(g[0]).length > 1 ? `<span class="small" style="color:var(--warning);font-weight:700">${ic('volume-2', 'i-14')} ${esc(L('all ringing', 'ಎಲ್ಲವೂ ರಿಂಗ್ ಆಗುತ್ತಿವೆ'))}</span>` : ''}</div>${by(g[0]).map((o) => ocard(o, ctx, cardOpt(o))).join('')}` : '').join('')}</div>`;
    }
    const col = (title, list, tc) => `<section class="pt-col">${title}<div class="pt-cards">${list.length ? list.map((o) => ocard(o, ctx, cardOpt(o))).join('') : `<div class="pt-empty">${esc(L('Nothing here', 'ಇಲ್ಲಿ ಏನೂ ಇಲ್ಲ'))}</div>`}</div></section>`;
    if (ctx.device === 'tablet') {
      const prog = orders.filter((o) => ['accepted', 'preparing', 'ready'].includes(o.status)).sort((a, b) => ['accepted', 'preparing', 'ready'].indexOf(a.status) - ['accepted', 'preparing', 'ready'].indexOf(b.status));
      return `<div class="pt-board" style="--bc:2">${col(ghead(GROUPS[0], by('placed').length, opt.newTc), by('placed'))}${col(`<div class="group-head"><span class="group-ic" style="--acc:var(--st-preparing)">${ic('chef-hat')}</span><b>${esc(L('In the kitchen', 'ಕಿಚನ್‌ನಲ್ಲಿ'))}</b><span class="tag">${prog.length}</span></div>`, prog)}</div>`;
    }
    return `<div class="pt-board" style="--bc:4">${GROUPS.map((g) => col(ghead(g, by(g[0]).length, g[0] === 'placed' ? opt.newTc : null), by(g[0]))).join('')}</div>`;
  }

  /* =====================================================================
     Orders (board)                                         F-P01, F-P02
     ===================================================================== */
  P.screen({
    id: 'partner/orders', app: 'partner', fresh: 'empty', order: 10, flow: 'F-P01', features: ['F-P01', 'F-P02', 'F-X06'], title: ['Orders', 'ಆರ್ಡರ್‌ಗಳು'], tab: 'orders', roles: ['Restaurant staff'], next: ['partner/order'],
    states: [
      { id: 'normal', label: 'New, in progress, ready', kind: 'data', tcs: ['TC-113'] },
      { id: 'ringing', label: 'Loud alert: new order', kind: 'edge', tcs: ['TC-106', 'TC-113'] },
      { id: 'sound-prompt', label: 'First visit: turn on sound', kind: 'edge', tcs: [] },
      { id: 'missed', label: 'No answer in 10 minutes', kind: 'edge', tcs: ['TC-107'] },
      { id: 'closing', label: 'Order 1 min before closing', kind: 'edge', tcs: ['TC-114'] },
      { id: 'empty', label: 'No orders', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'offline', label: 'Offline', kind: 'offline', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const pillOn = s !== 'sound-prompt';
      const upd = s === 'closing' ? '22:31' : s === 'offline' ? '13:05' : NOW;
      const head = mobile ? `<div class="pt-head"><div class="grow"><h1>${esc(P.t('partnerOrders.title'))}</h1><div class="pt-upd">${ic('refresh-cw')}${esc(P.t('polling.updatedAt', { time: upd }))}</div></div>${pillOn ? soundPill(true) : ''}</div>` : '';
      const wrap = (inner, o = {}) => P.shell(ctx, { title: mobile ? '' : P.t('partnerOrders.title'), sub: mobile ? '' : P.t('polling.updatedAt', { time: upd }) + ' · ' + P.nm(K.name), actions: mobile ? '' : soundPill(pillOn), body: inner, flush: mobile, wide: true, ...o });
      const pad = (x) => (mobile ? `<div style="padding:0 var(--gutter)">${x}</div>` : x);
      const dayLink = `<div class="${mobile ? 'p' : 'mt-4'}">${P.btn(P.t('partnerOrders.dayLink'), { kind: 'secondary', icon: 'receipt-text', href: ctx.href('partner/today'), block: mobile })}</div>`;
      const active = LIVE.filter((o) => ['placed', 'accepted', 'preparing', 'ready'].includes(o.status));
      if (s === 'loading') return wrap(head + P.ui.loading(mobile ? 'list' : 'cards', mobile ? 4 : 4));
      if (s === 'error') return wrap(head + P.ui.error({ title: L('Orders could not load', 'ಆರ್ಡರ್‌ಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ'), body: L('Check the internet. New orders still ring on this phone through the Android app alert.', 'ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ. ಹೊಸ ಆರ್ಡರ್ ಬಂದರೆ Android ಆ್ಯಪ್ ಅಲರ್ಟ್ ಮೂಲಕ ಈ ಫೋನ್ ರಿಂಗ್ ಆಗುತ್ತದೆ.') }));
      if (s === 'empty') return wrap(head + P.ui.empty({ icon: 'bell', title: P.t('partnerOrders.empty'), body: esc(L('Keep this screen open. A new order rings loudly, even when the phone is on silent.', 'ಈ ಪರದೆ ತೆರೆದಿಡಿ. ಫೋನ್ ಸೈಲೆಂಟ್‌ನಲ್ಲಿದ್ದರೂ ಹೊಸ ಆರ್ಡರ್ ಜೋರಾಗಿ ರಿಂಗ್ ಆಗುತ್ತದೆ.')), action: P.btn(P.t('partnerOrders.dayLink'), { kind: 'secondary', icon: 'receipt-text', href: ctx.href('partner/today') }) }));
      if (s === 'closing') {
        const ban = P.banner('info', `<b>${esc(L('Closed for new orders since 22:30', '22:30 ರಿಂದ ಹೊಸ ಆರ್ಡರ್ ಬಂದ್'))}</b><br>${esc(L('Order #1040 came at 22:29, one minute before closing. You can still accept or reject it now.', 'ಆರ್ಡರ್ #1040 ಮುಚ್ಚುವ ಒಂದು ನಿಮಿಷ ಮೊದಲು 22:29 ಕ್ಕೆ ಬಂದಿದೆ. ಈಗಲೂ ಒಪ್ಪಬಹುದು ಅಥವಾ ಬೇಡ ಎನ್ನಬಹುದು.'))}`, { tc: 'TC-114', icon: 'door-closed' });
        return wrap(head + `<div class="${mobile ? 'stack' : 'stack'}" style="--g:12px${mobile ? ';padding-top:8px' : ''}">${pad(ban)}${board(ctx, [O1040], { age: () => L('2 min ago', '2 ನಿಮಿಷದ ಹಿಂದೆ') })}</div>`, { sub: mobile ? '' : L('Wednesday 16 Dec, 22:31', 'ಬುಧವಾರ ಡಿಸೆಂಬರ್ 16, 22:31') });
      }
      if (s === 'missed') {
        const o = LIVE.find((x) => x.no === 1038);
        const ban = P.banner('warn', `<b>${esc(L('Order #1038 was not answered in 10 minutes', 'ಆರ್ಡರ್ #1038 ಗೆ 10 ನಿಮಿಷದಲ್ಲಿ ಉತ್ತರ ಸಿಗಲಿಲ್ಲ'))}</b><br>${esc(L('It was rejected automatically as "Kitchen did not respond" at 12:12, and the customer was told. Keep sound on so the next one is not missed.', 'ಅದು 12:12 ಕ್ಕೆ "ಕಿಚನ್ ಉತ್ತರಿಸಲಿಲ್ಲ" ಎಂದು ತಾನಾಗಿಯೇ ಬೇಡವಾಯಿತು, ಗ್ರಾಹಕರಿಗೆ ತಿಳಿಸಲಾಗಿದೆ. ಮುಂದಿನದು ತಪ್ಪದಂತೆ ಸದ್ದು ಆನ್ ಇಡಿ.'))}`, { icon: 'timer-off' });
        return wrap(head + `<div class="stack" style="--g:12px${mobile ? ';padding:8px var(--gutter) 0' : ''}">${ban}${ocard(o, ctx, { tc: 'TC-107', reasonTc: 'TC-107', age: L('70 min ago', '70 ನಿಮಿಷದ ಹಿಂದೆ') })}</div>${board(ctx, active)}`);
      }
      const prompt = s === 'sound-prompt' ? `<section class="pt-prompt"${mobile ? '' : ' style="margin:0 0 16px"'}><span class="ic">${ic('volume-2')}</span><h2>${esc(P.t('alert.turnOnSound'))}</h2><p>${esc(L('A new order rings on this phone so you never miss one. You only do this once here.', 'ಹೊಸ ಆರ್ಡರ್ ಬಂದಾಗ ಈ ಫೋನ್ ಸದ್ದು ಮಾಡುತ್ತದೆ. ಇಲ್ಲಿ ಒಮ್ಮೆ ಮಾಡಿದರೆ ಸಾಕು.'))}</p>${P.btn(L('Turn on sounds', 'ಸದ್ದು ಆನ್ ಮಾಡಿ'), { lg: true, icon: 'bell-ring', attrs: `data-go="${ctx.href('partner/orders')}" data-beep` })}</section>` : '';
      const offBan = s === 'offline' ? pad(P.banner('off', esc(L('Accept, reject and status taps are kept and sent as soon as the internet is back. New orders still ring through the app alert.', 'ಒಪ್ಪು, ಬೇಡ ಮತ್ತು ಸ್ಥಿತಿ ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ ಇಂಟರ್ನೆಟ್ ಬಂದ ತಕ್ಷಣ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ಹೊಸ ಆರ್ಡರ್ ಬಂದರೆ ಆ್ಯಪ್ ಅಲರ್ಟ್ ರಿಂಗ್ ಆಗುತ್ತದೆ.')), { icon: 'wifi-off' })) : '';
      const ring = s === 'ringing' ? `<div class="pt-ring" role="alertdialog" aria-label="${esc(L('New order', 'ಹೊಸ ಆರ್ಡರ್'))}"${P.tcAttr(['TC-106', 'TC-113'])}><div class="bell">${ic('bell-ring')}</div><h2>${esc(L('New order #1044', 'ಹೊಸ ಆರ್ಡರ್ #1044'))}</h2><p>${esc(L('+1 more waiting: #1045. Both rang at 13:11.', 'ಇನ್ನೂ 1 ಕಾಯುತ್ತಿದೆ: #1045. ಎರಡೂ 13:11 ಕ್ಕೆ ರಿಂಗ್ ಆದವು.'))}</p><p><b>${esc(itemsWord(2))} · ${P.money(360)} · ${esc(pay('cod'))}</b></p><div data-cd class="stack" style="--g:6px;align-items:center"><div class="pt-tleft" style="color:#fff">${ic('timer')}<span>${P.t('partnerOrders.timeLeft', { time: '<b data-left="552">9:12</b>' })}</span></div><div class="countdown" style="--left:92%"><span></span></div></div><p class="small">${esc(L('Ringing loudly until you open it, even on silent or with the phone locked.', 'ತೆರೆಯುವವರೆಗೆ ಜೋರಾಗಿ ರಿಂಗ್ ಆಗುತ್ತದೆ, ಸೈಲೆಂಟ್ ಅಥವಾ ಫೋನ್ ಲಾಕ್ ಆಗಿದ್ದರೂ.'))}</p><div class="stack" style="--g:10px">${P.btn(L('Open order #1044', 'ಆರ್ಡರ್ #1044 ತೆರೆಯಿರಿ'), { lg: true, block: true, cls: 'btn-white', icon: 'arrow-right', href: ctx.href('partner/order', { no: 1044 }) })}${P.btn(L('See both new orders', 'ಎರಡೂ ಹೊಸ ಆರ್ಡರ್ ನೋಡಿ'), { block: true, cls: 'btn-line', href: ctx.href('partner/orders') })}</div></div>` : '';
      return wrap(`${offBan ? `<div style="${mobile ? 'padding-top:8px' : 'margin-bottom:12px'}">${offBan}</div>` : ''}${prompt}${head}${board(ctx, active, { newTc: s === 'normal' ? 'TC-113' : null })}${dayLink}`, { overlay: ring });
    },
    mount: (root) => wire(root),
  });

  /* =====================================================================
     Order detail                                            F-P01, F-P02
     ===================================================================== */
  const E2E = [
    ['TC-505', 1018, [['accepted', '19:35']]],
    ['TC-506', 1019, [['accepted', '20:36'], ['rider', '20:37', 'RDR-004']]],
    ['TC-507', 1020, [['accepted', '11:33']]],
    ['TC-508', 1030, [['rejected', '14:56', 'kitchen_no_response']]],
    ['TC-509', 1031, [['rejected', '13:51', 'kitchen_busy']]],
    ['TC-510', 1032, [['rejected', '08:07', 'item_unavailable']]],
    ['TC-513', 1021, [['accepted', '12:15'], ['rider', '12:16', 'RDR-006'], ['preparing', '12:19']]],
    ['TC-514', 1022, [['accepted', '17:09'], ['preparing', '17:12']]],
    ['TC-515', 1023, [['accepted', '07:54'], ['rider', '07:55', 'RDR-008'], ['preparing', '07:58']]],
    ['TC-516', 1024, [['accepted', '13:44'], ['preparing', '13:47'], ['ready', '14:07']]],
    ['TC-517', 1025, [['accepted', '13:52'], ['rider', '13:53', 'RDR-001'], ['preparing', '13:56'], ['ready', '14:16']]],
    ['TC-518', 1026, [['accepted', '19:31'], ['preparing', '19:34'], ['ready', '19:54']]],
  ];
  function e2eCard(ctx, [tc, no, evs]) {
    const o = norm(P.order(no)), sf = staffOf(o.kitchen);
    const rider = (evs.find((e) => e[0] === 'rider') || [])[2];
    const rej = evs.find((e) => e[0] === 'rejected');
    const ev = [['placed', o.time]].concat(evs.map(([k, t, x]) => (k === 'rider' ? ['rider', t, P.rider(x).name + ' (' + x + ')'] : k === 'rejected' ? ['rejected', t, reasonLabel(x) + (x === 'kitchen_no_response' ? ' · ' + L('by the app, no answer in 10 min', 'ಆ್ಯಪ್ ಮೂಲಕ, 10 ನಿಮಿಷ ಉತ್ತರವಿಲ್ಲ') : '')] : [k, t])));
    return `<article class="card pt-e2e"${P.tcAttr(tc)}><div class="row between wrap" style="--g:6px"><div class="row" style="--g:8px"><b class="pt-no" style="font-size:20px">#${o.no}</b>${P.status(o.status)}</div><span class="small muted">${esc(o.date)}</span></div>
      <div class="small muted mt-1">${ic('store', 'i-14')} ${esc(kname(o.kitchen))} · ${esc(L('seen in the Restaurant app of', 'ರೆಸ್ಟೋರೆಂಟ್ ಆ್ಯಪ್‌ನಲ್ಲಿ'))} ${esc(sf ? sf.name + ' ' + sf.phone : '')}</div>
      <div class="pt-ilist">${esc(itemsTxt(o))}</div>
      <dl class="pt-kv mt-2"><dt>${esc(L('Total', 'ಒಟ್ಟು'))}</dt><dd>${P.money(o.itemTotal)} + ${esc(L('fee', 'ಶುಲ್ಕ'))} ${P.money(o.fee)} = <b>${P.money(o.total)}</b> · ${esc(pay(o.payment))}</dd>
      ${rider ? `<dt>${esc(L('Rider', 'ರೈಡರ್'))}</dt><dd>${esc(P.rider(rider).name)} (${rider})</dd>` : ''}${rej ? `<dt>${esc(L('Reason', 'ಕಾರಣ'))}</dt><dd>${esc(reasonLabel(rej[2]))}</dd>` : ''}
      <dt>${esc(L('Expected by', 'ನಿರೀಕ್ಷಿತ ಸಮಯ'))}</dt><dd>${esc(o.date)} ${plus(o.time, D.deliveryMinutes)}</dd></dl>
      ${timeline(ev, o.status)}</article>`;
  }

  function orderView(ctx, o, st, extraTop = '') {
    const mobile = ctx.device === 'mobile';
    const cus = P.customer(o.customer), adr = P.address(o.address);
    const head = `<div class="card pad" data-cd><div class="pt-r1">${P.status(st)}<span class="pt-age">${ic('clock')}${esc(P.t('partnerOrders.placedAt', { time: o.time }))}</span></div>${st === 'placed' && o.left ? `<div class="pt-tleft">${ic('timer')}<span>${P.t('partnerOrders.timeLeft', { time: `<b data-left="${o.left}">${mmss(o.left)}</b>` })}</span></div><div class="countdown mt-2" style="--left:${Math.round(o.left / WINDOW * 100)}%"><span></span></div>` : ''}</div>`;
    const items = `<div class="card"><div class="eyebrow" style="padding:14px 16px 4px">${esc(itemsWord(nItems(o)))}</div><div class="list">${o.items.map((i) => `<div class="pt-li"><span class="thumb">${i.image ? `<img src="${i.image}" alt="">` : ''}</span><div class="grow"><div class="row" style="--g:6px">${P.vmark(i.veg)}<b>${esc(P.nm(i.name))}</b></div><div class="small muted">${P.money(i.price)} ${esc(P.t('partnerOrders.quantity', { quantity: i.qty }))}</div></div><b class="money">${P.money(i.total)}</b></div>`).join('')}</div>${o.note ? `<div class="pt-note" style="margin:0 12px 10px">${ic('chef-hat', 'i-16')}<span><b>${esc(L('Customer note', 'ಗ್ರಾಹಕರ ಸೂಚನೆ'))}:</b> ${esc(o.note)}</span></div>` : ''}
      <div class="pt-sum"><span>${esc(L('Food value (yours)', 'ಊಟದ ಮೊತ್ತ (ನಿಮ್ಮದು)'))}</span><b class="money">${P.money(o.itemTotal)}</b><span class="muted">${esc(L('Delivery fee (Honnavar Food)', 'ಡೆಲಿವರಿ ಶುಲ್ಕ (Honnavar Food)'))}</span><span class="money muted">${P.money(o.fee)}</span><span class="tot">${esc(L('Customer pays', 'ಗ್ರಾಹಕರು ಕೊಡುವುದು'))}</span><b class="money tot">${P.money(o.total)}</b></div></div>`;
    const who = `<div class="card pad"><dl class="pt-kv"><dt>${esc(P.t('partnerOrders.customer'))}</dt><dd>${esc(cus ? cus.name : '')}</dd><dt>${esc(L('Deliver to', 'ತಲುಪಿಸುವುದು'))}</dt><dd>${esc(adr ? adr.street + ' · ' + adr.landmark : '')}</dd><dt>${esc(L('Payment', 'ಪಾವತಿ'))}</dt><dd>${esc(pay(o.payment))}</dd><dt>${esc(L('Rider', 'ರೈಡರ್'))}</dt><dd>${esc(o.rider ? P.rider(o.rider).name : L('Not assigned yet', 'ಇನ್ನೂ ನೇಮಕವಾಗಿಲ್ಲ'))}</dd><dt>${esc(L('Expected by', 'ನಿರೀಕ್ಷಿತ ಸಮಯ'))}</dt><dd>${plus(o.time, D.deliveryMinutes)}</dd></dl></div>`;
    const ord = { ...o, reason: o.reason || (st === 'rejected' ? 'item_unavailable' : '') };
    const tl = `<div class="card pad"><div class="eyebrow mb-2">${esc(L('Order history', 'ಆರ್ಡರ್ ಇತಿಹಾಸ'))}</div>${timeline(events(ord, st), st)}</div>`;
    if (mobile) return `<div class="stack p" style="--g:12px">${extraTop}${head}${items}${who}${tl}</div>`;
    return `<div class="stack" style="--g:14px">${extraTop}<div class="grid t2" style="--g:14px;align-items:start"><div class="stack" style="--g:14px">${head}${items}</div><div class="stack" style="--g:14px">${who}${tl}</div></div></div>`;
  }
  const seenBy = (st, tc) => `<div class="card flat pad"${P.tcAttr(tc)}><div class="eyebrow mb-2">${esc(L('What others see now', 'ಈಗ ಇತರರು ನೋಡುವುದು'))}</div><div class="pt-seen">${ic('smartphone')}<span>${esc(L('Customer app and SMS', 'ಗ್ರಾಹಕರ ಆ್ಯಪ್ ಮತ್ತು SMS'))}: ${P.status(st)}</span>${ic('layout-dashboard')}<span>${esc(L('Operator console', 'ಆಪರೇಟರ್ ಕನ್ಸೋಲ್'))}: ${P.status(st)}</span></div></div>`;

  P.screen({
    id: 'partner/order', app: 'partner', order: 11, flow: 'F-P01', features: ['F-P01', 'F-P02', 'F-X07'], title: ['Order detail', 'ಆರ್ಡರ್ ವಿವರ'], tab: 'orders', roles: ['Restaurant staff (own restaurant only)'], next: ['partner/orders'],
    states: [
      { id: 'normal', label: 'New order', kind: 'normal', tcs: [] },
      { id: 'accept', label: 'Accept: ready-in time', kind: 'data', tcs: ['TC-106'] },
      { id: 'accepted', label: 'Accepted', kind: 'success', tcs: ['TC-106', 'TC-115'] },
      { id: 'ready-early', label: 'Ready before preparing', kind: 'validation', tcs: ['TC-116'] },
      { id: 'preparing', label: 'Preparing', kind: 'success', tcs: ['TC-115', 'TC-118', 'TC-121'] },
      { id: 'ready', label: 'Ready for pickup', kind: 'success', tcs: ['TC-115', 'TC-120', 'TC-519'] },
      { id: 'reject', label: 'Reject: choose a reason', kind: 'data', tcs: [] },
      { id: 'no-reason', label: 'Reject without a reason', kind: 'validation', tcs: ['TC-108'] },
      { id: 'no-note', label: '"Other" without a note', kind: 'validation', tcs: ['TC-109'] },
      { id: 'rejected', label: 'Rejected', kind: 'success', tcs: [] },
      { id: 'moved-on', label: 'Order has moved on', kind: 'error', tcs: ['TC-110', 'TC-111', 'TC-117', 'TC-511', 'TC-512'] },
      { id: 'history', label: 'Orders end to end (each restaurant)', kind: 'data', tcs: ['TC-505', 'TC-506', 'TC-507', 'TC-508', 'TC-509', 'TC-510', 'TC-513', 'TC-514', 'TC-515', 'TC-516', 'TC-517', 'TC-518'] },
      { id: 'other', label: "Another restaurant's order", kind: 'denied', tcs: ['TC-119', 'TC-675'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const no = s === 'moved-on' ? 1039 : s === 'other' ? 1020 : Number(ctx.q.no) || 1044;
      const back = ctx.href('partner/orders');
      const page = (o) => P.shell(ctx, { title: L(`Order #${no}`, `ಆರ್ಡರ್ #${no}`), sub: o.sub || P.nm(K.name), back, ...o });
      if (s === 'loading') return page({ body: P.ui.loading('detail', 2) });
      if (s === 'error') return page({ body: P.ui.error({ title: L('Order could not load', 'ಆರ್ಡರ್ ಲೋಡ್ ಆಗಲಿಲ್ಲ') }) });
      if (s === 'history') {
        const body = `<div class="stack ${mobile ? 'p' : ''}" style="--g:12px">${P.banner('info', esc(L('Each order as its own restaurant’s staff see it in the Restaurant app: final status, totals, rider, reason, expected time and every step in order. Your app shows only your own orders.', 'ಪ್ರತಿ ಆರ್ಡರ್ ಅದರ ರೆಸ್ಟೋರೆಂಟ್ ಸಿಬ್ಬಂದಿಗೆ ರೆಸ್ಟೋರೆಂಟ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಕಾಣುವಂತೆ: ಅಂತಿಮ ಸ್ಥಿತಿ, ಮೊತ್ತ, ರೈಡರ್, ಕಾರಣ, ನಿರೀಕ್ಷಿತ ಸಮಯ ಮತ್ತು ಪ್ರತಿ ಹಂತ. ನಿಮ್ಮ ಆ್ಯಪ್ ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ.')))}<div class="grid t2" style="--g:12px;align-items:start">${E2E.map((r) => e2eCard(ctx, r)).join('')}</div></div>`;
        return P.shell(ctx, { title: L('Orders end to end', 'ಆರ್ಡರ್‌ಗಳು ಮೊದಲಿಂದ ಕೊನೆಯವರೆಗೆ'), sub: L('Accepted, rejected, preparing and ready', 'ಒಪ್ಪಿದ, ಬೇಡವಾದ, ತಯಾರಾಗುತ್ತಿರುವ ಮತ್ತು ರೆಡಿ'), back, body, wide: true });
      }
      if (s === 'other') return page({ sub: '', body: `<div class="p">${P.ui.denied({ title: L('This order is not yours', 'ಈ ಆರ್ಡರ್ ನಿಮ್ಮದಲ್ಲ'), body: esc(L('Order #1020 belongs to Prameela Restaurant. You are signed in for Nagvekar’s Restaurant, so it cannot be opened here, even with a link. Nothing was shown or changed (ACC-005).', 'ಆರ್ಡರ್ #1020 ಪ್ರಮೀಳಾ ರೆಸ್ಟೋರೆಂಟ್‌ನದು. ನೀವು ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಸೈನ್ ಇನ್ ಆಗಿದ್ದೀರಿ, ಹಾಗಾಗಿ ಲಿಂಕ್ ಇದ್ದರೂ ಇಲ್ಲಿ ತೆರೆಯಲಾಗದು. ಏನನ್ನೂ ತೋರಿಸಿಲ್ಲ, ಬದಲಿಸಿಲ್ಲ.')), tc: ['TC-119', 'TC-675'], action: P.btn(L('Back to your orders', 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' }) })}</div>` });
      const o = getOrder(no);
      if (!o) return page({ body: `<div class="p">${P.ui.error({ icon: 'search-x', title: L('Order not found', 'ಆರ್ಡರ್ ಸಿಗಲಿಲ್ಲ'), body: esc(L('Check the order number.', 'ಆರ್ಡರ್ ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಿ.')), action: P.btn(L('Back to orders', 'ಆರ್ಡರ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' }) })}</div>` });
      if (o.kitchen !== KEY) return page({ body: `<div class="p">${P.ui.denied({ title: L('This order is not yours', 'ಈ ಆರ್ಡರ್ ನಿಮ್ಮದಲ್ಲ'), body: esc(L(`Order #${no} belongs to ${kname(o.kitchen)}. It cannot be opened from Nagvekar’s Restaurant.`, `ಆರ್ಡರ್ #${no} ${kname(o.kitchen)} ನದು. ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್‌ನಿಂದ ತೆರೆಯಲಾಗದು.`)), action: P.btn(L('Back to your orders', 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, kind: 'secondary' }) })}</div>` });

      const ST = { accept: 'placed', reject: 'placed', 'no-reason': 'placed', 'no-note': 'placed', accepted: 'accepted', 'ready-early': 'accepted', preparing: 'preparing', ready: 'ready', rejected: 'rejected' }[s] || o.status;
      const to = (state) => `data-to-state="${state}"`;
      const btnReject = P.btn(P.t('partnerOrders.reject'), { kind: 'secondary', cls: 'btn-reject', icon: 'circle-x', href: ctx.href('partner/order', { no: o.no, state: 'reject', live: 1 }) });
      const btnAccept = P.btn(P.t('partnerOrders.accept'), { icon: 'check', attrs: to('accept') });
      const btnPrep = P.btn(P.t('partnerOrders.startPreparing'), { icon: 'chef-hat', attrs: to('preparing') });
      const btnReady = P.btn(P.t('partnerOrders.markReady'), { icon: 'package-check', attrs: to('ready') });
      const btnBack = P.btn(L('Back to orders', 'ಆರ್ಡರ್‌ಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { kind: 'secondary', icon: 'arrow-left', href: back });
      let footer = { placed: btnReject + btnAccept, accepted: P.btn(P.t('partnerOrders.markReady'), { kind: 'secondary', icon: 'package-check', attrs: to('ready-early') }) + btnPrep, preparing: btnReady }[ST] || btnBack;
      let top = '', overlay = '';

      if (s === 'accept') {
        const chips = [15, 20, 25, 30, 45].map((m) => `<label class="pt-chip"><input type="radio" name="prep" value="${m}"${m === K.prepMinutes ? ' checked' : ''}><span class="face">${m} ${esc(L('min', 'ನಿಮಿಷ'))}</span></label>`).join('');
        overlay = P.ui.sheet(`<form data-validate="manual" data-accept class="stack" style="--g:14px">${P.errSummary()}
          <div class="pt-sheet-sum"><b>#${o.no}</b><span>${esc(itemsWord(nItems(o)))} · ${P.money(o.itemTotal)}</span><span class="tl" data-cd>${ic('timer')}<span data-left="${o.left || 540}">${mmss(o.left || 540)}</span></span></div>
          <h2 class="modal-h">${esc(L('Ready in how many minutes?', 'ಎಷ್ಟು ನಿಮಿಷದಲ್ಲಿ ರೆಡಿ ಆಗುತ್ತದೆ?'))}</h2>
          <div class="pt-chips" role="radiogroup"${P.tcAttr('TC-106')}>${chips}</div>
          ${P.field({ name: 'prepOther', label: L('Other time in minutes', 'ಬೇರೆ ಸಮಯ (ನಿಮಿಷ)'), type: 'number', inputmode: 'numeric', min: 5, max: 120, placeholder: '5 – 120', msgs: { min: [P.t('errors.prepMinutesRange'), P.t('errors.prepMinutesRange')], max: [P.t('errors.prepMinutesRange'), P.t('errors.prepMinutesRange')], type: [P.t('errors.prepMinutesRange'), P.t('errors.prepMinutesRange')] } })}
          <p class="small muted">${esc(L('The ring stops. The customer gets “Accepted, ready in about 25 min” by SMS and in the app.', 'ರಿಂಗ್ ನಿಲ್ಲುತ್ತದೆ. ಗ್ರಾಹಕರಿಗೆ “ಒಪ್ಪಿಕೊಂಡಿದೆ, ಸುಮಾರು 25 ನಿಮಿಷದಲ್ಲಿ ರೆಡಿ” ಎಂದು SMS ಮತ್ತು ಆ್ಯಪ್‌ನಲ್ಲಿ ತಿಳಿಸಲಾಗುತ್ತದೆ.'))}</p>
          <div class="pt-sheet-act">${P.btn(P.t('common.back'), { kind: 'secondary', icon: 'arrow-left', attrs: to('normal') })}${P.btn(P.t('partnerOrders.accept'), { type: 'submit', icon: 'check' })}</div></form>`);
      }
      if (['reject', 'no-reason', 'no-note'].includes(s)) {
        const R = [['kitchen_busy', 'flame'], ['item_unavailable', 'circle-slash'], ['kitchen_closing', 'door-closed'], ['other', 'ellipsis']];
        const liveRj = !!ctx.q.live; // opened with the Reject button: nothing chosen yet
        const sel = s === 'no-note' ? 'other' : s === 'reject' && !liveRj ? 'item_unavailable' : '';
        const tried = s !== 'reject';
        overlay = P.ui.sheet(`<form data-validate="manual" data-reject class="stack ${tried ? 'tried' : ''}" style="--g:14px">${tried ? showSummary() : P.errSummary()}
          <div class="pt-sheet-sum"><b>#${o.no}</b><span>${esc(itemsWord(nItems(o)))} · ${P.money(o.itemTotal)}</span><span class="tl" data-cd>${ic('timer')}<span data-left="${(o.left || 560) - 32}">${mmss((o.left || 560) - 32)}</span></span></div>
          <div class="field ${s === 'no-reason' ? 'invalid' : ''}"${P.tcAttr(s === 'no-reason' ? 'TC-108' : null)}><span class="flabel" id="rj-l">${esc(P.t('partnerOrders.rejectReason'))} <span class="req">*</span></span>
          <div class="pt-reasons" role="radiogroup" aria-labelledby="rj-l">${R.map(([r, i]) => `<label class="pt-reason"><input type="radio" name="reason" value="${r}" required${r === sel ? ' checked' : ''} data-msgs="${esc(JSON.stringify({ required: ['Choose a reason to reject', 'ಬೇಡ ಎನ್ನಲು ಕಾರಣ ಆರಿಸಿ'] }))}">${ic(i)}<span>${esc(reasonLabel(r))}</span></label>`).join('')}</div>
          <span class="err-msg" role="alert">${ic('circle-alert')}<span>${s === 'no-reason' ? esc(L('Choose a reason to reject', 'ಬೇಡ ಎನ್ನಲು ಕಾರಣ ಆರಿಸಿ')) : ''}</span></span></div>
          ${P.field({ name: 'note', type: 'textarea', rows: 2, label: P.t('partnerOrders.rejectNote'), value: s === 'reject' && !liveRj ? L('Bangda is over for today, sorry.', 'ಇವತ್ತಿಗೆ ಬಂಗುಡೆ ಮುಗಿದಿದೆ, ಕ್ಷಮಿಸಿ.') : '', maxlength: 200, hint: L('Needed when you choose Other. Up to 200 characters.', '“ಬೇರೆ” ಆರಿಸಿದರೆ ಕಡ್ಡಾಯ. 200 ಅಕ್ಷರಗಳವರೆಗೆ.'), error: s === 'no-note' ? P.t('errors.noteRequired') : '', tc: s === 'no-note' ? 'TC-109' : null })}
          <div class="pt-sheet-act">${P.btn(P.t('common.back'), { kind: 'secondary', icon: 'arrow-left', attrs: to('normal') })}${P.btn(P.t('partnerOrders.confirmReject'), { kind: 'danger', type: 'submit', icon: 'circle-x' })}</div></form>`);
      }
      if (s === 'accepted') top = P.banner('ok', `<b>${esc(L(`Order #${o.no} accepted · ready in ${+ctx.q.prep || 25} min`, `ಆರ್ಡರ್ #${o.no} ಒಪ್ಪಿಕೊಂಡಿದೆ · ${+ctx.q.prep || 25} ನಿಮಿಷದಲ್ಲಿ ರೆಡಿ`))}</b><br>${esc(L('The alert stopped. The customer was told by SMS and in the app.', 'ಅಲರ್ಟ್ ನಿಂತಿದೆ. ಗ್ರಾಹಕರಿಗೆ SMS ಮತ್ತು ಆ್ಯಪ್‌ನಲ್ಲಿ ತಿಳಿಸಲಾಗಿದೆ.'))}`, { tc: 'TC-106' }) + seenBy('accepted', 'TC-115');
      if (s === 'ready-early') top = P.banner('err', `<b>${esc(L('Not yet: start preparing first', 'ಇನ್ನೂ ಆಗದು: ಮೊದಲು ತಯಾರಿಸಲು ಶುರು ಮಾಡಿ'))}</b><br>${esc(L('An order can be marked Ready only from Preparing. Nothing was changed.', 'ತಯಾರಾಗುತ್ತಿರುವ ಆರ್ಡರ್ ಮಾತ್ರ ರೆಡಿ ಎಂದು ಗುರುತಿಸಬಹುದು. ಏನೂ ಬದಲಾಗಿಲ್ಲ.'))}`, { tc: 'TC-116', icon: 'ban' });
      if (s === 'preparing') top = P.banner('ok', esc(L(`Order #${o.no} is Preparing.`, `ಆರ್ಡರ್ #${o.no} ತಯಾರಾಗುತ್ತಿದೆ.`))) + seenBy('preparing', 'TC-115') + `<div class="card flat pad stack" style="--g:10px"><div${P.tcAttr('TC-121')}><b>${esc(L('A dish ran out after accepting?', 'ಒಪ್ಪಿದ ನಂತರ ಐಟಂ ಮುಗಿದುಹೋಯಿತೇ?'))}</b><p class="small muted mt-1">${esc(L('Call the Honnavar Food team. The operator cancels the order or edits it with a reason, and tells the customer.', 'Honnavar Food ತಂಡಕ್ಕೆ ಕರೆ ಮಾಡಿ. ಆಪರೇಟರ್ ಕಾರಣದೊಂದಿಗೆ ಆರ್ಡರ್ ರದ್ದು ಮಾಡುತ್ತಾರೆ ಅಥವಾ ಬದಲಿಸುತ್ತಾರೆ, ಗ್ರಾಹಕರಿಗೆ ತಿಳಿಸುತ್ತಾರೆ.'))}</p></div><p class="small muted"${P.tcAttr('TC-118')}>${ic('ban', 'i-14')} ${esc(L('There is no Cancel here: restaurants can only reject new orders. Cancelling a preparing order is refused; only the operator can cancel.', 'ಇಲ್ಲಿ ರದ್ದು ಬಟನ್ ಇಲ್ಲ: ರೆಸ್ಟೋರೆಂಟ್ ಹೊಸ ಆರ್ಡರ್‌ಗೆ ಮಾತ್ರ ಬೇಡ ಎನ್ನಬಹುದು. ತಯಾರಾಗುತ್ತಿರುವ ಆರ್ಡರ್ ರದ್ದು ಮಾಡಲು ಆಗದು; ಆಪರೇಟರ್ ಮಾತ್ರ ರದ್ದು ಮಾಡಬಹುದು.'))}</p><div>${callOps()}</div></div>`;
      if (s === 'ready') top = P.banner('ok', esc(L(`Order #${o.no} is Ready for pickup. The rider is told.`, `ಆರ್ಡರ್ #${o.no} ಪಿಕಪ್‌ಗೆ ರೆಡಿ. ರೈಡರ್‌ಗೆ ತಿಳಿಸಲಾಗಿದೆ.`))) + seenBy('ready', 'TC-115') + `<div class="card flat pad"${P.tcAttr(['TC-120', 'TC-519'])}><b>${ic('check-check', 'i-16')} ${esc(L('Tapped Ready twice? Only one step is recorded.', 'ರೆಡಿ ಎರಡು ಬಾರಿ ಒತ್ತಿದಿರಾ? ಒಂದೇ ಹಂತ ದಾಖಲಾಗುತ್ತದೆ.'))}</b><p class="small muted mt-1">${esc(L('A double tap or a network retry sends the same step again; the second one is ignored. Example: order #1001, the second “Ready” at 20:57 was ignored, one event in the history (HST-182).', 'ಎರಡು ಬಾರಿ ಒತ್ತಿದರೆ ಅಥವಾ ನೆಟ್‌ವರ್ಕ್ ಮರುಪ್ರಯತ್ನದಿಂದ ಅದೇ ಹಂತ ಮತ್ತೆ ಬರುತ್ತದೆ; ಎರಡನೆಯದನ್ನು ಕಡೆಗಣಿಸಲಾಗುತ್ತದೆ. ಉದಾ: ಆರ್ಡರ್ #1001, 20:57 ರ ಎರಡನೇ “ರೆಡಿ” ಕಡೆಗಣಿಸಲಾಗಿದೆ, ಇತಿಹಾಸದಲ್ಲಿ ಒಂದೇ ಘಟನೆ.'))}</p></div>`;
      if (s === 'rejected') top = P.banner('ok', `<b>${esc(L(`Order #${o.no} rejected`, `ಆರ್ಡರ್ #${o.no} ಬೇಡ ಎನ್ನಲಾಗಿದೆ`))}</b><br>${esc(L(`Reason: ${reasonLabel(ctx.q.rr || 'item_unavailable')}.${ctx.q.rn ? ` Your note: “${ctx.q.rn}”.` : ''} The customer was told by SMS.`, `ಕಾರಣ: ${reasonLabel(ctx.q.rr || 'item_unavailable')}.${ctx.q.rn ? ` ನಿಮ್ಮ ಸೂಚನೆ: “${ctx.q.rn}”.` : ''} ಗ್ರಾಹಕರಿಗೆ SMS ಮೂಲಕ ತಿಳಿಸಲಾಗಿದೆ.`))}`);
      if (s === 'moved-on') {
        top = P.banner('err', `<b>${esc(P.t('errors.orderMovedOn'))}</b><br>${esc(L('The customer cancelled order #1039 at 12:24. Accept, tapped at 12:26 on the old screen, was refused, and so is Start preparing. Nothing was changed.', 'ಗ್ರಾಹಕರು ಆರ್ಡರ್ #1039 ಅನ್ನು 12:24 ಕ್ಕೆ ರದ್ದು ಮಾಡಿದ್ದಾರೆ. ಹಳೆಯ ಪರದೆಯಲ್ಲಿ 12:26 ಕ್ಕೆ ಒತ್ತಿದ ಒಪ್ಪು ತಿರಸ್ಕೃತ, ತಯಾರಿಸಲು ಶುರು ಕೂಡ ತಿರಸ್ಕೃತ. ಏನೂ ಬದಲಾಗಿಲ್ಲ.'))}`, { tc: ['TC-110', 'TC-117'], icon: 'ban' }) +
          `<div class="stack" style="--g:8px"><div class="eyebrow">${esc(L('Other orders that had moved on', 'ಮುಂದೆ ಹೋಗಿದ್ದ ಇತರ ಆರ್ಡರ್‌ಗಳು'))}</div>
          <div class="card flat pad"${P.tcAttr('TC-111')}><b>${esc(L('Two phones tapped Accept on #1043', 'ಎರಡು ಫೋನ್‌ಗಳಲ್ಲಿ #1043 ಒಪ್ಪು ಒತ್ತಲಾಯಿತು'))}</b>${okLine(esc(L('Counter tablet: accepted at 13:03:05 (one acceptance recorded)', 'ಕೌಂಟರ್ ಟ್ಯಾಬ್ಲೆಟ್: 13:03:05 ಕ್ಕೆ ಒಪ್ಪಿಕೊಂಡಿದೆ (ಒಂದೇ ಒಪ್ಪಿಗೆ ದಾಖಲು)')))}${badLine(esc(L('This phone, 2 seconds later: “Already accepted on another phone”', 'ಈ ಫೋನ್, 2 ಸೆಕೆಂಡ್ ನಂತರ: “ಬೇರೆ ಫೋನ್‌ನಲ್ಲಿ ಈಗಾಗಲೇ ಒಪ್ಪಿಕೊಳ್ಳಲಾಗಿದೆ”')))}</div>
          <div class="card flat pad"${P.tcAttr('TC-511')}><b>${esc(L('#1031 Romansiah (Imran, 9000000304)', '#1031 ರೊಮಾನ್ಸಿಯಾ (ಇಮ್ರಾನ್, 9000000304)'))}</b>${badLine(esc(L('Rejected at 13:51 (Kitchen too busy). Accept at 13:55 refused: the order has moved on.', '13:51 ಕ್ಕೆ ಬೇಡ ಎನ್ನಲಾಗಿತ್ತು (ಕಿಚನ್ ತುಂಬಾ ಬ್ಯುಸಿ). 13:55 ರ ಒಪ್ಪು ತಿರಸ್ಕೃತ: ಆರ್ಡರ್ ಮುಂದೆ ಹೋಗಿದೆ.')))}</div>
          <div class="card flat pad"${P.tcAttr('TC-512')}><b>${esc(L('#1033 BaBa’s Cafe', '#1033 ಬಾಬಾಸ್ ಕೆಫೆ'))}</b>${okLine(esc(L('Customer cancelled first. The 10-minute auto-reject at 18:56 was ignored; the order stays Cancelled.', 'ಗ್ರಾಹಕರು ಮೊದಲೇ ರದ್ದು ಮಾಡಿದ್ದರು. 18:56 ರ 10 ನಿಮಿಷದ ಸ್ವಯಂ-ಬೇಡ ಕಡೆಗಣಿಸಲಾಗಿದೆ; ಆರ್ಡರ್ ರದ್ದಾಗಿಯೇ ಇದೆ.')))}</div></div>`;
      }
      const body = orderView(ctx, o, ST, top);
      return page({ body, footer: overlay ? '' : footer, overlay, sub: P.t('partnerOrders.placedAt', { time: o.time }) });
    },
    mount(root, ctx) {
      wire(root);
      const af = root.querySelector('form[data-accept]');
      if (af) P.validate(af, (d) => P.setQ({ state: 'accepted', prep: d.prepOther || d.prep || '' }));
      const f = root.querySelector('form[data-reject]'); if (!f) return;
      const note = f.querySelector('[name=note]');
      const sync = () => { const r = f.querySelector('[name=reason]:checked'); note.required = !!(r && r.value === 'other'); note.dataset.msgs = JSON.stringify({ required: [P.t('errors.noteRequired'), P.t('errors.noteRequired')] }); };
      f.addEventListener('change', sync); sync();
      P.validate(f, (d) => P.setQ({ state: 'rejected', rr: d.reason, rn: (d.note || '').trim() }));
    },
  });

  /* =====================================================================
     Menu                                                          F-P03
     ===================================================================== */
  // What a dish save confirms: the dish typed in (dn, dk, dc, dp, dv in the link), or the example dish.
  function savedDish(ctx) {
    const q = ctx.q, live = !!q.dn;
    const nm = live ? L(q.dn, q.dk || q.dn) : P.nm(P.dishes(KEY).find((x) => x.key === 'nagvekars-thali').name);
    const c = K.categories.find((x) => x.key === (live ? q.dc : 'thalis'));
    const cat = c ? P.nm(c.name) : '', price = P.money(live ? +q.dp : 250), veg = live && q.dv === 'veg';
    return { live, title: L(`${nm} saved`, `${nm} ಸೇವ್ ಆಯಿತು`),
      body: L(`Customers now see it under ${cat} at ${price}, with the ${veg ? 'veg' : 'non-veg'} mark.`, `ಗ್ರಾಹಕರಿಗೆ ಈಗ ಇದು ‘${cat}’ ವಿಭಾಗದಲ್ಲಿ ${price} ಕ್ಕೆ, ${veg ? 'ವೆಜ್' : 'ನಾನ್ ವೆಜ್'} ಗುರುತಿನೊಂದಿಗೆ ಕಾಣುತ್ತದೆ.`),
      short: L(`${nm} (${price}, ${veg ? 'veg' : 'non-veg'}) now shows to customers under ${cat}.`, `${nm} (${price}, ${veg ? 'ವೆಜ್' : 'ನಾನ್ ವೆಜ್'}) ಈಗ ಗ್ರಾಹಕರಿಗೆ ‘${cat}’ ವಿಭಾಗದಲ್ಲಿ ಕಾಣುತ್ತದೆ.`) };
  }
  function dishRow(ctx, d, opt = {}) {
    const avail = opt.off ? false : d.available !== false;
    const href = ctx.href('partner/dish-edit', { d: d.key });
    return `<div class="pt-dish ${avail ? '' : 'off'} ${opt.hl ? 'hl' : ''}" data-avail-row="${avail ? 'on' : 'off'}"${P.tcAttr(opt.tc)}><a class="thumb" href="${href}">${d.image ? `<img src="${d.image}" alt="">` : ''}</a><a class="grow" href="${href}" style="min-width:0"><div class="row" style="--g:6px;align-items:flex-start">${P.vmark(d.isVeg)}<span class="nm">${esc(P.nm(d.name))}</span></div><div class="small muted mt-1">${P.money(d.priceRupees)}${opt.hl ? ` · <span class="tag ok">${esc(L('New', 'ಹೊಸದು'))}</span>` : ''}${avail ? '' : ` · <span class="tag bad">${esc(P.t('menu.notAvailable'))}</span>`}</div></a><div class="pt-avail ${avail ? '' : 'off'}"><button type="button" class="switch" role="switch" data-avail aria-checked="${avail}" aria-label="${esc(P.t('menuEditor.available'))}: ${esc(P.nm(d.name))}"></button><span data-av-lbl>${esc(avail ? P.t('menuEditor.available') : P.t('menu.notAvailable'))}</span></div></div>`;
  }
  function menuBody(ctx, opt = {}) {
    const cats = K.categories.map((c) => `<section class="card"${P.tcAttr(opt.catTc && opt.catTc(c))}><div class="pt-cat-h"><h2 class="section-title">${esc(P.nm(c.name))}</h2><span class="tag">${c.dishes.length} ${esc(L('dishes', 'ಐಟಂಗಳು'))}</span><a class="icon-btn" href="${ctx.href('partner/menu', { state: 'cat-delete' })}" aria-label="${esc(P.t('menuEditor.editCategory'))}">${ic('pencil')}</a></div><div class="list">${c.dishes.map((d) => dishRow(ctx, d, (opt.row && opt.row(d)) || {})).join('')}</div></section>`).join('');
    return `<div class="grid w2" style="--g:14px;align-items:start">${cats}</div>`;
  }
  const menuTools = (ctx) => `<div class="row wrap between" style="--g:8px"><div class="seg" role="radiogroup" style="flex:0 1 auto" data-menu-filter><button type="button" aria-checked="true" data-f="all">${esc(L('All', 'ಎಲ್ಲಾ'))}</button><button type="button" aria-checked="false" data-f="on">${esc(P.t('menuEditor.available'))}</button><button type="button" aria-checked="false" data-f="off">${esc(P.t('menu.notAvailable'))}</button></div><div class="row" style="--g:8px">${P.btn(P.t('menuEditor.addCategory'), { kind: 'secondary', icon: 'plus' })}${P.btn(P.t('menuEditor.addDish'), { icon: 'plus', href: ctx.href('partner/dish-edit') })}</div></div>`;

  P.screen({
    id: 'partner/menu', app: 'partner', order: 20, flow: 'F-P03', features: ['F-P03', 'F-X07'], title: ['Menu', 'ಮೆನು'], tab: 'menu', roles: ['Restaurant staff'], next: ['partner/dish-edit'],
    states: [
      { id: 'normal', label: 'Categories and dishes', kind: 'data', tcs: [] },
      { id: 'saved', label: 'Dish added', kind: 'success', tcs: ['TC-122'] },
      { id: 'sold-out', label: 'Marked not available', kind: 'edge', tcs: ['TC-130', 'TC-538'] },
      { id: 'cat-delete', label: 'Delete a category with dishes', kind: 'validation', tcs: ['TC-524'] },
      { id: 'all-menus', label: 'Every restaurant’s menu loaded', kind: 'data', tcs: ['TC-520'] },
      { id: 'empty', label: 'Menu empty', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'other', label: 'Another restaurant’s menu', kind: 'denied', tcs: ['TC-676'] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const n = K.categories.reduce((a, c) => a + c.dishes.length, 0);
      const page = (body, o = {}) => P.shell(ctx, { title: P.t('menuEditor.title'), sub: mobile ? `${K.categories.length} ${L('categories', 'ವಿಭಾಗಗಳು')} · ${n} ${L('dishes', 'ಐಟಂಗಳು')}` : `${P.nm(K.name)} · ${K.categories.length} ${L('categories', 'ವಿಭಾಗಗಳು')} · ${n} ${L('dishes', 'ಐಟಂಗಳು')}`, body: `<div class="stack ${mobile ? 'p' : ''}" style="--g:14px">${body}</div>`, wide: true, ...o });
      if (s === 'loading') return page(P.ui.loading('list', 5));
      if (s === 'error') return page(P.ui.error({ title: L('Menu could not load', 'ಮೆನು ಲೋಡ್ ಆಗಲಿಲ್ಲ') }));
      if (s === 'empty') return page(P.ui.empty({ icon: 'book-open', title: P.t('menuEditor.emptyTitle'), body: esc(P.t('menuEditor.emptyBody')), action: `<div class="row wrap" style="--g:8px;justify-content:center">${P.btn(P.t('menuEditor.addCategory'), { icon: 'plus' })}${P.btn(P.t('menuEditor.addDish'), { kind: 'secondary', icon: 'plus', href: ctx.href('partner/dish-edit') })}</div>` }));
      if (s === 'other') return page(P.ui.denied({ title: L('Not your menu', 'ಇದು ನಿಮ್ಮ ಮೆನು ಅಲ್ಲ'), body: esc(L('The link opened Prameela Restaurant’s menu. You can see and edit only Nagvekar’s Restaurant’s menu (ACC-006).', 'ಲಿಂಕ್ ಪ್ರಮೀಳಾ ರೆಸ್ಟೋರೆಂಟ್‌ನ ಮೆನು ತೆರೆಯಿತು. ನೀವು ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್‌ನ ಮೆನು ಮಾತ್ರ ನೋಡಬಹುದು ಮತ್ತು ಬದಲಿಸಬಹುದು.')), tc: 'TC-676', action: P.btn(L('Open your menu', 'ನಿಮ್ಮ ಮೆನು ತೆರೆಯಿರಿ'), { href: ctx.href('partner/menu'), kind: 'secondary' }) }));
      if (s === 'all-menus') {
        const rows = D.kitchens.map((k) => { const ds = k.categories.flatMap((c) => c.dishes); return { k, ds, veg: ds.filter((d) => d.isVeg).length, off: ds.filter((d) => !d.available).length }; });
        const total = rows.reduce((a, r) => a + r.ds.length, 0);
        const body = `${P.banner('ok', esc(L(`All ${total} dishes of the ${rows.length} restaurants are loaded, each in its category with its price and veg mark. Dishes marked Not available cannot be added to a cart.`, `${rows.length} ರೆಸ್ಟೋರೆಂಟ್‌ಗಳ ಎಲ್ಲಾ ${total} ಐಟಂಗಳು ಅವುಗಳ ವಿಭಾಗ, ಬೆಲೆ ಮತ್ತು ವೆಜ್ ಗುರುತಿನೊಂದಿಗೆ ಲೋಡ್ ಆಗಿವೆ. “ಸಿಗುವುದಿಲ್ಲ” ಐಟಂಗಳನ್ನು ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲಾಗದು.`)), { tc: 'TC-520' })}
          ${mobile ? `<div class="stack" style="--g:8px">${rows.map((r) => `<div class="card flat pad"><div class="row between"><b>${esc(P.nm(r.k.name))}</b><span class="tag">${r.ds.length}</span></div><div class="small muted mt-1">${r.k.categories.map((c) => esc(P.nm(c.name)) + ' ' + c.dishes.length).join(' · ')}</div><div class="small mt-1">${P.vmark(true)} ${r.veg} · ${P.vmark(false)} ${r.ds.length - r.veg}${r.off ? ` · <span class="tag bad">${esc(P.t('menu.notAvailable'))} ${r.off}</span>` : ''}</div></div>`).join('')}</div>`
            : `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್'))}</th><th>${esc(L('Categories', 'ವಿಭಾಗಗಳು'))}</th><th class="r">${esc(L('Dishes', 'ಐಟಂಗಳು'))}</th><th class="r">${esc(P.t('veg.veg'))}</th><th class="r">${esc(P.t('veg.nonVeg'))}</th><th class="r">${esc(P.t('menu.notAvailable'))}</th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(P.nm(r.k.name))}</b>${r.k.pureVeg ? ` <span class="badge pureveg">${esc(P.t('veg.pureVeg'))}</span>` : ''}</td><td class="small">${r.k.categories.map((c) => esc(P.nm(c.name)) + ' (' + c.dishes.length + ')').join(', ')}</td><td class="r">${r.ds.length}</td><td class="r">${r.veg}</td><td class="r">${r.ds.length - r.veg}</td><td class="r">${r.off}</td></tr>`).join('')}</tbody></table></div>`}`;
        return page(body, { title: L('Every restaurant’s menu', 'ಎಲ್ಲಾ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳ ಮೆನು'), sub: L('Loaded from the menu rows MNU-002 to MNU-102', 'MNU-002 ರಿಂದ MNU-102 ಮೆನು ಸಾಲುಗಳಿಂದ'), back: ctx.href('partner/menu') });
      }
      let top = '', opt = {}, overlay = '';
      if (s === 'saved') { top = P.banner('ok', `<b>${esc(P.t('menuEditor.savedNotice'))}</b> ${esc(savedDish(ctx).live ? savedDish(ctx).short : L("Nagvekar's Thali (₹250, non-veg, with photo) now shows to customers under Thalis.", "ನಾಗ್ವೇಕರ್ಸ್ ಥಾಲಿ (₹250, ನಾನ್ ವೆಜ್, ಫೋಟೋದೊಂದಿಗೆ) ಈಗ ಗ್ರಾಹಕರಿಗೆ ‘ಊಟ’ ವಿಭಾಗದಲ್ಲಿ ಕಾಣುತ್ತದೆ."))}`, { tc: 'TC-122' }); opt.row = (d) => (!savedDish(ctx).live && d.key === 'nagvekars-thali' ? { hl: true, tc: 'TC-122' } : null); }
      if (s === 'sold-out') {
        top = P.banner('warn', `<b>${esc(L('Bangda Tawa Fry is now Not available', 'ಬಂಗುಡೆ ತವಾ ಫ್ರೈ ಈಗ ಸಿಗುವುದಿಲ್ಲ'))}</b><br>${esc(L('Customers who already have it in their cart cannot check out until they remove it (as with 20 × Holige in cart CRT-013).', 'ಅದನ್ನು ಈಗಾಗಲೇ ಕಾರ್ಟ್‌ನಲ್ಲಿ ಇಟ್ಟಿರುವ ಗ್ರಾಹಕರು ತೆಗೆದುಹಾಕುವವರೆಗೆ ಚೆಕ್‌ಔಟ್ ಮಾಡಲಾಗದು (CRT-013 ಕಾರ್ಟ್‌ನ 20 × ಹೋಳಿಗೆಯಂತೆ).'))}`, { tc: 'TC-130', icon: 'circle-slash' }) +
          P.banner('info', `<b>${esc(L('Order #1044 (2 × Bangda Tawa Fry) came a moment before', 'ಆರ್ಡರ್ #1044 (2 × ಬಂಗುಡೆ ತವಾ ಫ್ರೈ) ಸ್ವಲ್ಪ ಮೊದಲೇ ಬಂದಿದೆ'))}</b><br>${esc(L('That order stands. If you cannot make it, reject it with “Item not available”.', 'ಆ ಆರ್ಡರ್ ಹಾಗೆಯೇ ಇರುತ್ತದೆ. ಮಾಡಲು ಆಗದಿದ್ದರೆ “ಐಟಂ ಸಿಗುವುದಿಲ್ಲ” ಎಂದು ಬೇಡ ಎನ್ನಿ.'))}<div class="mt-2">${P.btn(L('Open order #1044', 'ಆರ್ಡರ್ #1044 ತೆರೆಯಿರಿ'), { kind: 'secondary', href: ctx.href('partner/order', { no: 1044, state: 'reject' }) })}</div>`, { tc: 'TC-538', icon: 'bell-ring' });
        opt.row = (d) => (d.key === 'bangda-tawa-fry' ? { off: true } : null);
      }
      if (s === 'cat-delete') {
        const c = K.categories[0];
        overlay = P.ui.sheet(`<div class="stack" style="--g:14px"><h2 class="modal-h">${esc(P.t('menuEditor.editCategory'))}: ${esc(P.nm(c.name))}</h2>
          ${P.field({ name: 'catEn', label: P.t('categoryForm.nameEn'), value: c.name.en, maxlength: 40 })}${P.field({ name: 'catKn', label: P.t('categoryForm.nameKn'), value: c.name.kn, maxlength: 40 })}
          ${P.banner('err', `<b>${esc(L('Category not deleted', 'ವಿಭಾಗ ಡಿಲೀಟ್ ಆಗಿಲ್ಲ'))}</b><br>${esc(P.t('errors.categoryNotEmpty'))} ${esc(L(`(${c.name.en} / ${c.name.kn} still has ${c.dishes.length} dishes.)`, `(${c.name.kn} ವಿಭಾಗದಲ್ಲಿ ಇನ್ನೂ ${c.dishes.length} ಐಟಂಗಳಿವೆ.)`))}`, { tc: 'TC-524', icon: 'ban' })}
          <div class="pt-sheet-act">${P.btn(P.t('categoryForm.delete'), { kind: 'secondary', cls: 'btn-reject', icon: 'trash', disabled: true })}${P.btn(P.t('common.save'), { attrs: 'data-to-state="normal"' })}</div></div>`);
      }
      const extra = `<div class="row wrap" style="--g:8px">${P.btn(L('Every restaurant’s menu', 'ಎಲ್ಲಾ ರೆಸ್ಟೋರೆಂಟ್ ಮೆನು'), { kind: 'ghost', icon: 'list', href: ctx.href('partner/menu', { state: 'all-menus' }) })}</div>`;
      return page(`${top}${menuTools(ctx)}<p class="small muted">${esc(L('Tap the switch to mark a dish available or not; customers see the change at once. Tap a dish to edit its price, photo or name.', 'ಐಟಂ ಸಿಗುತ್ತದೆಯೇ ಇಲ್ಲವೇ ಎಂದು ಸ್ವಿಚ್ ಒತ್ತಿ; ಗ್ರಾಹಕರಿಗೆ ತಕ್ಷಣ ಕಾಣುತ್ತದೆ. ಬೆಲೆ, ಫೋಟೋ ಅಥವಾ ಹೆಸರು ಬದಲಿಸಲು ಐಟಂ ಒತ್ತಿ.'))}</p>${menuBody(ctx, opt)}${extra}`, { overlay });
    },
    mount(root) {
      wire(root);
      const seg = root.querySelector('[data-menu-filter]'); if (!seg) return;
      seg.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
        seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', x === b));
        root.querySelectorAll('.pt-dish').forEach((r) => { const on = !r.classList.contains('off'); r.style.display = b.dataset.f === 'all' || (b.dataset.f === 'on') === on ? '' : 'none'; });
      }));
    },
  });

  /* =====================================================================
     Add / edit dish                                               F-P03
     ===================================================================== */
  const MAXB = 5 * 1024 * 1024;
  const NAME_MSGS = { maxlength: ['At most 80 characters', 'ಗರಿಷ್ಠ 80 ಅಕ್ಷರಗಳು'] };
  function dishForm(ctx, v, e = {}, o = {}) {
    const k = o.kitchen || K;
    const cats = k.categories.map((c) => [c.key, P.nm(c.name)]);
    const pure = !!k.pureVeg;
    const vegChecked = pure ? 'veg' : v.veg;
    const radio = (val, label) => `<label class="radio-card"><input type="radio" name="veg" value="${val}" required${vegChecked === val ? ' checked' : ''}${pure ? ' disabled' : ''} data-msgs="${esc(JSON.stringify({ required: ['Choose veg or non-veg', 'ವೆಜ್ ಅಥವಾ ನಾನ್ ವೆಜ್ ಆರಿಸಿ'] }))}"><span class="radio"></span>${P.vmark(val === 'veg', true)}<b>${esc(label)}</b></label>`;
    const vegField = `<div class="field ${e.veg ? 'invalid' : ''}"${P.tcAttr(e.vegTc)}><span class="flabel">${esc(P.t('dishForm.vegQuestion'))} <span class="req">*</span></span>${pure ? `<span class="hint">${esc(P.t('dishForm.pureVegLocked'))}</span>` : ''}<div class="pt-vegq">${radio('veg', P.t('veg.veg'))}${radio('nonveg', P.t('veg.nonVeg'))}</div><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(e.veg || '')}</span></span></div>`;
    const photo = `<div class="field ${e.photo ? 'invalid' : ''}"${P.tcAttr(e.photoTc)}><label for="f-photo">${esc(P.t('dishForm.photo'))} <span class="opt">${esc(L('(optional)', '(ಐಚ್ಛಿಕ)'))}</span></label><span class="hint">${esc(P.t('dishForm.photoHint'))}</span><div class="pt-photo"><div class="prev" data-prev>${v.image ? `<img src="${v.image}" alt="">` : ic('image-plus')}</div><div class="stack" style="--g:6px"><label class="btn btn-secondary">${ic('camera')}<span>${esc(v.image ? L('Change photo', 'ಫೋಟೋ ಬದಲಿಸಿ') : L('Take or choose a photo', 'ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಆರಿಸಿ'))}</span><input class="sr-only" type="file" id="f-photo" name="photo" accept="image/jpeg,image/png,image/webp"></label><span class="small muted" data-photo-info>${esc(v.photoInfo || '')}</span></div></div><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(e.photo || '')}</span></span></div>`;
    const fields = `${P.field({ name: 'category', label: P.t('dishForm.category'), type: 'select', required: true, value: v.cat || '', placeholder: L('Choose a category', 'ವಿಭಾಗ ಆರಿಸಿ'), options: cats, msgs: { required: ['Choose a category', 'ವಿಭಾಗ ಆರಿಸಿ'] }, error: e.cat, tc: e.catTc })}
      <div class="grid t2" style="--g:12px">${P.field({ name: 'nameEn', label: P.t('dishForm.nameEn'), value: v.en || '', maxlength: 80, msgs: NAME_MSGS, error: e.name, tc: e.nameTc })}${P.field({ name: 'nameKn', label: P.t('dishForm.nameKn'), value: v.kn || '', maxlength: 80, msgs: NAME_MSGS })}</div><p class="small muted" style="margin-top:-6px">${esc(P.t('categoryForm.nameHint'))} ${esc(L('Up to 80 characters each.', 'ಪ್ರತಿಯೊಂದೂ 80 ಅಕ್ಷರಗಳವರೆಗೆ.'))}</p>
      ${P.field({ name: 'price', label: P.t('dishForm.price'), required: true, inputmode: 'numeric', prefix: '₹', value: v.price ?? '', hint: L('Whole rupees from ₹1 to ₹1,00,000', '₹1 ರಿಂದ ₹1,00,000 ವರೆಗೆ ಪೂರ್ಣ ರೂಪಾಯಿ'), msgs: { required: ['Enter a price', 'ಬೆಲೆ ಹಾಕಿ'] }, error: e.price, tc: e.priceTc })}
      ${vegField}
      <div class="row between card flat" style="padding:10px 14px"><span class="b">${esc(P.t('dishForm.available'))}</span><button type="button" class="switch" role="switch" aria-checked="${v.avail !== false}" aria-label="${esc(P.t('dishForm.available'))}" data-toggle></button></div>
      ${P.field({ name: 'descEn', type: 'textarea', rows: 2, label: P.t('dishForm.descriptionEn'), value: v.den || '', maxlength: 200 })}
      ${P.field({ name: 'descKn', type: 'textarea', rows: 2, label: P.t('dishForm.descriptionKn'), value: v.dkn || '', maxlength: 200 })}`;
    const preview = `<div class="card pad stack" style="--g:10px"><div class="eyebrow">${esc(L('What customers see', 'ಗ್ರಾಹಕರು ನೋಡುವುದು'))}</div><div class="row" style="--g:12px;align-items:flex-start"><span class="thumb" data-prev2>${v.image ? `<img src="${v.image}" alt="">` : ''}</span><div class="grow"><div class="row" style="--g:6px;align-items:flex-start"><span data-pv-veg>${P.vmark(vegChecked !== 'nonveg')}</span><b data-pv-name style="overflow-wrap:anywhere">${esc(P.nm({ en: v.en || v.kn || L('Dish name', 'ಐಟಂ ಹೆಸರು'), kn: v.kn || v.en || 'ಐಟಂ ಹೆಸರು' }))}</b></div><div class="money mt-1" data-pv-price>${v.price ? '₹' + esc(v.price) : '₹ —'}</div><div class="small muted">${esc(P.nm(k.name))}</div></div></div></div>`;
    const btns = `<div class="row wrap" style="--g:8px">${o.edit ? P.btn(P.t('dishForm.delete'), { kind: 'secondary', cls: 'btn-reject', icon: 'trash' }) : ''}<span class="grow"></span>${P.btn(P.t('common.cancel'), { kind: 'secondary', href: ctx.href('partner/menu') })}${P.btn(P.t('dishForm.save'), { type: 'submit', icon: 'check' })}</div>`;
    const tried = o.tried;
    return `<form data-validate="manual" data-dish class="stack ${tried ? 'tried' : ''}" style="--g:14px">${tried ? showSummary() : P.errSummary()}${o.top || ''}<div class="grid w2" style="--g:16px;align-items:start"><div class="stack" style="--g:14px">${fields}</div><div class="stack" style="--g:14px">${photo}${preview}${o.side || ''}</div></div>${btns}</form>`;
  }
  const listRows = (rows, kind) => `<div class="pt-rowlist">${rows.map(([tc, val, msg]) => `<div class="card flat"${P.tcAttr(tc)}><div class="pt-val">${val}</div>${kind === 'bad' ? badLine(msg) : okLine(msg)}</div>`).join('')}</div>`;

  P.screen({
    id: 'partner/dish-edit', app: 'partner', order: 21, flow: 'F-P03', features: ['F-P03', 'F-X07'], title: ['Add or edit a dish', 'ಐಟಂ ಸೇರಿಸಿ ಅಥವಾ ಬದಲಿಸಿ'], tab: 'menu', roles: ['Restaurant staff (own menu only)'], next: ['partner/menu'],
    states: [
      { id: 'normal', label: 'New dish (empty)', kind: 'normal', tcs: [] },
      { id: 'filled', label: 'Dish filled in', kind: 'data', tcs: [] },
      { id: 'invalid', label: 'Form errors', kind: 'validation', tcs: ['TC-123', 'TC-124', 'TC-125', 'TC-126', 'TC-127', 'TC-522', 'TC-523'] },
      { id: 'photo', label: 'Photo refused', kind: 'validation', tcs: ['TC-128', 'TC-526', 'TC-527', 'TC-528', 'TC-529', 'TC-530', 'TC-545'] },
      { id: 'accepted', label: 'Edge values accepted', kind: 'edge', tcs: ['TC-521', 'TC-531', 'TC-532', 'TC-533', 'TC-534', 'TC-535', 'TC-536', 'TC-539', 'TC-541', 'TC-542', 'TC-543', 'TC-544'] },
      { id: 'pure-veg', label: 'Non-veg in a pure-veg kitchen', kind: 'edge', tcs: ['TC-129', 'TC-540'] },
      { id: 'stale', label: 'Dish deleted or changed meanwhile', kind: 'error', tcs: ['TC-525', 'TC-537'] },
      { id: 'saving', label: 'Saving', kind: 'loading', tcs: [] },
      { id: 'saved', label: 'Saved', kind: 'success', tcs: ['TC-122'] },
      { id: 'other', label: 'Another restaurant’s dish', kind: 'denied', tcs: ['TC-676'] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const d = ctx.q.d ? P.dishes(KEY).find((x) => x.key === ctx.q.d) : null;
      const edit = !!d && s === 'normal';
      const page = (body, o = {}) => P.shell(ctx, { title: edit ? P.t('dishForm.editTitle') : P.t('dishForm.newTitle'), sub: P.nm(K.name), back: ctx.href('partner/menu'), body: `<div class="${mobile ? 'p' : ''}">${body}</div>`, ...o });
      const thali = P.dishes(KEY).find((x) => x.key === 'nagvekars-thali');
      const vThali = { cat: 'thalis', en: thali.name.en, kn: thali.name.kn, den: thali.description.en, dkn: thali.description.kn, price: thali.priceRupees, veg: 'nonveg', image: thali.image, photoInfo: L('nagvekars-thali.jpg · 1.2 MB · JPEG', 'nagvekars-thali.jpg · 1.2 MB · JPEG') };
      if (s === 'other') return page(P.ui.denied({ title: L('Not your dish', 'ಇದು ನಿಮ್ಮ ಐಟಂ ಅಲ್ಲ'), body: esc(L("The link points to Prameela Restaurant's Fish Thali. You can edit only Nagvekar's Restaurant's menu, so nothing was opened or saved (ACC-006).", 'ಲಿಂಕ್ ಪ್ರಮೀಳಾ ರೆಸ್ಟೋರೆಂಟ್‌ನ ಫಿಶ್ ಥಾಲಿಗೆ ಹೋಗುತ್ತದೆ. ನೀವು ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್ ಮೆನು ಮಾತ್ರ ಬದಲಿಸಬಹುದು; ಏನನ್ನೂ ತೆರೆದಿಲ್ಲ, ಉಳಿಸಿಲ್ಲ.')), tc: 'TC-676', action: P.btn(L('Back to your menu', 'ನಿಮ್ಮ ಮೆನುಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('partner/menu'), kind: 'secondary' }) }), { title: P.t('dishForm.editTitle') });
      if (s === 'saving') return page(`<div class="stack" style="--g:14px">${P.ui.loading('detail', 1)}${P.btn(P.t('common.saving'), { block: true, lg: true, disabled: true, icon: 'loader-circle' })}</div>`);
      if (s === 'saved') return page(P.ui.success({ title: savedDish(ctx).title, body: esc(savedDish(ctx).body), tc: 'TC-122', action: `<div class="row wrap" style="--g:8px;justify-content:center">${P.btn(L('Back to menu', 'ಮೆನುಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('partner/menu', { state: 'saved', dn: ctx.q.dn, dk: ctx.q.dk, dc: ctx.q.dc, dp: ctx.q.dp, dv: ctx.q.dv }) })}${P.btn(P.t('menuEditor.addDish'), { kind: 'secondary', icon: 'plus', href: ctx.href('partner/dish-edit') })}</div>` }));
      if (s === 'invalid') {
        const rows = [['TC-123', '₹ 0', P.t('errors.priceRange')], ['TC-124', '₹ 100001', P.t('errors.priceRange')], ['TC-125', '₹ 99.50', L('Whole rupees only, no paise', 'ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ, ಪೈಸೆ ಬೇಡ')], ['TC-522', L('₹ -10 (Refund thali, Thalis)', '₹ -10 (Refund thali, ಊಟ)'), P.t('errors.priceRange')], ['TC-126', L('Name: (empty) / (empty)', 'ಹೆಸರು: (ಖಾಲಿ) / (ಖಾಲಿ)'), P.t('errors.nameRequired')], ['TC-127', L('Veg or non-veg: not chosen', 'ವೆಜ್ / ನಾನ್ ವೆಜ್: ಆರಿಸಿಲ್ಲ'), L('Choose veg or non-veg', 'ವೆಜ್ ಅಥವಾ ನಾನ್ ವೆಜ್ ಆರಿಸಿ')], ['TC-523', L('Category: (empty) · Uncategorised fry, ₹150', 'ವಿಭಾಗ: (ಖಾಲಿ) · Uncategorised fry, ₹150'), L('Choose a category', 'ವಿಭಾಗ ಆರಿಸಿ')]];
        const side = `<div class="stack" style="--g:8px"><div class="eyebrow">${esc(L('Every value refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ಮೌಲ್ಯಗಳು ಮತ್ತು ತೋರಿಸುವ ಸಂದೇಶ'))}</div>${listRows(rows.map(([a, b, c]) => [a, esc(b), esc(c)]), 'bad')}</div>`;
        return page(dishForm(ctx, { cat: '', en: '', kn: '', price: '0' }, { cat: L('Choose a category', 'ವಿಭಾಗ ಆರಿಸಿ'), catTc: 'TC-523', name: P.t('errors.nameRequired'), nameTc: 'TC-126', price: P.t('errors.priceRange'), priceTc: 'TC-123', veg: L('Choose veg or non-veg', 'ವೆಜ್ ಅಥವಾ ನಾನ್ ವೆಜ್ ಆರಿಸಿ'), vegTc: 'TC-127' }, { tried: true, side }));
      }
      if (s === 'photo') {
        const rows = [['TC-128', L('dish.jpg · 6 MB', 'dish.jpg · 6 MB'), L('Photo too large: up to 5 MB', 'ಫೋಟೋ ತುಂಬಾ ದೊಡ್ಡದು: 5 MB ಒಳಗೆ')], ['TC-526', L('JPEG · 5,242,881 bytes (1 byte over 5 MB)', 'JPEG · 5,242,881 ಬೈಟ್ (5 MB ಗಿಂತ 1 ಬೈಟ್ ಹೆಚ್ಚು)'), L('Photo too large: up to 5 MB', 'ಫೋಟೋ ತುಂಬಾ ದೊಡ್ಡದು: 5 MB ಒಳಗೆ')], ['TC-527', L('Empty file · 0 bytes', 'ಖಾಲಿ ಫೈಲ್ · 0 ಬೈಟ್'), L('This file is empty. Choose a photo.', 'ಈ ಫೈಲ್ ಖಾಲಿ ಇದೆ. ಫೋಟೋ ಆರಿಸಿ.')], ['TC-528', L('IMG_2041.HEIC (iPhone) · 2 MB', 'IMG_2041.HEIC (ಐಫೋನ್) · 2 MB'), P.t('errors.invalidImage') + ' ' + L('Refused today; converting iPhone photos is to confirm.', 'ಈಗ ತಿರಸ್ಕೃತ; ಐಫೋನ್ ಫೋಟೋ ಪರಿವರ್ತನೆ ದೃಢೀಕರಿಸಬೇಕು.')], ['TC-529', L('menu.jpg (really a PDF) · 1 MB', 'menu.jpg (ನಿಜವಾಗಿ PDF) · 1 MB'), L('Not a picture: the file content is checked, not its name', 'ಇದು ಚಿತ್ರವಲ್ಲ: ಹೆಸರಲ್ಲ, ಫೈಲ್‌ನ ಒಳವಿಷಯ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ')], ['TC-530', L('Animated GIF · 1 MB', 'ಅನಿಮೇಟೆಡ್ GIF · 1 MB'), P.t('errors.invalidImage')], ['TC-545', L('JPEG · 4 MB on 2G: upload timed out', 'JPEG · 4 MB, 2G ನಲ್ಲಿ: ಅಪ್‌ಲೋಡ್ ಸಮಯ ಮೀರಿತು'), L('Upload failed on a slow network. Nothing was saved; tap Try again.', 'ನಿಧಾನ ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ವಿಫಲ. ಏನೂ ಉಳಿಸಿಲ್ಲ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಒತ್ತಿ.')]];
        const side = `<div class="stack" style="--g:8px"><div class="eyebrow">${esc(L('Photos refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ಫೋಟೋಗಳು ಮತ್ತು ಸಂದೇಶ'))}</div>${listRows(rows.map(([a, b, c]) => [a, esc(b), esc(c)]), 'bad')}${P.btn(P.t('common.retry'), { kind: 'secondary', icon: 'rotate-cw' })}</div>`;
        return page(dishForm(ctx, { ...vThali, image: '', photoInfo: 'dish.jpg · 6 MB' }, { photo: L('Photo too large: up to 5 MB. Use a JPEG, PNG or WebP photo.', 'ಫೋಟೋ ತುಂಬಾ ದೊಡ್ಡದು: 5 MB ಒಳಗೆ. JPEG, PNG ಅಥವಾ WebP ಫೋಟೋ ಬಳಸಿ.'), photoTc: 'TC-128' }, { tried: true, side }));
      }
      if (s === 'accepted') {
        const kn80 = 'ಕರಾವಳಿ ಶೈಲಿಯ ವಿಶೇಷ ಮೀನು ಊಟ ಜೊತೆಗೆ ಅನ್ನ ಸಾರು ಪಲ್ಯ ಹಪ್ಪಳ ಹಾಗೂ ಪಾಯಸ ಉಪ್ಪಿನಕಾಯಿ ಸಿಹಿ';
        const rows = [
          ['TC-531', L('Pickle sachet / ಉಪ್ಪಿನಕಾಯಿ · ₹1 (New Rameshwaram, Extras)', 'Pickle sachet / ಉಪ್ಪಿನಕಾಯಿ · ₹1 (ನ್ಯೂ ರಾಮೇಶ್ವರಂ, ಹೆಚ್ಚುವರಿ)'), L('Saved: ₹1 is the minimum', 'ಉಳಿಸಲಾಗಿದೆ: ₹1 ಕನಿಷ್ಠ')],
          ['TC-532', L('Seafood feast for 50 · ₹1,00,000 (Party orders)', 'Seafood feast for 50 · ₹1,00,000 (ಪಾರ್ಟಿ ಆರ್ಡರ್)'), L('Saved: ₹1,00,000 is the maximum', 'ಉಳಿಸಲಾಗಿದೆ: ₹1,00,000 ಗರಿಷ್ಠ')],
          ['TC-533', L('(no English) / ಮೀನು ಊಟ ಸ್ಪೆಷಲ್ · ₹180', '(ಇಂಗ್ಲಿಷ್ ಇಲ್ಲ) / ಮೀನು ಊಟ ಸ್ಪೆಷಲ್ · ₹180'), L('Saved with the Kannada name only; reminder: “English name missing”', 'ಕನ್ನಡ ಹೆಸರು ಮಾತ್ರ ಇದ್ದು ಉಳಿಸಲಾಗಿದೆ; ನೆನಪು: “ಇಂಗ್ಲಿಷ್ ಹೆಸರು ಇಲ್ಲ”')],
          ['TC-534', L("Nagvekar's Thali again · ₹260 (Thalis)", "Nagvekar's Thali ಮತ್ತೆ · ₹260 (ಊಟ)"), L('Saved, with a warning: “Another dish already has this name” (to confirm)', 'ಎಚ್ಚರಿಕೆಯೊಂದಿಗೆ ಉಳಿಸಲಾಗಿದೆ: “ಇದೇ ಹೆಸರಿನ ಐಟಂ ಈಗಾಗಲೇ ಇದೆ” (ದೃಢೀಕರಿಸಬೇಕು)')],
          ['TC-535', esc(kn80) + ' · ₹220', L('Saved: 80 characters, shown in full and wrapped', 'ಉಳಿಸಲಾಗಿದೆ: 80 ಅಕ್ಷರಗಳು, ಪೂರ್ತಿ ಸಾಲು ಮುರಿದು ತೋರಿಸಲಾಗಿದೆ')],
          ['TC-536', '₹ 1,200', L('Saved as ₹1,200: the comma is ignored (to confirm)', '₹1,200 ಎಂದು ಉಳಿಸಲಾಗಿದೆ: ಅಲ್ಪವಿರಾಮ ಕಡೆಗಣಿಸಲಾಗಿದೆ (ದೃಢೀಕರಿಸಬೇಕು)')],
          ['TC-539', '“Dharwad Pedha␠” / ಧಾರವಾಡ ಪೇಡ · ₹35', L('Saved as “Dharwad Pedha” without the trailing space', 'ಕೊನೆಯ ಖಾಲಿ ಜಾಗ ಇಲ್ಲದೆ “Dharwad Pedha” ಎಂದು ಉಳಿಸಲಾಗಿದೆ')],
          ['TC-541', L('JPEG · 5,242,880 bytes (exactly 5 MB)', 'JPEG · 5,242,880 ಬೈಟ್ (ನಿಖರವಾಗಿ 5 MB)'), L('Saved', 'ಉಳಿಸಲಾಗಿದೆ')],
          ['TC-542', L('JPEG taken sideways · 3 MB', 'ಅಡ್ಡವಾಗಿ ತೆಗೆದ JPEG · 3 MB'), L('Turned and shown the right way up', 'ಸರಿಯಾಗಿ ತಿರುಗಿಸಿ ತೋರಿಸಲಾಗಿದೆ')],
          ['TC-543', L('Same 1 MB JPEG for two dishes', 'ಎರಡು ಐಟಂಗೆ ಅದೇ 1 MB JPEG'), L('Stored once; both dishes show it', 'ಒಮ್ಮೆ ಮಾತ್ರ ಉಳಿಸಲಾಗಿದೆ; ಎರಡೂ ಐಟಂಗಳಲ್ಲಿ ಕಾಣುತ್ತದೆ')],
          ['TC-544', L('JPEG 100 × 100 px · 10 KB', 'JPEG 100 × 100 px · 10 KB'), L('Saved, with a note: “Small photo, may look blurry when enlarged” (minimum size to confirm)', 'ಉಳಿಸಲಾಗಿದೆ, ಸೂಚನೆ: “ಸಣ್ಣ ಫೋಟೋ, ದೊಡ್ಡದು ಮಾಡಿದರೆ ಮಸುಕಾಗಬಹುದು” (ಕನಿಷ್ಠ ಗಾತ್ರ ದೃಢೀಕರಿಸಬೇಕು)')],
          ['TC-521', L('Photos and voice notes PHV-001 to PHV-003, PHV-013 to PHV-015', 'ಫೋಟೋ ಮತ್ತು ಧ್ವನಿ ಸಂದೇಶ PHV-001 ರಿಂದ PHV-003, PHV-013 ರಿಂದ PHV-015'), L('Each saved; photos shown, voice notes play back', 'ಪ್ರತಿಯೊಂದೂ ಉಳಿಸಲಾಗಿದೆ; ಫೋಟೋ ಕಾಣುತ್ತದೆ, ಧ್ವನಿ ಸಂದೇಶ ಪ್ಲೇ ಆಗುತ್ತದೆ')],
        ];
        const k = P.kitchen('karavali-mane-oota');
        const top = P.banner('ok', esc(L('Saved. These edge values are all accepted.', 'ಸೇವ್ ಆಯಿತು. ಈ ಅಂಚಿನ ಮೌಲ್ಯಗಳೆಲ್ಲಾ ಸ್ವೀಕೃತ.')));
        const side = `<div class="stack" style="--g:8px"><div class="eyebrow">${esc(L('Values accepted, and how they are saved', 'ಸ್ವೀಕರಿಸಿದ ಮೌಲ್ಯಗಳು ಮತ್ತು ಉಳಿಸುವ ರೀತಿ'))}</div>${listRows(rows.map(([a, b, c]) => [a, b.includes('<') ? b : (a === 'TC-535' ? b : esc(b)), esc(c)]), 'ok')}</div>`;
        return page(dishForm(ctx, { cat: k.categories[0].key, en: '', kn: kn80, price: '220', veg: 'nonveg' }, {}, { kitchen: k, top, side }), { sub: L('Shobha, Karavali Shailiya Mane Oota (9000000307)', 'ಶೋಭಾ, ಕರಾವಳಿ ಶೈಲಿಯ ಮನೆ ಊಟ (9000000307)') });
      }
      if (s === 'pure-veg') {
        const k = P.kitchen('ammana-adige');
        const top = P.banner('err', `<b>${esc(P.t('errors.pureVegKitchen'))}</b><br>${esc(L('Ammana Adige is pure veg, so Chicken Varuval cannot be added as non-veg: the veg question is locked to Veg and a non-veg save is refused (refuse or only warn: to confirm).', 'ಅಮ್ಮನ ಅಡುಗೆ ಪ್ಯೂರ್ ವೆಜ್, ಹಾಗಾಗಿ ಚಿಕನ್ ವರುವಲ್ ನಾನ್ ವೆಜ್ ಆಗಿ ಸೇರಿಸಲಾಗದು: ವೆಜ್ ಪ್ರಶ್ನೆ ವೆಜ್‌ಗೆ ಲಾಕ್ ಆಗಿದೆ, ನಾನ್ ವೆಜ್ ಉಳಿಕೆ ತಿರಸ್ಕೃತ (ತಿರಸ್ಕರಿಸುವುದೋ ಎಚ್ಚರಿಸುವುದೋ: ದೃಢೀಕರಿಸಬೇಕು).'))}`, { tc: ['TC-129', 'TC-540'], icon: 'leaf' });
        return page(dishForm(ctx, { cat: k.categories[1].key, en: 'Chicken Varuval', kn: 'ಚಿಕನ್ ವರುವಲ್', price: '180' }, {}, { kitchen: k, top, tried: false }), { sub: L('Lakshmi, Ammana Adige (9000000308)', 'ಲಕ್ಷ್ಮಿ, ಅಮ್ಮನ ಅಡುಗೆ (9000000308)') });
      }
      if (s === 'stale') {
        const top = P.banner('err', `<b>${esc(P.t('errors.notFound'))}</b><br>${esc(L('Paneer Tikka (BaBa’s Cafe, Starters, ₹260) was deleted on another phone while this screen was open. Your edit was not saved.', 'ಈ ಪರದೆ ತೆರೆದಿರುವಾಗ ಪನೀರ್ ಟಿಕ್ಕಾ (ಬಾಬಾಸ್ ಕೆಫೆ, ಸ್ಟಾರ್ಟರ್, ₹260) ಬೇರೆ ಫೋನ್‌ನಲ್ಲಿ ಡಿಲೀಟ್ ಆಗಿದೆ. ನಿಮ್ಮ ಬದಲಾವಣೆ ಉಳಿದಿಲ್ಲ.'))}<div class="mt-2">${P.btn(L('Reload menu', 'ಮೆನು ಮತ್ತೆ ಲೋಡ್ ಮಾಡಿ'), { kind: 'secondary', icon: 'rotate-cw', href: ctx.href('partner/menu') })}</div>`, { tc: 'TC-525', icon: 'file-x' }) +
          P.banner('info', `<b>${esc(L('Two staff edited Chicken Biryani at once', 'ಇಬ್ಬರು ಸಿಬ್ಬಂದಿ ಒಂದೇ ಸಮಯದಲ್ಲಿ ಚಿಕನ್ ಬಿರಿಯಾನಿ ಬದಲಿಸಿದರು'))}</b><br>${esc(L('The last save wins: ₹220 from the counter tablet at 13:05. This screen now shows that change (to confirm).', 'ಕೊನೆಯ ಉಳಿಕೆ ಮಾನ್ಯ: ಕೌಂಟರ್ ಟ್ಯಾಬ್ಲೆಟ್‌ನಿಂದ 13:05 ಕ್ಕೆ ₹220. ಈ ಪರದೆ ಈಗ ಆ ಬದಲಾವಣೆ ತೋರಿಸುತ್ತದೆ (ದೃಢೀಕರಿಸಬೇಕು).'))}`, { tc: 'TC-537', icon: 'users' });
        const k = P.kitchen('babas-cafe');
        return page(dishForm(ctx, { cat: k.categories[0].key, en: 'Paneer Tikka', kn: '', price: '260', veg: 'veg' }, {}, { kitchen: k, top, edit: true }), { sub: L('Rahul, BaBa’s Cafe (9000000306)', 'ರಾಹುಲ್, ಬಾಬಾಸ್ ಕೆಫೆ (9000000306)'), title: P.t('dishForm.editTitle') });
      }
      if (s === 'filled') return page(dishForm(ctx, vThali, {}, {}));
      if (edit) {
        const c = K.categories.find((x) => x.dishes.some((y) => y.key === d.key));
        return page(dishForm(ctx, { cat: c.key, en: d.name.en, kn: d.name.kn, den: d.description?.en, dkn: d.description?.kn, price: d.priceRupees, veg: d.isVeg ? 'veg' : 'nonveg', avail: d.available, image: d.image }, {}, { edit: true }));
      }
      return page(dishForm(ctx, { veg: '' }, {}, {}));
    },
    mount(root, ctx) {
      wire(root);
      const f = root.querySelector('form[data-dish]'); if (!f) return;
      root.querySelectorAll('[data-toggle]').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true')));
      const en = f.nameEn, kn = f.nameKn, price = f.price, photo = f.photo;
      const pv = (sel) => root.querySelector(sel);
      const syncName = () => {
        en.value.trim() || kn.value.trim() ? en.setCustomValidity('') : en.setCustomValidity(P.t('errors.nameRequired'));
        const nm = pv('[data-pv-name]'); if (nm) nm.textContent = (ctx.lang === 'kn' ? kn.value || en.value : en.value || kn.value).trim() || P.L('Dish name', 'ಐಟಂ ಹೆಸರು');
      };
      const syncPrice = () => {
        const raw = price.value.trim(), v = raw.replace(/,/g, '');
        let m = '';
        if (raw && !/^-?\d+(\.\d+)?$/.test(v)) m = P.L('Enter the price in numbers', 'ಬೆಲೆಯನ್ನು ಅಂಕಿಗಳಲ್ಲಿ ಹಾಕಿ');
        else if (raw && /\.\d*[1-9]/.test(v)) m = P.L('Whole rupees only, no paise', 'ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ, ಪೈಸೆ ಬೇಡ');
        else if (raw && (Number(v) < 1 || Number(v) > 100000)) m = P.t('errors.priceRange');
        price.setCustomValidity(m);
        const p = pv('[data-pv-price]'); if (p) p.textContent = raw && !m ? P.money(Math.round(Number(v))) : '₹ —';
      };
      const syncVeg = () => { const c = f.querySelector('[name=veg]:checked'); const box = pv('[data-pv-veg]'); if (box) box.innerHTML = P.vmark(!c || c.value === 'veg'); };
      f.addEventListener('input', (e) => { if (e.target === en || e.target === kn) syncName(); if (e.target === price) syncPrice(); });
      f.addEventListener('change', syncVeg);
      photo.addEventListener('change', async () => {
        const file = photo.files[0]; let m = '';
        const info = pv('[data-photo-info]');
        if (file) {
          const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
          const isJpg = head[0] === 0xff && head[1] === 0xd8, isPng = head[0] === 0x89 && head[1] === 0x50, isWebp = head[8] === 0x57 && head[9] === 0x45 && head[10] === 0x42 && head[11] === 0x50;
          if (file.size === 0) m = P.L('This file is empty. Choose a photo.', 'ಈ ಫೈಲ್ ಖಾಲಿ ಇದೆ. ಫೋಟೋ ಆರಿಸಿ.');
          else if (file.size > MAXB) m = P.L('Photo too large: up to 5 MB', 'ಫೋಟೋ ತುಂಬಾ ದೊಡ್ಡದು: 5 MB ಒಳಗೆ');
          else if (!(isJpg || isPng || isWebp)) m = P.t('errors.invalidImage');
          if (info) info.textContent = `${file.name} · ${(file.size / 1048576).toFixed(1)} MB`;
          if (!m) { const url = URL.createObjectURL(file); [pv('[data-prev]'), pv('[data-prev2]')].forEach((b) => b && (b.innerHTML = `<img src="${url}" alt="">`)); }
        }
        photo.setCustomValidity(m);
        const fld = photo.closest('.field'); fld.classList.toggle('invalid', !!m); fld.querySelector('.err-msg span').textContent = m;
      });
      syncName(); syncPrice();
      P.validate(f, (d) => P.setQ({ state: 'saved', dn: (d.nameEn || '').trim() || (d.nameKn || '').trim(), dk: (d.nameKn || '').trim(), dc: d.category, dp: String(Math.round(Number(String(d.price).replace(/,/g, '')))), dv: d.veg }));
    },
  });

  /* =====================================================================
     Opening hours                                                 F-P04
     ===================================================================== */
  const TIME_RE = '(?:[01][0-9]|2[0-3]):[0-5][0-9]|24:00';
  const TIME_MSGS = { pattern: ['Enter a time from 00:00 to 24:00, like 18:30', '00:00 ರಿಂದ 24:00 ಒಳಗಿನ ಸಮಯ ಹಾಕಿ, ಉದಾ 18:30'], required: ['Enter a time', 'ಸಮಯ ಹಾಕಿ'] };
  function tin(name, value, label, err, tc, req) {
    return `<div class="field pt-tf ${err ? 'invalid' : ''}"${P.tcAttr(tc)}><label for="f-${name}">${esc(label)}</label><input class="ctl" id="f-${name}" name="${name}" value="${esc(value || '')}" inputmode="numeric" maxlength="5" placeholder="HH:MM" pattern="${TIME_RE}"${req ? ' required' : ''} data-msgs="${esc(JSON.stringify(TIME_MSGS))}" aria-describedby="f-${name}-err"><span class="err-msg" id="f-${name}-err" role="alert">${ic('circle-alert')}<span>${esc(err || '')}</span></span></div>`;
  }
  function dayCard(n, slots, opt = {}) {
    const closed = !slots || !slots.length;
    const r = (i) => slots && slots[i] ? slots[i] : { opens: '', closes: '' };
    const e = opt.err || {};
    const range = (i) => `<div class="pt-range"><span class="pt-rl">${esc(i ? P.t('hoursEditor.secondRange') : P.t('hoursEditor.firstRange'))}</span>${tin(`o-${n}-${i}`, r(i).opens, P.t('hoursEditor.opens'), e[`o${i}`], e[`o${i}tc`], !i && !closed)}<span class="dash">–</span>${tin(`c-${n}-${i}`, r(i).closes, P.t('hoursEditor.closes'), e[`c${i}`], e[`c${i}tc`], !i && !closed)}</div>`;
    return `<div class="card flat pt-day wide ${n === TODAY_N ? 'today' : ''}" data-day="${n}"><div class="stack" style="--g:2px"><span class="dn">${esc(dayName(n))}</span>${n === TODAY_N ? `<span class="tag info" style="align-self:flex-start">${esc(P.t('hours.today'))}</span>` : ''}<label class="check"><input type="checkbox" name="closed-${n}"${closed ? ' checked' : ''}><span>${esc(P.t('hoursEditor.closedAllDay'))}</span></label></div><div class="pt-ranges">${range(0)}${range(1)}${opt.extra || ''}</div></div>`;
  }
  const hoursLine = (k, day) => { const s = k.hours[String(day)] || []; return s.length ? s.map((r) => `${r.opens}–${r.closes}`).join(', ') : P.t('hours.closed'); };
  const openNow = (k, day, t) => (k.hours[String(day)] || []).some((r) => tm(t) >= tm(r.opens) && tm(t) < tm(r.closes));
  const custSees = (txt, tc, kind = 'open') => `<div class="card flat pad row wrap between" style="--g:8px"${P.tcAttr(tc)}><span class="small muted">${esc(P.t('partner.customersSee'))}</span><span class="badge ${kind}">${ic(kind === 'open' ? 'circle-check' : 'moon', 'i-14')}${esc(txt)}</span></div>`;

  P.screen({
    id: 'partner/hours', app: 'partner', order: 30, flow: 'F-P04', features: ['F-P04'], title: ['Opening hours', 'ತೆರೆದಿರುವ ಸಮಯ'], tab: 'hours', roles: ['Restaurant staff'], next: ['partner/closure'],
    states: [
      { id: 'normal', label: 'Weekly hours', kind: 'data', tcs: ['TC-131'] },
      { id: 'invalid', label: 'Hours refused', kind: 'validation', tcs: ['TC-132', 'TC-133', 'TC-134', 'TC-135', 'TC-136', 'TC-547', 'TC-548'] },
      { id: 'edges', label: 'Edge hours accepted', kind: 'edge', tcs: ['TC-138', 'TC-549', 'TC-550', 'TC-551', 'TC-552', 'TC-555'] },
      { id: 'all', label: 'Every restaurant’s hours', kind: 'data', tcs: ['TC-546'] },
      { id: 'saving', label: 'Saving', kind: 'loading', tcs: [] },
      { id: 'saved', label: 'Hours saved', kind: 'success', tcs: ['TC-131'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not save', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const page = (body, o = {}) => P.shell(ctx, { title: P.t('hoursEditor.title'), sub: P.nm(K.name), body: `<div class="stack ${mobile ? 'p' : ''}" style="--g:14px">${body}</div>`, ...o });
      if (s === 'loading') return page(P.ui.loading('list', 4));
      if (s === 'all') {
        const rows = D.kitchens.map((k) => { const lines = [1, 2, 3, 4, 5, 6, 7].map((d) => hoursLine(k, d)); const same = lines.every((x) => x === lines[0]); return { k, lines, same }; });
        const now = (k) => openNow(k, TODAY_N, NOW);
        const body = `${P.banner('ok', esc(L(`Weekly hours of all ${rows.length} restaurants are saved (HRS-015 to HRS-090). Each shows Open only inside its time ranges; at Thursday 13:12 the badge below is what customers see.`, `ಎಲ್ಲಾ ${rows.length} ರೆಸ್ಟೋರೆಂಟ್‌ಗಳ ವಾರದ ಸಮಯ ಉಳಿಸಲಾಗಿದೆ. ಪ್ರತಿಯೊಂದೂ ತನ್ನ ಸಮಯದೊಳಗೆ ಮಾತ್ರ ತೆರೆದಿದೆ ಎಂದು ತೋರಿಸುತ್ತದೆ; ಗುರುವಾರ 13:12 ಕ್ಕೆ ಗ್ರಾಹಕರು ನೋಡುವುದು ಕೆಳಗಿನ ಗುರುತು.`)), { tc: 'TC-546' })}
          <div class="stack" style="--g:8px">${rows.map((r) => `<div class="card flat pad"><div class="row between wrap" style="--g:8px"><b>${esc(P.nm(r.k.name))}</b><span class="badge ${now(r.k) ? 'open' : 'closed'}">${esc(now(r.k) ? P.t('kitchenState.open') : P.t('hours.closed'))}</span></div><div class="small muted mt-1">${r.same ? esc(L('Every day', 'ಪ್ರತಿದಿನ')) + ': ' + esc(r.lines[0]) : r.lines.map((x, i) => esc(dayName(i + 1).slice(0, mobile ? 3 : 20)) + ' ' + esc(x)).join(' · ')}</div></div>`).join('')}</div>`;
        return page(body, { title: L('Every restaurant’s hours', 'ಎಲ್ಲಾ ರೆಸ್ಟೋರೆಂಟ್ ಸಮಯ'), back: ctx.href('partner/hours') });
      }
      if (s === 'edges') {
        const rows = [['TC-138', L('Every day 00:00 – 24:00', 'ಪ್ರತಿದಿನ 00:00 – 24:00'), L('Accepted: open all day', 'ಸ್ವೀಕೃತ: ಇಡೀ ದಿನ ತೆರೆದಿದೆ')], ['TC-549', L('Ganesh Tiffin Room · Tuesday 06:30 – 10:30, one range', 'ಗಣೇಶ್ ಟಿಫಿನ್ ರೂಮ್ · ಮಂಗಳವಾರ 06:30 – 10:30, ಒಂದೇ ಅವಧಿ'), L('Accepted: breakfast only', 'ಸ್ವೀಕೃತ: ಬೆಳಗಿನ ತಿಂಡಿ ಮಾತ್ರ')], ['TC-550', L('Romansiah · Friday second range 19:00 – 24:00', 'ರೊಮಾನ್ಸಿಯಾ · ಶುಕ್ರವಾರ ಎರಡನೇ ಅವಧಿ 19:00 – 24:00'), L('Accepted: open until midnight', 'ಸ್ವೀಕೃತ: ಮಧ್ಯರಾತ್ರಿಯವರೆಗೆ')], ['TC-551', L('Romansiah · Saturday 00:00 – 02:00', 'ರೊಮಾನ್ಸಿಯಾ · ಶನಿವಾರ 00:00 – 02:00'), L('Accepted: open past midnight is two ranges on two days', 'ಸ್ವೀಕೃತ: ಮಧ್ಯರಾತ್ರಿ ನಂತರವೂ ತೆರೆಯುವುದು ಎರಡು ದಿನಗಳ ಎರಡು ಅವಧಿ')], ['TC-552', L('Biryani Point · no hours set', 'ಬಿರಿಯಾನಿ ಪಾಯಿಂಟ್ · ಸಮಯ ಹಾಕಿಲ್ಲ'), L('Saved as “Hours not set”: never shown as open', '“ಸಮಯ ಇನ್ನೂ ಹಾಕಿಲ್ಲ”: ಎಂದೂ ತೆರೆದಿದೆ ಎಂದು ತೋರಿಸುವುದಿಲ್ಲ')], ['TC-555', L('Prameela · Wednesday changed to 12:00 – 15:30 at 11:20', 'ಪ್ರಮೀಳಾ · ಬುಧವಾರ 11:20 ಕ್ಕೆ 12:00 – 15:30 ಗೆ ಬದಲು'), L('New hours apply at once: a cart at 11:30 cannot check out (“This kitchen is closed now”)', 'ಹೊಸ ಸಮಯ ತಕ್ಷಣ ಜಾರಿ: 11:30 ರ ಕಾರ್ಟ್ ಚೆಕ್‌ಔಟ್ ಆಗದು (“ಈ ಕಿಚನ್ ಈಗ ಮುಚ್ಚಿದೆ”)')]];
        const body = `${P.banner('ok', esc(P.t('hoursEditor.saved')))}<form class="stack" style="--g:10px" onsubmit="return false">${dayCard(1, [{ opens: '00:00', closes: '24:00' }], {})}</form><div class="stack" style="--g:8px"><div class="eyebrow">${esc(L('Hours accepted, and what customers see', 'ಸ್ವೀಕರಿಸಿದ ಸಮಯ ಮತ್ತು ಗ್ರಾಹಕರು ನೋಡುವುದು'))}</div>${listRows(rows.map(([a, b, c]) => [a, esc(b), esc(c)]), 'ok')}</div>`;
        return page(body, { back: ctx.href('partner/hours') });
      }
      const days = [1, 2, 3, 4, 5, 6, 7];
      let top = '', errs = {}, extra = {}, tried = false, side = '';
      if (s === 'invalid') {
        tried = true;
        errs = { 1: { c0: P.t('errors.rangeOrder'), c0tc: 'TC-132' }, 2: { c0: L('Enter a time from 00:00 to 24:00, like 18:30', '00:00 ರಿಂದ 24:00 ಒಳಗಿನ ಸಮಯ ಹಾಕಿ, ಉದಾ 18:30'), c0tc: 'TC-133' }, 3: { c0: P.t('errors.rangeOrder'), c0tc: 'TC-548' } };
        extra = { 4: `<div class="stack" style="--g:6px;grid-column:1/-1"${P.tcAttr('TC-134')}>${P.btn(L('Add a third time range', 'ಮೂರನೇ ಅವಧಿ ಸೇರಿಸಿ'), { kind: 'secondary', icon: 'plus', disabled: true })}${badLine(esc(P.t('errors.tooManyRanges')))}</div>` };
        const rows = [['TC-135', L('Weekday 0 sent to the server', 'ವಾರದ ದಿನ 0 ಸರ್ವರ್‌ಗೆ'), L('Refused: weekday must be 1 (Monday) to 7 (Sunday)', 'ತಿರಸ್ಕೃತ: ದಿನ 1 (ಸೋಮ) ರಿಂದ 7 (ಭಾನು) ಇರಬೇಕು')], ['TC-547', L('Weekday 8, 11:00 – 15:30', 'ವಾರದ ದಿನ 8, 11:00 – 15:30'), L('Refused: invalid weekday', 'ತಿರಸ್ಕೃತ: ತಪ್ಪಾದ ವಾರದ ದಿನ')], ['TC-136', L('Monday, range 1 sent twice', 'ಸೋಮವಾರ, ಅವಧಿ 1 ಎರಡು ಬಾರಿ'), L('Refused: that time range is already there', 'ತಿರಸ್ಕೃತ: ಆ ಅವಧಿ ಈಗಾಗಲೇ ಇದೆ')]];
        side = `<div class="stack" style="--g:8px"><div class="eyebrow">${esc(L('Also refused (the day picker cannot send these; the server checks too)', 'ಇವೂ ತಿರಸ್ಕೃತ (ದಿನದ ಆಯ್ಕೆ ಇವುಗಳನ್ನು ಕಳುಹಿಸಲಾಗದು; ಸರ್ವರ್ ಕೂಡ ಪರಿಶೀಲಿಸುತ್ತದೆ)'))}</div>${listRows(rows.map(([a, b, c]) => [a, esc(b), esc(c)]), 'bad')}</div>`;
      }
      // Saved hours come back in the link (h = 7 days, | between days, x = closed) so the page shows what was saved.
      const savedH = s === 'saved' && ctx.q.h ? ctx.q.h.split('|').map((d) => (d === 'x' ? [] : d.split(',').map((r) => { const [opens, closes] = r.split('-'); return { opens, closes }; }))) : null;
      const val = (n) => { if (savedH && savedH[n - 1]) return savedH[n - 1]; const base = K.hours[String(n)]; if (s !== 'invalid') return base; if (n === 1) return [{ opens: '15:30', closes: '11:00' }, base[1]]; if (n === 2) return [{ opens: '11:00', closes: '24:01' }, base[1]]; if (n === 3) return [{ opens: '11:00', closes: '11:00' }, base[1]]; return base; };
      if (s === 'saved') {
        const fmt = (sl) => (sl.length ? sl.map((r) => `${r.opens} – ${r.closes}`).join(L(' and ', ' ಮತ್ತು ')) : L('closed', 'ಮುಚ್ಚಿದೆ'));
        const lines = savedH ? savedH.map(fmt) : null;
        const summary = !lines ? L('Every day 11:00 – 15:30 and 18:30 – 22:30.', 'ಪ್ರತಿದಿನ 11:00 – 15:30 ಮತ್ತು 18:30 – 22:30.') : lines.every((x) => x === lines[0]) ? L(`Every day ${lines[0]}.`, `ಪ್ರತಿದಿನ ${lines[0]}.`) : lines.map((x, i) => `${dayName(i + 1)} ${x}`).join(' · ') + '.';
        top = P.banner('ok', `<b>${esc(P.t('hoursEditor.saved'))}</b> ${esc(summary)} ${esc(L('Customers see Open or Closed at these times.', 'ಈ ಸಮಯದಲ್ಲಿ ಗ್ರಾಹಕರಿಗೆ ತೆರೆದಿದೆ / ಮುಚ್ಚಿದೆ ಎಂದು ಕಾಣುತ್ತದೆ.'))}`, { tc: 'TC-131' });
      }
      if (s === 'error') top = P.banner('err', `<b>${esc(L('Hours not saved', 'ಸಮಯ ಉಳಿಸಲಾಗಲಿಲ್ಲ'))}</b><br>${esc(L('No internet. Your changes are still here; try again.', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ನಿಮ್ಮ ಬದಲಾವಣೆಗಳು ಇಲ್ಲೇ ಇವೆ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'))}`);
      const intro = `<div class="row wrap between" style="--g:8px"><p class="small muted" style="flex:1 1 260px">${esc(P.t('hoursEditor.help'))} ${esc(L('Use 24:00 for midnight.', 'ಮಧ್ಯರಾತ್ರಿಗೆ 24:00 ಹಾಕಿ.'))}</p><div class="row wrap" style="--g:8px">${P.btn(L('Close for now', 'ಸದ್ಯಕ್ಕೆ ಮುಚ್ಚಿ'), { kind: 'secondary', icon: 'door-closed', href: ctx.href('partner/closure') })}${P.btn(L('Every restaurant', 'ಎಲ್ಲಾ ರೆಸ್ಟೋರೆಂಟ್'), { kind: 'ghost', icon: 'list', href: ctx.href('partner/hours', { state: 'all' }) })}</div></div>`;
      const sees = custSees(P.t('kitchenState.open') + ' · ' + P.t('kitchenState.closesAt', { time: '15:30' }), s === 'normal' ? 'TC-131' : null);
      const saveBtn = s === 'saving' ? P.btn(P.t('common.saving'), { lg: true, disabled: true, icon: 'loader-circle', block: mobile }) : P.btn(P.t('hoursEditor.save'), { type: 'submit', lg: true, icon: 'check', block: mobile });
      const form = `<form data-validate="manual" data-hours class="stack ${tried ? 'tried' : ''}" style="--g:10px">${tried ? showSummary() : P.errSummary()}${days.map((n) => dayCard(n, val(n), { err: errs[n], extra: extra[n] })).join('')}<div class="row" style="justify-content:flex-end">${saveBtn}</div></form>`;
      return page(`${top}${sees}${intro}${side}${form}`);
    },
    mount(root) {
      wire(root);
      const f = root.querySelector('form[data-hours]'); if (!f) return;
      const ok = (v) => new RegExp('^(?:' + TIME_RE + ')$').test(v);
      const sync = () => {
        for (let n = 1; n <= 7; n++) {
          const closed = f[`closed-${n}`].checked;
          const g = (k, i) => f[`${k}-${n}-${i}`];
          [0, 1].forEach((i) => ['o', 'c'].forEach((k) => { g(k, i).disabled = closed; g(k, i).setCustomValidity(''); }));
          if (closed) continue;
          g('o', 0).required = g('c', 0).required = true;
          const has1 = g('o', 1).value || g('c', 1).value; g('o', 1).required = g('c', 1).required = !!has1;
          [0, 1].forEach((i) => { const o = g('o', i).value, c = g('c', i).value; if (ok(o) && ok(c) && tm(c) <= tm(o)) g('c', i).setCustomValidity(P.t('errors.rangeOrder')); });
          const a = [g('o', 0).value, g('c', 0).value], b = [g('o', 1).value, g('c', 1).value];
          if ([...a, ...b].every(ok) && tm(b[0]) < tm(a[1]) && tm(a[0]) < tm(b[1])) g('o', 1).setCustomValidity(P.t('errors.rangeOverlap'));
        }
      };
      f.addEventListener('input', sync); f.addEventListener('change', sync); sync();
      P.validate(f, () => {
        const h = [1, 2, 3, 4, 5, 6, 7].map((n) => { if (f[`closed-${n}`].checked) return 'x'; return [0, 1].map((i) => [f[`o-${n}-${i}`].value, f[`c-${n}-${i}`].value]).filter(([o, c]) => o && c).map(([o, c]) => `${o}-${c}`).join(',') || 'x'; }).join('|');
        P.setQ({ state: 'saved', h });
      });
    },
  });

  /* =====================================================================
     Temporary closure                                             F-P04
     ===================================================================== */
  const CLOSE_REASONS = [['busy', ['Kitchen too busy', 'ಕಿಚನ್ ತುಂಬಾ ಬ್ಯುಸಿ']], ['staff', ['Staff short today', 'ಇಂದು ಸಿಬ್ಬಂದಿ ಕಡಿಮೆ']], ['power', ['Power or gas problem', 'ವಿದ್ಯುತ್ ಅಥವಾ ಗ್ಯಾಸ್ ತೊಂದರೆ']], ['stock', ['Ran out of stock', 'ಸಾಮಾನು ಮುಗಿದಿದೆ']], ['other', ['Other', 'ಬೇರೆ']]];
  P.screen({
    id: 'partner/closure', app: 'partner', order: 31, flow: 'F-P04', features: ['F-P04'], title: ['Temporary closure', 'ಸದ್ಯಕ್ಕೆ ಮುಚ್ಚುವುದು'], tab: 'hours', roles: ['Restaurant staff'], next: ['partner/hours'],
    states: [
      { id: 'normal', label: 'Open now: close for a while', kind: 'normal', tcs: [] },
      { id: 'invalid', label: 'Reason or time missing', kind: 'validation', tcs: [] },
      { id: 'closed-until', label: 'Closed until 18:30', kind: 'success', tcs: ['TC-553'] },
      { id: 'closed-tomorrow', label: 'Closed until 11:00 tomorrow', kind: 'success', tcs: ['TC-137'] },
      { id: 'past-time', label: 'Reopen time already passed', kind: 'edge', tcs: ['TC-554'] },
      { id: 'saving', label: 'Saving', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not close', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const page = (body, o = {}) => P.shell(ctx, { title: P.t('closure.closeNow'), sub: P.nm(K.name), back: ctx.href('partner/hours'), body: `<div class="stack ${mobile ? 'p' : ''}" style="--g:14px;max-width:680px">${body}</div>`, ...o });
      const closedCard = (until, sub, tc) => `${P.ui.success({ icon: 'door-closed', title: P.t('closure.closedUntil', { when: until }), body: esc(sub), tc })}${custSees(P.t('kitchenState.temporarilyClosedUntil', { when: until }), null, 'closed')}<div class="row wrap" style="--g:8px;justify-content:center">${P.btn(P.t('closure.reopen'), { icon: 'door-open', attrs: 'data-to-state="normal"', lg: true })}${P.btn(L('Opening hours', 'ತೆರೆದಿರುವ ಸಮಯ'), { kind: 'secondary', href: ctx.href('partner/hours') })}</div>`;
      if (s === 'closed-until') return page(closedCard(L('today 18:30', 'ಇಂದು 18:30'), L('New orders are refused until 18:30; then the kitchen opens as usual for dinner. Reason: Kitchen too busy.', '18:30 ರವರೆಗೆ ಹೊಸ ಆರ್ಡರ್ ತಿರಸ್ಕೃತ; ನಂತರ ರಾತ್ರಿ ಊಟಕ್ಕೆ ಎಂದಿನಂತೆ ತೆರೆಯುತ್ತದೆ. ಕಾರಣ: ಕಿಚನ್ ತುಂಬಾ ಬ್ಯುಸಿ.'), 'TC-553'));
      if (s === 'closed-tomorrow') return page(closedCard(L('tomorrow 11:00', 'ನಾಳೆ 11:00'), L('Closed for this evening at 19:05. Customers see Closed and orders are refused until 11:00 tomorrow. Reason: Staff short today.', 'ಇಂದು ಸಂಜೆ 19:05 ಕ್ಕೆ ಮುಚ್ಚಲಾಗಿದೆ. ನಾಳೆ 11:00 ರವರೆಗೆ ಗ್ರಾಹಕರಿಗೆ ಮುಚ್ಚಿದೆ ಎಂದು ಕಾಣುತ್ತದೆ, ಆರ್ಡರ್ ತಿರಸ್ಕೃತ. ಕಾರಣ: ಇಂದು ಸಿಬ್ಬಂದಿ ಕಡಿಮೆ.'), 'TC-137'));
      if (s === 'past-time') return page(`${P.banner('info', `<b>${esc(L('Reopen time 10:00 has already passed', 'ಮತ್ತೆ ತೆರೆಯುವ ಸಮಯ 10:00 ಈಗಾಗಲೇ ಕಳೆದಿದೆ'))}</b><br>${esc(L('“Closed until 10:00” was saved at 13:12, so the old time is ignored and the kitchen is shown as open (to confirm; the form could refuse a past time instead).', '13:12 ಕ್ಕೆ “10:00 ರವರೆಗೆ ಮುಚ್ಚಿದೆ” ಉಳಿಸಲಾಗಿದೆ, ಹಾಗಾಗಿ ಹಳೆಯ ಸಮಯ ಕಡೆಗಣಿಸಿ ಕಿಚನ್ ತೆರೆದಿದೆ ಎಂದು ತೋರಿಸಲಾಗಿದೆ (ದೃಢೀಕರಿಸಬೇಕು).'))}`, { tc: 'TC-554', icon: 'clock-alert' })}${custSees(P.t('kitchenState.open') + ' · ' + P.t('kitchenState.closesAt', { time: '15:30' }), 'TC-554')}${P.btn(L('Back to opening hours', 'ತೆರೆದಿರುವ ಸಮಯಕ್ಕೆ ಹಿಂತಿರುಗಿ'), { kind: 'secondary', href: ctx.href('partner/hours') })}`);
      const inv = s === 'invalid';
      const mode = inv ? 'until' : 'until';
      const radio = (val, label, sub) => `<label class="radio-card" style="cursor:pointer;position:relative"><input type="radio" name="mode" value="${val}"${val === mode ? ' checked' : ''} style="position:absolute;opacity:0"><span class="radio"></span><span><b>${esc(label)}</b><span class="small muted" style="display:block">${esc(sub)}</span></span></label>`;
      const form = `<form data-validate="manual" data-closure class="stack ${inv ? 'tried' : ''}" style="--g:14px">${inv ? showSummary() : P.errSummary()}
        <div class="stack" style="--g:8px" data-modes><span class="b">${esc(L('How long?', 'ಎಷ್ಟು ಹೊತ್ತು?'))} <span class="req">*</span></span>${radio('until', L('Until a time today', 'ಇಂದು ಒಂದು ಸಮಯದವರೆಗೆ'), L('Opens again by itself at that time', 'ಆ ಸಮಯಕ್ಕೆ ತಾನಾಗಿಯೇ ತೆರೆಯುತ್ತದೆ'))}${radio('today', L('For the rest of today', 'ಇಂದು ದಿನವಿಡೀ'), L('Opens again tomorrow at 11:00', 'ನಾಳೆ 11:00 ಕ್ಕೆ ಮತ್ತೆ ತೆರೆಯುತ್ತದೆ'))}</div>
        ${tin('until', inv ? '' : '18:30', L('Open again at', 'ಮತ್ತೆ ತೆರೆಯುವ ಸಮಯ'), inv ? L('Enter the time to open again', 'ಮತ್ತೆ ತೆರೆಯುವ ಸಮಯ ಹಾಕಿ') : '', null, true)}
        ${P.field({ name: 'reason', type: 'select', required: true, label: L('Reason', 'ಕಾರಣ'), placeholder: L('Choose a reason', 'ಕಾರಣ ಆರಿಸಿ'), value: inv ? '' : 'busy', options: CLOSE_REASONS.map(([v, l]) => [v, L(...l)]), msgs: { required: ['Choose a reason', 'ಕಾರಣ ಆರಿಸಿ'] }, error: inv ? L('Choose a reason', 'ಕಾರಣ ಆರಿಸಿ') : '' })}
        ${P.field({ name: 'note', type: 'textarea', rows: 2, label: L('Note for the Honnavar Food team', 'Honnavar Food ತಂಡಕ್ಕೆ ಸೂಚನೆ'), maxlength: 200, hint: L('Needed when the reason is Other.', 'ಕಾರಣ “ಬೇರೆ” ಆದರೆ ಕಡ್ಡಾಯ.') })}
        <div class="row" style="justify-content:flex-end">${s === 'saving' ? P.btn(P.t('common.saving'), { lg: true, disabled: true, icon: 'loader-circle', block: mobile }) : P.btn(P.t('closure.closeNow'), { type: 'submit', lg: true, icon: 'door-closed', block: mobile })}</div></form>`;
      const err = s === 'error' ? P.banner('err', `<b>${esc(L('Not closed', 'ಮುಚ್ಚಲಾಗಲಿಲ್ಲ'))}</b><br>${esc(L('No internet. You are still open and new orders can still come in. Try again, or call the Honnavar Food team.', 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ನೀವು ಇನ್ನೂ ತೆರೆದಿದ್ದೀರಿ, ಹೊಸ ಆರ್ಡರ್ ಬರಬಹುದು. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ Honnavar Food ತಂಡಕ್ಕೆ ಕರೆ ಮಾಡಿ.'))}<div class="mt-2">${callOps()}</div>`) : '';
      return page(`${err}${custSees(P.t('kitchenState.open') + ' · ' + P.t('kitchenState.closesAt', { time: '15:30' }))}<p class="muted">${esc(P.t('closure.closeHelp'))}</p>${form}`);
    },
    mount(root) {
      wire(root);
      const f = root.querySelector('form[data-closure]'); if (!f) return;
      const sync = () => {
        const m = f.querySelector('[name=mode]:checked')?.value;
        const u = f.until; u.required = m === 'until'; u.disabled = m !== 'until'; u.closest('.field').style.display = m === 'until' ? '' : 'none';
        f.note.required = f.reason.value === 'other';
        u.dataset.msgs = JSON.stringify({ ...TIME_MSGS, required: ['Enter the time to open again', 'ಮತ್ತೆ ತೆರೆಯುವ ಸಮಯ ಹಾಕಿ'] });
        f.note.dataset.msgs = JSON.stringify({ required: [P.t('errors.noteRequired'), P.t('errors.noteRequired')] });
        f.querySelectorAll('[data-modes] .radio-card').forEach((c) => c.setAttribute('aria-checked', c.querySelector('input').checked));
      };
      f.addEventListener('change', sync); sync();
      P.validate(f, (v) => P.setQ({ state: v.mode === 'today' ? 'closed-tomorrow' : 'closed-until' }));
    },
  });

  /* =====================================================================
     Today and weekly payout                                       F-P05
     ===================================================================== */
  const DONE = (o) => o.status === 'delivered';
  const OUT = (o) => ['rejected', 'cancelled'].includes(o.status);
  function orow(ctx, o, opt = {}) {
    return `<a class="pt-orow" href="${ctx.href('partner/order', { no: o.no })}"${P.tcAttr(opt.tc)}><span class="t">${esc(opt.when || o.time)}</span><span class="no">#${o.no}</span><span class="st">${P.status(o.status)}${opt.note ? `<span class="small muted" style="display:block;margin-top:2px">${esc(opt.note)}</span>` : ''}</span><span class="v ${OUT(o) ? 'strike' : ''}">${P.money(o.itemTotal)}</span></a>`;
  }
  const kpis = (list) => {
    const acc = list.filter((o) => !OUT(o) && o.status !== 'placed').length;
    const k = [[P.t('dayView.received'), list.length], [P.t('dayView.accepted'), acc], [P.t('dayView.rejectedOrCancelled'), list.filter(OUT).length], [P.t('dayView.delivered'), list.filter(DONE).length], [P.t('dayView.deliveredValue'), P.money(list.filter(DONE).reduce((a, o) => a + o.itemTotal, 0))]];
    return `<div class="grid t3 w3" style="--g:10px;--cols:2">${k.map(([a, b]) => `<div class="card kpi"><div class="v">${b}</div><div class="k">${esc(a)}</div></div>`).join('')}</div>`;
  };
  P.screen({
    id: 'partner/today', app: 'partner', fresh: 'empty', order: 40, flow: 'F-P05', features: ['F-P05', 'F-X07'], title: ['Today', 'ಇಂದು'], tab: 'payouts', roles: ['Restaurant staff'], next: ['partner/payouts-week'],
    states: [
      { id: 'normal', label: 'Today’s orders and totals', kind: 'data', tcs: ['TC-139'] },
      { id: 'boundary', label: 'Orders around midnight', kind: 'edge', tcs: ['TC-144', 'TC-145'] },
      { id: 'empty', label: 'No orders today', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'other', label: 'Another restaurant’s figures', kind: 'denied', tcs: ['TC-140'] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const page = (body, o = {}) => P.shell(ctx, { title: P.t('dayView.title'), sub: L('Thursday 17 December', 'ಗುರುವಾರ ಡಿಸೆಂಬರ್ 17') + (mobile ? '' : ' · ' + P.nm(K.name)), body: `<div class="stack ${mobile ? 'p' : ''}" style="--g:14px">${body}</div>`, ...o });
      if (s === 'loading') return page(P.ui.loading('table', 6));
      if (s === 'error') return page(P.ui.error({ title: L('Today’s orders could not load', 'ಇಂದಿನ ಆರ್ಡರ್‌ಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ') }));
      if (s === 'other') return page(P.ui.denied({ title: L('Not your figures', 'ಇವು ನಿಮ್ಮ ಅಂಕಿಅಂಶಗಳಲ್ಲ'), body: esc(L('The link asked for Prameela Restaurant’s summary. You can see only Nagvekar’s Restaurant’s orders and payouts.', 'ಲಿಂಕ್ ಪ್ರಮೀಳಾ ರೆಸ್ಟೋರೆಂಟ್‌ನ ಸಾರಾಂಶ ಕೇಳಿತು. ನೀವು ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್‌ನ ಆರ್ಡರ್ ಮತ್ತು ಪಾವತಿ ಮಾತ್ರ ನೋಡಬಹುದು.')), tc: 'TC-140', action: P.btn(L('Open your summary', 'ನಿಮ್ಮ ಸಾರಾಂಶ ತೆರೆಯಿರಿ'), { href: ctx.href('partner/today'), kind: 'secondary' }) }), { sub: '' });
      if (s === 'empty') return page(kpis([]) + P.ui.empty({ icon: 'receipt-text', title: P.t('dayView.empty'), body: esc(L('Orders appear here as they come in. Totals start at zero.', 'ಆರ್ಡರ್ ಬಂದಂತೆ ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ. ಒಟ್ಟು ಮೊತ್ತ ಸೊನ್ನೆಯಿಂದ ಶುರು.')), action: P.btn(L('Weekly payout', 'ವಾರದ ಪಾವತಿ'), { kind: 'secondary', href: ctx.href('partner/payouts-week') }) }));
      if (s === 'boundary') {
        const body = `${P.banner('info', esc(L('Days run from 00:00 to 23:59 Indian time (IST). Each order counts on the day it was placed.', 'ದಿನ ಭಾರತೀಯ ಸಮಯ (IST) 00:00 ರಿಂದ 23:59. ಪ್ರತಿ ಆರ್ಡರ್ ಅದು ಬಂದ ದಿನಕ್ಕೆ ಎಣಿಕೆ.')))}
          <div class="card"${P.tcAttr('TC-144')}><div class="eyebrow" style="padding:12px 14px 0">${esc(L('Around midnight', 'ಮಧ್ಯರಾತ್ರಿಯ ಸುತ್ತ'))}</div><div class="list"><div class="pt-orow"><span class="t">23:50</span><span class="small b">${esc(L('Wed 16 Dec', 'ಬುಧ ಡಿಸೆಂ 16'))}</span><span class="small muted">${esc(L('counted on Wednesday 16 Dec', 'ಬುಧವಾರ ಡಿಸೆಂ 16 ಕ್ಕೆ ಎಣಿಕೆ'))}</span><span>${ic('check')}</span></div><div class="pt-orow"><span class="t">00:10</span><span class="small b">${esc(L('Thu 17 Dec', 'ಗುರು ಡಿಸೆಂ 17'))}</span><span class="small muted">${esc(L('counted on Thursday 17 Dec', 'ಗುರುವಾರ ಡಿಸೆಂ 17 ಕ್ಕೆ ಎಣಿಕೆ'))}</span><span>${ic('check')}</span></div></div></div>
          <div class="card"${P.tcAttr('TC-145')}><div class="eyebrow" style="padding:12px 14px 0">${esc(L('Wednesday 16 Dec', 'ಬುಧವಾರ ಡಿಸೆಂ 16'))}</div>${orow(ctx, { ...O1040, status: 'delivered' }, { note: L('Placed 22:29, delivered 00:21 on 17 Dec: counted on 16 Dec, the day it was placed (to confirm)', '22:29 ಕ್ಕೆ ಬಂತು, ಡಿಸೆಂ 17 ರ 00:21 ಕ್ಕೆ ಡೆಲಿವರಿ: ಬಂದ ದಿನ ಡಿಸೆಂ 16 ಕ್ಕೆ ಎಣಿಕೆ (ದೃಢೀಕರಿಸಬೇಕು)') })}</div>`;
        return page(body, { title: L('Which day an order counts on', 'ಆರ್ಡರ್ ಯಾವ ದಿನಕ್ಕೆ ಎಣಿಕೆ'), back: ctx.href('partner/today') });
      }
      const list = LIVE.slice().sort((a, b) => tm(b.time) - tm(a.time));
      const weekVal = 300 - 50 + LIVE.filter(DONE).reduce((a, o) => a + o.itemTotal, 0);
      const body = `${kpis(LIVE)}
        <div class="card"${P.tcAttr('TC-139')}><div class="row between" style="padding:12px 14px 4px"><span class="eyebrow">${esc(L(`Every order today (${list.length})`, `ಇಂದಿನ ಎಲ್ಲಾ ಆರ್ಡರ್‌ಗಳು (${list.length})`))}</span><span class="small muted">${esc(L('Food value', 'ಊಟದ ಮೊತ್ತ'))}</span></div><div class="list">${list.map((o) => orow(ctx, o)).join('')}</div><p class="small muted" style="padding:10px 14px">${esc(L('Struck-out values are rejected or cancelled orders: listed, not counted.', 'ಗೆರೆ ಎಳೆದ ಮೊತ್ತಗಳು ಬೇಡವಾದ ಅಥವಾ ರದ್ದಾದ ಆರ್ಡರ್‌ಗಳು: ಪಟ್ಟಿಯಲ್ಲಿವೆ, ಎಣಿಕೆಯಲ್ಲಿಲ್ಲ.'))}</p></div>
        <a class="card pad row between" href="${ctx.href('partner/payouts-week')}"><span class="row" style="--g:12px">${ic('wallet', 'i-24')}<span><b>${esc(L('This week so far (15–21 Dec)', 'ಈ ವಾರ ಇಲ್ಲಿಯವರೆಗೆ (ಡಿಸೆಂ 15–21)'))}</b><span class="small muted" style="display:block">${esc(L('Estimated payout', 'ಅಂದಾಜು ಪಾವತಿ'))} ${P.money(weekVal)}</span></span></span>${ic('chevron-right')}</a>
        <div class="row wrap" style="--g:8px">${P.btn(L('Which day an order counts on', 'ಆರ್ಡರ್ ಯಾವ ದಿನಕ್ಕೆ ಎಣಿಕೆ'), { kind: 'ghost', icon: 'calendar-clock', href: ctx.href('partner/today', { state: 'boundary' }) })}</div>`;
      return page(body);
    },
    mount: (root) => wire(root),
  });

  const WEEK_THIS = [{ ...O1040, status: 'delivered', refund: 50 }, ...LIVE];
  const WEEK_LAST = D.orders.filter((o) => o.kitchen === KEY && o.placedAt >= '2026-12-08' && o.placedAt <= '2026-12-14 99').map(norm);
  function weekTable(ctx, list, tc) {
    const mobile = ctx.device === 'mobile';
    const counted = (o) => DONE(o);
    const food = list.filter(counted).reduce((a, o) => a + o.itemTotal, 0), refunds = list.reduce((a, o) => a + (o.refund || 0), 0);
    const note = (o) => (OUT(o) ? L('Listed, not counted', 'ಪಟ್ಟಿಯಲ್ಲಿದೆ, ಎಣಿಕೆಯಿಲ್ಲ') : DONE(o) ? (o.refund ? L(`Refund ${P.money(o.refund)}: Ginger Kokum Soda missing`, `ಮರುಪಾವತಿ ${P.money(o.refund)}: ಜಿಂಜರ್ ಕೋಕಂ ಸೋಡಾ ಕಾಣೆ`) : L('Counted', 'ಎಣಿಕೆಯಲ್ಲಿದೆ')) : L('Counted once delivered', 'ಡೆಲಿವರಿ ಆದ ನಂತರ ಎಣಿಕೆ'));
    const rowsHtml = mobile
      ? `<div class="card"><div class="list">${list.map((o) => orow(ctx, o, { when: o.date.slice(8) + ' ' + L('Dec', 'ಡಿಸೆಂ'), note: note(o), tc: OUT(o) ? tc.out : o.refund ? tc.refund : null })).join('')}</div></div>`
      : `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>${esc(L('Date', 'ದಿನಾಂಕ'))}</th><th>${esc(L('Order', 'ಆರ್ಡರ್'))}</th><th>${esc(L('Status', 'ಸ್ಥಿತಿ'))}</th><th>${esc(L('Payout', 'ಪಾವತಿ'))}</th><th class="r">${esc(L('Food value', 'ಊಟದ ಮೊತ್ತ'))}</th></tr></thead><tbody>${list.map((o) => `<tr class="${OUT(o) ? 'out' : ''}"${P.tcAttr(OUT(o) ? tc.out : o.refund ? tc.refund : null)}><td>${esc(dDate(o.date))} ${o.time}</td><td><a class="b" href="${ctx.href('partner/order', { no: o.no })}">#${o.no}</a></td><td>${P.status(o.status)}</td><td class="small">${esc(note(o))}</td><td class="r" style="${OUT(o) ? 'text-decoration:line-through' : ''}">${P.money(o.itemTotal)}</td></tr>`).join('')}</tbody></table></div>`;
    const sum = `<div class="card pad"${P.tcAttr(tc.sum)}><dl class="pt-kv" style="font-size:15.5px"><dt>${esc(L('Food value of delivered orders', 'ಡೆಲಿವರಿ ಆದ ಆರ್ಡರ್‌ಗಳ ಊಟದ ಮೊತ್ತ'))}</dt><dd class="money">${P.money(food)}</dd><dt>${esc(L('Refunds', 'ಮರುಪಾವತಿ'))}</dt><dd class="money"${P.tcAttr(tc.refund)}>− ${P.money(refunds)}</dd><dt>${esc(L('Delivery fees', 'ಡೆಲಿವರಿ ಶುಲ್ಕ'))}</dt><dd class="small muted">${esc(L('go to Honnavar Food, not in your payout', 'Honnavar Food ಗೆ, ನಿಮ್ಮ ಪಾವತಿಯಲ್ಲಿಲ್ಲ'))}</dd><dt class="b" style="color:var(--ink)">${esc(L('Payout', 'ಪಾವತಿ'))}</dt><dd class="money" style="font-size:22px;font-weight:800">${P.money(food - refunds)}</dd></dl></div>`;
    return { rowsHtml, sum, total: food - refunds };
  }
  P.screen({
    id: 'partner/payouts-week', app: 'partner', fresh: 'empty', order: 41, flow: 'F-P05', features: ['F-P05', 'F-X07'], title: ['Weekly payout', 'ವಾರದ ಪಾವತಿ'], tab: 'payouts', roles: ['Restaurant staff'], next: ['partner/today'],
    states: [
      { id: 'normal', label: 'This week so far', kind: 'data', tcs: ['TC-141', 'TC-142'] },
      { id: 'settled', label: 'Last week, settled', kind: 'data', tcs: ['TC-139'] },
      { id: 'empty', label: 'Week with no orders', kind: 'empty', tcs: ['TC-143'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'other', label: 'Another restaurant’s payout', kind: 'denied', tcs: ['TC-140'] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const weeks = [['empty', L('1–7 Dec', 'ಡಿಸೆಂ 1–7')], ['settled', L('8–14 Dec', 'ಡಿಸೆಂ 8–14')], ['normal', L('15–21 Dec (this week)', 'ಡಿಸೆಂ 15–21 (ಈ ವಾರ)')]];
      const pick = `<div class="pt-weekpick" role="tablist">${weeks.map(([st, l]) => `<a class="chip" href="${ctx.href('partner/payouts-week', { state: st })}" aria-pressed="${st === s}"><span class="face">${esc(l)}</span></a>`).join('')}</div>`;
      const page = (body, o = {}) => P.shell(ctx, { title: L('Weekly payout', 'ವಾರದ ಪಾವತಿ'), sub: mobile ? P.nm(K.name) : P.nm(K.name) + ' · ' + L('Part C', 'ಭಾಗ C'), back: ctx.href('partner/today'), body: `<div class="stack ${mobile ? 'p' : ''}" style="--g:14px">${body}</div>`, ...o });
      if (s === 'loading') return page(pick + P.ui.loading('table', 6));
      if (s === 'error') return page(pick + P.ui.error({ title: L('Payout could not load', 'ಪಾವತಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ') }));
      if (s === 'other') return page(P.ui.denied({ title: L('Not your payout', 'ಇದು ನಿಮ್ಮ ಪಾವತಿಯಲ್ಲ'), body: esc(L('The link asked for Prameela Restaurant’s weekly payout. Only Nagvekar’s Restaurant’s payout can be shown here.', 'ಲಿಂಕ್ ಪ್ರಮೀಳಾ ರೆಸ್ಟೋರೆಂಟ್‌ನ ವಾರದ ಪಾವತಿ ಕೇಳಿತು. ಇಲ್ಲಿ ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್ ಪಾವತಿ ಮಾತ್ರ ತೋರಿಸಬಹುದು.')), tc: 'TC-140', action: P.btn(L('Open your payout', 'ನಿಮ್ಮ ಪಾವತಿ ತೆರೆಯಿರಿ'), { href: ctx.href('partner/payouts-week'), kind: 'secondary' }) }));
      if (s === 'empty') return page(`${pick}<div class="card pad"${P.tcAttr('TC-143')}><dl class="pt-kv" style="font-size:15.5px"><dt>${esc(P.t('dayView.received'))}</dt><dd>0</dd><dt>${esc(L('Food value of delivered orders', 'ಡೆಲಿವರಿ ಆದ ಆರ್ಡರ್‌ಗಳ ಊಟದ ಮೊತ್ತ'))}</dt><dd class="money">${P.money(0)}</dd><dt>${esc(L('Refunds', 'ಮರುಪಾವತಿ'))}</dt><dd class="money">− ${P.money(0)}</dd><dt class="b" style="color:var(--ink)">${esc(L('Payout', 'ಪಾವತಿ'))}</dt><dd class="money" style="font-size:22px;font-weight:800">${P.money(0)}</dd></dl></div>${P.ui.empty({ icon: 'calendar-days', title: L('No orders this week', 'ಈ ವಾರ ಆರ್ಡರ್ ಇಲ್ಲ'), body: esc(L('1–7 December: nothing to pay out. This is not an error.', 'ಡಿಸೆಂಬರ್ 1–7: ಪಾವತಿಸಲು ಏನೂ ಇಲ್ಲ. ಇದು ದೋಷವಲ್ಲ.')) })}`);
      if (s === 'settled') {
        const w = weekTable(ctx, WEEK_LAST, { sum: 'TC-139' });
        return page(`${pick}${w.sum}${P.banner('ok', esc(L(`Matches the operator’s Settlements tab for 8–14 Dec: ${P.money(w.total)}, marked paid on Tue 16 Dec.`, `ಡಿಸೆಂ 8–14 ರ ಆಪರೇಟರ್ ಸೆಟಲ್‌ಮೆಂಟ್ ಜೊತೆ ಹೊಂದುತ್ತದೆ: ${P.money(w.total)}, ಮಂಗಳ ಡಿಸೆಂ 16 ಕ್ಕೆ ಪಾವತಿಯಾಗಿದೆ.`)), { tc: 'TC-139', icon: 'badge-check' })}${w.rowsHtml}`);
      }
      const w = weekTable(ctx, WEEK_THIS, { out: 'TC-141', refund: 'TC-142', sum: null });
      return page(`${pick}${P.banner('info', esc(L('Week not finished: the payout is an estimate until Sunday night. Rejected and cancelled orders are listed but not counted; refunds reduce the payout.', 'ವಾರ ಇನ್ನೂ ಮುಗಿದಿಲ್ಲ: ಭಾನುವಾರ ರಾತ್ರಿಯವರೆಗೆ ಪಾವತಿ ಅಂದಾಜು. ಬೇಡವಾದ ಮತ್ತು ರದ್ದಾದ ಆರ್ಡರ್‌ಗಳು ಪಟ್ಟಿಯಲ್ಲಿವೆ, ಎಣಿಕೆಯಲ್ಲಿಲ್ಲ; ಮರುಪಾವತಿ ಪಾವತಿಯನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.')))}${w.sum}${w.rowsHtml}`);
    },
    mount: (root) => wire(root),
  });

  /* =====================================================================
     Profile and alert settings                             F-X06, F-C01
     ===================================================================== */
  P.screen({
    id: 'partner/profile', app: 'partner', order: 50, flow: 'F-X06', features: ['F-X06'], title: ['Restaurant profile', 'ರೆಸ್ಟೋರೆಂಟ್ ಪ್ರೊಫೈಲ್'], tab: 'more', roles: ['Restaurant staff'], next: ['partner/alerts', 'partner/login'],
    states: [
      { id: 'normal', label: 'Profile, contacts, alerts', kind: 'data', tcs: [] },
      { id: 'sign-out', label: 'Sign out?', kind: 'edge', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const page = (body, o = {}) => P.shell(ctx, { title: P.t('kitchenProfile.title'), sub: P.nm(K.name), body: `<div class="stack ${mobile ? 'p' : ''}" style="--g:14px">${body}</div>`, ...o });
      if (s === 'loading') return page(P.ui.loading('detail', 2));
      if (s === 'error') return page(P.ui.error({}));
      const row = (icn, label, value, href) => `<${href ? `a href="${href}"` : 'div'} class="li ${href ? 'link' : ''}">${ic(icn)}<div class="grow"><div class="small muted">${esc(label)}</div><div class="b">${value}</div></div>${href ? ic('chevron-right') : ''}</${href ? 'a' : 'div'}>`;
      const hero = `<div class="card pad pt-prof-hero"><img src="${K.image}" alt=""><div class="stack" style="--g:4px"><b class="title">${esc(P.nm(K.name))}</b><div class="row wrap" style="--g:6px"><span class="badge">${esc(P.t('kitchenType.' + K.type))}</span>${K.status === 'active' ? `<span class="badge open">${ic('circle-check')}${esc(L('Active', 'ಸಕ್ರಿಯ'))}</span>` : `<span class="badge">${ic('hourglass')}${esc(L('Waiting for approval', 'ಅನುಮೋದನೆಗೆ ಕಾಯುತ್ತಿದೆ'))}</span>`}</div><span class="small muted">${esc(L('Signed in as', 'ಸೈನ್ ಇನ್:'))} ${esc(meNow().name)} · ${esc(meNow().phone)}</span></div></div>`;
      const details = `<div class="card"><div class="list">${row('map-pin', P.t('kitchenProfile.address'), esc(K.address))}${row('landmark', P.t('kitchenProfile.landmark'), esc(K.landmark))}${row('badge-check', L('FSSAI licence', 'FSSAI ಪರವಾನಗಿ'), esc(K.fssai))}${row('timer', L('Usual ready-in time', 'ಸಾಮಾನ್ಯ ರೆಡಿ ಸಮಯ'), esc(K.prepMinutes + ' ' + L('min', 'ನಿಮಿಷ')))}${row('phone', P.t('kitchenProfile.contacts'), K.contacts.map((c) => esc(c.phone) + (c.isPrimary ? ` <span class="tag">${esc(P.t('kitchenProfile.primary'))}</span>` : '')).join(', '))}${row('key-round', P.t('kitchenProfile.signins'), K.signins.map((x) => esc(x.personName + ' · ' + x.phone)).join(', '))}</div><p class="small muted" style="padding:10px 16px 14px">${esc(P.t('kitchenProfile.managedByTeam'))}</p></div>`;
      const alerts = `<div class="card"><div class="list">${row('bell-ring', L('Order alerts on this phone', 'ಈ ಫೋನ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಅಲರ್ಟ್'), esc(L('On · rings on silent and when locked', 'ಆನ್ · ಸೈಲೆಂಟ್ ಮತ್ತು ಲಾಕ್ ಆಗಿದ್ದರೂ ರಿಂಗ್')), ctx.href('partner/alerts'))}${row('smartphone', L('Phones that ring', 'ರಿಂಗ್ ಆಗುವ ಫೋನ್‌ಗಳು'), esc(L('2: this phone and the counter tablet', '2: ಈ ಫೋನ್ ಮತ್ತು ಕೌಂಟರ್ ಟ್ಯಾಬ್ಲೆಟ್')), ctx.href('partner/alerts'))}${row('receipt-text', P.t('partnerOrders.dayLink'), '', ctx.href('partner/today'))}</div></div>`;
      const actions = `<div class="row wrap" style="--g:8px">${callOps()}${P.btn(P.t('common.signOut'), { kind: 'secondary', icon: 'log-out', attrs: 'data-to-state="sign-out"' })}</div>`;
      const overlay = s === 'sign-out' ? P.ui.sheet(`<div class="stack" style="--g:14px"><h2 class="modal-h">${esc(L('Sign out on this phone?', 'ಈ ಫೋನ್‌ನಲ್ಲಿ ಸೈನ್ ಔಟ್ ಮಾಡಬೇಕೇ?'))}</h2><p class="muted">${esc(L('This phone will stop ringing for new orders. The counter tablet keeps ringing.', 'ಈ ಫೋನ್ ಹೊಸ ಆರ್ಡರ್‌ಗೆ ರಿಂಗ್ ಆಗುವುದು ನಿಲ್ಲುತ್ತದೆ. ಕೌಂಟರ್ ಟ್ಯಾಬ್ಲೆಟ್ ರಿಂಗ್ ಆಗುತ್ತಲೇ ಇರುತ್ತದೆ.'))}</p><div class="pt-sheet-act">${P.btn(P.t('common.cancel'), { kind: 'secondary', attrs: 'data-to-state="normal"' })}${P.btn(P.t('common.signOut'), { kind: 'danger', icon: 'log-out', href: ctx.href('partner/login') })}</div></div>`) : '';
      return page(mobile ? `${hero}${alerts}${details}${actions}` : `${hero}<div class="grid t2" style="--g:14px;align-items:start">${details}<div class="stack" style="--g:14px">${alerts}${actions}</div></div>`, { overlay });
    },
    mount: (root) => wire(root),
  });

  P.screen({
    id: 'partner/alerts', app: 'partner', order: 51, flow: 'F-X06', features: ['F-X06', 'F-P01'], title: ['Order alerts (Android app)', 'ಆರ್ಡರ್ ಅಲರ್ಟ್ (Android ಆ್ಯಪ್)'], tab: 'more', roles: ['Restaurant staff'], next: ['partner/orders'],
    states: [
      { id: 'normal', label: 'Alerts set up', kind: 'success', tcs: ['TC-112', 'TC-281', 'TC-282'] },
      { id: 'locked', label: 'Alert on a locked phone', kind: 'edge', tcs: ['TC-276'] },
      { id: 'refused', label: 'Notifications refused', kind: 'error', tcs: ['TC-277'] },
      { id: 'battery', label: 'Battery saver on', kind: 'edge', tcs: ['TC-278'] },
      { id: 'reinstalled', label: 'After reinstalling', kind: 'success', tcs: ['TC-279'] },
      { id: 'signed-out', label: 'Phone signed out', kind: 'edge', tcs: ['TC-280'] },
    ],
    render(ctx) {
      const s = ctx.state, mobile = ctx.device === 'mobile';
      const page = (body, o = {}) => P.shell(ctx, { title: L('Order alerts', 'ಆರ್ಡರ್ ಅಲರ್ಟ್'), sub: L('Android app · Part A pilot', 'Android ಆ್ಯಪ್ · ಭಾಗ A ಪೈಲಟ್'), back: ctx.href('partner/profile'), body: `<div class="stack ${mobile ? 'p' : ''}" style="--g:14px;max-width:760px">${body}</div>`, ...o });
      const chk = (kind, icn, title, sub, tc) => `<div class="pt-check ${kind}"${P.tcAttr(tc)}>${ic(icn)}<div class="grow"><b>${esc(title)}</b>${sub ? `<div class="small muted">${esc(sub)}</div>` : ''}</div></div>`;
      const test = P.btn(L('Ring a test alert', 'ಪರೀಕ್ಷಾ ಅಲರ್ಟ್ ರಿಂಗ್ ಮಾಡಿ'), { kind: 'secondary', icon: 'volume-2', attrs: 'data-beep' });
      if (s === 'locked') {
        return page(`<div class="pt-lock"${P.tcAttr('TC-276')}><div class="clock">13:11</div><div class="date">${esc(L('Thursday, 17 December', 'ಗುರುವಾರ, ಡಿಸೆಂಬರ್ 17'))}</div><div class="note"><div class="app">${P.logo}<span>${esc(L('Honnavar Partner · now', 'ಹೊನ್ನಾವರ ಪಾಲುದಾರ · ಈಗ'))}</span><span class="grow"></span>${ic('volume-2', 'i-16')}</div><div class="title mt-2">${esc(L('New order #1044', 'ಹೊಸ ಆರ್ಡರ್ #1044'))}</div><div class="small muted">${esc(itemsWord(2))} · ${P.money(360)} · ${esc(pay('cod'))}</div><div class="pt-tleft" data-cd>${ic('timer')}<span>${P.t('partnerOrders.timeLeft', { time: '<b data-left="590">9:50</b>' })}</span></div><div class="mt-3">${P.btn(L('Open order', 'ಆರ್ಡರ್ ತೆರೆಯಿರಿ'), { block: true, href: ctx.href('partner/order', { no: 1044 }) })}</div></div></div>${P.banner('ok', esc(L('The phone was locked: the alert rang at full volume and lit the screen. It keeps ringing until someone opens the order.', 'ಫೋನ್ ಲಾಕ್ ಆಗಿತ್ತು: ಅಲರ್ಟ್ ಪೂರ್ಣ ಸದ್ದಿನಲ್ಲಿ ರಿಂಗ್ ಆಗಿ ಪರದೆ ಬೆಳಗಿತು. ಯಾರಾದರೂ ಆರ್ಡರ್ ತೆರೆಯುವವರೆಗೆ ರಿಂಗ್ ಆಗುತ್ತಲೇ ಇರುತ್ತದೆ.')), { icon: 'bell-ring' })}`);
      }
      if (s === 'refused') return page(`${P.banner('err', `<b>${esc(L('Notifications are off for Honnavar Partner', 'Honnavar Partner ಗೆ ನೋಟಿಫಿಕೇಶನ್ ಆಫ್ ಆಗಿದೆ'))}</b><br>${esc(L('You will not hear new orders when the app is closed. Turn them on:', 'ಆ್ಯಪ್ ಮುಚ್ಚಿದ್ದಾಗ ಹೊಸ ಆರ್ಡರ್ ಕೇಳಿಸುವುದಿಲ್ಲ. ಹೀಗೆ ಆನ್ ಮಾಡಿ:'))}<ol class="pt-steps"><li>${esc(L('Tap Open settings below', 'ಕೆಳಗಿನ “ಸೆಟ್ಟಿಂಗ್ ತೆರೆಯಿರಿ” ಒತ್ತಿ'))}</li><li>${esc(L('Notifications → Allow', 'ನೋಟಿಫಿಕೇಶನ್ → ಅನುಮತಿಸಿ'))}</li><li>${esc(L('New orders → Sound on, Show on lock screen', 'ಹೊಸ ಆರ್ಡರ್ → ಸದ್ದು ಆನ್, ಲಾಕ್ ಪರದೆಯಲ್ಲಿ ತೋರಿಸಿ'))}</li></ol>`, { tc: 'TC-277', icon: 'bell-off' })}<div class="row wrap" style="--g:8px">${P.btn(L('Open settings', 'ಸೆಟ್ಟಿಂಗ್ ತೆರೆಯಿರಿ'), { icon: 'settings', attrs: 'data-to-state="normal"' })}${P.btn(P.t('common.back'), { kind: 'secondary', href: ctx.href('partner/profile') })}</div>`);
      if (s === 'battery') return page(`${P.banner('warn', `<b>${esc(L('Battery saver may delay order alerts', 'ಬ್ಯಾಟರಿ ಸೇವರ್ ಅಲರ್ಟ್ ತಡ ಮಾಡಬಹುದು'))}</b><br>${esc(L('Order alerts still arrive with battery saver on. To be safe, let the app run in the background:', 'ಬ್ಯಾಟರಿ ಸೇವರ್ ಆನ್ ಇದ್ದರೂ ಅಲರ್ಟ್ ಬರುತ್ತದೆ. ಸುರಕ್ಷಿತವಾಗಿರಲು ಆ್ಯಪ್ ಹಿನ್ನೆಲೆಯಲ್ಲಿ ಓಡಲು ಬಿಡಿ:'))}<ol class="pt-steps"><li>${esc(L('Settings → Apps → Honnavar Partner → Battery', 'ಸೆಟ್ಟಿಂಗ್ → ಆ್ಯಪ್ → Honnavar Partner → ಬ್ಯಾಟರಿ'))}</li><li>${esc(L('Choose “Unrestricted”', '“ನಿರ್ಬಂಧವಿಲ್ಲ” ಆರಿಸಿ'))}</li><li>${esc(L('Ring a test alert with the screen off', 'ಪರದೆ ಆಫ್ ಮಾಡಿ ಪರೀಕ್ಷಾ ಅಲರ್ಟ್ ರಿಂಗ್ ಮಾಡಿ'))}</li></ol>`, { tc: 'TC-278', icon: 'battery-warning' })}<p class="small muted">${esc(L('This guide is also shown once when the restaurant first sets up the app.', 'ರೆಸ್ಟೋರೆಂಟ್ ಮೊದಲ ಬಾರಿ ಆ್ಯಪ್ ಹೊಂದಿಸುವಾಗಲೂ ಈ ಮಾರ್ಗದರ್ಶಿ ಒಮ್ಮೆ ಕಾಣುತ್ತದೆ.'))}</p><div class="row wrap" style="--g:8px">${P.btn(L('Open battery settings', 'ಬ್ಯಾಟರಿ ಸೆಟ್ಟಿಂಗ್ ತೆರೆಯಿರಿ'), { icon: 'settings', attrs: 'data-to-state="normal"' })}${test}</div>`);
      if (s === 'reinstalled') return page(P.ui.success({ icon: 'bell-ring', title: L('Order alerts are on again', 'ಆರ್ಡರ್ ಅಲರ್ಟ್ ಮತ್ತೆ ಆನ್ ಆಗಿದೆ'), body: esc(L('The app was reinstalled and Ganesh signed in again (9000000301). This phone is registered for alerts once more; the test alert rang.', 'ಆ್ಯಪ್ ಮತ್ತೆ ಇನ್‌ಸ್ಟಾಲ್ ಆಗಿ ಗಣೇಶ್ ಮತ್ತೆ ಸೈನ್ ಇನ್ ಆಗಿದ್ದಾರೆ (9000000301). ಈ ಫೋನ್ ಮತ್ತೆ ಅಲರ್ಟ್‌ಗೆ ನೋಂದಾಯಿತ; ಪರೀಕ್ಷಾ ಅಲರ್ಟ್ ರಿಂಗ್ ಆಯಿತು.')), tc: 'TC-279', action: P.btn(L('Go to orders', 'ಆರ್ಡರ್‌ಗಳಿಗೆ ಹೋಗಿ'), { href: ctx.href('partner/orders') }) }));
      if (s === 'signed-out') return page(P.ui.denied({ title: L('This phone is signed out', 'ಈ ಫೋನ್ ಸೈನ್ ಔಟ್ ಆಗಿದೆ'), body: esc(L('It will not ring for new orders. Order #1044 rang only on the counter tablet. Sign in again to get alerts here.', 'ಹೊಸ ಆರ್ಡರ್‌ಗೆ ಇದು ರಿಂಗ್ ಆಗುವುದಿಲ್ಲ. ಆರ್ಡರ್ #1044 ಕೌಂಟರ್ ಟ್ಯಾಬ್ಲೆಟ್‌ನಲ್ಲಿ ಮಾತ್ರ ರಿಂಗ್ ಆಯಿತು. ಇಲ್ಲಿ ಅಲರ್ಟ್ ಬೇಕಿದ್ದರೆ ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ.')), tc: 'TC-280', action: P.btn(L('Sign in', 'ಸೈನ್ ಇನ್'), { href: ctx.href('partner/login') }) }), { back: '' , noTabs: true });
      const list = `<div class="card"><div class="list">
        ${chk('ok', 'circle-check', L('Notifications allowed', 'ನೋಟಿಫಿಕೇಶನ್ ಅನುಮತಿಸಲಾಗಿದೆ'), L('New orders show on the lock screen', 'ಹೊಸ ಆರ್ಡರ್ ಲಾಕ್ ಪರದೆಯಲ್ಲಿ ಕಾಣುತ್ತದೆ'))}
        ${chk('ok', 'volume-2', L('Rings even on silent', 'ಸೈಲೆಂಟ್‌ನಲ್ಲೂ ರಿಂಗ್'), L('New orders use their own alert channel at full volume, so the phone on silent still rings.', 'ಹೊಸ ಆರ್ಡರ್‌ಗೆ ತನ್ನದೇ ಅಲರ್ಟ್ ಚಾನೆಲ್, ಪೂರ್ಣ ಸದ್ದು; ಫೋನ್ ಸೈಲೆಂಟ್‌ನಲ್ಲಿದ್ದರೂ ರಿಂಗ್ ಆಗುತ್ತದೆ.'), 'TC-112')}
        ${chk('ok', 'battery-full', L('Battery: unrestricted', 'ಬ್ಯಾಟರಿ: ನಿರ್ಬಂಧವಿಲ್ಲ'), L('Alerts arrive with battery saver on', 'ಬ್ಯಾಟರಿ ಸೇವರ್ ಆನ್ ಇದ್ದರೂ ಅಲರ್ಟ್ ಬರುತ್ತದೆ'))}
        ${chk('ok', 'lock', L('Rings when the phone is locked', 'ಫೋನ್ ಲಾಕ್ ಆಗಿದ್ದರೂ ರಿಂಗ್'), '')}
      </div></div>
      <div class="card"${P.tcAttr('TC-281')}><div class="eyebrow" style="padding:12px 16px 0">${esc(L('Phones that ring for Nagvekar’s Restaurant', 'ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ರಿಂಗ್ ಆಗುವ ಫೋನ್‌ಗಳು'))}</div><div class="list">${chk('ok', 'smartphone', L('This phone · Ganesh, 9000000301', 'ಈ ಫೋನ್ · ಗಣೇಶ್, 9000000301'), L('Signed in today 10:40', 'ಇಂದು 10:40 ಕ್ಕೆ ಸೈನ್ ಇನ್'))}${chk('ok', 'tablet', L('Counter tablet · Ganesh, 9000000301', 'ಕೌಂಟರ್ ಟ್ಯಾಬ್ಲೆಟ್ · ಗಣೇಶ್, 9000000301'), L('Signed in 13 Dec', 'ಡಿಸೆಂ 13 ಕ್ಕೆ ಸೈನ್ ಇನ್'))}</div><p class="small" style="padding:4px 16px 14px;color:var(--success);font-weight:650">${ic('check-check', 'i-14')} ${esc(L('Both ring for every new order; the first to accept wins.', 'ಪ್ರತಿ ಹೊಸ ಆರ್ಡರ್‌ಗೆ ಎರಡೂ ರಿಂಗ್ ಆಗುತ್ತವೆ; ಮೊದಲು ಒಪ್ಪಿದವರದು ಮಾನ್ಯ.'))}</p></div>
      ${P.banner('info', esc(L('Only restaurant alerts come here. If 9000000301 also uses the Customer app on this phone, its order updates go to the Customer app only.', 'ಇಲ್ಲಿ ರೆಸ್ಟೋರೆಂಟ್ ಅಲರ್ಟ್ ಮಾತ್ರ ಬರುತ್ತದೆ. 9000000301 ಈ ಫೋನ್‌ನಲ್ಲಿ ಗ್ರಾಹಕ ಆ್ಯಪ್ ಕೂಡ ಬಳಸಿದರೆ, ಅದರ ಆರ್ಡರ್ ಸುದ್ದಿ ಗ್ರಾಹಕ ಆ್ಯಪ್‌ಗೆ ಮಾತ್ರ.')), { tc: 'TC-282', icon: 'smartphone' })}
      <div class="row wrap" style="--g:8px">${test}${P.btn(L('See a locked-phone alert', 'ಲಾಕ್ ಫೋನ್ ಅಲರ್ಟ್ ನೋಡಿ'), { kind: 'ghost', href: ctx.href('partner/alerts', { state: 'locked' }) })}</div>`;
      return page(list);
    },
    mount: (root) => wire(root),
  });
})();
