/* Operator console (admin, web first; tablet and phone supported).
   F-O01 restaurants, F-O02 riders, F-O03 dispatch, F-O04 zones, F-O05 alerts and status changes,
   F-O06 phone-in orders, F-O07 refunds and complaints, F-O08 settlements, F-O09 reports and customers,
   plus TC-283 / TC-288 (backups, monitoring) and TC-671 (operator sees any order).
   Signed-in operator: Operations Admin (STF-001, 9000000001). */
(function () {
  const P = window.P, { esc, icon: ic, L, D } = P;

  /* ---------- styles for this app only (board after the Coast admin-board mockup) ---------- */
  const css = `
  .adm .i14{width:14px;height:14px}
  .adm [hidden]{display:none!important}
  .app[data-screen^="admin/"] .topbar .sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .adm-bad{color:var(--danger);font-weight:650;display:flex;gap:6px;align-items:flex-start}
  .adm-good{color:var(--success);font-weight:650;display:flex;gap:6px;align-items:flex-start}
  .adm-warn{color:var(--warning);font-weight:650;display:flex;gap:6px;align-items:flex-start}
  .adm-bad .lucide,.adm-good .lucide,.adm-warn .lucide{width:15px;height:15px;flex:none;margin-top:2px}
  .adm-rr{padding:10px 12px;display:flex;flex-direction:column;gap:4px;min-width:0}
  .adm-rr b{overflow-wrap:anywhere}
  .adm-board{display:grid;gap:12px;grid-template-columns:minmax(0,1fr);align-items:start}
  @container app (min-width:1100px){.adm-board{grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}}
  .adm-col{background:#f3e9dc;border-radius:var(--r-lg);min-width:0}
  .adm-col .col-h h2{font-size:15.5px;font-weight:760;font-stretch:var(--wdth-head);line-height:1.25;flex:1;min-width:0}
  .adm-col .col-h h2:lang(kn){line-height:1.45}
  .adm-col .n{min-width:26px;height:24px;padding:2px 8px 0;border-radius:var(--r-pill);background:var(--surface);font-weight:800;font-size:14px;display:grid;place-items:center;font-variant-numeric:tabular-nums}
  .adm-col.hot .n{background:var(--ink);color:#fff}
  .adm-col-b{padding:0 8px 8px;display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}
  @container app (min-width:700px) and (max-width:1099px){.adm-col-b{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .adm-col .none{font-size:13.5px;color:var(--ink-3);padding:4px 6px 8px}
  .adm-bc{background:var(--surface);border-radius:14px;box-shadow:var(--e-1),0 0 0 1px rgb(92 52 24 / .05);padding:11px 12px 12px;min-width:0}
  .adm-bc .r1{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  .adm-bc .no{font-size:17px;font-weight:800;font-stretch:var(--wdth-head);font-variant-numeric:tabular-nums;color:var(--ink);padding-top:2px;text-decoration:underline;text-decoration-color:var(--line-2);text-underline-offset:3px}
  .adm-bc .status{height:24px;font-size:12.5px;padding:2px 8px 0 6px;gap:4px}
  .adm-bc .status .lucide{width:14px;height:14px}
  .adm-bc .el{margin-left:auto;font-size:13px;font-weight:700;color:var(--ink-2);white-space:nowrap;display:inline-flex;align-items:center;gap:3px}
  .adm-bc .el .lucide{width:13px;height:13px;color:var(--ink-3)}
  .adm-bc .kn{font-size:14.5px;font-weight:700;line-height:1.3;margin-top:8px}
  .adm-bc .ln{display:flex;align-items:flex-start;gap:6px;font-size:13.5px;color:var(--ink-2);line-height:1.35;margin-top:4px}
  .adm-bc .ln .lucide{width:14px;height:14px;color:var(--ink-3);margin-top:2px;flex:none}
  .adm-bc .money-row{display:flex;align-items:center;gap:8px;margin-top:8px;flex-wrap:wrap}
  .adm-bc .money-row b{font-size:16px;font-weight:800;font-variant-numeric:tabular-nums}
  .adm-bc .pay{display:inline-flex;align-items:center;gap:4px;font-size:13px;color:var(--ink-2);font-weight:600}
  .adm-bc .pay .lucide{width:14px;height:14px}
  .adm-bc .reason{font-size:13px;color:var(--ink-3);margin-top:4px}
  .adm-bc .ag{border-top:1px solid var(--line);margin-top:10px;padding-top:10px;display:grid;gap:6px}
  .adm-bc .who{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:650;min-width:0}
  .adm-bc .who .av{width:26px;height:26px;border-radius:50%;background:var(--sea-100);color:var(--sea-700);font-size:11.5px;font-weight:800;display:grid;place-items:center;padding-top:1px;flex:none}
  .adm-bc .who.need{color:var(--warning)}
  .adm-bc .who.need .av{background:var(--warning-bg);color:var(--warning)}
  .adm-bc .who .av .lucide{width:15px;height:15px}
  .adm-bc.done{box-shadow:0 0 0 1px rgb(92 52 24 / .06);background:#fffdf9}
  .adm-bc.flash{box-shadow:0 0 0 2px var(--ink),var(--e-2)}
  .adm-sel{height:var(--tap);border-radius:var(--r-sm);border:1.5px solid var(--line-2);background:var(--surface);padding:2px 28px 0 9px;font-size:13.5px;font-weight:600;width:100%;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%237a675a' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 8px center;text-overflow:ellipsis;white-space:nowrap;overflow:hidden}
  .adm-bc .btn{min-height:var(--tap);font-size:15px;border-radius:var(--r-sm)}
  .adm-split{display:grid;gap:16px;grid-template-columns:minmax(0,1fr);align-items:start}
  @container app (min-width:1100px){.adm-split{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}}
  .adm-split > *{min-width:0}
  .adm-tl{list-style:none;margin:0;padding:0;display:grid;gap:10px}
  .adm-tl li{display:flex;gap:10px;align-items:flex-start;font-size:14.5px;line-height:1.4}
  .adm-tl .d{width:30px;height:30px;border-radius:50%;background:var(--surface-2);border:1px solid var(--line);display:grid;place-items:center;flex:none;color:var(--ink-2)}
  .adm-tl .d .lucide{width:15px;height:15px}
  .adm-tl .t{font-size:13px;color:var(--ink-3)}
  .adm-mlist > *{border-top:1px solid var(--line)}
  .adm-mlist > *:first-child{border-top:0}
  .adm-mrow{display:flex;gap:10px;align-items:center;padding:12px 14px;min-height:56px;color:inherit}
  .adm-mrow > .lucide{color:var(--ink-3);flex:none;width:18px;height:18px}
  .adm-chips{display:flex;flex-wrap:wrap;gap:2px 4px}
  .adm-who{display:flex;flex-direction:column;gap:6px}
  .adm-who .nm{font-weight:700;color:var(--ink);font-size:13.5px}
  .adm-who a{display:inline-flex;align-items:center;gap:6px;min-height:40px;color:var(--tile-700);font-weight:650}
  .adm-who a .lucide{width:18px;height:18px}
  .dev-tablet .adm-who .t,.dev-tablet .adm-who .nm{display:none}
  .dev-tablet .adm-who{align-items:center}
  .adm-head{display:flex;align-items:flex-end;gap:10px 16px;flex-wrap:wrap}
  .adm-head > .grow{min-width:200px}
  .adm-find{display:flex;align-items:flex-end;gap:8px}
  .adm-find .field{gap:4px}
  .adm-find .input{min-height:48px;width:150px;box-shadow:none}
  .adm-find .input input{height:44px}
  .adm-alert{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;flex-wrap:wrap}
  .adm-alert > .lucide{flex:none;width:22px;height:22px;margin-top:2px}
  .adm-alert .txt{flex:1;min-width:220px}
  .adm-alert .acts{display:flex;gap:8px;flex-wrap:wrap}
  @container app (min-width:1100px){.adm-alerts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
  @container app (max-width:1099px){.adm-wonly{display:none!important}}
  .adm .kv dd{overflow-wrap:anywhere}
  .adm-kpis{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}
  @container app (min-width:700px){.adm-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @container app (min-width:1100px){.adm-kpis{grid-template-columns:repeat(5,minmax(0,1fr))}}
  .adm-bar{height:10px;border-radius:5px;background:var(--line);overflow:hidden}
  .adm-bar > span{display:block;height:100%;background:var(--tile-600);border-radius:5px}
  .adm-form{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
  @container app (min-width:700px){.adm-form.two{grid-template-columns:repeat(2,minmax(0,1fr))}.adm-form.two > .full{grid-column:1 / -1}}
  .adm-dish{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}
  .adm-dish:first-child{border-top:0}
  .adm-dish input{width:72px;min-height:44px;border-radius:var(--r-sm);border:1.5px solid var(--line-2);padding:0 8px;font-size:16px;text-align:center}
  .adm-total{display:flex;justify-content:space-between;gap:10px;font-size:15px}
  .adm-total.big{font-size:18px;font-weight:800}
  .adm-mapw{position:relative}
  .adm-zone{position:absolute;border-radius:50%;border:2px dashed var(--sea-600);background:rgb(14 110 103 / .08);transform:translate(-50%,-50%)}
  .adm-zone span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-size:12px;font-weight:750;color:var(--sea-700);background:rgb(255 255 255 / .85);padding:1px 6px;border-radius:6px;white-space:nowrap}
  `;
  if (!document.getElementById('adm-css')) { const s = document.createElement('style'); s.id = 'adm-css'; s.textContent = css; document.head.appendChild(s); }

  /* ---------- data helpers ---------- */
  const NEWK = { key: 'ganesh-tiffin-room', name: { en: 'Ganesh Tiffin Room', kn: 'ಗಣೇಶ ಟಿಫಿನ್ ರೂಮ್' }, type: 'home_kitchen', pureVeg: true, address: '4th Cross, Ejipura, Bengaluru 560047', landmark: 'Behind Ejipura bus stop', location: { lat: 12.9386, lng: 77.6271 }, prepMinutes: 30, contacts: [{ phone: '9000001012', isPrimary: true }], signins: [{ phone: '9000000312', personName: 'Ganesh Harikantra' }], status: 'pending', verification: null, fssai: '', zone: 'Koramangala' };
  const K = (k) => (k === NEWK.key ? NEWK : P.kitchen(k));
  const kName = (k) => P.nm(K(k)?.name) || k;
  const cust = (id) => P.customer(id) || { id, name: id, phone: '' };
  const rid = (id) => P.rider(id);
  const rName = (id) => rid(id)?.name || '';
  const ini = (n) => String(n).split(' ').map((x) => x[0]).join('').slice(0, 2);
  const payLabel = (p) => (p === 'upi' ? L('Paid by UPI', 'UPI ಮೂಲಕ ಪಾವತಿ') : L('Cash on delivery', 'ಡೆಲಿವರಿ ವೇಳೆ ನಗದು'));
  const payIcon = (p) => (p === 'upi' ? 'smartphone' : 'banknote');
  const typeLabel = (t) => ({ restaurant: L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್'), home_kitchen: L('Home kitchen', 'ಮನೆ ಅಡುಗೆಮನೆ'), cloud_kitchen: L('Cloud kitchen', 'ಕ್ಲೌಡ್ ಕಿಚನ್') }[t] || t);
  const vehLabel = (v) => ({ two_wheeler: L('Two-wheeler', 'ದ್ವಿಚಕ್ರ ವಾಹನ'), bicycle: L('Bicycle', 'ಸೈಕಲ್'), other: L('Other', 'ಇತರ') }[v] || v);
  const kStatusTag = (s, tc) => ({ active: P.tag(L('Active', 'ಸಕ್ರಿಯ'), 'ok', 'circle-check', tc), pending: P.tag(L('Pending verification', 'ಪರಿಶೀಲನೆ ಬಾಕಿ'), 'warn', 'hourglass', tc), suspended: P.tag(L('Suspended', 'ಅಮಾನತು'), 'bad', 'ban', tc) }[s] || P.tag(s));
  const reasonLabel = (o) => ({ kitchen_no_response: L('Restaurant did not answer in 10 minutes', 'ರೆಸ್ಟೋರೆಂಟ್ 10 ನಿಮಿಷದಲ್ಲಿ ಉತ್ತರಿಸಲಿಲ್ಲ'), kitchen_busy: L('Restaurant too busy', 'ರೆಸ್ಟೋರೆಂಟ್ ತುಂಬಾ ಬ್ಯುಸಿ'), item_unavailable: L('Item not available', 'ಐಟಂ ಲಭ್ಯವಿಲ್ಲ'), no_agent: L('No rider available', 'ರೈಡರ್ ಲಭ್ಯವಿಲ್ಲ'), delivery_problem: L('Customer refused at the door', 'ಗ್ರಾಹಕರು ಬಾಗಿಲಲ್ಲಿ ನಿರಾಕರಿಸಿದರು'), other: o.reasonNote || L('Other', 'ಇತರ') }[o.reason] || '');
  const mins = (n) => L(`${n} min`, `${n} ನಿಮಿಷ`);
  const EL = { 1015: 3, 1016: 5, 1017: 1, 1018: 10, 1020: 4, 1022: 12, 1024: 6, 1026: 8, 1019: 15, 1021: 9, 1023: 18, 1025: 6, 1027: 48, 1028: 14, 1029: 21 };
  const ACTIVE = ['accepted', 'preparing', 'ready', 'picked_up'];
  const opName = () => (P.person('admin') || {}).name || 'Operations Admin';
  const MON = [['Jan', 'ಜನ'], ['Feb', 'ಫೆಬ್ರ'], ['Mar', 'ಮಾರ್ಚ್'], ['Apr', 'ಏಪ್ರಿ'], ['May', 'ಮೇ'], ['Jun', 'ಜೂನ್'], ['Jul', 'ಜುಲೈ'], ['Aug', 'ಆಗ'], ['Sep', 'ಸೆಪ್ಟೆಂ'], ['Oct', 'ಅಕ್ಟೋ'], ['Nov', 'ನವೆಂ'], ['Dec', 'ಡಿಸೆಂ']];
  const dmy = (iso) => { const [y, m, d] = String(iso || '').split('-'); return y && MON[+m - 1] && d ? `${+d} ${L(...MON[+m - 1])} ${y}` : String(iso || ''); };
  const busy = {}; D.orders.filter((o) => ACTIVE.includes(o.status) && o.rider).forEach((o) => { busy[o.rider] = (busy[o.rider] || 0) + 1; });
  const OFFLINE = ['RDR-009'];
  const DIST = { 'RDR-001': 0.8, 'RDR-002': 1.4, 'RDR-003': 0.6, 'RDR-004': 2.6, 'RDR-005': 3.1, 'RDR-006': 1.9, 'RDR-007': 2.1, 'RDR-008': 2.4, 'RDR-009': 1.1 };
  const SUGGEST = 'RDR-002';
  const riderLine = (r) => {
    const st = r.active !== 'yes' ? L('inactive', 'ನಿಷ್ಕ್ರಿಯ') : OFFLINE.includes(r.id) ? L('offline', 'ಆಫ್‌ಲೈನ್') : busy[r.id] ? L(`${busy[r.id]} on hand`, `${busy[r.id]} ಕೈಯಲ್ಲಿ`) : L('free', 'ಖಾಲಿ');
    return `${r.name} · ${st} · ${DIST[r.id]} km${r.id === SUGGEST ? ' · ' + L('suggested', 'ಸೂಚಿತ') : ''}`;
  };
  const riderOpts = () => D.riders.filter((r) => r.active === 'yes').sort((a, b) => (a.id === SUGGEST ? -1 : b.id === SUGGEST ? 1 : DIST[a.id] - DIST[b.id])).map((r) => [r.id, riderLine(r)]);
  const hm = (t, add) => { const [h, m] = t.split(':').map(Number); const x = h * 60 + m + add; return `${String(Math.floor(x / 60) % 24).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
  const dt = (s) => { const [d, t] = s.split(' '); const [, mo, da] = d.split('-'); return `${+da} ${['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+mo]} ${t || ''}`.trim(); };

  /* ---------- small UI helpers ---------- */
  const isM = (ctx) => ctx.device === 'mobile';
  const kv = (rows) => `<dl class="kv">${rows.filter(Boolean).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const sec = (title, inner, o = {}) => `<section class="card ${o.flat ? 'flat' : ''} pad stack" style="--g:12px"${P.tcAttr(o.tc)}${o.attrs || ''}>${title ? `<div class="row between wrap" style="--g:8px"><h2 class="section-title">${esc(title)}</h2>${o.right || ''}</div>` : ''}${inner}</section>`;
  const refusals = (title, rows) => `<div class="stack" style="--g:8px"><div class="eyebrow">${esc(title)}</div><div class="grid t2" style="--g:8px">${rows.map(([tc, input, msg, ref]) => `<div class="card flat adm-rr"${P.tcAttr(tc)}><div class="row between wrap" style="--g:6px"><b class="small">${esc(input)}</b>${ref ? `<span class="tag">${esc(ref)}</span>` : ''}</div><div class="small adm-bad">${ic('circle-alert')}<span>${esc(msg)}</span></div></div>`).join('')}</div></div>`;
  const accepts = (title, rows, kind = 'good') => `<div class="stack" style="--g:8px"><div class="eyebrow">${esc(title)}</div><div class="grid t2" style="--g:8px">${rows.map(([tc, input, msg, ref, k]) => `<div class="card flat adm-rr"${P.tcAttr(tc)}><div class="row between wrap" style="--g:6px"><b class="small">${esc(input)}</b>${ref ? `<span class="tag">${esc(ref)}</span>` : ''}</div><div class="small adm-${k || kind}">${ic((k || kind) === 'warn' ? 'triangle-alert' : 'circle-check')}<span>${esc(msg)}</span></div></div>`).join('')}</div></div>`;
  const tbl = (ctx, cols, rows, o = {}) => {
    if (isM(ctx)) return `<div class="card flat adm-mlist"${P.tcAttr(o.tc)}>${rows.map((r) => r.href ? `<a class="adm-mrow" href="${r.href}"${P.tcAttr(r.tc)}${r.attrs || ''}>${r.m}${ic('chevron-right')}</a>` : `<div class="adm-mrow"${P.tcAttr(r.tc)}${r.attrs || ''}>${r.m}</div>`).join('')}</div>`;
    return `<div class="tbl-wrap"${P.tcAttr(o.tc)}><table class="tbl"><thead><tr>${cols.map((c) => `<th class="${c.cls || ''}">${esc(c.h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr class="${r.href ? 'click' : ''}"${r.href ? ` data-go="${r.href}"` : ''}${P.tcAttr(r.tc)}${r.attrs || ''}>${r.cells.map((c, i) => `<td class="${cols[i].cls || ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  };
  const chips = (items, cur, attr = 'data-filter') => `<div class="adm-chips" role="group">${items.map(([v, l, n]) => `<button type="button" class="chip" ${attr}="${v}" aria-pressed="${v === cur}"><span class="face">${esc(l)}${n != null ? ` <b class="num">${n}</b>` : ''}</span></button>`).join('')}</div>`;
  const loadingBody = (kind = 'table', n = 5) => P.ui.loading(kind, n);
  const errBody = (what) => P.ui.error({ title: L(`Could not load ${what[0]}`, `${what[1]} ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ`), body: L('The server did not answer. Check the connection and try again; nothing was changed.', 'ಸರ್ವರ್ ಉತ್ತರಿಸಲಿಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ; ಏನೂ ಬದಲಾಗಿಲ್ಲ.') });
  const toTC = (s) => L(`${s} (to confirm)`, `${s} (ದೃಢೀಕರಿಸಬೇಕು)`);

  /* ---------- shell: side menu on tablet / web, 5-tab bar + "More" on the phone ---------- */
  const MTABS = [['board', 'layout-dashboard', ['Board', 'ಬೋರ್ಡ್'], 'admin/board'], ['orders', 'receipt-text', ['Orders', 'ಆರ್ಡರ್'], 'admin/orders'], ['phone', 'phone-call', ['Phone order', 'ಫೋನ್ ಆರ್ಡರ್'], 'admin/phone-order'], ['complaints', 'message-square-warning', ['Complaints', 'ದೂರುಗಳು'], 'admin/complaints'], ['more', 'menu', ['More', 'ಇನ್ನಷ್ಟು'], 'admin/menu']];
  function mTabs(ctx, active) {
    const act = ['board', 'orders', 'phone', 'complaints'].includes(active) ? active : 'more';
    return `<nav class="tabbar" style="--tabs:5">${MTABS.map(([id, icn, lab, to]) => `<a class="tab ${id === act ? 'active' : ''}" href="${ctx.href(to)}"${id === act ? ' aria-current="page"' : ''}><span class="pill">${ic(icn)}</span><span class="lbl">${esc(L(...lab))}</span></a>`).join('')}</nav>`;
  }
  function page(ctx, o) {
    const m = isM(ctx);
    let body = `<div class="adm stack" style="--g:16px;${m ? 'padding:var(--gutter)' : ''}">${o.body}</div>`;
    let overlay = o.overlay || '';
    if (m && !o.back && !o.footer && !o.noTabs) { overlay = mTabs(ctx, o.tab) + overlay; body += '<div aria-hidden="true" style="height:var(--tabbar-h)"></div>'; }
    const op = P.person('admin') || { name: 'Operations Admin', id: 'STF-001', phone: '9000000001' };
    const navFoot = `<div class="adm-who"><span class="nm">${esc(op.name)}</span><span class="t small">${op.id} · ${op.phone.replace(/(\d{5})(\d{5})/, '$1 $2')}</span><a href="${ctx.href('admin/login')}">${ic('log-out')}<span class="t">${L('Sign out', 'ಸೈನ್ ಔಟ್')}</span></a></div>`;
    return P.shell(ctx, { title: o.title, sub: o.sub, back: o.back, tab: o.tab, actions: o.actions, body, footer: o.footer, overlay, noTabs: m ? true : o.noTabs, wide: o.wide !== false, navFoot });
  }
  const SCR = (def) => P.screen({ app: 'admin', roles: ['Operator'], ...def });

  /* ======================================================================
     Menu (phone only "More")
     ====================================================================== */
  SCR({
    id: 'admin/menu', order: 3, flow: 'F-O05', features: ['F-O05'], title: ['All sections', 'ಎಲ್ಲ ವಿಭಾಗಗಳು'], tab: 'more',
    states: [{ id: 'normal', label: 'All sections', kind: 'normal', tcs: [] }],
    render(ctx) {
      const items = P.apps.admin.tabs.map((t) => `<a class="adm-mrow" href="${ctx.href(t.to)}">${ic(t.icon)}<span class="grow b">${esc(L(...t.label))}</span>${ic('chevron-right')}</a>`).join('');
      return page(ctx, { title: L('All sections', 'ಎಲ್ಲ ವಿಭಾಗಗಳು'), tab: 'more', body: `<div class="card flat adm-mlist">${items}</div>
        <div class="card flat pad row between wrap"><div><b>${esc((P.person('admin') || {}).name || 'Operations Admin')}</b><div class="small muted">${(P.person('admin') || {}).id || 'STF-001'} · ${((P.person('admin') || {}).phone || '9000000001').replace(/(\d{5})(\d{5})/, '$1 $2')}</div></div>${P.btn(L('Sign out', 'ಸೈನ್ ಔಟ್'), { kind: 'secondary', icon: 'log-out', href: ctx.href('admin/login') })}</div>` });
    },
  });

  /* ======================================================================
     Live board (F-O03, F-O05, TC-671)
     ====================================================================== */
  const STI = { placed: 'bell-ring', accepted: 'circle-check', preparing: 'chef-hat', ready: 'package-check', picked_up: 'bike', delivered: 'check-check', rejected: 'circle-x', cancelled: 'ban', rider: 'user-round-check', note: 'pencil', sms: 'message-square' };
  function bcard(ctx, o, opt = {}) {
    const k = K(o.kitchen), a = P.address(o.address);
    const need = !o.rider && ['accepted', 'preparing', 'ready'].includes(o.status);
    const done = ['delivered', 'rejected', 'cancelled'].includes(o.status);
    let ag = '';
    if (need) ag = `<div class="ag"><div class="who need"><span class="av">${ic('user-round-x')}</span>${L('Needs rider', 'ರೈಡರ್ ಬೇಕು')}</div>
      <form class="stack" style="--g:6px" data-assign="${o.no}"><label class="sr-only" for="as-${o.no}-${ctx.device}">${L('Assign to', 'ಯಾರಿಗೆ ನಿಯೋಜಿಸಬೇಕು')}</label><select class="adm-sel" id="as-${o.no}-${ctx.device}" name="rider">${riderOpts().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select>${P.btn(L('Assign', 'ನಿಯೋಜಿಸಿ'), { type: 'submit', icon: 'user-round-check' })}</form></div>`;
    else if (o.rider) ag = `<div class="ag"><div class="who"><span class="av">${esc(ini(rName(o.rider)))}</span><span class="grow">${L('Rider', 'ರೈಡರ್')}: ${esc(rName(o.rider))}</span></div>${['accepted', 'preparing', 'ready'].includes(o.status) && !done ? P.btn(L('Reassign', 'ಮರುನಿಯೋಜಿಸಿ'), { kind: 'secondary', icon: 'repeat', href: ctx.href('admin/order', { no: o.no }) }) : ''}</div>`;
    const el = done ? L(`${opt.ago || 20} min ago`, `${opt.ago || 20} ನಿಮಿಷ ಹಿಂದೆ`) : mins(EL[o.no] || 2);
    return `<article class="adm-bc ${done ? 'done' : ''} ${opt.flash ? 'flash' : ''}"${P.tcAttr(opt.tc)}>
      <div class="r1"><a class="no" href="${ctx.href('admin/order', { no: o.no })}">#${o.no}</a>${P.status(o.status)}<span class="el" title="${L('Time in this status', 'ಈ ಸ್ಥಿತಿಯಲ್ಲಿರುವ ಸಮಯ')}">${ic('clock')}${esc(el)}</span></div>
      <div class="kn">${esc(P.nm(k?.name))}</div>
      <div class="ln">${ic('map-pin')}<span>${esc(a?.landmark || '')}</span></div>
      <div class="money-row"><b>${P.money(o.total)}</b><span class="pay">${ic(payIcon(o.payment))}${esc(payLabel(o.payment))}</span></div>
      ${['rejected', 'cancelled'].includes(o.status) ? `<div class="reason">${esc(reasonLabel(o))}</div>` : ''}${ag}</article>`;
  }
  function alertCard(kind, icon, html, acts, tc) {
    return `<div class="card flat adm-alert" role="${kind === 'err' ? 'alert' : 'status'}"${P.tcAttr(tc)} style="color:inherit">${ic(icon)}<div class="txt">${html}</div><div class="acts">${acts}</div></div>`;
  }
  function boardAlerts(ctx, extra) {
    const k16 = K('karavali-mane-oota');
    const a = [alertCard('warn', 'bell-ring', `<b>#1016 · ${esc(P.nm(k16.name))}</b><div class="small">${L('Not answered for 5 min. It is auto-rejected at 10 min: call the restaurant now.', '5 ನಿಮಿಷದಿಂದ ಉತ್ತರಿಸಿಲ್ಲ. 10 ನಿಮಿಷಕ್ಕೆ ತಾನಾಗಿ ತಿರಸ್ಕೃತವಾಗುತ್ತದೆ: ಈಗಲೇ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಕರೆ ಮಾಡಿ.')}</div><div class="countdown mt-2" style="--left:50%"><span></span></div><div class="cap muted mt-1">${L('5:00 left before auto-reject', 'ತಾನಾಗಿ ತಿರಸ್ಕಾರಕ್ಕೆ 5:00 ಬಾಕಿ')}</div>`,
      `${P.btn(L('Call restaurant', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಕರೆ'), { kind: 'sea', icon: 'phone', href: 'tel:' + k16.contacts[0].phone })}${P.btn(L('Open', 'ತೆರೆಯಿರಿ'), { kind: 'secondary', href: ctx.href('admin/order', { no: 1016 }) })}`, 'TC-205'),
    alertCard('warn', 'timer', `<b>#1027 · ${esc(kName('samrat-sea-food'))}</b><div class="small">${L('Late: picked up 48 min ago, past the 40-minute promise. Rider Manjunath Harikantra.', 'ತಡ: 48 ನಿಮಿಷದ ಹಿಂದೆ ಪಿಕ್ ಅಪ್, 40 ನಿಮಿಷದ ಭರವಸೆ ಮೀರಿದೆ. ರೈಡರ್ ಮಂಜುನಾಥ್ ಹರಿಕಂತ್ರ.')}</div>`,
      `${P.btn(L('Call rider', 'ರೈಡರ್‌ಗೆ ಕರೆ'), { kind: 'sea', icon: 'phone', href: 'tel:9000000204' })}${P.btn(L('Open', 'ತೆರೆಯಿರಿ'), { kind: 'secondary', href: ctx.href('admin/order', { no: 1027 }) })}`)];
    return `<div class="adm-alerts stack" style="--g:10px">${a.concat(extra || []).join('')}</div>`;
  }
  function board(ctx, over = {}, flashNo) {
    const ords = D.orders.map((o) => ({ ...o, ...(over[o.no] || {}) }));
    const pre = ['accepted', 'preparing', 'ready'];
    const finished = [1014, 1030, 1036, 1010].map((n) => ords.find((o) => o.no === n));
    const cols = [
      { id: 'wait', name: L('Waiting for restaurant', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗಾಗಿ ಕಾಯುತ್ತಿದೆ'), icon: 'hourglass', acc: 'var(--st-placed)', cards: ords.filter((o) => o.status === 'placed') },
      { id: 'need', name: L('Needs rider', 'ರೈಡರ್ ಬೇಕು'), icon: 'user-round-search', acc: 'var(--tile-600)', hot: true, cards: ords.filter((o) => pre.includes(o.status) && !o.rider) },
      { id: 'assigned', name: L('Rider assigned', 'ರೈಡರ್ ನಿಯೋಜಿತ'), icon: 'user-round-check', acc: 'var(--st-accepted)', cards: ords.filter((o) => pre.includes(o.status) && o.rider) },
      { id: 'out', name: L('Out for delivery', 'ಡೆಲಿವರಿಗೆ ಹೊರಟಿದೆ'), icon: 'bike', acc: 'var(--st-picked)', cards: ords.filter((o) => o.status === 'picked_up') },
      { id: 'done', name: L('Finished', 'ಮುಗಿದಿದೆ'), icon: 'flag', acc: 'var(--st-cancelled)', cards: finished },
    ];
    return `<div class="adm-board">${cols.map((c) => `<section class="adm-col ${c.hot ? 'hot' : ''}" style="--acc:${c.acc}" aria-label="${esc(c.name)}, ${c.cards.length}">
      <header class="col-h group-head"><span class="group-ic">${ic(c.icon)}</span><h2>${esc(c.name)}</h2><span class="n">${c.cards.length}</span></header>
      <div class="adm-col-b">${c.cards.length ? c.cards.map((o, i) => bcard(ctx, o, { flash: o.no === flashNo, tc: o.no === flashNo ? 'TC-191' : null, ago: 12 + i * 15 })).join('') : `<div class="none">${L('Nothing here', 'ಇಲ್ಲಿ ಏನೂ ಇಲ್ಲ')}</div>`}</div></section>`).join('')}</div>`;
  }
  const findForm = (ctx, err) => `<form class="adm-find" data-find novalidate><div class="field ${err ? 'invalid' : ''}"><label for="find-${ctx.device}">${L('Find order by number', 'ಸಂಖ್ಯೆಯಿಂದ ಆರ್ಡರ್ ಹುಡುಕಿ')}</label><div class="input"><span class="pre">#</span><input id="find-${ctx.device}" name="no" inputmode="numeric" placeholder="1018"></div><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(err || '')}</span></span></div>${P.btn(L('Find', 'ಹುಡುಕಿ'), { kind: 'secondary', icon: 'search', type: 'submit' })}</form>`;
  function wireFind(root, ctx) {
    root.querySelectorAll('form[data-find]').forEach((f) => f.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = f.querySelector('input').value.replace(/\D/g, '');
      const fld = f.querySelector('.field');
      if (P.order(v)) { P.go('admin/order', { no: v, device: ctx.q.device, lang: ctx.q.lang }); return; }
      fld.classList.add('invalid'); fld.querySelector('.err-msg span').textContent = v ? L(`No order #${v}`, `#${v} ಆರ್ಡರ್ ಇಲ್ಲ`) : L('Enter an order number', 'ಆರ್ಡರ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ');
    }));
  }

  SCR({
    id: 'admin/board', order: 10, flow: 'F-O03', features: ['F-O03', 'F-O05', 'F-X07'], title: ['Live board', 'ಲೈವ್ ಬೋರ್ಡ್'], tab: 'board', next: ['admin/order'],
    states: [
      { id: 'normal', label: 'Live orders', kind: 'data', tcs: ['TC-671', 'TC-205'] },
      { id: 'alerts', label: 'Unanswered and late alerts', kind: 'edge', tcs: ['TC-205', 'TC-209', 'TC-211'] },
      { id: 'assigned', label: 'Rider assigned', kind: 'success', tcs: ['TC-191'] },
      { id: 'race', label: 'Two operators assign at once', kind: 'edge', tcs: ['TC-633'] },
      { id: 'empty', label: 'No orders', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'denied', label: 'Restaurant login tries a change', kind: 'denied', tcs: ['TC-208'] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('Live board', 'ಲೈವ್ ಬೋರ್ಡ್'), sub: L('Updated 19:42 · every restaurant', '19:42 ಕ್ಕೆ ನವೀಕರಿಸಲಾಗಿದೆ · ಎಲ್ಲ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು'), tab: 'board' };
      if (s === 'loading') return page(ctx, { ...base, body: P.ui.loading(isM(ctx) ? 'list' : 'cards', 3) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['the board', 'ಬೋರ್ಡ್']) });
      if (s === 'denied') return page(ctx, { ...base, noTabs: true, body: P.ui.denied({ title: L('Operator access only', 'ಆಪರೇಟರ್‌ಗೆ ಮಾತ್ರ'), body: L("Signed in as Ganesh (9000000301), a Nagvekar's Restaurant login. Restaurant logins cannot change order status or assign riders: the change to #1019 was refused and logged.", 'ಗಣೇಶ್ (9000000301), ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಆಗಿ ಸೈನ್ ಇನ್. ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಆರ್ಡರ್ ಸ್ಥಿತಿ ಬದಲಿಸಲು ಅಥವಾ ರೈಡರ್ ನಿಯೋಜಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ: #1019 ಬದಲಾವಣೆ ತಿರಸ್ಕೃತವಾಗಿದೆ ಮತ್ತು ದಾಖಲಿಸಲಾಗಿದೆ.'), tc: 'TC-208', action: P.btn(L('Sign in as operator', 'ಆಪರೇಟರ್ ಆಗಿ ಸೈನ್ ಇನ್'), { href: ctx.href('admin/login'), icon: 'log-in' }) }) });
      if (s === 'empty') return page(ctx, { ...base, body: P.ui.empty({ icon: 'layout-dashboard', title: L('No orders right now', 'ಈಗ ಯಾವುದೇ ಆರ್ಡರ್ ಇಲ್ಲ'), body: L('New orders appear here the moment they are placed. Someone phoning in? Take the order for them.', 'ಹೊಸ ಆರ್ಡರ್‌ಗಳು ಬಂದ ತಕ್ಷಣ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ. ಯಾರಾದರೂ ಫೋನ್ ಮಾಡಿದ್ದಾರೆಯೇ? ಅವರಿಗಾಗಿ ಆರ್ಡರ್ ತೆಗೆದುಕೊಳ್ಳಿ.'), action: P.btn(L('Take a phone order', 'ಫೋನ್ ಆರ್ಡರ್ ತೆಗೆದುಕೊಳ್ಳಿ'), { href: ctx.href('admin/phone-order'), icon: 'phone-call' }) }) });
      const active = D.orders.filter((o) => o.status === 'placed' || ACTIVE.includes(o.status)).length;
      const head = `<div class="adm-head"><div class="grow stack" style="--g:6px"><div class="row wrap" style="--g:6px">${P.tag(L(`${active} active`, `${active} ಸಕ್ರಿಯ`), '', 'activity')}${P.tag(L('__NEED__ need a rider', '__NEED__ಕ್ಕೆ ರೈಡರ್ ಬೇಕು'), 'warn', 'user-round-search')}${P.tag(L('2 alerts', '2 ಎಚ್ಚರಿಕೆ'), 'bad', 'bell-ring')}</div><p class="small muted"${P.tcAttr(s === 'normal' ? 'TC-671' : null)}>${L(`Operator view: orders from every restaurant and customer (all ${D.orders.length} orders are open to you).`, `ಆಪರೇಟರ್ ನೋಟ: ಎಲ್ಲ ರೆಸ್ಟೋರೆಂಟ್ ಮತ್ತು ಗ್ರಾಹಕರ ಆರ್ಡರ್‌ಗಳು (ಎಲ್ಲ ${D.orders.length} ಆರ್ಡರ್‌ಗಳು ನಿಮಗೆ ತೆರೆದಿವೆ).`)}</p></div>${findForm(ctx)}</div>`;
      let extra = [], top = '', over = {}, flash = null, overlay = '';
      if (s === 'alerts') extra = [
        alertCard('warn', 'store', `<b>#1015 · ${esc(kName('babas-cafe'))}</b><div class="small">${L('Placed at 22:29, just before closing; the restaurant is not answering. Call it, or cancel the order with a reason.', 'ಮುಚ್ಚುವ ಸ್ವಲ್ಪ ಮುಂಚೆ 22:29 ಕ್ಕೆ ಆರ್ಡರ್; ರೆಸ್ಟೋರೆಂಟ್ ಉತ್ತರಿಸುತ್ತಿಲ್ಲ. ಕರೆ ಮಾಡಿ, ಅಥವಾ ಕಾರಣದೊಂದಿಗೆ ಆರ್ಡರ್ ರದ್ದುಮಾಡಿ.')}</div>`, `${P.btn(L('Call restaurant', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಕರೆ'), { kind: 'sea', icon: 'phone', href: 'tel:9000001006' })}${P.btn(L('Cancel with reason', 'ಕಾರಣದೊಂದಿಗೆ ರದ್ದುಮಾಡಿ'), { kind: 'secondary', href: ctx.href('admin/order', { no: 1015, state: 'closing' }) })}`, 'TC-211'),
        alertCard('ok', 'circle-check', `<b>#1019 · ${esc(kName('nagvekars'))}</b><div class="small">${L('Accepted at minute 4, so no alert was raised at minute 5.', '4ನೇ ನಿಮಿಷದಲ್ಲಿ ಒಪ್ಪಿಕೊಂಡಿದೆ, ಆದ್ದರಿಂದ 5ನೇ ನಿಮಿಷದಲ್ಲಿ ಎಚ್ಚರಿಕೆ ಇಲ್ಲ.')}</div>`, '', 'TC-209')];
      if (s === 'assigned') { const no = +(ctx.q.no || 1018), r = ctx.q.r || SUGGEST; over[no] = { rider: r }; flash = no; top = P.banner('ok', `<b>${L(`${rName(r)} assigned to #${no}`, `#${no} ಗೆ ${rName(r)} ನಿಯೋಜಿತ`)}</b><br>${L('The rider was alerted in the Rider app and by SMS. The card moved to Rider assigned.', 'ರೈಡರ್ ಆ್ಯಪ್ ಮತ್ತು SMS ಮೂಲಕ ರೈಡರ್‌ಗೆ ತಿಳಿಸಲಾಗಿದೆ. ಕಾರ್ಡ್ “ರೈಡರ್ ನಿಯೋಜಿತ” ಕ್ಕೆ ಸರಿದಿದೆ.')}`, { tc: 'TC-191' }); }
      if (s === 'race') { over[1024] = { rider: 'RDR-004' }; flash = 1024; top = P.banner('warn', `<b>${L('#1024 was assigned by another operator at the same second', '#1024 ಅನ್ನು ಅದೇ ಸೆಕೆಂಡಿನಲ್ಲಿ ಇನ್ನೊಬ್ಬ ಆಪರೇಟರ್ ನಿಯೋಜಿಸಿದ್ದಾರೆ')}</b><br>${L('One assignment wins: Manjunath Harikantra (13:50:00). Your choice, Suresh Gouda, was not saved. Reassign if needed.', 'ಒಂದೇ ನಿಯೋಜನೆ ಉಳಿಯುತ್ತದೆ: ಮಂಜುನಾಥ್ ಹರಿಕಂತ್ರ (13:50:00). ನಿಮ್ಮ ಆಯ್ಕೆ ಸುರೇಶ್ ಗೌಡ ಉಳಿಸಲಾಗಿಲ್ಲ. ಬೇಕಿದ್ದರೆ ಮರುನಿಯೋಜಿಸಿ.')}`, { tc: 'TC-633', icon: 'users' }); }
      const need = D.orders.filter((o) => ['accepted', 'preparing', 'ready'].includes(o.status) && !o.rider && !(over[o.no] && over[o.no].rider)).length;
      const body = `${top}${head.replace(/__NEED__/g, need)}${boardAlerts(ctx, extra)}${board(ctx, over, flash)}`;
      return page(ctx, { ...base, body, overlay });
    },
    mount(root, ctx) {
      wireFind(root, ctx);
      root.querySelectorAll('form[data-assign]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); P.setQ({ state: 'assigned', no: f.dataset.assign, r: f.querySelector('select').value }); }));
    },
  });

  /* ======================================================================
     All orders (TC-671)
     ====================================================================== */
  const GRP = (o) => (o.status === 'placed' ? 'wait' : ['accepted', 'preparing', 'ready'].includes(o.status) && !o.rider ? 'need' : ACTIVE.includes(o.status) ? 'way' : o.status === 'delivered' ? 'done' : 'stopped');
  SCR({
    id: 'admin/orders', order: 20, flow: 'F-O05', features: ['F-O05', 'F-O03', 'F-X07'], title: ['All orders', 'ಎಲ್ಲ ಆರ್ಡರ್‌ಗಳು'], tab: 'orders', next: ['admin/order'],
    states: [
      { id: 'normal', label: 'All orders', kind: 'data', tcs: ['TC-671'] },
      { id: 'filtered', label: 'Filter: needs rider', kind: 'data', tcs: [] },
      { id: 'empty', label: 'No match', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('All orders', 'ಎಲ್ಲ ಆರ್ಡರ್‌ಗಳು'), sub: L('Every restaurant, every customer', 'ಎಲ್ಲ ರೆಸ್ಟೋರೆಂಟ್, ಎಲ್ಲ ಗ್ರಾಹಕರು'), tab: 'orders' };
      const cur = s === 'filtered' ? 'need' : 'all';
      const cnt = (g) => D.orders.filter((o) => g === 'all' || GRP(o) === g).length;
      const filters = `<div class="stack" style="--g:10px"><div class="row wrap" style="--g:10px"><div class="input grow" style="min-width:220px">${ic('search')}<input type="search" data-search aria-label="${L('Search orders', 'ಆರ್ಡರ್ ಹುಡುಕಿ')}" placeholder="${L('Order number, customer or restaurant', 'ಆರ್ಡರ್ ಸಂಖ್ಯೆ, ಗ್ರಾಹಕ ಅಥವಾ ರೆಸ್ಟೋರೆಂಟ್')}" value="${s === 'empty' ? '1099' : ''}"></div><select class="ctl" style="width:auto;min-width:200px" data-kitchen aria-label="${L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್')}"><option value="">${L('All restaurants', 'ಎಲ್ಲ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು')}</option>${D.kitchens.map((k) => `<option value="${k.key}">${esc(P.nm(k.name))}</option>`).join('')}</select></div>
        ${chips([['all', L('All', 'ಎಲ್ಲ'), cnt('all')], ['wait', L('Waiting', 'ಕಾಯುತ್ತಿದೆ'), cnt('wait')], ['need', L('Needs rider', 'ರೈಡರ್ ಬೇಕು'), cnt('need')], ['way', L('On the way', 'ದಾರಿಯಲ್ಲಿ'), cnt('way')], ['done', L('Delivered', 'ತಲುಪಿದೆ'), cnt('done')], ['stopped', L('Rejected or cancelled', 'ತಿರಸ್ಕೃತ ಅಥವಾ ರದ್ದು'), cnt('stopped')]], cur)}</div>`;
      if (s === 'loading') return page(ctx, { ...base, body: filters + loadingBody('table', 8) });
      if (s === 'error') return page(ctx, { ...base, body: filters + errBody(['orders', 'ಆರ್ಡರ್‌ಗಳನ್ನು']) });
      if (s === 'empty') return page(ctx, { ...base, body: filters + P.ui.empty({ icon: 'search-x', title: L('No order matches “1099”', '“1099” ಗೆ ಹೊಂದುವ ಆರ್ಡರ್ ಇಲ್ಲ'), body: L('Check the number, or clear the search and filters.', 'ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಿ, ಅಥವಾ ಹುಡುಕಾಟ ಮತ್ತು ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ.'), action: P.btn(L('Clear search', 'ಹುಡುಕಾಟ ತೆರವು'), { kind: 'secondary', attrs: 'data-to-state="normal"' }) }) });
      const list = D.orders.slice().sort((a, b) => b.placedAt.localeCompare(a.placedAt)).filter((o) => cur === 'all' || GRP(o) === cur);
      const rows = list.map((o) => ({
        href: ctx.href('admin/order', { no: o.no }), attrs: ` data-grp="${GRP(o)}" data-k="${o.kitchen}" data-text="${esc((o.no + ' ' + cust(o.customer).name + ' ' + kName(o.kitchen) + ' ' + P.nm(K(o.kitchen).name)).toLowerCase())}"`,
        cells: [`<b class="num">#${o.no}</b>`, `<span class="num">${esc(dt(o.placedAt))}</span>`, esc(cust(o.customer).name), esc(kName(o.kitchen)), P.status(o.status), o.rider ? esc(rName(o.rider)) : (['accepted', 'preparing', 'ready'].includes(o.status) ? P.tag(L('Needs rider', 'ರೈಡರ್ ಬೇಕು'), 'warn') : '<span class="muted">-</span>'), `<b class="num">${P.money(o.total)}</b>`, esc(payLabel(o.payment))],
        m: `<div class="grow stack" style="--g:4px"><div class="row between" style="--g:8px"><b class="num">#${o.no}</b>${P.status(o.status)}</div><div class="small muted">${esc(kName(o.kitchen))} · ${esc(cust(o.customer).name)}</div><div class="row between small"><span class="num">${esc(dt(o.placedAt))}</span><b class="num">${P.money(o.total)}</b></div></div>`,
      }));
      const cols = [{ h: L('Order', 'ಆರ್ಡರ್') }, { h: L('Placed', 'ಸಮಯ'), cls: 'adm-wonly' }, { h: L('Customer', 'ಗ್ರಾಹಕ') }, { h: L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್') }, { h: L('Status', 'ಸ್ಥಿತಿ') }, { h: L('Rider', 'ರೈಡರ್') }, { h: L('Total', 'ಒಟ್ಟು'), cls: 'num' }, { h: L('Payment', 'ಪಾವತಿ'), cls: 'adm-wonly' }];
      const note = `<p class="small muted"${P.tcAttr(s === 'normal' ? 'TC-671' : null)}>${ic('shield-check', 'i-14')} ${L(`Operator view: all ${D.orders.length} orders from all ${D.kitchens.length} restaurants. Customers, restaurants and riders each see only their own orders.`, `ಆಪರೇಟರ್ ನೋಟ: ಎಲ್ಲ ${D.kitchens.length} ರೆಸ್ಟೋರೆಂಟ್‌ಗಳ ಎಲ್ಲ ${D.orders.length} ಆರ್ಡರ್‌ಗಳು. ಗ್ರಾಹಕರು, ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ಮತ್ತು ರೈಡರ್‌ಗಳು ತಮ್ಮದನ್ನು ಮಾತ್ರ ನೋಡುತ್ತಾರೆ.`)}</p>`;
      return page(ctx, { ...base, body: filters + note + tbl(ctx, cols, rows) + `<p class="small muted" data-nomatch hidden>${L('No order matches. Clear the search or filters.', 'ಯಾವ ಆರ್ಡರ್ ಹೊಂದುವುದಿಲ್ಲ. ಹುಡುಕಾಟ ಅಥವಾ ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ.')}</p>` });
    },
    mount(root) {
      let grp = root.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter || 'all';
      const apply = () => {
        const q = (root.querySelector('[data-search]')?.value || '').trim().toLowerCase(), k = root.querySelector('[data-kitchen]')?.value || '';
        let n = 0;
        root.querySelectorAll('[data-grp]').forEach((r) => { const ok = (grp === 'all' || r.dataset.grp === grp) && (!k || r.dataset.k === k) && (!q || r.dataset.text.includes(q)); r.style.display = ok ? '' : 'none'; if (ok) n++; });
        const nm = root.querySelector('[data-nomatch]'); if (nm) nm.hidden = n > 0;
      };
      root.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => { grp = b.dataset.filter; root.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); if (!root.querySelector('[data-grp]')) P.setQ({ state: 'normal' }); else apply(); }));
      root.querySelector('[data-search]')?.addEventListener('input', apply);
      root.querySelector('[data-kitchen]')?.addEventListener('change', apply);
    },
  });

  /* ======================================================================
     Order detail: assign / reassign, status change with reason, timeline (F-O03, F-O05)
     ====================================================================== */
  function timeline(o, extra = []) {
    const t = o.placedAt.slice(11), offs = { placed: 0, accepted: 3, preparing: 5, ready: 22, picked_up: 27, delivered: 44 };
    const seq = ['placed', 'accepted', 'preparing', 'ready', 'picked_up', 'delivered'];
    let ev;
    if (o.status === 'rejected') ev = [['placed', t], ['rejected', hm(t, 10), reasonLabel(o)]];
    else if (o.status === 'cancelled') ev = [['placed', t], ['cancelled', hm(t, 15), reasonLabel(o) + ' · ' + L('by Operations Admin', 'ಆಪರೇಷನ್ಸ್ ಅಡ್ಮಿನ್ ಅವರಿಂದ')]];
    else ev = seq.slice(0, seq.indexOf(o.status) + 1).map((s) => [s, hm(t, offs[s])]);
    if (o.rider && o.status !== 'placed') ev.splice(2, 0, ['rider', hm(t, 6), L(`Rider ${rName(o.rider)} assigned by Operations Admin`, `ರೈಡರ್ ${rName(o.rider)} ಅವರನ್ನು ಆಪರೇಷನ್ಸ್ ಅಡ್ಮಿನ್ ನಿಯೋಜಿಸಿದರು`)]);
    ev = ev.concat(extra);
    return `<ol class="adm-tl">${ev.map(([s, time, note]) => `<li><span class="d">${ic(STI[s] || 'circle')}</span><div class="grow"><b>${esc(P.statusLabel(s) === s ? (note || s) : P.statusLabel(s))}</b>${P.statusLabel(s) !== s && note ? `<div class="small muted">${esc(note)}</div>` : ''}<div class="t num">${esc(time)}</div></div></li>`).join('')}</ol>`;
  }
  const ORDER_DEFAULT = { normal: 1018, assigned: 1018, refused: 1018, reassign: 1025, bicycle: 1026, race: 1024, 'status-invalid': 1018, 'status-done': 1018, closing: 1015, denied: 1019, loading: 1018, error: 1018, notfound: 1099 };
  SCR({
    id: 'admin/order', order: 21, flow: 'F-O03', features: ['F-O03', 'F-O05'], title: ['Order detail', 'ಆರ್ಡರ್ ವಿವರ'], tab: 'orders', next: ['admin/board'],
    states: [
      { id: 'normal', label: 'Needs a rider', kind: 'data', tcs: [] },
      { id: 'assigned', label: 'Suggested rider assigned', kind: 'success', tcs: ['TC-191'] },
      { id: 'refused', label: 'Assignments refused', kind: 'validation', tcs: ['TC-192', 'TC-193', 'TC-194', 'TC-195', 'TC-196', 'TC-632'] },
      { id: 'reassign', label: 'Reassign a ready order', kind: 'edge', tcs: ['TC-197', 'TC-634'] },
      { id: 'bicycle', label: 'Only a bicycle rider free', kind: 'edge', tcs: ['TC-190'] },
      { id: 'race', label: 'Assigned by another operator', kind: 'edge', tcs: ['TC-633'] },
      { id: 'status-invalid', label: 'Status change refused', kind: 'validation', tcs: ['TC-206', 'TC-207', 'TC-210'] },
      { id: 'status-done', label: 'Status changed', kind: 'success', tcs: [] },
      { id: 'closing', label: 'Restaurant closing, not answering', kind: 'edge', tcs: ['TC-211'] },
      { id: 'denied', label: 'Restaurant login', kind: 'denied', tcs: ['TC-208'] },
      { id: 'notfound', label: 'Order not found', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const no = +(ctx.q.no || ORDER_DEFAULT[s] || 1018);
      let o = P.order(no);
      const back = ctx.href('admin/board');
      const base = { title: L(`Order #${no}`, `ಆರ್ಡರ್ #${no}`), back, tab: 'orders' };
      if (s === 'loading') return page(ctx, { ...base, body: P.ui.loading('detail', 2) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['this order', 'ಈ ಆರ್ಡರ್']) });
      if (s === 'denied') return page(ctx, { ...base, body: P.ui.denied({ title: L('Only operators can change orders', 'ಆಪರೇಟರ್‌ಗಳು ಮಾತ್ರ ಆರ್ಡರ್ ಬದಲಿಸಬಹುದು'), body: L("Ganesh (9000000301, Nagvekar's Restaurant) tried to set #1019 to Ready from the console. Refused: restaurant logins can only accept, reject and mark food ready in the Restaurant app.", 'ಗಣೇಶ್ (9000000301, ನಾಗ್ವೇಕರ್ಸ್) ಕನ್ಸೋಲ್‌ನಿಂದ #1019 ಅನ್ನು “ಸಿದ್ಧ” ಮಾಡಲು ಪ್ರಯತ್ನಿಸಿದರು. ತಿರಸ್ಕೃತ: ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ರೆಸ್ಟೋರೆಂಟ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಮಾತ್ರ ಒಪ್ಪಿಗೆ, ತಿರಸ್ಕಾರ ಮತ್ತು ಸಿದ್ಧ ಗುರುತು ಮಾಡಬಹುದು.'), tc: 'TC-208' }) });
      if (!o || s === 'notfound') return page(ctx, { ...base, body: P.ui.empty({ icon: 'search-x', title: L(`No order #${no}`, `#${no} ಆರ್ಡರ್ ಇಲ್ಲ`), body: L('Check the number with the customer. Orders run from #1001.', 'ಗ್ರಾಹಕರೊಂದಿಗೆ ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಿ. ಆರ್ಡರ್‌ಗಳು #1001 ರಿಂದ ಆರಂಭ.'), action: P.btn(L('All orders', 'ಎಲ್ಲ ಆರ್ಡರ್‌ಗಳು'), { href: ctx.href('admin/orders'), kind: 'secondary' }) }) });
      const extraTl = [];
      let top = '';
      if (s === 'assigned') { const r = ctx.q.r || SUGGEST; o = { ...o, rider: r }; extraTl.push(['sms', hm(o.placedAt.slice(11), 12), L(`${rName(r)} alerted in the app and by SMS`, `${rName(r)} ಅವರಿಗೆ ಆ್ಯಪ್ ಮತ್ತು SMS ಮೂಲಕ ತಿಳಿಸಲಾಗಿದೆ`)]); top = P.banner('ok', `<b>${L(`${rName(r)} assigned and alerted`, `${rName(r)} ನಿಯೋಜಿತ ಮತ್ತು ತಿಳಿಸಲಾಗಿದೆ`)}</b><br>${L('The rider got the job in the Rider app with an SMS. The customer sees the rider name.', 'ರೈಡರ್ ಆ್ಯಪ್‌ನಲ್ಲಿ SMS ಜೊತೆಗೆ ಕೆಲಸ ಬಂದಿದೆ. ಗ್ರಾಹಕರಿಗೆ ರೈಡರ್ ಹೆಸರು ಕಾಣುತ್ತದೆ.')}`, { tc: 'TC-191' }); }
      if (s === 'reassign') { o = { ...o, rider: 'RDR-004' }; extraTl.push(['rider', '14:20', L('Reassigned from Ravi Naik to Manjunath Harikantra; Ravi told by SMS', 'ರವಿ ನಾಯ್ಕ್ ಅವರಿಂದ ಮಂಜುನಾಥ್ ಹರಿಕಂತ್ರ ಅವರಿಗೆ ಮರುನಿಯೋಜನೆ; ರವಿಗೆ SMS ಮೂಲಕ ತಿಳಿಸಲಾಗಿದೆ')]); top = P.banner('ok', `<b>${L('Moved to Manjunath Harikantra (RDR-004)', 'ಮಂಜುನಾಥ್ ಹರಿಕಂತ್ರ (RDR-004) ಅವರಿಗೆ ಸರಿಸಲಾಗಿದೆ')}</b><br>${L('The previous rider, Ravi Naik, is kept in the history and was told by SMS that the job was taken off him.', 'ಹಿಂದಿನ ರೈಡರ್ ರವಿ ನಾಯ್ಕ್ ಇತಿಹಾಸದಲ್ಲಿ ಉಳಿದಿದ್ದಾರೆ ಮತ್ತು ಕೆಲಸ ತೆಗೆದಿರುವುದನ್ನು SMS ಮೂಲಕ ತಿಳಿಸಲಾಗಿದೆ.')}`, { tc: 'TC-197' }) + P.banner('info', L('If Ravi had accepted the pickup in the same moment, the reassignment would be refused and Ravi would keep the order (to confirm).', 'ಅದೇ ಕ್ಷಣದಲ್ಲಿ ರವಿ ಪಿಕ್ ಅಪ್ ಒಪ್ಪಿಕೊಂಡಿದ್ದರೆ, ಮರುನಿಯೋಜನೆ ತಿರಸ್ಕೃತವಾಗುತ್ತಿತ್ತು ಮತ್ತು ಆರ್ಡರ್ ರವಿ ಬಳಿಯೇ ಇರುತ್ತಿತ್ತು (ದೃಢೀಕರಿಸಬೇಕು).'), { tc: 'TC-634', icon: 'git-compare' }); }
      if (s === 'race') { o = { ...o, rider: 'RDR-004' }; top = P.banner('warn', `<b>${L('Another operator assigned this order at the same second', 'ಇನ್ನೊಬ್ಬ ಆಪರೇಟರ್ ಇದೇ ಸೆಕೆಂಡಿನಲ್ಲಿ ಈ ಆರ್ಡರ್ ನಿಯೋಜಿಸಿದರು')}</b><br>${L('One assignment wins: Manjunath Harikantra at 13:50:00. Your choice (Suresh Gouda) was not saved.', 'ಒಂದೇ ನಿಯೋಜನೆ ಉಳಿಯುತ್ತದೆ: 13:50:00 ಕ್ಕೆ ಮಂಜುನಾಥ್ ಹರಿಕಂತ್ರ. ನಿಮ್ಮ ಆಯ್ಕೆ (ಸುರೇಶ್ ಗೌಡ) ಉಳಿಸಲಾಗಿಲ್ಲ.')}`, { tc: 'TC-633', icon: 'users' }); }
      if (s === 'status-done') {
        const nst = ctx.q.st || 'preparing', lbl = P.statusLabel(nst), why = ctx.q.why || L('restaurant confirmed by phone', 'ರೆಸ್ಟೋರೆಂಟ್ ಫೋನ್‌ನಲ್ಲಿ ದೃಢಪಡಿಸಿದೆ'), me = opName();
        o = { ...o, status: nst };
        extraTl.push(['note', '19:44', L(`Status set to ${lbl} by ${me}. Reason: ${why}`, `${me} “${lbl}” ಎಂದು ಬದಲಿಸಿದರು. ಕಾರಣ: ${why}`)]);
        top = P.banner('ok', `<b>${esc(L(`Status changed to ${lbl}`, `ಸ್ಥಿತಿ “${lbl}” ಗೆ ಬದಲಾಗಿದೆ`))}</b><br>${esc(L(`Reason saved in the history with your name: “${why}”. The customer was told by SMS.`, `ಕಾರಣ ನಿಮ್ಮ ಹೆಸರಿನೊಂದಿಗೆ ಇತಿಹಾಸದಲ್ಲಿ ಉಳಿದಿದೆ: “${why}”. ಗ್ರಾಹಕರಿಗೆ SMS ಹೋಗಿದೆ.`))}`);
      }
      if (s === 'closing') top = P.banner('warn', `<b>${L('Placed at 22:29, just before closing; no answer for 5 minutes', 'ಮುಚ್ಚುವ ಮುಂಚೆ 22:29 ಕ್ಕೆ ಆರ್ಡರ್; 5 ನಿಮಿಷದಿಂದ ಉತ್ತರವಿಲ್ಲ')}</b><br>${L('Call the restaurant, or cancel the order with a reason before the 10-minute auto-reject. The customer is told either way.', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಕರೆ ಮಾಡಿ, ಅಥವಾ 10 ನಿಮಿಷದ ತಾನಾಗಿ ತಿರಸ್ಕಾರಕ್ಕೆ ಮುಂಚೆ ಕಾರಣದೊಂದಿಗೆ ರದ್ದುಮಾಡಿ. ಎರಡರಲ್ಲೂ ಗ್ರಾಹಕರಿಗೆ ತಿಳಿಸಲಾಗುತ್ತದೆ.')}<div class="row wrap mt-2" style="--g:8px">${P.btn(L('Call restaurant', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಕರೆ'), { kind: 'sea', icon: 'phone', href: 'tel:' + K(o.kitchen).contacts[0].phone })}</div>`, { tc: 'TC-211', icon: 'store' });

      const k = K(o.kitchen), c = cust(o.customer), a = P.address(o.address);
      const summary = sec('', `<div class="row between wrap" style="--g:8px"><div class="row wrap" style="--g:8px">${P.status(o.status)}<span class="small muted num">${L('Placed', 'ಆರ್ಡರ್')} ${esc(dt(o.placedAt))}</span></div><b class="num" style="font-size:20px">${P.money(o.total)}</b></div>
        ${kv([[L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್'), `${esc(P.nm(k.name))} · <a class="b" style="color:var(--sea-600)" href="tel:${k.contacts[0].phone}">${ic('phone', 'i-14')} ${k.contacts[0].phone}</a>`], [L('Customer', 'ಗ್ರಾಹಕ'), `${esc(c.name)} (${esc(c.id)}) · <a class="b" style="color:var(--sea-600)" href="tel:${c.phone}">${ic('phone', 'i-14')} ${esc(c.phone)}</a>`], [L('Deliver to', 'ತಲುಪಿಸುವ ವಿಳಾಸ'), a ? `${esc(a.house)}, ${esc(a.street)} ${esc(a.pin)}<div class="small" style="color:var(--tile-700)">${ic('map-pin', 'i-14')} ${esc(a.landmark)}</div>` : '-'], [L('Payment', 'ಪಾವತಿ'), esc(payLabel(o.payment))]])}`);
      const items = sec(L('Items', 'ಐಟಂಗಳು'), `<div class="stack" style="--g:8px">${o.items.map((i) => `<div class="row between small" style="--g:8px"><span class="row" style="--g:8px">${P.vmark(i.veg)}<span>${i.qty} × ${esc(i.name)}</span></span><span class="num">${P.money(i.total)}</span></div>`).join('')}<hr class="hr"><div class="adm-total"><span>${L('Items', 'ಐಟಂಗಳು')}</span><span class="num">${P.money(o.itemTotal)}</span></div><div class="adm-total"><span>${L('Delivery fee', 'ಡೆಲಿವರಿ ಶುಲ್ಕ')}</span><span class="num">${P.money(o.fee)}</span></div><div class="adm-total big"><span>${L('Total', 'ಒಟ್ಟು')}</span><span class="num">${P.money(o.total)}</span></div></div>`);
      const tl = sec(L('History', 'ಇತಿಹಾಸ'), timeline(o, extraTl));

      // dispatch card
      let disp;
      const finished = ['delivered', 'rejected', 'cancelled'].includes(o.status);
      const sel = (val, err, tc, extraOpt) => P.field({ name: 'rider', type: 'select', label: o.rider ? L('Move to another rider', 'ಇನ್ನೊಬ್ಬ ರೈಡರ್‌ಗೆ ಸರಿಸಿ') : L('Choose a rider', 'ರೈಡರ್ ಆಯ್ಕೆಮಾಡಿ'), required: true, value: val, options: riderOpts().concat(extraOpt || []), error: err, tc, msgs: { required: ['Choose a rider', 'ರೈಡರ್ ಆಯ್ಕೆಮಾಡಿ'] } });
      const assignForm = (inner) => `<form data-validate="manual" data-assign-form data-cur="${o.rider || ''}" data-status="${o.status}" class="stack" style="--g:12px">${P.errSummary()}${inner}${P.btn(o.rider ? L('Reassign', 'ಮರುನಿಯೋಜಿಸಿ') : L('Assign rider', 'ರೈಡರ್ ನಿಯೋಜಿಸಿ'), { type: 'submit', icon: o.rider ? 'repeat' : 'user-round-check', block: true })}</form>`;
      if (o.status === 'placed') disp = P.banner('warn', `<b>${L('Not ready to assign', 'ನಿಯೋಜಿಸಲು ಇನ್ನೂ ಸಿದ್ಧವಿಲ್ಲ')}</b><br>${L('The restaurant has not accepted yet. Assign a rider after it accepts.', 'ರೆಸ್ಟೋರೆಂಟ್ ಇನ್ನೂ ಒಪ್ಪಿಕೊಂಡಿಲ್ಲ. ಒಪ್ಪಿದ ನಂತರ ರೈಡರ್ ನಿಯೋಜಿಸಿ.')}`, { icon: 'hourglass' });
      else if (finished) disp = P.banner('off', L('This order is finished, so riders cannot be assigned or changed.', 'ಈ ಆರ್ಡರ್ ಮುಗಿದಿದೆ, ಆದ್ದರಿಂದ ರೈಡರ್ ನಿಯೋಜಿಸಲು ಅಥವಾ ಬದಲಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.'), { icon: 'lock' });
      else if (o.status === 'picked_up') disp = `<div class="row" style="--g:10px"><span class="avatar">${esc(ini(rName(o.rider)))}</span><div><b>${esc(rName(o.rider))}</b><div class="small muted">${esc(o.rider)} · ${esc(rid(o.rider).phone)}</div></div></div>${P.banner('off', L('Picked up: the rider cannot change after pickup.', 'ಪಿಕ್ ಅಪ್ ಆಗಿದೆ: ಪಿಕ್ ಅಪ್ ನಂತರ ರೈಡರ್ ಬದಲಿಸಲಾಗದು.'), { icon: 'lock' })}`;
      else {
        const cur = o.rider ? `<div class="row" style="--g:10px"><span class="avatar">${esc(ini(rName(o.rider)))}</span><div class="grow"><b>${esc(rName(o.rider))}</b><div class="small muted">${esc(o.rider)} · ${esc(rid(o.rider).phone)}</div></div>${P.btn(L('Call', 'ಕರೆ'), { kind: 'sea', icon: 'phone', href: 'tel:' + rid(o.rider).phone })}</div>` : '';
        const sug = !o.rider ? (s === 'bicycle'
          ? `<div class="card flat pad stack" style="--g:6px"${P.tcAttr('TC-190')}><div class="eyebrow">${L('Only free rider nearby', 'ಹತ್ತಿರ ಖಾಲಿ ಇರುವ ಏಕೈಕ ರೈಡರ್')}</div><div class="row" style="--g:10px"><span class="avatar">VP</span><div class="grow"><b>Vinod Patgar</b><div class="small muted">${L('Bicycle · 2.1 km · free', 'ಸೈಕಲ್ · 2.1 km · ಖಾಲಿ')}</div></div></div><div class="small adm-good">${ic('circle-check')}<span>${L('Can be assigned: bicycles need no registration number.', 'ನಿಯೋಜಿಸಬಹುದು: ಸೈಕಲ್‌ಗೆ ನೋಂದಣಿ ಸಂಖ್ಯೆ ಬೇಕಿಲ್ಲ.')}</span></div></div>`
          : `<div class="card flat pad stack" style="--g:6px"><div class="eyebrow">${L('Suggested: nearest free rider', 'ಸೂಚಿತ: ಹತ್ತಿರದ ಖಾಲಿ ರೈಡರ್')}</div><div class="row" style="--g:10px"><span class="avatar">SG</span><div class="grow"><b>Suresh Gouda</b><div class="small muted">${L(`Two-wheeler · 1.4 km from ${P.nm(k.name)} · no order on hand`, `ದ್ವಿಚಕ್ರ · ${P.nm(k.name)} ಇಂದ 1.4 km · ಕೈಯಲ್ಲಿ ಆರ್ಡರ್ ಇಲ್ಲ`)}</div></div></div></div>`) : '';
        let field;
        if (s === 'refused') field = sel('RDR-003', L('Prakash Shet (RDR-003) is inactive: activate him first or choose another rider', 'ಪ್ರಕಾಶ್ ಶೇಟ್ (RDR-003) ನಿಷ್ಕ್ರಿಯ: ಮೊದಲು ಸಕ್ರಿಯಗೊಳಿಸಿ ಅಥವಾ ಬೇರೆ ರೈಡರ್ ಆಯ್ಕೆಮಾಡಿ'), null, [['RDR-003', 'Prakash Shet · ' + L('inactive', 'ನಿಷ್ಕ್ರಿಯ')]]);
        else field = sel(s === 'bicycle' ? 'RDR-007' : o.rider ? '' : SUGGEST);
        disp = cur + sug + assignForm(field);
      }
      const dispatch = sec(L('Rider', 'ರೈಡರ್'), disp);
      // status change
      const stOpts = ['accepted', 'preparing', 'ready', 'picked_up', 'delivered', 'cancelled'].map((x) => [x, P.statusLabel(x)]);
      const stInvalid = s === 'status-invalid';
      const stForm = `<form data-validate="manual" data-status-form data-cur="${o.status}" data-rider="${o.rider || ''}" class="stack" style="--g:12px">${P.errSummary()}
        ${P.field({ name: 'status', type: 'select', label: L('New status', 'ಹೊಸ ಸ್ಥಿತಿ'), required: true, placeholder: L('Choose', 'ಆಯ್ಕೆಮಾಡಿ'), value: stInvalid ? 'delivered' : s === 'closing' ? 'cancelled' : '', options: stOpts, error: stInvalid ? L('Cannot mark delivered: no rider is on this order', 'ತಲುಪಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗದು: ಈ ಆರ್ಡರ್‌ಗೆ ರೈಡರ್ ಇಲ್ಲ') : '', tc: stInvalid ? 'TC-207' : null, msgs: { required: ['Choose the new status', 'ಹೊಸ ಸ್ಥಿತಿ ಆಯ್ಕೆಮಾಡಿ'] } })}
        ${P.field({ name: 'reason', type: 'textarea', rows: 2, label: L('Reason', 'ಕಾರಣ'), required: true, value: s === 'closing' ? L('Restaurant closing and not answering', 'ರೆಸ್ಟೋರೆಂಟ್ ಮುಚ್ಚುತ್ತಿದೆ, ಉತ್ತರಿಸುತ್ತಿಲ್ಲ') : '', hint: L('Saved in the history with your name. The customer is told by SMS.', 'ನಿಮ್ಮ ಹೆಸರಿನೊಂದಿಗೆ ಇತಿಹಾಸದಲ್ಲಿ ಉಳಿಯುತ್ತದೆ. ಗ್ರಾಹಕರಿಗೆ SMS ಹೋಗುತ್ತದೆ.'), error: stInvalid ? L('Enter a reason for the change', 'ಬದಲಾವಣೆಗೆ ಕಾರಣ ನಮೂದಿಸಿ') : '', tc: stInvalid ? 'TC-206' : null, msgs: { required: ['Enter a reason for the change', 'ಬದಲಾವಣೆಗೆ ಕಾರಣ ನಮೂದಿಸಿ'] } })}
        ${P.btn(L('Change status', 'ಸ್ಥಿತಿ ಬದಲಿಸಿ'), { type: 'submit', kind: s === 'closing' ? 'danger' : 'secondary', icon: 'pencil', block: true })}</form>`;
      const status = sec(L('Change status', 'ಸ್ಥಿತಿ ಬದಲಿಸಿ'), finished && o.status !== 'delivered' ? P.banner('off', L('Finished orders keep their status.', 'ಮುಗಿದ ಆರ್ಡರ್‌ಗಳ ಸ್ಥಿತಿ ಬದಲಾಗುವುದಿಲ್ಲ.'), { icon: 'lock' }) : stForm);
      let lists = '';
      if (s === 'refused') lists = refusals(L('Every assignment refused, and the message shown', 'ತಿರಸ್ಕೃತ ಎಲ್ಲ ನಿಯೋಜನೆಗಳು ಮತ್ತು ತೋರಿಸುವ ಸಂದೇಶ'), [
        ['TC-192', L('#1018 → Prakash Shet (RDR-003)', '#1018 → ಪ್ರಕಾಶ್ ಶೇಟ್ (RDR-003)'), L('Refused: rider is inactive', 'ತಿರಸ್ಕೃತ: ರೈಡರ್ ನಿಷ್ಕ್ರಿಯ'), 'HST-175'],
        ['TC-193', L('#1025 → Ravi Naik, already on it', '#1025 → ರವಿ ನಾಯ್ಕ್, ಈಗಾಗಲೇ ಇದ್ದಾರೆ'), L('Refused: already assigned to Ravi Naik, no change', 'ತಿರಸ್ಕೃತ: ಈಗಾಗಲೇ ರವಿ ನಾಯ್ಕ್‌ಗೆ ನಿಯೋಜಿತ, ಬದಲಾವಣೆ ಇಲ್ಲ'), 'HST-176'],
        ['TC-194', L('#1016, still placed', '#1016, ಇನ್ನೂ ಒಪ್ಪಿಲ್ಲ'), L('Refused: not ready to assign, the restaurant has not accepted', 'ತಿರಸ್ಕೃತ: ನಿಯೋಜಿಸಲು ಸಿದ್ಧವಿಲ್ಲ, ರೆಸ್ಟೋರೆಂಟ್ ಒಪ್ಪಿಲ್ಲ'), 'ORD-046'],
        ['TC-195', L('#1001, delivered', '#1001, ತಲುಪಿದೆ'), L('Refused: the order is delivered', 'ತಿರಸ್ಕೃತ: ಆರ್ಡರ್ ತಲುಪಿದೆ'), ''],
        ['TC-196', L('#1018 → Naveen Ambiga, offline', '#1018 → ನವೀನ್ ಅಂಬಿಗ, ಆಫ್‌ಲೈನ್'), L('Refused: rider is offline. Call him or choose an online rider', 'ತಿರಸ್ಕೃತ: ರೈಡರ್ ಆಫ್‌ಲೈನ್. ಕರೆ ಮಾಡಿ ಅಥವಾ ಆನ್‌ಲೈನ್ ರೈಡರ್ ಆಯ್ಕೆಮಾಡಿ'), ''],
        ['TC-632', L('#1027 reassigned at 18:50 after pickup', 'ಪಿಕ್ ಅಪ್ ನಂತರ 18:50 ಕ್ಕೆ #1027 ಮರುನಿಯೋಜನೆ'), L('Refused: rider cannot change after pickup', 'ತಿರಸ್ಕೃತ: ಪಿಕ್ ಅಪ್ ನಂತರ ರೈಡರ್ ಬದಲಿಸಲಾಗದು'), 'HST-181']]);
      if (stInvalid) lists = refusals(L('Every status change refused, and the message shown', 'ತಿರಸ್ಕೃತ ಎಲ್ಲ ಸ್ಥಿತಿ ಬದಲಾವಣೆಗಳು ಮತ್ತು ಸಂದೇಶ'), [
        ['TC-206', L('#1018 → Preparing, reason left empty', '#1018 → ತಯಾರಾಗುತ್ತಿದೆ, ಕಾರಣ ಖಾಲಿ'), L('Refused: enter a reason for the change', 'ತಿರಸ್ಕೃತ: ಬದಲಾವಣೆಗೆ ಕಾರಣ ನಮೂದಿಸಿ'), 'ORD-044'],
        ['TC-207', L('#1018 → Delivered, no rider on it', '#1018 → ತಲುಪಿದೆ, ರೈಡರ್ ಇಲ್ಲ'), L('Refused: cannot mark delivered without a rider', 'ತಿರಸ್ಕೃತ: ರೈಡರ್ ಇಲ್ಲದೆ ತಲುಪಿದೆ ಎನ್ನಲಾಗದು'), 'ORD-047'],
        ['TC-210', L('#1001 (delivered) → Cancelled', '#1001 (ತಲುಪಿದೆ) → ರದ್ದು'), L('Refused: a delivered order cannot be cancelled', 'ತಿರಸ್ಕೃತ: ತಲುಪಿದ ಆರ್ಡರ್ ರದ್ದುಮಾಡಲಾಗದು'), '']]);
      const body = `${top}<div class="adm-split"><div class="stack" style="--g:16px">${summary}${items}${tl}</div><div class="stack" style="--g:16px">${dispatch}${status}</div></div>${lists}`;
      return page(ctx, { ...base, sub: `${P.nm(k.name)} · ${c.name}`, body });
    },
    mount(root, ctx) {
      const f = root.querySelector('[data-assign-form]');
      if (f) {
        const sel = f.querySelector('select');
        const setV = () => {
          const v = sel.value, r = rid(v);
          let m = '';
          if (r && r.active !== 'yes') m = L(`${r.name} (${r.id}) is inactive: activate him first or choose another rider`, `${r.name} (${r.id}) ನಿಷ್ಕ್ರಿಯ: ಮೊದಲು ಸಕ್ರಿಯಗೊಳಿಸಿ ಅಥವಾ ಬೇರೆ ರೈಡರ್ ಆಯ್ಕೆಮಾಡಿ`);
          else if (v && v === f.dataset.cur) m = L(`Already assigned to ${r.name}: no change`, `ಈಗಾಗಲೇ ${r.name} ಅವರಿಗೆ ನಿಯೋಜಿತ: ಬದಲಾವಣೆ ಇಲ್ಲ`);
          else if (OFFLINE.includes(v)) m = L(`${r.name} is offline: call him or choose an online rider`, `${r.name} ಆಫ್‌ಲೈನ್: ಕರೆ ಮಾಡಿ ಅಥವಾ ಆನ್‌ಲೈನ್ ರೈಡರ್ ಆಯ್ಕೆಮಾಡಿ`);
          sel.setCustomValidity(m);
        };
        f.addEventListener('input', setV, true); f.addEventListener('change', setV, true); setV();
        P.validate(f, (d) => P.setQ({ state: f.dataset.cur ? 'reassign' : 'assigned', r: d.rider }));
      }
      const g = root.querySelector('[data-status-form]');
      if (g) {
        const st = g.querySelector('select[name=status]');
        const setS = () => {
          const v = st.value; let m = '';
          if (v === 'delivered' && !g.dataset.rider) m = L('Cannot mark delivered: no rider is on this order', 'ತಲುಪಿದೆ ಎಂದು ಗುರುತಿಸಲಾಗದು: ಈ ಆರ್ಡರ್‌ಗೆ ರೈಡರ್ ಇಲ್ಲ');
          else if (v === 'cancelled' && g.dataset.cur === 'delivered') m = L('A delivered order cannot be cancelled', 'ತಲುಪಿದ ಆರ್ಡರ್ ರದ್ದುಮಾಡಲಾಗದು');
          else if (v && v === g.dataset.cur) m = L('The order is already in this status', 'ಆರ್ಡರ್ ಈಗಾಗಲೇ ಈ ಸ್ಥಿತಿಯಲ್ಲಿದೆ');
          st.setCustomValidity(m);
        };
        g.addEventListener('input', setS, true); g.addEventListener('change', setS, true); setS();
        P.validate(g, (d) => P.setQ({ state: 'status-done', st: d.status, why: (d.reason || '').trim() }));
      }
    },
  });

  /* ======================================================================
     Phone-in order (F-O06): human backup for callers
     ====================================================================== */
  const NOW_CLOSED_T = { 'karavali-mane-oota': () => L('closed now, opens 11:30 tomorrow', 'ಈಗ ಮುಚ್ಚಿದೆ, ನಾಳೆ 11:30 ಕ್ಕೆ ತೆರೆಯುತ್ತದೆ'), 'ammana-adige': () => L('closed today', 'ಇಂದು ಮುಚ್ಚಿದೆ') };
  const NOW_CLOSED = new Proxy({}, { get: (_, k) => (NOW_CLOSED_T[k] ? NOW_CLOSED_T[k]() : undefined) });
  const closedMsg = (k) => L(`${kName(k)} is closed now. Choose an open restaurant.`, `${kName(k)} ಈಗ ಮುಚ್ಚಿದೆ. ತೆರೆದಿರುವ ರೆಸ್ಟೋರೆಂಟ್ ಆಯ್ಕೆಮಾಡಿ.`);
  const phoneErr = (raw) => { const r = P.normalizePhone ? P.normalizePhone(raw) : (/^[6-9]\d{9}$/.test(raw) ? { phone: raw } : { error: 'invalid' }); return r; };
  const phoneMsg = (e) => ({ required: L('Enter the mobile number', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'), invalid: L('Enter a valid 10-digit mobile number', 'ಸರಿಯಾದ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'), landline: L('Mobile numbers only: this looks like a landline', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮಾತ್ರ: ಇದು ಲ್ಯಾಂಡ್‌ಲೈನ್‌ನಂತಿದೆ') }[e] || '');
  SCR({
    id: 'admin/phone-order', order: 30, flow: 'F-O06', features: ['F-O06'], title: ['Phone order', 'ಫೋನ್ ಆರ್ಡರ್'], tab: 'phone', next: ['admin/board'],
    states: [
      { id: 'normal', label: 'New call', kind: 'normal', tcs: [] },
      { id: 'filled', label: 'Order taken', kind: 'data', tcs: [] },
      { id: 'invalid', label: 'Form errors', kind: 'validation', tcs: ['TC-213', 'TC-214', 'TC-215', 'TC-216'] },
      { id: 'placing', label: 'Placing (pressed twice)', kind: 'loading', tcs: ['TC-217'] },
      { id: 'placed', label: 'Order placed', kind: 'success', tcs: ['TC-212', 'TC-217'] },
      { id: 'shared', label: "Caller uses her son's number", kind: 'edge', tcs: ['TC-218'] },
      { id: 'error', label: 'Could not place', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('Phone order', 'ಫೋನ್ ಆರ್ಡರ್'), sub: L('Take an order for someone who calls in', 'ಕರೆ ಮಾಡಿದವರಿಗಾಗಿ ಆರ್ಡರ್ ತೆಗೆದುಕೊಳ್ಳಿ'), tab: 'phone' };
      if (s === 'placed') {
        const q = ctx.q, live = !!q.ph, c0 = cust('CUS-001');
        const ph = q.ph || c0.phone, known = D.customers.find((x) => x.phone === ph);
        const nm = (q.nm || '').trim() || (known ? known.name : L('New customer', 'ಹೊಸ ಗ್ರಾಹಕ'));
        const who = known ? `${nm} (${known.id})` : L(`${nm} (new customer account)`, `${nm} (ಹೊಸ ಗ್ರಾಹಕ ಖಾತೆ)`);
        const kk = K(q.k) || K('nagvekars'), kn = P.nm(kk.name), tot = q.tot ? +q.tot : 530;
        const no = live ? Math.max(...D.orders.map((o) => o.no)) + 1 : 1037, phTxt = String(ph).replace(/(\d{5})(\d{5})/, '$1 $2');
        const smsT = { en: `Honnavar Food: order #${no} from ${kk.name.en} is placed. Total Rs ${tot}, pay cash to the rider.`, kn: `ಹೊನ್ನಾವರ ಫುಡ್: ${kk.name.kn || kk.name.en} ಇಂದ ಆರ್ಡರ್ #${no} ಆಗಿದೆ. ಒಟ್ಟು ₹${tot}, ರೈಡರ್‌ಗೆ ನಗದು ಕೊಡಿ.` };
        const sms = q.sl ? smsT[q.sl] || smsT.kn : L(smsT.en, smsT.kn);
        return page(ctx, { ...base, body: `<div class="card pad">${P.ui.success({ title: L(`Order #${no} placed`, `ಆರ್ಡರ್ #${no} ಆಗಿದೆ`), body: esc(L(`For ${who}. ${kn} has been alerted; a rider is assigned as usual. The caller gets SMS updates at ${phTxt}.`, `${who} ಅವರಿಗಾಗಿ. ${kn} ಗೆ ತಿಳಿಸಲಾಗಿದೆ; ಎಂದಿನಂತೆ ರೈಡರ್ ನಿಯೋಜನೆ. ಕರೆ ಮಾಡಿದವರಿಗೆ ${phTxt} ಗೆ SMS ಅಪ್‌ಡೇಟ್‌ಗಳು ಹೋಗುತ್ತವೆ.`)), tc: 'TC-212', action: `<div class="row wrap" style="--g:8px;justify-content:center">${P.btn(L('Open the board', 'ಬೋರ್ಡ್ ತೆರೆಯಿರಿ'), { href: ctx.href('admin/board'), icon: 'layout-dashboard' })}${P.btn(L('Take another call', 'ಇನ್ನೊಂದು ಕರೆ'), { kind: 'secondary', icon: 'phone-call', href: ctx.href('admin/phone-order') })}</div>` })}</div>
          ${live ? '' : `<div class="card flat pad small"${P.tcAttr('TC-217')}>${ic('copy-check', 'i-14')} ${L(`Place was pressed twice: only one order (#${no}) was created. The second press was ignored.`, `“ಆರ್ಡರ್ ಮಾಡಿ” ಎರಡು ಬಾರಿ ಒತ್ತಲಾಗಿದೆ: ಒಂದೇ ಆರ್ಡರ್ (#${no}) ಆಗಿದೆ. ಎರಡನೇ ಒತ್ತುವಿಕೆ ನಿರ್ಲಕ್ಷಿಸಲಾಗಿದೆ.`)}</div>`}
          ${sec(L('SMS sent to the caller', 'ಕರೆ ಮಾಡಿದವರಿಗೆ ಕಳುಹಿಸಿದ SMS') + (q.sl ? ` · ${q.sl === 'en' ? 'English' : 'ಕನ್ನಡ'}` : ''), `<p class="small">“${esc(sms)}”</p>`, { flat: true })}` });
      }
      if (s === 'error') return page(ctx, { ...base, body: P.ui.error({ title: L('Order not placed', 'ಆರ್ಡರ್ ಆಗಲಿಲ್ಲ'), body: L('No connection to the server. Everything you typed is kept; try again, or note the order and call the restaurant.', 'ಸರ್ವರ್ ಸಂಪರ್ಕವಿಲ್ಲ. ನೀವು ಟೈಪ್ ಮಾಡಿದ್ದೆಲ್ಲ ಉಳಿದಿದೆ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ, ಅಥವಾ ಆರ್ಡರ್ ಬರೆದುಕೊಂಡು ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಕರೆ ಮಾಡಿ.'), action: P.btn(L('Try again', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ'), { icon: 'rotate-cw', attrs: 'data-to-state="filled"' }) }) });
      const inv = s === 'invalid', filled = s === 'filled' || s === 'placing', shared = s === 'shared';
      const v = filled ? { phone: '9000002100', name: 'Ganapati Hegde', k: 'nagvekars', qty: { 'nagvekars-thali': 2 }, house: 'Door 12, 2nd floor', street: '5th Main, Koramangala 4th Block', landmark: 'Behind Nexus Mall Koramangala', pin: '560034', lang: 'kn' }
        : inv ? { phone: '5000002160', name: '', k: 'karavali-mane-oota', qty: {}, house: 'House 7', street: 'Madiwala 1st Cross', landmark: '', pin: '560068', lang: 'kn' }
          : shared ? { phone: '9000000399', name: '', k: 'new-rameshwaram', qty: { 'idli-vada': 2 }, house: 'Flat 3B, Sai Residency', street: 'Domlur 2nd Stage', landmark: 'Behind Domlur bus depot', pin: '560071', lang: 'kn' }
            : { phone: '', name: '', k: 'nagvekars', qty: {}, house: '', street: '', landmark: '', pin: '', lang: 'kn' };
      const kitchens = D.kitchens.filter((k) => k.status === 'active');
      const found = filled ? `<div class="banner ok"${P.tcAttr(null)}>${ic('user-round-check')}<div><b>${L('Customer found: Ganapati Hegde (CUS-001)', 'ಗ್ರಾಹಕರು ಸಿಕ್ಕಿದ್ದಾರೆ: ಗಣಪತಿ ಹೆಗಡೆ (CUS-001)')}</b><br>${L('2 saved addresses; the home address is filled in below.', '2 ಉಳಿಸಿದ ವಿಳಾಸಗಳು; ಮನೆ ವಿಳಾಸ ಕೆಳಗೆ ತುಂಬಲಾಗಿದೆ.')}</div></div>` : shared ? P.banner('warn', `<b>${L('9000000399 is also a restaurant login', '9000000399 ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಕೂಡ ಆಗಿದೆ')}</b><br>${L("It signs in Manjunath at Udupi's Pingar Dhaba. This order is created under the customer account CUS-035 only; the restaurant login is untouched. The caller has no WhatsApp, so updates go by SMS in Kannada.", 'ಇದು ಉಡುಪಿಯವರ ಪಿಂಗಾರ ಢಾಬಾದ ಮಂಜುನಾಥ್ ಲಾಗಿನ್. ಈ ಆರ್ಡರ್ ಗ್ರಾಹಕ ಖಾತೆ CUS-035 ಅಡಿಯಲ್ಲಿ ಮಾತ್ರ; ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಬದಲಾಗುವುದಿಲ್ಲ. ಕರೆ ಮಾಡಿದವರಿಗೆ WhatsApp ಇಲ್ಲ, ಆದ್ದರಿಂದ ಕನ್ನಡದಲ್ಲಿ SMS.')}`, { tc: 'TC-218', icon: 'users' }) : '';
      const caller = sec(L('Caller', 'ಕರೆ ಮಾಡಿದವರು'), `${found}<div class="adm-form two">
        ${P.field({ name: 'phone', type: 'tel', inputmode: 'tel', label: L("Caller's mobile number", 'ಕರೆ ಮಾಡಿದವರ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ'), required: true, prefix: '+91', value: v.phone, error: inv ? phoneMsg('invalid') : '', tc: inv ? 'TC-213' : null, hint: L('Orders and SMS updates use this number.', 'ಆರ್ಡರ್ ಮತ್ತು SMS ಅಪ್‌ಡೇಟ್ ಈ ಸಂಖ್ಯೆಗೆ.'), msgs: { required: ['Enter the mobile number', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'] } })}
        ${P.field({ name: 'name', label: L('Customer name', 'ಗ್ರಾಹಕರ ಹೆಸರು'), value: v.name, maxlength: 60 })}
        ${P.field({ name: 'lang', type: 'select', label: L('SMS language', 'SMS ಭಾಷೆ'), required: true, value: v.lang, options: [['kn', 'ಕನ್ನಡ (Kannada)'], ['en', 'English']] })}</div>`);
      const dishBlocks = kitchens.map((k) => `<div data-dishes-for="${k.key}" ${k.key === v.k ? '' : 'hidden'}>${P.dishes(k.key).slice(0, 5).map((d) => `<div class="adm-dish">${P.vmark(d.isVeg)}<span class="grow small"><b>${esc(P.nm(d.name))}</b><span class="muted"> · ${P.money(d.priceRupees)}</span></span><label class="sr-only" for="q-${k.key}-${d.key}-${ctx.device}">${L('Quantity', 'ಪ್ರಮಾಣ')}</label><input id="q-${k.key}-${d.key}-${ctx.device}" type="number" min="0" max="20" step="1" inputmode="numeric" data-price="${d.priceRupees}" value="${k.key === v.k ? (v.qty[d.key] || 0) : 0}"></div>`).join('')}</div>`).join('');
      const kField = P.field({ name: 'kitchen', type: 'select', label: L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್'), required: true, value: v.k, options: kitchens.map((k) => [k.key, P.nm(k.name) + (NOW_CLOSED[k.key] ? ` (${NOW_CLOSED[k.key]})` : '')]), error: inv ? closedMsg(v.k) : '', tc: inv ? 'TC-214' : null, msgs: { required: ['Choose a restaurant', 'ರೆಸ್ಟೋರೆಂಟ್ ಆಯ್ಕೆಮಾಡಿ'] } });
      const itemsErr = inv ? L('Add at least one item', 'ಕನಿಷ್ಠ ಒಂದು ಐಟಂ ಸೇರಿಸಿ') : '';
      const food = sec(L('Restaurant and items', 'ರೆಸ್ಟೋರೆಂಟ್ ಮತ್ತು ಐಟಂಗಳು'), `${kField}<div class="stack" style="--g:0"><div class="eyebrow mb-2">${L('Items (first five on the menu)', 'ಐಟಂಗಳು (ಮೆನುವಿನ ಮೊದಲ ಐದು)')}</div>${dishBlocks}</div>
        <div class="field ${inv ? 'invalid' : ''}"${P.tcAttr(inv ? 'TC-216' : null)}><label class="sr-only" for="f-itemcount-${ctx.device}">${L('Items', 'ಐಟಂಗಳು')}</label><input class="sr-only" tabindex="-1" aria-hidden="true" name="itemcount" id="f-itemcount-${ctx.device}" required pattern="[1-9][0-9]*" value="${Object.values(v.qty).reduce((a, b) => a + b, 0) || ''}" data-msgs="${esc(JSON.stringify({ required: ['Add at least one item', 'ಕನಿಷ್ಠ ಒಂದು ಐಟಂ ಸೇರಿಸಿ'], pattern: ['Add at least one item', 'ಕನಿಷ್ಠ ಒಂದು ಐಟಂ ಸೇರಿಸಿ'] }))}"><span class="err-msg" role="alert">${ic('circle-alert')}<span>${esc(itemsErr)}</span></span></div>`);
      const addr = sec(L('Delivery address', 'ಡೆಲಿವರಿ ವಿಳಾಸ'), `<div class="adm-form two">
        ${P.field({ name: 'house', label: L('House, flat or door', 'ಮನೆ, ಫ್ಲಾಟ್ ಅಥವಾ ಬಾಗಿಲು'), required: true, value: v.house, maxlength: 80, msgs: { required: ['Enter the house or door number', 'ಮನೆ ಅಥವಾ ಬಾಗಿಲು ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'] } })}
        ${P.field({ name: 'street', label: L('Street and area', 'ಬೀದಿ ಮತ್ತು ಪ್ರದೇಶ'), required: true, value: v.street, maxlength: 120, msgs: { required: ['Enter the street and area', 'ಬೀದಿ ಮತ್ತು ಪ್ರದೇಶ ನಮೂದಿಸಿ'] } })}
        ${P.field({ name: 'landmark', label: L('Landmark', 'ಹೆಗ್ಗುರುತು'), required: true, icon: 'map-pin', value: v.landmark, maxlength: 120, hint: L('Riders find homes by landmark: temple, school, shop.', 'ರೈಡರ್‌ಗಳು ಹೆಗ್ಗುರುತಿನಿಂದ ಮನೆ ಹುಡುಕುತ್ತಾರೆ: ದೇವಸ್ಥಾನ, ಶಾಲೆ, ಅಂಗಡಿ.'), error: inv ? L('Enter a landmark so the rider can find the place', 'ರೈಡರ್ ಸ್ಥಳ ಹುಡುಕಲು ಹೆಗ್ಗುರುತು ನಮೂದಿಸಿ') : '', tc: inv ? 'TC-215' : null, msgs: { required: ['Enter a landmark so the rider can find the place', 'ರೈಡರ್ ಸ್ಥಳ ಹುಡುಕಲು ಹೆಗ್ಗುರುತು ನಮೂದಿಸಿ'] } })}
        ${P.field({ name: 'pin', label: L('PIN code', 'ಪಿನ್ ಕೋಡ್'), required: true, inputmode: 'numeric', pattern: '[1-9][0-9]{5}', value: v.pin, msgs: { required: ['Enter the 6-digit PIN code', '6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ'], pattern: ['Enter the 6-digit PIN code', '6 ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ'] } })}
        <div class="full">${P.field({ name: 'note', type: 'textarea', rows: 2, label: L('Note for the rider', 'ರೈಡರ್‌ಗೆ ಸೂಚನೆ'), maxlength: 200 })}</div></div>`);
      const placing = s === 'placing';
      const sum = sec(L('Summary', 'ಸಾರಾಂಶ'), `<div class="stack" style="--g:8px"><div class="adm-total"><span>${L('Items', 'ಐಟಂಗಳು')}</span><b class="num" data-sum-items>₹0</b></div><div class="adm-total"><span>${L('Delivery fee', 'ಡೆಲಿವರಿ ಶುಲ್ಕ')}</span><span class="num">${P.money(D.deliveryFee)}</span></div><hr class="hr"><div class="adm-total big"><span>${L('Total', 'ಒಟ್ಟು')}</span><span class="num" data-sum-total>${P.money(D.deliveryFee)}</span></div>
        <div class="row small muted" style="--g:6px">${ic('banknote', 'i-14')}${L('Cash on delivery: the caller pays the rider.', 'ಡೆಲಿವರಿ ವೇಳೆ ನಗದು: ಕರೆ ಮಾಡಿದವರು ರೈಡರ್‌ಗೆ ಪಾವತಿಸುತ್ತಾರೆ.')}</div></div>
        ${placing ? `${P.btn(L('Placing order…', 'ಆರ್ಡರ್ ಮಾಡಲಾಗುತ್ತಿದೆ…'), { block: true, lg: true, disabled: true, icon: 'loader-circle' })}<p class="small muted"${P.tcAttr('TC-217')}>${L('The button is locked while placing, so pressing it twice still makes one order.', 'ಆರ್ಡರ್ ಆಗುವಾಗ ಬಟನ್ ಲಾಕ್ ಆಗಿರುತ್ತದೆ, ಎರಡು ಬಾರಿ ಒತ್ತಿದರೂ ಒಂದೇ ಆರ್ಡರ್.')}</p>` : P.btn(L('Place order', 'ಆರ್ಡರ್ ಮಾಡಿ'), { type: 'submit', block: true, lg: true, icon: 'check' })}`);
      const body = `<form data-validate="manual" data-po class="adm-split">${P.errSummary()}<div class="stack" style="--g:16px">${caller}${food}${addr}</div><div class="stack" style="--g:16px">${sum}${P.banner('info', L('Human backup: use this when a customer cannot use the app. The restaurant and rider see a normal order.', 'ಮಾನವ ಸಹಾಯ: ಗ್ರಾಹಕರು ಆ್ಯಪ್ ಬಳಸಲಾಗದಿದ್ದಾಗ ಇದನ್ನು ಬಳಸಿ. ರೆಸ್ಟೋರೆಂಟ್ ಮತ್ತು ರೈಡರ್‌ಗೆ ಸಾಮಾನ್ಯ ಆರ್ಡರ್ ಕಾಣುತ್ತದೆ.'), { icon: 'headset' })}</div></form>`;
      return page(ctx, { ...base, body });
    },
    mount(root, ctx) {
      const f = root.querySelector('form[data-po]'); if (!f) return;
      const ph = f.querySelector('input[name=phone]'), ks = f.querySelector('select[name=kitchen]'), cnt = f.querySelector('input[name=itemcount]');
      let total = D.deliveryFee;
      const sync = () => {
        const r = ph.value.trim() ? phoneErr(ph.value) : { error: 'required' };
        ph.setCustomValidity(r.error && r.error !== 'required' ? phoneMsg(r.error) : '');
        ks.setCustomValidity(NOW_CLOSED[ks.value] ? closedMsg(ks.value) : '');
        f.querySelectorAll('[data-dishes-for]').forEach((b) => { b.hidden = b.dataset.dishesFor !== ks.value; });
        let n = 0, sum = 0;
        f.querySelectorAll(`[data-dishes-for="${ks.value}"] input`).forEach((i) => { const q = Math.max(0, Math.floor(+i.value || 0)); n += q; sum += q * +i.dataset.price; });
        cnt.value = n ? String(n) : '';
        root.querySelector('[data-sum-items]').textContent = P.money(sum);
        root.querySelector('[data-sum-total]').textContent = P.money(sum + D.deliveryFee);
        total = sum + D.deliveryFee;
      };
      f.addEventListener('input', sync, true); f.addEventListener('change', sync, true); sync();
      let sent = false;
      P.validate(f, (d) => { if (sent) return; sent = true; f.querySelector('button[type=submit]').disabled = true; P.setQ({ state: 'placed', ph: phoneErr(d.phone).phone || d.phone.trim(), nm: (d.name || '').trim(), k: d.kitchen, tot: total, sl: d.lang }); });
    },
  });

  /* ======================================================================
     Restaurants (F-O01)
     ====================================================================== */
  const ZONES = [
    { id: 'ZON-001', name: 'Koramangala', lat: 12.9352, lng: 77.6245, km: 4, fee: 30, x: 38, y: 55, sample: 'ADR-001' },
    { id: 'ZON-002', name: 'HSR Layout', lat: 12.9116, lng: 77.6389, km: 4, fee: 30, x: 60, y: 76, sample: 'ADR-003' },
    { id: 'ZON-003', name: 'Indiranagar', lat: 12.9719, lng: 77.6412, km: 3, fee: 30, x: 66, y: 22, sample: 'ADR-005' },
    { id: 'ZON-004', name: 'BTM Layout', lat: 12.9166, lng: 77.6101, km: 3, fee: 30, x: 22, y: 78, sample: 'ADR-004' },
  ];
  const ZKN = { Koramangala: 'ಕೋರಮಂಗಲ', 'HSR Layout': 'ಎಚ್‌ಎಸ್‌ಆರ್ ಲೇಔಟ್', Indiranagar: 'ಇಂದಿರಾನಗರ', 'BTM Layout': 'ಬಿಟಿಎಂ ಲೇಔಟ್' };
  const zName = (n) => (n ? L(n, ZKN[n] || n) : '');
  // Nearest zone whose radius covers the point (null when outside every zone).
  const zoneAt = (lat, lng) => { if (!isFinite(lat) || !isFinite(lng)) return null; const r = Math.PI / 180; let best = null; ZONES.forEach((z) => { const a = Math.sin(((lat - z.lat) * r) / 2) ** 2 + Math.cos(lat * r) * Math.cos(z.lat * r) * Math.sin(((lng - z.lng) * r) / 2) ** 2, d = 2 * 6371 * Math.asin(Math.sqrt(a)); if (d <= z.km && (!best || d < best.d)) best = { ...z, d }; }); return best; };
  const KZONE = { nagvekars: 'Koramangala', prameela: 'HSR Layout', 'pingar-dhaba': 'HSR Layout', romansiah: 'Indiranagar', 'new-rameshwaram': 'Koramangala', 'babas-cafe': 'Koramangala', 'karavali-mane-oota': 'BTM Layout', 'ammana-adige': 'Koramangala', 'sharavathi-home-meals': 'Indiranagar', 'samrat-sea-food': 'HSR Layout', 'quick-bites-honnavar': '', 'ganesh-tiffin-room': 'Koramangala' };
  const verRef = (k) => (k.type === 'home_kitchen' ? (k.verification?.reference || '') : (k.fssai || ''));
  SCR({
    id: 'admin/restaurants', order: 40, flow: 'F-O01', features: ['F-O01', 'F-O04'], title: ['Restaurants', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು'], tab: 'restaurants', next: ['admin/restaurant-new', 'admin/restaurant'],
    states: [
      { id: 'normal', label: 'All restaurants', kind: 'data', tcs: ['TC-603'] },
      { id: 'no-zone', label: 'Active but outside every zone', kind: 'edge', tcs: ['TC-203', 'TC-619'] },
      { id: 'empty', label: 'No restaurants yet', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const add = P.btn(L('Add restaurant', 'ರೆಸ್ಟೋರೆಂಟ್ ಸೇರಿಸಿ'), { href: ctx.href('admin/restaurant-new'), icon: 'plus' });
      const base = { title: L('Restaurants', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು'), sub: L('Onboard, verify, suspend', 'ಸೇರಿಸಿ, ಪರಿಶೀಲಿಸಿ, ಅಮಾನತು'), tab: 'restaurants', actions: isM(ctx) ? `<a class="icon-btn" href="${ctx.href('admin/restaurant-new')}" aria-label="${L('Add restaurant', 'ರೆಸ್ಟೋರೆಂಟ್ ಸೇರಿಸಿ')}">${ic('plus')}</a>` : add };
      if (s === 'loading') return page(ctx, { ...base, body: loadingBody('table', 8) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['restaurants', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗಳನ್ನು']) });
      if (s === 'empty') return page(ctx, { ...base, body: P.ui.empty({ icon: 'store', title: L('No restaurants yet', 'ಇನ್ನೂ ರೆಸ್ಟೋರೆಂಟ್ ಇಲ್ಲ'), body: L('Add the first restaurant, record its FSSAI licence or hygiene check, then activate it.', 'ಮೊದಲ ರೆಸ್ಟೋರೆಂಟ್ ಸೇರಿಸಿ, FSSAI ಪರವಾನಗಿ ಅಥವಾ ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ದಾಖಲಿಸಿ, ನಂತರ ಸಕ್ರಿಯಗೊಳಿಸಿ.'), action: add }) });
      const list = D.kitchens.slice();
      if (s === 'no-zone') list.push({ key: 'yelahanka-kitchen', name: { en: 'Yelahanka Kitchen', kn: 'Yelahanka Kitchen' }, type: 'restaurant', status: 'active', fssai: '11224012002301', _nozone: true });
      const cnt = (st) => list.filter((k) => st === 'all' || k.status === st).length;
      const listed = (k) => k.status === 'active' && (k._nozone ? false : !!KZONE[k.key]);
      const rows = list.map((k) => {
        const z = k._nozone ? '' : KZONE[k.key];
        const lst = listed(k) ? P.tag(L('Listed', 'ಪಟ್ಟಿಯಲ್ಲಿದೆ'), 'ok', 'eye') : P.tag(L('Not listed', 'ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ'), '', 'eye-off');
        return {
          href: k._nozone ? null : ctx.href('admin/restaurant', { k: k.key }), tc: s === 'normal' ? 'TC-603' : (k._nozone ? ['TC-619', 'TC-203'] : null), attrs: ` data-grp="${k.status}"`,
          cells: [`<b>${esc(P.nm(k.name))}</b><div class="small muted">${esc(k.key)}</div>`, esc(typeLabel(k.type)), kStatusTag(k.status), `<span class="num small">${esc(verRef(k) || '-')}</span>`, z ? esc(zName(z)) : P.tag(L('No zone', 'ವಲಯ ಇಲ್ಲ'), 'warn', 'triangle-alert'), lst],
          m: `<div class="grow stack" style="--g:4px"><div class="row between" style="--g:8px"><b>${esc(P.nm(k.name))}</b>${kStatusTag(k.status)}</div><div class="small muted">${esc(typeLabel(k.type))} · ${z ? esc(zName(z)) : L('no zone', 'ವಲಯ ಇಲ್ಲ')}</div><div>${lst}</div></div>`,
        };
      });
      const cols = [{ h: L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್') }, { h: L('Type', 'ಬಗೆ') }, { h: L('Status', 'ಸ್ಥಿತಿ') }, { h: L('FSSAI / hygiene', 'FSSAI / ಸ್ವಚ್ಛತೆ'), cls: 'adm-wonly' }, { h: L('Zone', 'ವಲಯ') }, { h: L('For customers', 'ಗ್ರಾಹಕರಿಗೆ') }];
      const warn = s === 'no-zone' ? P.banner('warn', `<b>${L('Yelahanka Kitchen is active but outside every delivery zone', 'ಯಲಹಂಕ ಕಿಚನ್ ಸಕ್ರಿಯವಾಗಿದೆ ಆದರೆ ಯಾವುದೇ ಡೆಲಿವರಿ ವಲಯದ ಹೊರಗಿದೆ')}</b><br>${L('It was saved, but no customer sees it until a zone covers it. Add a zone or move its map pin.', 'ಉಳಿಸಲಾಗಿದೆ, ಆದರೆ ವಲಯ ಸೇರಿಸುವವರೆಗೆ ಯಾವ ಗ್ರಾಹಕರಿಗೂ ಕಾಣುವುದಿಲ್ಲ. ವಲಯ ಸೇರಿಸಿ ಅಥವಾ ನಕ್ಷೆ ಪಿನ್ ಸರಿಸಿ.')}<div class="mt-2">${P.btn(L('Open zones', 'ವಲಯಗಳನ್ನು ತೆರೆಯಿರಿ'), { kind: 'secondary', href: ctx.href('admin/zones'), icon: 'map' })}</div>`, { tc: ['TC-203', 'TC-619'] }) : '';
      const note = `<p class="small muted"${P.tcAttr(s === 'normal' ? 'TC-603' : null)}>${L('Only active restaurants inside a delivery zone are listed for customers; pending and suspended ones are not.', 'ಡೆಲಿವರಿ ವಲಯದೊಳಗಿನ ಸಕ್ರಿಯ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ಮಾತ್ರ ಗ್ರಾಹಕರಿಗೆ ಕಾಣುತ್ತವೆ; ಬಾಕಿ ಮತ್ತು ಅಮಾನತಾದವು ಕಾಣುವುದಿಲ್ಲ.')}</p>`;
      return page(ctx, { ...base, body: `${warn}${chips([['all', L('All', 'ಎಲ್ಲ'), cnt('all')], ['pending', L('Pending', 'ಬಾಕಿ'), cnt('pending')], ['active', L('Active', 'ಸಕ್ರಿಯ'), cnt('active')], ['suspended', L('Suspended', 'ಅಮಾನತು'), cnt('suspended')]], 'all')}${note}${tbl(ctx, cols, rows)}` });
    },
    mount(root) {
      root.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
        root.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        root.querySelectorAll('[data-grp]').forEach((r) => { r.style.display = b.dataset.filter === 'all' || r.dataset.grp === b.dataset.filter ? '' : 'none'; });
      }));
    },
  });

  /* ---------- restaurant detail ---------- */
  const R_DEFAULT = { normal: 'nagvekars', pending: 'ganesh-tiffin-room', verified: 'ganesh-tiffin-room', 'suspend-ask': 'samrat-sea-food', suspend: 'samrat-sea-food', suspended: 'samrat-sea-food', 'logins-invalid': 'nagvekars', 'logins-ok': 'ganesh-tiffin-room' };
  SCR({
    id: 'admin/restaurant', order: 41, flow: 'F-O01', features: ['F-O01'], title: ['Restaurant detail', 'ರೆಸ್ಟೋರೆಂಟ್ ವಿವರ'], tab: 'restaurants', next: ['admin/restaurants'],
    states: [
      { id: 'normal', label: 'Active restaurant', kind: 'data', tcs: ['TC-604'] },
      { id: 'pending', label: 'Pending: record hygiene check', kind: 'edge', tcs: [] },
      { id: 'verified', label: 'Verified and active', kind: 'success', tcs: ['TC-175'] },
      { id: 'suspend-ask', label: 'Suspend: give a reason', kind: 'normal', tcs: [] },
      { id: 'suspend', label: 'Suspend without a reason', kind: 'validation', tcs: ['TC-178'] },
      { id: 'suspended', label: 'Suspended with orders open', kind: 'edge', tcs: ['TC-616'] },
      { id: 'logins-invalid', label: 'Login and contact errors', kind: 'validation', tcs: ['TC-180', 'TC-611', 'TC-612', 'TC-613', 'TC-623'] },
      { id: 'logins-ok', label: 'Shared numbers accepted', kind: 'edge', tcs: ['TC-620', 'TC-621', 'TC-622'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const key = ctx.q.k || R_DEFAULT[s] || 'nagvekars';
      let k = K(key) || P.kitchen('nagvekars');
      const back = ctx.href('admin/restaurants');
      const base = { title: P.nm(k.name), back, tab: 'restaurants' };
      if (s === 'loading') return page(ctx, { ...base, body: P.ui.loading('detail', 2) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['this restaurant', 'ಈ ರೆಸ್ಟೋರೆಂಟ್']) });
      if (s === 'verified') k = { ...k, status: 'active', verification: { kind: 'hygiene_check', reference: ctx.q.hyg || 'HYG-2026-012' } };
      if (s === 'suspended') k = { ...k, status: 'suspended', suspensionReason: ctx.q.why || 'Hygiene complaint under review' };
      const isHome = k.type === 'home_kitchen';
      let top = '';
      if (s === 'verified') top = P.banner('ok', `<b>${L(`${P.nm(k.name)} is verified and active`, `${P.nm(k.name)} ಪರಿಶೀಲಿತ ಮತ್ತು ಸಕ್ರಿಯ`)}</b><br>${L(`Listed for customers in ${KZONE[k.key] || 'its zone'}. ${k.signins[0].personName} (${k.signins[0].phone}) can now sign in to the Restaurant app.`, `${zName(KZONE[k.key]) || 'ಅದರ ವಲಯ'} ದಲ್ಲಿ ಗ್ರಾಹಕರಿಗೆ ಕಾಣುತ್ತದೆ. ${k.signins[0].personName} (${k.signins[0].phone}) ಈಗ ರೆಸ್ಟೋರೆಂಟ್ ಆ್ಯಪ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಬಹುದು.`)}`, { tc: 'TC-175' });
      if (s === 'suspended') {
        const open = D.orders.filter((o) => o.kitchen === k.key && (o.status === 'placed' || ACTIVE.includes(o.status)));
        const why = ctx.q.why ? L(ctx.q.why, ctx.q.why) : L('Hygiene complaint under review', 'ಸ್ವಚ್ಛತೆ ದೂರು ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ'), ol = open.map((o) => '#' + o.no).join(', ');
        top = P.banner('warn', `<b>${esc(L(`Suspended: ${why}`, `ಅಮಾನತು: ${why}`))}</b><br>${open.length ? L(`Orders already accepted are finished (${ol}).`, `ಈಗಾಗಲೇ ಒಪ್ಪಿದ ಆರ್ಡರ್‌ಗಳು ಮುಗಿಯುತ್ತವೆ (${ol}).`) : L('No orders were open.', 'ಯಾವುದೇ ಆರ್ಡರ್ ತೆರೆದಿರಲಿಲ್ಲ.')} ${L('New orders are blocked and the restaurant is hidden from customers.', 'ಹೊಸ ಆರ್ಡರ್‌ಗಳು ನಿರ್ಬಂಧಿತ ಮತ್ತು ಗ್ರಾಹಕರಿಗೆ ಕಾಣುವುದಿಲ್ಲ.')}`, { tc: 'TC-616', icon: 'ban' });
      }
      const head = `<div class="row between wrap" style="--g:10px"><div class="row wrap" style="--g:8px">${kStatusTag(k.status)}<span class="tag">${esc(typeLabel(k.type))}</span>${k.pureVeg ? `<span class="badge pureveg">${P.vmark(true)}${L('Pure veg', 'ಶುದ್ಧ ಸಸ್ಯಾಹಾರ')}</span>` : ''}</div><div class="row wrap" style="--g:8px">${k.status === 'suspended' ? P.btn(L('Reactivate', 'ಮರು ಸಕ್ರಿಯಗೊಳಿಸಿ'), { icon: 'circle-play', attrs: 'data-to-state="normal"' }) : k.status === 'active' ? P.btn(L('Suspend', 'ಅಮಾನತುಗೊಳಿಸಿ'), { kind: 'secondary', icon: 'ban', attrs: 'data-to-state="suspend-ask"' }) : ''}</div></div>`;
      const details = sec(L('Details', 'ವಿವರಗಳು'), kv([[L('Name', 'ಹೆಸರು'), `${esc(k.name.en)}<div class="small muted" lang="kn">${esc(k.name.kn)}</div>`], [L('Address', 'ವಿಳಾಸ'), esc(k.address)], [L('Landmark', 'ಹೆಗ್ಗುರುತು'), esc(k.landmark)], [L('Prep time', 'ತಯಾರಿ ಸಮಯ'), esc(mins(k.prepMinutes))], [L('Delivery zone', 'ಡೆಲಿವರಿ ವಲಯ'), esc(zName(KZONE[k.key]) || '-')], [L('Hours today', 'ಇಂದಿನ ಸಮಯ'), esc((k.hours?.['4'] || [{ opens: '07:00', closes: '11:00' }]).map((h) => `${h.opens}–${h.closes}`).join(', ') || L('Closed', 'ಮುಚ್ಚಿದೆ'))]]));
      // verification
      let ver;
      if (k.status === 'pending') {
        ver = isHome ? `${P.banner('warn', L('Home kitchens are verified by a hygiene check visit instead of an FSSAI licence. Record the visit to activate.', 'ಮನೆ ಅಡುಗೆಮನೆಗಳನ್ನು FSSAI ಬದಲು ಸ್ವಚ್ಛತಾ ಭೇಟಿಯಿಂದ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ. ಸಕ್ರಿಯಗೊಳಿಸಲು ಭೇಟಿ ದಾಖಲಿಸಿ.'), { icon: 'hourglass' })}
          <form data-validate="manual" data-verify-form class="stack" style="--g:12px">${P.errSummary()}<div class="adm-form two">
          ${P.field({ name: 'hyg', label: L('Hygiene check reference', 'ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ಉಲ್ಲೇಖ'), required: true, value: 'HYG-2026-012', pattern: 'HYG-[0-9]{4}-[0-9]{3}', hint: 'HYG-2026-012', msgs: { required: ['Enter the hygiene check reference', 'ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ಉಲ್ಲೇಖ ನಮೂದಿಸಿ'], pattern: ['Use the form HYG-2026-012', 'HYG-2026-012 ರೂಪದಲ್ಲಿ ಬರೆಯಿರಿ'] } })}
          ${P.field({ name: 'hygdate', type: 'date', label: L('Visit date', 'ಭೇಟಿ ದಿನಾಂಕ'), required: true, value: '2026-12-16', max: '2026-12-17', msgs: { required: ['Enter the visit date', 'ಭೇಟಿ ದಿನಾಂಕ ನಮೂದಿಸಿ'], max: ['The visit date cannot be in the future', 'ಭೇಟಿ ದಿನಾಂಕ ಭವಿಷ್ಯದಲ್ಲಿರಬಾರದು'] } })}</div>
          ${P.btn(L('Record check and activate', 'ಪರಿಶೀಲನೆ ದಾಖಲಿಸಿ ಸಕ್ರಿಯಗೊಳಿಸಿ'), { type: 'submit', icon: 'badge-check' })}</form>`
          : `${P.banner('warn', L('Check the FSSAI certificate, then mark it verified.', 'FSSAI ಪ್ರಮಾಣಪತ್ರ ಪರಿಶೀಲಿಸಿ, ನಂತರ ಪರಿಶೀಲಿತ ಎಂದು ಗುರುತಿಸಿ.'))}${P.btn(L('Mark verified and activate', 'ಪರಿಶೀಲಿತ ಎಂದು ಗುರುತಿಸಿ ಸಕ್ರಿಯಗೊಳಿಸಿ'), { icon: 'badge-check', attrs: 'data-to-state="verified"' })}`;
      } else ver = kv([[isHome ? L('Hygiene check', 'ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ') : L('FSSAI licence', 'FSSAI ಪರವಾನಗಿ'), `<span class="num">${esc(verRef(k) || k.verification?.reference || '-')}</span> ${P.tag(L('Verified', 'ಪರಿಶೀಲಿತ'), 'ok', 'badge-check')}`], [L('Checked by', 'ಪರಿಶೀಲಿಸಿದವರು'), s === 'verified' ? `${opName()} · ${dmy(ctx.q.hd || '2026-12-16')}` : 'Operations Admin · 2 Dec 2026']]);
      const verification = sec(L('Licence or hygiene check', 'ಪರವಾನಗಿ ಅಥವಾ ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ'), ver);
      // logins and contacts
      const li = s === 'logins-invalid', lo = s === 'logins-ok';
      const logins = `<div class="card flat adm-mlist"${P.tcAttr(s === 'normal' ? 'TC-604' : null)}>${k.signins.map((x) => `<div class="adm-mrow" data-login-row>${ic('key-round')}<div class="grow"><b class="num">${esc(x.phone)}</b><div class="small muted">${esc(x.personName)} · ${L('signs in to this restaurant only', 'ಈ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಮಾತ್ರ ಸೈನ್ ಇನ್')}</div></div></div>`).join('')}${k.contacts.map((x) => `<div class="adm-mrow">${ic('phone')}<div class="grow"><b class="num">${esc(x.phone)}</b><div class="small muted">${x.isPrimary ? L('Primary contact · shown to customers · cannot sign in', 'ಮುಖ್ಯ ಸಂಪರ್ಕ · ಗ್ರಾಹಕರಿಗೆ ಕಾಣುತ್ತದೆ · ಸೈನ್ ಇನ್ ಆಗದು') : L('Contact · cannot sign in', 'ಸಂಪರ್ಕ · ಸೈನ್ ಇನ್ ಆಗದು')}</div></div>${x.isPrimary ? P.tag(L('Primary', 'ಮುಖ್ಯ'), 'info') : ''}</div>`).join('')}</div>`;
      const addLogin = `<form data-validate="manual" data-login-form data-self="${k.key}" class="stack" style="--g:12px">${P.errSummary()}<div class="adm-form two">
        ${P.field({ name: 'lphone', type: 'tel', inputmode: 'tel', label: L('New sign-in number', 'ಹೊಸ ಸೈನ್ ಇನ್ ಸಂಖ್ಯೆ'), required: true, prefix: '+91', value: li ? '9000000303' : lo ? '9000000399' : '', error: li ? L("Already a login for Udupi's Pingar Dhaba: one number, one restaurant", 'ಈಗಾಗಲೇ ಉಡುಪಿಯವರ ಪಿಂಗಾರ ಢಾಬಾ ಲಾಗಿನ್: ಒಂದು ಸಂಖ್ಯೆ, ಒಂದು ರೆಸ್ಟೋರೆಂಟ್') : '', tc: li ? 'TC-180' : null, msgs: { required: ['Enter the mobile number', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'] } })}
        ${P.field({ name: 'lname', label: L('Person name', 'ವ್ಯಕ್ತಿಯ ಹೆಸರು'), required: true, value: li ? '' : lo ? 'Ganesh Harikantra' : '', maxlength: 60, error: li ? L('Enter the person’s name', 'ವ್ಯಕ್ತಿಯ ಹೆಸರು ನಮೂದಿಸಿ') : '', tc: li ? 'TC-612' : null, msgs: { required: ['Enter the person’s name', 'ವ್ಯಕ್ತಿಯ ಹೆಸರು ನಮೂದಿಸಿ'] } })}</div>
        ${P.btn(L('Add sign-in number', 'ಸೈನ್ ಇನ್ ಸಂಖ್ಯೆ ಸೇರಿಸಿ'), { type: 'submit', kind: 'secondary', icon: 'user-plus' })}</form>`;
      const addContact = `<form data-validate="manual" data-contact-form data-primary="${k.contacts.some((c) => c.isPrimary) ? 1 : 0}" class="stack" style="--g:12px">${P.errSummary()}
        ${P.field({ name: 'cphone', type: 'tel', inputmode: 'tel', label: L('New contact number', 'ಹೊಸ ಸಂಪರ್ಕ ಸಂಖ್ಯೆ'), required: true, prefix: '+91', value: li ? '9000001092' : '', msgs: { required: ['Enter the contact number', 'ಸಂಪರ್ಕ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'] } })}
        <label class="check" ${li ? P.tcAttr('TC-611') : ''}><input type="checkbox" name="primary" ${li ? 'checked' : ''}><span>${L('Primary contact', 'ಮುಖ್ಯ ಸಂಪರ್ಕ')}${li ? `<span class="small adm-bad mt-1">${ic('circle-alert')}<span>${L('Only one primary contact per restaurant: 9000001001 is already primary', 'ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಒಂದೇ ಮುಖ್ಯ ಸಂಪರ್ಕ: 9000001001 ಈಗಾಗಲೇ ಮುಖ್ಯ')}</span></span>` : ''}</span></label>
        <span class="small adm-bad" data-primary-err hidden>${ic('circle-alert')}<span>${L('Only one primary contact per restaurant', 'ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಒಂದೇ ಮುಖ್ಯ ಸಂಪರ್ಕ')}</span></span>
        ${P.btn(L('Add contact', 'ಸಂಪರ್ಕ ಸೇರಿಸಿ'), { type: 'submit', kind: 'secondary', icon: 'phone' })}</form>`;
      let lists = '';
      if (li) lists = refusals(L('Every number refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ಸಂಖ್ಯೆಗಳು ಮತ್ತು ಸಂದೇಶ'), [
        ['TC-180', L('Login 9000000303 (already Pingar Dhaba)', 'ಲಾಗಿನ್ 9000000303 (ಈಗಾಗಲೇ ಪಿಂಗಾರ ಢಾಬಾ)'), L('Refused: login number already used by another restaurant', 'ತಿರಸ್ಕೃತ: ಲಾಗಿನ್ ಸಂಖ್ಯೆ ಇನ್ನೊಂದು ರೆಸ್ಟೋರೆಂಟ್ ಬಳಸುತ್ತಿದೆ'), 'STF-026'],
        ['TC-611', L('Contact 9000001092, primary: yes', 'ಸಂಪರ್ಕ 9000001092, ಮುಖ್ಯ: ಹೌದು'), L('Refused: one primary contact only', 'ತಿರಸ್ಕೃತ: ಒಂದೇ ಮುಖ್ಯ ಸಂಪರ್ಕ'), 'STF-027'],
        ['TC-612', L('Login 9000001093, person name empty', 'ಲಾಗಿನ್ 9000001093, ಹೆಸರು ಖಾಲಿ'), L('Refused: name required; the number cannot sign in', 'ತಿರಸ್ಕೃತ: ಹೆಸರು ಕಡ್ಡಾಯ; ಸಂಖ್ಯೆ ಸೈನ್ ಇನ್ ಆಗದು'), 'STF-028'],
        ['TC-613', L('Login 90000010 for Short Phone', 'Short Phone ಗೆ ಲಾಗಿನ್ 90000010'), L('Refused: invalid phone number (10 digits)', 'ತಿರಸ್ಕೃತ: ತಪ್ಪು ಫೋನ್ ಸಂಖ್ಯೆ (10 ಅಂಕಿ)'), 'STF-029'],
        ['TC-623', L('Romansiah contact 08041234567 (landline)', 'ರೊಮಾನ್ಸಿಯಾ ಸಂಪರ್ಕ 08041234567 (ಲ್ಯಾಂಡ್‌ಲೈನ್)'), toTC(L('Refused today: mobile numbers only. Restaurants often have a landline', 'ಇಂದು ತಿರಸ್ಕೃತ: ಮೊಬೈಲ್ ಮಾತ್ರ. ರೆಸ್ಟೋರೆಂಟ್‌ಗಳಿಗೆ ಹೆಚ್ಚಾಗಿ ಲ್ಯಾಂಡ್‌ಲೈನ್ ಇರುತ್ತದೆ')), 'STF-033']]);
      if (lo) lists = accepts(L('Numbers shared with other accounts', 'ಇತರ ಖಾತೆಗಳೊಂದಿಗೆ ಹಂಚಿದ ಸಂಖ್ಯೆಗಳು'), [
        ['TC-620', L('9000000399 for Ganesh Harikantra (also customer CUS-035)', 'ಗಣೇಶ್ ಹರಿಕಂತ್ರ ಅವರಿಗೆ 9000000399 (ಗ್ರಾಹಕ CUS-035 ಕೂಡ)'), L('Accepted: each app keeps its own account', 'ಸ್ವೀಕೃತ: ಪ್ರತಿ ಆ್ಯಪ್ ತನ್ನದೇ ಖಾತೆ ಇಟ್ಟುಕೊಳ್ಳುತ್ತದೆ'), 'STF-030'],
        ['TC-621', L("BaBa's Cafe: 9000002100 for the owner (also customer CUS-001)", 'ಬಾಬಾಸ್ ಕೆಫೆ: ಮಾಲೀಕರಿಗೆ 9000002100 (ಗ್ರಾಹಕ CUS-001 ಕೂಡ)'), L('Accepted: restaurant and customer accounts stay separate', 'ಸ್ವೀಕೃತ: ರೆಸ್ಟೋರೆಂಟ್ ಮತ್ತು ಗ್ರಾಹಕ ಖಾತೆ ಬೇರೆ ಬೇರೆ'), 'STF-031'],
        ['TC-622', L('Prameela: 9000000001 for Operations Admin', 'ಪ್ರಮೀಳಾ: ಆಪರೇಷನ್ಸ್ ಅಡ್ಮಿನ್‌ಗೆ 9000000001'), toTC(L('Accepted with the screens kept separate, or refused', 'ಪರದೆಗಳನ್ನು ಬೇರೆ ಇಟ್ಟು ಸ್ವೀಕೃತ, ಅಥವಾ ತಿರಸ್ಕೃತ')), 'STF-032', 'warn']]);
      const people = sec(L('Sign-in numbers and contacts', 'ಸೈನ್ ಇನ್ ಸಂಖ್ಯೆ ಮತ್ತು ಸಂಪರ್ಕಗಳು'), `${logins}<p class="small muted"${P.tcAttr(s === 'normal' ? 'TC-604' : null)}>${L('Each sign-in number opens its own restaurant in the Restaurant app. Contact numbers are shown to customers but cannot sign in.', 'ಪ್ರತಿ ಸೈನ್ ಇನ್ ಸಂಖ್ಯೆ ರೆಸ್ಟೋರೆಂಟ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ತನ್ನ ರೆಸ್ಟೋರೆಂಟ್ ತೆರೆಯುತ್ತದೆ. ಸಂಪರ್ಕ ಸಂಖ್ಯೆಗಳು ಗ್ರಾಹಕರಿಗೆ ಕಾಣುತ್ತವೆ ಆದರೆ ಸೈನ್ ಇನ್ ಆಗವು.')}</p><div class="grid w2" style="--g:16px">${addLogin}${addContact}</div>`);
      let overlay = '';
      if (s === 'suspend-ask' || s === 'suspend') {
        const bad = s === 'suspend';
        overlay = P.ui.sheet(`<form data-validate="manual" data-suspend-form class="stack" style="--g:14px"><h2 class="modal-h">${L(`Suspend ${P.nm(k.name)}?`, `${P.nm(k.name)} ಅಮಾನತುಗೊಳಿಸಬೇಕೇ?`)}</h2><p class="small muted">${L('Orders already accepted are finished. New orders are blocked and the restaurant is hidden from customers.', 'ಈಗಾಗಲೇ ಒಪ್ಪಿದ ಆರ್ಡರ್‌ಗಳು ಮುಗಿಯುತ್ತವೆ. ಹೊಸ ಆರ್ಡರ್ ನಿರ್ಬಂಧಿತ, ಗ್ರಾಹಕರಿಗೆ ಕಾಣುವುದಿಲ್ಲ.')}</p>${P.errSummary()}
          ${P.field({ name: 'sreason', type: 'textarea', rows: 3, label: L('Reason', 'ಕಾರಣ'), required: true, value: bad ? '' : 'Hygiene complaint under review', maxlength: 300, error: bad ? L('Enter a reason to suspend', 'ಅಮಾನತಿಗೆ ಕಾರಣ ನಮೂದಿಸಿ') : '', tc: bad ? 'TC-178' : null, hint: L('Shown to the restaurant in its app.', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಅದರ ಆ್ಯಪ್‌ನಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ.'), msgs: { required: ['Enter a reason to suspend', 'ಅಮಾನತಿಗೆ ಕಾರಣ ನಮೂದಿಸಿ'] } })}
          <div class="row wrap" style="--g:8px;justify-content:flex-end">${P.btn(L('Keep active', 'ಸಕ್ರಿಯವಾಗಿಡಿ'), { kind: 'ghost', attrs: 'data-to-state="normal"' })}${P.btn(L('Suspend', 'ಅಮಾನತುಗೊಳಿಸಿ'), { kind: 'danger', type: 'submit', icon: 'ban' })}</div></form>`);
      }
      const body = `${top}${head}<div class="adm-split"><div class="stack" style="--g:16px">${details}${people}</div><div class="stack" style="--g:16px">${verification}${P.ui.map([{ x: 46, y: 48, icon: 'store' }], { h: 180, label: P.nm(k.name) })}</div></div>${lists}`;
      return page(ctx, { ...base, sub: `${typeLabel(k.type)} · ${k.key}`, body, overlay });
    },
    mount(root, ctx) {
      const f = root.querySelector('[data-login-form]');
      if (f) {
        const ph = f.querySelector('input[name=lphone]');
        const set = () => {
          const r = ph.value.trim() ? phoneErr(ph.value) : { error: 'required' };
          let m = r.error && r.error !== 'required' ? phoneMsg(r.error) : '';
          const used = !m && r.phone && D.kitchens.find((k) => k.key !== f.dataset.self && k.signins.some((x) => x.phone === r.phone));
          if (used) m = L(`Already a login for ${P.nm(used.name)}: one number, one restaurant`, `ಈಗಾಗಲೇ ${P.nm(used.name)} ಲಾಗಿನ್: ಒಂದು ಸಂಖ್ಯೆ, ಒಂದು ರೆಸ್ಟೋರೆಂಟ್`);
          if (!m && r.phone && (K(f.dataset.self)?.signins || []).some((x) => x.phone === r.phone)) m = L('Already a sign-in number for this restaurant', 'ಈ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಈಗಾಗಲೇ ಸೈನ್ ಇನ್ ಸಂಖ್ಯೆ');
          ph.setCustomValidity(m);
        };
        f.addEventListener('input', set, true); set();
        P.validate(f, (d) => {
          const phn = phoneErr(d.lphone).phone || d.lphone.trim(), who = d.lname.trim(), kk = K(f.dataset.self);
          if (kk) kk.signins.push({ phone: phn, personName: who });
          const rows = root.querySelectorAll('[data-login-row]'), html = `<div class="adm-mrow" data-login-row>${ic('key-round')}<div class="grow"><b class="num">${esc(phn)}</b><div class="small muted">${esc(who)} · ${L('signs in to this restaurant only', 'ಈ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಮಾತ್ರ ಸೈನ್ ಇನ್')}</div></div>${P.tag(L('Added now', 'ಈಗ ಸೇರಿಸಲಾಗಿದೆ'), 'ok')}</div>`;
          if (rows.length) rows[rows.length - 1].insertAdjacentHTML('afterend', html); else root.querySelector('.adm-mlist')?.insertAdjacentHTML('afterbegin', html);
          f.reset(); f.classList.remove('tried'); f.querySelectorAll('.field').forEach((x) => x.classList.remove('valid', 'invalid')); set();
          f.querySelector('.toast')?.remove();
          f.insertAdjacentHTML('beforeend', P.ui.toast(L(`Sign-in number ${phn} added for ${who}`, `${who} ಅವರಿಗೆ ಸೈನ್ ಇನ್ ಸಂಖ್ಯೆ ${phn} ಸೇರಿಸಲಾಗಿದೆ`)));
        });
      }
      const g = root.querySelector('[data-contact-form]');
      if (g) {
        const ph = g.querySelector('input[name=cphone]'), pr = g.querySelector('input[name=primary]'), pe = g.querySelector('[data-primary-err]');
        const set = () => { const r = ph.value.trim() ? phoneErr(ph.value) : { error: 'required' }; ph.setCustomValidity(r.error && r.error !== 'required' ? phoneMsg(r.error) : ''); pr.setCustomValidity(pr.checked && g.dataset.primary === '1' ? L('Only one primary contact per restaurant', 'ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಒಂದೇ ಮುಖ್ಯ ಸಂಪರ್ಕ') : ''); };
        g.addEventListener('input', set, true); g.addEventListener('change', set, true); set();
        g.addEventListener('submit', () => { pe.hidden = pr.validity.valid; }, true);
        P.validate(g, (d) => {
          const phn = phoneErr(d.cphone).phone || d.cphone.trim(), prim = !!d.primary;
          root.querySelector('.adm-mlist')?.insertAdjacentHTML('beforeend', `<div class="adm-mrow">${ic('phone')}<div class="grow"><b class="num">${esc(phn)}</b><div class="small muted">${prim ? L('Primary contact · shown to customers · cannot sign in', 'ಮುಖ್ಯ ಸಂಪರ್ಕ · ಗ್ರಾಹಕರಿಗೆ ಕಾಣುತ್ತದೆ · ಸೈನ್ ಇನ್ ಆಗದು') : L('Contact · cannot sign in', 'ಸಂಪರ್ಕ · ಸೈನ್ ಇನ್ ಆಗದು')}</div></div>${P.tag(L('Added now', 'ಈಗ ಸೇರಿಸಲಾಗಿದೆ'), 'ok')}</div>`);
          if (prim) g.dataset.primary = '1';
          g.reset(); g.classList.remove('tried'); g.querySelectorAll('.field').forEach((x) => x.classList.remove('valid', 'invalid')); pe.hidden = true; set();
          g.querySelector('.toast')?.remove();
          g.insertAdjacentHTML('beforeend', P.ui.toast(L(`Contact ${phn} added`, `ಸಂಪರ್ಕ ${phn} ಸೇರಿಸಲಾಗಿದೆ`)));
        });
      }
      const vf = root.querySelector('[data-verify-form]');
      if (vf) P.validate(vf, (d) => P.setQ({ state: 'verified', hyg: d.hyg.trim().toUpperCase(), hd: d.hygdate }));
      const sf = root.querySelector('[data-suspend-form]');
      if (sf) P.validate(sf, (d) => P.setQ({ state: 'suspended', why: d.sreason.trim() }));
    },
  });

  /* ---------- onboarding form ---------- */
  function fssaiErr(v, type, self) {
    v = String(v || '').trim();
    if (!v) return type === 'home_kitchen' ? '' : L('Enter the 14-digit FSSAI number (home kitchens: leave empty and record a hygiene check)', '14 ಅಂಕಿಯ FSSAI ಸಂಖ್ಯೆ ನಮೂದಿಸಿ (ಮನೆ ಅಡುಗೆಮನೆ: ಖಾಲಿ ಬಿಟ್ಟು ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ದಾಖಲಿಸಿ)');
    if (!/^\d+$/.test(v)) return L('Not a 14-digit FSSAI number: digits only (letter O is not zero)', '14 ಅಂಕಿಯ FSSAI ಸಂಖ್ಯೆ ಅಲ್ಲ: ಅಂಕಿಗಳು ಮಾತ್ರ (O ಅಕ್ಷರ ಸೊನ್ನೆ ಅಲ್ಲ)');
    if (v.length !== 14) return L(`FSSAI number must be 14 digits (${v.length} typed)`, `FSSAI ಸಂಖ್ಯೆ 14 ಅಂಕಿ ಇರಬೇಕು (${v.length} ಟೈಪ್ ಮಾಡಲಾಗಿದೆ)`);
    if (!/^[12]/.test(v)) return L('First digit must be 1 (licence) or 2 (registration)', 'ಮೊದಲ ಅಂಕಿ 1 (ಪರವಾನಗಿ) ಅಥವಾ 2 (ನೋಂದಣಿ) ಆಗಿರಬೇಕು');
    if (+v.slice(1, 3) > 35) return L('State code must be 00 to 35', 'ರಾಜ್ಯ ಕೋಡ್ 00 ರಿಂದ 35 ಇರಬೇಕು');
    if (2000 + +v.slice(3, 5) > 2026) return L('Year cannot be after the current year (2026)', 'ವರ್ಷ ಈ ವರ್ಷ (2026) ನಂತರದ್ದಾಗಿರಬಾರದು');
    const used = D.kitchens.find((k) => k.fssai === v && k.key !== self);
    if (used) return L(`Number already used by ${P.nm(used.name)}`, `ಈ ಸಂಖ್ಯೆಯನ್ನು ${P.nm(used.name)} ಈಗಾಗಲೇ ಬಳಸುತ್ತಿದೆ`);
    return '';
  }
  SCR({
    id: 'admin/restaurant-new', order: 42, flow: 'F-O01', features: ['F-O01', 'F-O04'], title: ['Add restaurant', 'ರೆಸ್ಟೋರೆಂಟ್ ಸೇರಿಸಿ'], tab: 'restaurants', next: ['admin/restaurant'],
    states: [
      { id: 'normal', label: 'Filled in', kind: 'normal', tcs: [] },
      { id: 'blank', label: 'Blank form', kind: 'normal', tcs: [] },
      { id: 'invalid', label: 'Form errors', kind: 'validation', tcs: ['TC-176', 'TC-177', 'TC-179', 'TC-605', 'TC-606', 'TC-607', 'TC-608'] },
      { id: 'fssai', label: 'FSSAI number errors', kind: 'validation', tcs: ['TC-181', 'TC-290', 'TC-291', 'TC-292', 'TC-293', 'TC-294', 'TC-609', 'TC-610'] },
      { id: 'accepted', label: 'Unusual entries accepted', kind: 'edge', tcs: ['TC-182', 'TC-295', 'TC-296', 'TC-614', 'TC-615', 'TC-616', 'TC-617', 'TC-618', 'TC-619'] },
      { id: 'saved', label: 'Saved as pending', kind: 'success', tcs: ['TC-182'] },
      { id: 'saving', label: 'Saving', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not save', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const back = ctx.href('admin/restaurants');
      const base = { title: L('Add restaurant', 'ರೆಸ್ಟೋರೆಂಟ್ ಸೇರಿಸಿ'), back, tab: 'restaurants' };
      if (s === 'saved') {
        const q = ctx.q, live = !!q.en;
        const en = live ? q.en : 'Ganesh Tiffin Room', kn = live ? (q.kn || '') : 'ಗಣೇಶ ಟಿಫಿನ್ ರೂಮ್', ty = live ? (q.ty || 'restaurant') : 'home_kitchen', st = live ? (q.st || 'pending') : 'pending';
        const z = live ? zoneAt(+q.lat, +q.lng) : ZONES[0];
        const stL = { pending: L('pending', 'ಬಾಕಿ'), active: L('active', 'ಸಕ್ರಿಯ'), suspended: L('suspended', 'ಅಮಾನತು') }[st] || st;
        const where = z ? L(`${typeLabel(ty)} in ${z.name} zone.`, `${zName(z.name)} ವಲಯದ ${typeLabel(ty)}.`) : L(`${typeLabel(ty)} outside every delivery zone: not listed until a zone covers it.`, `${typeLabel(ty)}, ಯಾವುದೇ ಡೆಲಿವರಿ ವಲಯದ ಹೊರಗೆ: ವಲಯ ಸೇರುವವರೆಗೆ ಪಟ್ಟಿಯಲ್ಲಿ ಕಾಣದು.`);
        const next = st === 'active' ? L('It is listed for customers now.', 'ಈಗ ಗ್ರಾಹಕರಿಗೆ ಕಾಣುತ್ತದೆ.') : st === 'suspended' ? L('It stays hidden from customers until it is reactivated.', 'ಮರು ಸಕ್ರಿಯಗೊಳಿಸುವವರೆಗೆ ಗ್ರಾಹಕರಿಗೆ ಕಾಣುವುದಿಲ್ಲ.') : ty === 'home_kitchen' ? L('It is not shown to customers until the hygiene check is recorded and it is activated.', 'ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ದಾಖಲಿಸಿ ಸಕ್ರಿಯಗೊಳಿಸುವವರೆಗೆ ಗ್ರಾಹಕರಿಗೆ ಕಾಣುವುದಿಲ್ಲ.') : L('It is not shown to customers until the FSSAI licence is checked and it is activated.', 'FSSAI ಪರವಾನಗಿ ಪರಿಶೀಲಿಸಿ ಸಕ್ರಿಯಗೊಳಿಸುವವರೆಗೆ ಗ್ರಾಹಕರಿಗೆ ಕಾಣುವುದಿಲ್ಲ.');
        const act = live ? `<div class="row wrap" style="--g:8px;justify-content:center">${P.btn(L('All restaurants', 'ಎಲ್ಲ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು'), { href: back, icon: 'store', lg: true })}${P.btn(L('Add another', 'ಇನ್ನೊಂದು ಸೇರಿಸಿ'), { kind: 'secondary', icon: 'plus', href: ctx.href('admin/restaurant-new', { state: 'blank' }) })}</div>` : P.btn(L('Record hygiene check', 'ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ದಾಖಲಿಸಿ'), { href: ctx.href('admin/restaurant', { k: 'ganesh-tiffin-room', state: 'pending' }), icon: 'badge-check', lg: true });
        return page(ctx, { ...base, body: `<div class="card pad">${P.ui.success({ title: L(`${en} saved as ${stL}`, `${kn || en} ${stL} ಸ್ಥಿತಿಯಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ`), body: esc(`${where} ${next}`), action: act })}</div>
          <div class="card flat pad"${P.tcAttr('TC-182')}><div class="eyebrow">${L('Shown in both languages', 'ಎರಡೂ ಭಾಷೆಗಳಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ')}</div><div class="row wrap mt-2" style="--g:16px"><div><span class="small muted">English</span><div class="b">${esc(en)}</div></div><div><span class="small muted">ಕನ್ನಡ</span><div class="b" lang="kn">${esc(kn || en)}</div>${kn ? '' : `<div class="small muted">${L('No Kannada name: the English name is shown', 'ಕನ್ನಡ ಹೆಸರಿಲ್ಲ: ಇಂಗ್ಲಿಷ್ ಹೆಸರು ತೋರಿಸಲಾಗುತ್ತದೆ')}</div>`}</div></div></div>` });
      }
      if (s === 'error') return page(ctx, { ...base, body: P.ui.error({ title: L('Restaurant not saved', 'ರೆಸ್ಟೋರೆಂಟ್ ಉಳಿಸಲಾಗಲಿಲ್ಲ'), body: L('No connection to the server. Your entries are kept; try again.', 'ಸರ್ವರ್ ಸಂಪರ್ಕವಿಲ್ಲ. ನಿಮ್ಮ ನಮೂದುಗಳು ಉಳಿದಿವೆ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'), action: P.btn(L('Try again', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ'), { icon: 'rotate-cw', attrs: 'data-to-state="normal"' }) }) });
      const inv = s === 'invalid', fs = s === 'fssai';
      const v = s === 'blank' ? { en: '', kn: '', type: '', veg: '', addr: '', lm: '', lat: '', lng: '', prep: '', fssai: '', st: 'pending', reason: '', lphone: '', lname: '', cphone: '' }
        : inv ? { en: '', kn: '', type: 'restaurant', veg: 'no', addr: '5th Main, Koramangala 4th Block, Bengaluru 560034', lm: 'Behind Nexus Mall Koramangala', lat: '12.9345', lng: '', prep: '4', fssai: '11226012002003', st: 'pending', reason: '', lphone: '9000000313', lname: 'Owner', cphone: '' }
          : fs ? { en: 'Letter O Cafe', kn: '', type: 'restaurant', veg: 'no', addr: '5th Main, Koramangala 4th Block, Bengaluru 560034', lm: 'Behind Nexus Mall Koramangala', lat: '12.9345', lng: '77.6118', prep: '25', fssai: 'ABC', st: 'pending', reason: '', lphone: '9000000314', lname: 'Owner', cphone: '' }
            : { en: 'Ganesh Tiffin Room', kn: 'ಗಣೇಶ ಟಿಫಿನ್ ರೂಮ್', type: 'home_kitchen', veg: 'yes', addr: '4th Cross, Ejipura, Bengaluru 560047', lm: 'Behind Ejipura bus stop', lat: '12.9386', lng: '77.6271', prep: '30', fssai: '', st: 'pending', reason: '', lphone: '9000000312', lname: 'Ganesh Harikantra', cphone: '9000001012' };
      if (s === 'accepted') Object.assign(v, { en: 'Biryani Point', kn: '', type: 'cloud_kitchen', veg: 'no', addr: 'Madiwala 1st Cross, Bengaluru 560068', lm: 'Near Madiwala market', lat: '12.9226', lng: '77.6174', prep: '120', fssai: '11226012001902' });
      const latMsg = { required: ['Enter both latitude and longitude', 'ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶ ಎರಡನ್ನೂ ನಮೂದಿಸಿ'], min: ['Latitude must be within India (6 to 37)', 'ಅಕ್ಷಾಂಶ ಭಾರತದೊಳಗೆ ಇರಬೇಕು (6 ರಿಂದ 37)'], max: ['Latitude must be within India (6 to 37)', 'ಅಕ್ಷಾಂಶ ಭಾರತದೊಳಗೆ ಇರಬೇಕು (6 ರಿಂದ 37)'], type: ['Enter a number like 12.9345', '12.9345 ರೀತಿಯ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'] };
      const lngMsg = { required: ['Enter both latitude and longitude', 'ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶ ಎರಡನ್ನೂ ನಮೂದಿಸಿ'], min: ['Longitude must be within India (68 to 98)', 'ರೇಖಾಂಶ ಭಾರತದೊಳಗೆ ಇರಬೇಕು (68 ರಿಂದ 98)'], max: ['Longitude must be within India (68 to 98)', 'ರೇಖಾಂಶ ಭಾರತದೊಳಗೆ ಇರಬೇಕು (68 ರಿಂದ 98)'], type: ['Enter a number like 77.6118', '77.6118 ರೀತಿಯ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'] };
      const prepMsg = { required: ['Enter the prep time in minutes', 'ತಯಾರಿ ಸಮಯ ನಿಮಿಷಗಳಲ್ಲಿ ನಮೂದಿಸಿ'], min: ['Prep time must be 5 to 120 minutes', 'ತಯಾರಿ ಸಮಯ 5 ರಿಂದ 120 ನಿಮಿಷ ಇರಬೇಕು'], max: ['Prep time must be 5 to 120 minutes', 'ತಯಾರಿ ಸಮಯ 5 ರಿಂದ 120 ನಿಮಿಷ ಇರಬೇಕು'], step: ['Whole minutes only', 'ಪೂರ್ಣ ನಿಮಿಷಗಳು ಮಾತ್ರ'], type: ['Whole minutes only', 'ಪೂರ್ಣ ನಿಮಿಷಗಳು ಮಾತ್ರ'] };
      const form = `<form data-validate="manual" data-rnew class="stack" style="--g:16px">${P.errSummary()}
        ${sec(L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್'), `<div class="adm-form two">
          ${P.field({ name: 'en', label: L('Name (English)', 'ಹೆಸರು (ಇಂಗ್ಲಿಷ್)'), required: true, value: v.en, maxlength: 80, error: inv ? L('Enter the restaurant name', 'ರೆಸ್ಟೋರೆಂಟ್ ಹೆಸರು ನಮೂದಿಸಿ') : '', tc: inv ? 'TC-176' : null, msgs: { required: ['Enter the restaurant name', 'ರೆಸ್ಟೋರೆಂಟ್ ಹೆಸರು ನಮೂದಿಸಿ'] } })}
          ${P.field({ name: 'kn', label: L('Name (Kannada)', 'ಹೆಸರು (ಕನ್ನಡ)'), value: v.kn, maxlength: 80, hint: L('Shown to customers who use Kannada; English is used if empty.', 'ಕನ್ನಡ ಬಳಸುವ ಗ್ರಾಹಕರಿಗೆ ತೋರಿಸಲಾಗುತ್ತದೆ; ಖಾಲಿ ಇದ್ದರೆ ಇಂಗ್ಲಿಷ್.') })}
          ${P.field({ name: 'type', type: 'select', label: L('Type', 'ಬಗೆ'), required: true, placeholder: L('Choose', 'ಆಯ್ಕೆಮಾಡಿ'), value: v.type, options: [['restaurant', typeLabel('restaurant')], ['home_kitchen', typeLabel('home_kitchen')], ['cloud_kitchen', typeLabel('cloud_kitchen')]], msgs: { required: ['Choose restaurant, home kitchen or cloud kitchen', 'ರೆಸ್ಟೋರೆಂಟ್, ಮನೆ ಅಡುಗೆಮನೆ ಅಥವಾ ಕ್ಲೌಡ್ ಕಿಚನ್ ಆಯ್ಕೆಮಾಡಿ'] } })}
          ${P.field({ name: 'veg', type: 'select', label: L('Pure veg', 'ಶುದ್ಧ ಸಸ್ಯಾಹಾರ'), required: true, placeholder: L('Choose', 'ಆಯ್ಕೆಮಾಡಿ'), value: v.veg, options: [['yes', L('Yes', 'ಹೌದು')], ['no', L('No', 'ಇಲ್ಲ')]], msgs: { required: ['Choose yes or no', 'ಹೌದು ಅಥವಾ ಇಲ್ಲ ಆಯ್ಕೆಮಾಡಿ'] } })}
          ${P.field({ name: 'prep', type: 'number', inputmode: 'numeric', label: L('Prep time (minutes)', 'ತಯಾರಿ ಸಮಯ (ನಿಮಿಷ)'), required: true, min: 5, max: 120, step: 1, value: v.prep, hint: L('5 to 120 minutes', '5 ರಿಂದ 120 ನಿಮಿಷ'), error: inv ? L('Prep time must be 5 to 120 minutes', 'ತಯಾರಿ ಸಮಯ 5 ರಿಂದ 120 ನಿಮಿಷ ಇರಬೇಕು') : '', tc: inv ? 'TC-177' : null, msgs: prepMsg })}</div>`)}
        ${sec(L('Location', 'ಸ್ಥಳ'), `<div class="adm-form two">
          <div class="full">${P.field({ name: 'addr', type: 'textarea', rows: 2, label: L('Address', 'ವಿಳಾಸ'), required: true, value: v.addr, maxlength: 200, msgs: { required: ['Address is required', 'ವಿಳಾಸ ಕಡ್ಡಾಯ'] } })}</div>
          ${P.field({ name: 'lm', label: L('Landmark', 'ಹೆಗ್ಗುರುತು'), required: true, icon: 'map-pin', value: v.lm, maxlength: 120, msgs: { required: ['Enter a landmark', 'ಹೆಗ್ಗುರುತು ನಮೂದಿಸಿ'] } })}
          <div class="row top" style="--g:10px">${P.field({ name: 'lat', type: 'number', step: 'any', inputmode: 'decimal', label: L('Latitude', 'ಅಕ್ಷಾಂಶ'), required: true, min: 6, max: 37, value: v.lat, msgs: latMsg })}${P.field({ name: 'lng', type: 'number', step: 'any', inputmode: 'decimal', label: L('Longitude', 'ರೇಖಾಂಶ'), required: true, min: 68, max: 98, value: v.lng, error: inv ? L('Enter both latitude and longitude', 'ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶ ಎರಡನ್ನೂ ನಮೂದಿಸಿ') : '', tc: inv ? 'TC-179' : null, msgs: lngMsg })}</div></div>
          <div data-zone-note class="small muted">${ic('map', 'i-14')} ${L('Zone: Koramangala (ZON-001). A restaurant outside every zone is saved but not listed.', 'ವಲಯ: ಕೋರಮಂಗಲ (ZON-001). ಯಾವುದೇ ವಲಯದ ಹೊರಗಿನ ರೆಸ್ಟೋರೆಂಟ್ ಉಳಿಯುತ್ತದೆ ಆದರೆ ಪಟ್ಟಿಯಲ್ಲಿ ಕಾಣುವುದಿಲ್ಲ.')}</div>`)}
        ${sec(L('Licence or hygiene check', 'ಪರವಾನಗಿ ಅಥವಾ ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ'), `<div class="adm-form two">
          ${P.field({ name: 'fssai', inputmode: 'numeric', label: L('FSSAI number', 'FSSAI ಸಂಖ್ಯೆ'), value: v.fssai, hint: L('14 digits: 1 licence or 2 registration, state code 00 to 35, year. Home kitchens: leave empty; a hygiene check is recorded after the visit.', '14 ಅಂಕಿ: 1 ಪರವಾನಗಿ ಅಥವಾ 2 ನೋಂದಣಿ, ರಾಜ್ಯ ಕೋಡ್ 00–35, ವರ್ಷ. ಮನೆ ಅಡುಗೆಮನೆ: ಖಾಲಿ ಬಿಡಿ; ಭೇಟಿಯ ನಂತರ ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ದಾಖಲಿಸಲಾಗುತ್ತದೆ.'), error: fs ? L('Not a 14-digit FSSAI number: digits only (letter O is not zero)', '14 ಅಂಕಿಯ FSSAI ಸಂಖ್ಯೆ ಅಲ್ಲ: ಅಂಕಿಗಳು ಮಾತ್ರ (O ಅಕ್ಷರ ಸೊನ್ನೆ ಅಲ್ಲ)') : '', tc: fs ? 'TC-181' : null })}
          <div class="stack" style="--g:6px"><span class="small muted" data-fssai-warn></span></div></div>`)}
        ${sec(L('Status and first login', 'ಸ್ಥಿತಿ ಮತ್ತು ಮೊದಲ ಲಾಗಿನ್'), `<div class="adm-form two">
          ${P.field({ name: 'st', type: 'select', label: L('Status', 'ಸ್ಥಿತಿ'), required: true, value: v.st, options: [['pending', L('Pending verification', 'ಪರಿಶೀಲನೆ ಬಾಕಿ')], ['active', L('Active', 'ಸಕ್ರಿಯ')], ['suspended', L('Suspended', 'ಅಮಾನತು')]] })}
          ${P.field({ name: 'reason', label: L('Suspension reason', 'ಅಮಾನತಿನ ಕಾರಣ'), value: v.reason, maxlength: 300, hint: L('Needed only when suspended.', 'ಅಮಾನತಾದಾಗ ಮಾತ್ರ ಬೇಕು.') })}
          ${P.field({ name: 'lphone', type: 'tel', inputmode: 'tel', label: L('Sign-in number', 'ಸೈನ್ ಇನ್ ಸಂಖ್ಯೆ'), required: true, prefix: '+91', value: v.lphone, msgs: { required: ['Enter the sign-in number', 'ಸೈನ್ ಇನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'] } })}
          ${P.field({ name: 'lname', label: L('Person name', 'ವ್ಯಕ್ತಿಯ ಹೆಸರು'), required: true, value: v.lname, maxlength: 60, msgs: { required: ['Enter the person’s name', 'ವ್ಯಕ್ತಿಯ ಹೆಸರು ನಮೂದಿಸಿ'] } })}
          ${P.field({ name: 'cphone', type: 'tel', inputmode: 'tel', label: L('Contact number for customers', 'ಗ್ರಾಹಕರಿಗೆ ಸಂಪರ್ಕ ಸಂಖ್ಯೆ'), prefix: '+91', value: v.cphone })}</div>`)}
        <div class="row wrap" style="--g:8px;justify-content:flex-end">${P.btn(L('Cancel', 'ರದ್ದುಮಾಡಿ'), { kind: 'ghost', href: back })}${s === 'saving' ? P.btn(L('Saving…', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…'), { disabled: true, icon: 'loader-circle', lg: true }) : P.btn(L('Save restaurant', 'ರೆಸ್ಟೋರೆಂಟ್ ಉಳಿಸಿ'), { type: 'submit', icon: 'check', lg: true })}</div></form>`;
      let lists = '';
      const R = (n) => `Restaurants > Add · ${n}`;
      if (inv) lists = refusals(L('Every entry refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ಎಲ್ಲ ನಮೂದುಗಳು ಮತ್ತು ಸಂದೇಶ'), [
        ['TC-176', L('Name left empty', 'ಹೆಸರು ಖಾಲಿ'), L('Refused: enter the restaurant name', 'ತಿರಸ್ಕೃತ: ರೆಸ್ಟೋರೆಂಟ್ ಹೆಸರು ನಮೂದಿಸಿ'), 'RST-015'],
        ['TC-177', L('Prep time 4 minutes', 'ತಯಾರಿ ಸಮಯ 4 ನಿಮಿಷ'), L('Refused: prep time must be 5 to 120 minutes', 'ತಿರಸ್ಕೃತ: ತಯಾರಿ ಸಮಯ 5–120 ನಿಮಿಷ'), 'RST-016'],
        ['TC-605', L('Too Slow Kitchen, prep time 121 minutes', 'Too Slow Kitchen, ತಯಾರಿ 121 ನಿಮಿಷ'), L('Refused: prep time out of range (5 to 120)', 'ತಿರಸ್ಕೃತ: ತಯಾರಿ ಸಮಯ ಮಿತಿ ಮೀರಿದೆ (5–120)'), 'RST-017'],
        ['TC-179', L('Latitude 12.9345 only, longitude empty', 'ಅಕ್ಷಾಂಶ 12.9345 ಮಾತ್ರ, ರೇಖಾಂಶ ಖಾಲಿ'), L('Refused: enter both latitude and longitude', 'ತಿರಸ್ಕೃತ: ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶ ಎರಡೂ ನಮೂದಿಸಿ'), 'RST-019'],
        ['TC-606', L('Far Away Dhaba at 45.1, 77.6118', 'Far Away Dhaba, 45.1, 77.6118'), L('Refused: invalid location, latitude must be within India (6 to 37)', 'ತಿರಸ್ಕೃತ: ತಪ್ಪು ಸ್ಥಳ, ಅಕ್ಷಾಂಶ ಭಾರತದೊಳಗೆ (6–37)'), 'RST-020'],
        ['TC-607', L('Hotel Type, type “hotel”', 'Hotel Type, ಬಗೆ “hotel”'), L('Refused: invalid type (restaurant, home kitchen or cloud kitchen)', 'ತಿರಸ್ಕೃತ: ತಪ್ಪು ಬಗೆ (ರೆಸ್ಟೋರೆಂಟ್, ಮನೆ ಅಡುಗೆಮನೆ ಅಥವಾ ಕ್ಲೌಡ್ ಕಿಚನ್)'), 'RST-021'],
        ['TC-608', L('No Address Mess, address empty', 'No Address Mess, ವಿಳಾಸ ಖಾಲಿ'), L('Refused: address required', 'ತಿರಸ್ಕೃತ: ವಿಳಾಸ ಕಡ್ಡಾಯ'), 'RST-022']]);
      if (fs) lists = refusals(L('Every FSSAI number refused, and the message shown (proposed checks, to confirm)', 'ತಿರಸ್ಕರಿಸಿದ FSSAI ಸಂಖ್ಯೆಗಳು ಮತ್ತು ಸಂದೇಶ (ಪ್ರಸ್ತಾವಿತ, ದೃಢೀಕರಿಸಬೇಕು)'), [
        ['TC-181', 'ABC', L('Refused: not a 14-digit FSSAI number', 'ತಿರಸ್ಕೃತ: 14 ಅಂಕಿಯ FSSAI ಸಂಖ್ಯೆ ಅಲ್ಲ'), 'RST-014'],
        ['TC-290', '1122501200042', L('Refused: FSSAI number must be 14 digits (13 typed)', 'ತಿರಸ್ಕೃತ: 14 ಅಂಕಿ ಇರಬೇಕು (13 ಟೈಪ್)'), 'RST-023'],
        ['TC-609', '112250120004211', L('Refused: FSSAI number must be 14 digits (15 typed)', 'ತಿರಸ್ಕೃತ: 14 ಅಂಕಿ ಇರಬೇಕು (15 ಟೈಪ್)'), 'RST-024'],
        ['TC-610', '11225O12000421', L('Refused: digits only (letter O typed instead of zero)', 'ತಿರಸ್ಕೃತ: ಅಂಕಿಗಳು ಮಾತ್ರ (ಸೊನ್ನೆ ಬದಲು O ಅಕ್ಷರ)'), 'RST-025'],
        ['TC-291', '31225012000421', L('Refused: first digit must be 1 (licence) or 2 (registration)', 'ತಿರಸ್ಕೃತ: ಮೊದಲ ಅಂಕಿ 1 (ಪರವಾನಗಿ) ಅಥವಾ 2 (ನೋಂದಣಿ)'), 'RST-026'],
        ['TC-292', '13625012000421', L('Refused: state code must be 00 to 35', 'ತಿರಸ್ಕೃತ: ರಾಜ್ಯ ಕೋಡ್ 00–35'), 'RST-027'],
        ['TC-293', '11227012000421', L('Refused: year cannot be after the current year (2026)', 'ತಿರಸ್ಕೃತ: ವರ್ಷ ಈ ವರ್ಷದ ನಂತರ ಇರಬಾರದು (2026)'), 'RST-028'],
        ['TC-294', '11219012000421', L("Refused: number already used by Nagvekar's Restaurant", 'ತಿರಸ್ಕೃತ: ಸಂಖ್ಯೆಯನ್ನು ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್ ಈಗಾಗಲೇ ಬಳಸುತ್ತಿದೆ'), 'RST-029']]);
      if (s === 'accepted') lists = accepts(L('Unusual entries that are accepted', 'ಸ್ವೀಕರಿಸುವ ಅಸಾಮಾನ್ಯ ನಮೂದುಗಳು'), [
        ['TC-614', L('Biryani Point, prep time 120 minutes (the maximum)', 'ಬಿರಿಯಾನಿ ಪಾಯಿಂಟ್, ತಯಾರಿ 120 ನಿಮಿಷ (ಗರಿಷ್ಠ)'), L('Accepted', 'ಸ್ವೀಕೃತ'), 'RST-013'],
        ['TC-182', L('Ganesh Tiffin Room, home kitchen, Kannada name ಗಣೇಶ ಟಿಫಿನ್ ರೂಮ್', 'ಗಣೇಶ ಟಿಫಿನ್ ರೂಮ್, ಮನೆ ಅಡುಗೆಮನೆ'), L('Saved; shown in both languages', 'ಉಳಿಸಲಾಗಿದೆ; ಎರಡೂ ಭಾಷೆಗಳಲ್ಲಿ'), 'RST-012'],
        ['TC-296', L('Central licence 10021000001234 (state code 00)', 'ಕೇಂದ್ರ ಪರವಾನಗಿ 10021000001234 (ರಾಜ್ಯ ಕೋಡ್ 00)'), L('Accepted', 'ಸ್ವೀಕೃತ'), 'RST-030'],
        ['TC-295', L('Kerala licence 11325012000421 (state code 13) for a Bengaluru restaurant', 'ಬೆಂಗಳೂರು ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಕೇರಳ ಪರವಾನಗಿ 11325012000421 (ಕೋಡ್ 13)'), toTC(L('Accepted with a warning: check the certificate', 'ಎಚ್ಚರಿಕೆಯೊಂದಿಗೆ ಸ್ವೀಕೃತ: ಪ್ರಮಾಣಪತ್ರ ಪರಿಶೀಲಿಸಿ')), 'RST-031', 'warn'],
        ['TC-615', L('Small Dosa Point, registration 21224012002207 (starts with 2)', 'ಸ್ಮಾಲ್ ದೋಸೆ ಪಾಯಿಂಟ್, ನೋಂದಣಿ 21224012002207 (2 ರಿಂದ)'), toTC(L('Accepted for a small business; question for review', 'ಸಣ್ಣ ವ್ಯಾಪಾರಕ್ಕೆ ಸ್ವೀಕೃತ; ಪರಿಶೀಲನೆಗೆ ಪ್ರಶ್ನೆ')), 'RST-032', 'warn'],
        ['TC-616', L('Samrat Sea Food saved as suspended: “Hygiene complaint under review”', 'ಸಾಮ್ರಾಟ್ ಸೀ ಫುಡ್ ಅಮಾನತಾಗಿ ಉಳಿಕೆ: “ಸ್ವಚ್ಛತೆ ದೂರು ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ”'), L('Accepted; accepted orders are finished, new orders blocked', 'ಸ್ವೀಕೃತ; ಒಪ್ಪಿದ ಆರ್ಡರ್ ಮುಗಿಯುತ್ತದೆ, ಹೊಸದು ನಿರ್ಬಂಧಿತ'), 'RST-033'],
        ['TC-617', L('Prameela Restaurant, prep time 25 → 45 minutes while orders are open', 'ಪ್ರಮೀಳಾ, ಆರ್ಡರ್ ತೆರೆದಿರುವಾಗ ತಯಾರಿ 25 → 45 ನಿಮಿಷ'), L('Accepted; orders already placed keep their expected time', 'ಸ್ವೀಕೃತ; ಈಗಾಗಲೇ ಆದ ಆರ್ಡರ್‌ಗಳ ನಿರೀಕ್ಷಿತ ಸಮಯ ಬದಲಾಗದು'), 'RST-034'],
        ['TC-618', L("Second Nagvekar's Restaurant branch, HSR Layout Sector 3", 'ನಾಗ್ವೇಕರ್ಸ್ ಎರಡನೇ ಶಾಖೆ, ಎಚ್‌ಎಸ್‌ಆರ್ ಸೆಕ್ಟರ್ 3'), L('Accepted; customers tell the branches apart by area', 'ಸ್ವೀಕೃತ; ಗ್ರಾಹಕರು ಪ್ರದೇಶದಿಂದ ಶಾಖೆ ಗುರುತಿಸುತ್ತಾರೆ'), 'RST-035'],
        ['TC-619', L('Yelahanka Kitchen at 13.1007, 77.5963, active', 'ಯಲಹಂಕ ಕಿಚನ್ 13.1007, 77.5963, ಸಕ್ರಿಯ'), L('Accepted but not listed for any customer; operator warned: outside every zone', 'ಸ್ವೀಕೃತ ಆದರೆ ಯಾವ ಗ್ರಾಹಕರಿಗೂ ಕಾಣದು; ಎಚ್ಚರಿಕೆ: ಎಲ್ಲ ವಲಯಗಳ ಹೊರಗೆ'), 'RST-036', 'warn']]);
      void R;
      return page(ctx, { ...base, sub: L('Restaurants, home kitchens and cloud kitchens', 'ರೆಸ್ಟೋರೆಂಟ್, ಮನೆ ಅಡುಗೆಮನೆ ಮತ್ತು ಕ್ಲೌಡ್ ಕಿಚನ್'), body: lists ? `<div class="adm-split"><div>${form}</div><div>${lists}</div></div>` : form });
    },
    mount(root) {
      const f = root.querySelector('form[data-rnew]'); if (!f) return;
      const g = (n) => f.querySelector(`[name=${n}]`);
      const warn = root.querySelector('[data-fssai-warn]');
      const sync = () => {
        const fe = fssaiErr(g('fssai').value, g('type').value, '');
        const zn = root.querySelector('[data-zone-note]');
        if (zn && g('lat').value !== '' && g('lng').value !== '') { const z = zoneAt(+g('lat').value, +g('lng').value); zn.innerHTML = `${ic('map', 'i-14')} ${z ? L(`Zone: ${z.name} (${z.id}). A restaurant outside every zone is saved but not listed.`, `ವಲಯ: ${zName(z.name)} (${z.id}). ಯಾವುದೇ ವಲಯದ ಹೊರಗಿನ ರೆಸ್ಟೋರೆಂಟ್ ಉಳಿಯುತ್ತದೆ ಆದರೆ ಪಟ್ಟಿಯಲ್ಲಿ ಕಾಣುವುದಿಲ್ಲ.`) : L('Outside every delivery zone: it is saved but not listed for customers.', 'ಯಾವುದೇ ಡೆಲಿವರಿ ವಲಯದ ಹೊರಗೆ: ಉಳಿಸಲಾಗುತ್ತದೆ ಆದರೆ ಗ್ರಾಹಕರಿಗೆ ಕಾಣುವುದಿಲ್ಲ.')}`; }
        g('fssai').setCustomValidity(fe);
        const v = g('fssai').value.trim();
        warn.textContent = !fe && v ? (v.slice(1, 3) !== '12' && v.slice(1, 3) !== '00' ? L('Licence from another state: accepted, check the certificate (to confirm)', 'ಬೇರೆ ರಾಜ್ಯದ ಪರವಾನಗಿ: ಸ್ವೀಕೃತ, ಪ್ರಮಾಣಪತ್ರ ಪರಿಶೀಲಿಸಿ (ದೃಢೀಕರಿಸಬೇಕು)') : v[0] === '2' && g('type').value !== 'home_kitchen' ? L('Registration instead of a licence: accepted for small businesses, question for review (to confirm)', 'ಪರವಾನಗಿ ಬದಲು ನೋಂದಣಿ: ಸಣ್ಣ ವ್ಯಾಪಾರಕ್ಕೆ ಸ್ವೀಕೃತ, ಪರಿಶೀಲನೆಗೆ ಪ್ರಶ್ನೆ (ದೃಢೀಕರಿಸಬೇಕು)') : L('Format looks right', 'ರೂಪ ಸರಿಯಾಗಿದೆ')) : '';
        g('reason').setCustomValidity(g('st').value === 'suspended' && !g('reason').value.trim() ? L('Enter a reason to suspend', 'ಅಮಾನತಿಗೆ ಕಾರಣ ನಮೂದಿಸಿ') : '');
        ['lphone', 'cphone'].forEach((n) => { const el = g(n), raw = el.value.trim(); if (!raw) { el.setCustomValidity(''); return; } const r = phoneErr(raw); let m = r.error ? phoneMsg(r.error) : ''; if (!m && n === 'lphone') { const used = D.kitchens.find((k) => k.signins.some((x) => x.phone === r.phone)); if (used) m = L(`Already a login for ${P.nm(used.name)}`, `ಈಗಾಗಲೇ ${P.nm(used.name)} ಲಾಗಿನ್`); } el.setCustomValidity(m); });
      };
      f.addEventListener('input', sync, true); f.addEventListener('change', sync, true); sync();
      P.validate(f, (d) => P.setQ({ state: 'saved', en: d.en.trim(), kn: (d.kn || '').trim(), ty: d.type, st: d.st, lat: d.lat, lng: d.lng }));
    },
  });

  /* ======================================================================
     Riders (F-O02)
     ====================================================================== */
  const regNorm = (s) => String(s || '').replace(/[\s-]/g, '').toUpperCase();
  SCR({
    id: 'admin/riders', order: 50, flow: 'F-O02', features: ['F-O02'], title: ['Riders', 'ರೈಡರ್‌ಗಳು'], tab: 'riders', next: ['admin/rider-edit'],
    states: [
      { id: 'normal', label: 'All riders', kind: 'data', tcs: ['TC-624'] },
      { id: 'deactivated', label: 'Rider deactivated', kind: 'success', tcs: ['TC-629'] },
      { id: 'empty', label: 'No riders yet', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const add = P.btn(L('Add rider', 'ರೈಡರ್ ಸೇರಿಸಿ'), { href: ctx.href('admin/rider-edit'), icon: 'user-plus' });
      const base = { title: L('Riders', 'ರೈಡರ್‌ಗಳು'), sub: L('Add, edit, activate and deactivate', 'ಸೇರಿಸಿ, ಬದಲಿಸಿ, ಸಕ್ರಿಯ ಮತ್ತು ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿ'), tab: 'riders', actions: isM(ctx) ? `<a class="icon-btn" href="${ctx.href('admin/rider-edit')}" aria-label="${L('Add rider', 'ರೈಡರ್ ಸೇರಿಸಿ')}">${ic('user-plus')}</a>` : add };
      if (s === 'loading') return page(ctx, { ...base, body: loadingBody('table', 8) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['riders', 'ರೈಡರ್‌ಗಳನ್ನು']) });
      if (s === 'empty') return page(ctx, { ...base, body: P.ui.empty({ icon: 'bike', title: L('No riders yet', 'ಇನ್ನೂ ರೈಡರ್ ಇಲ್ಲ'), body: L('Add riders with their phone number and vehicle. They sign in to the Rider app with that number.', 'ಫೋನ್ ಸಂಖ್ಯೆ ಮತ್ತು ವಾಹನದೊಂದಿಗೆ ರೈಡರ್ ಸೇರಿಸಿ. ಅವರು ಅದೇ ಸಂಖ್ಯೆಯಿಂದ ರೈಡರ್ ಆ್ಯಪ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡುತ್ತಾರೆ.'), action: add }) });
      const deact = s === 'deactivated';
      const list = D.riders.map((r) => (deact && r.id === 'RDR-001' ? { ...r, active: 'no', _just: true } : r));
      const now = (r) => (r.active !== 'yes' ? P.tag(L('Offline', 'ಆಫ್‌ಲೈನ್'), '', 'moon') : OFFLINE.includes(r.id) ? P.tag(L('Offline', 'ಆಫ್‌ಲೈನ್'), '', 'moon') : busy[r.id] ? P.tag(L(`${busy[r.id]} on hand`, `${busy[r.id]} ಕೈಯಲ್ಲಿ`), 'info', 'package') : P.tag(L('Free', 'ಖಾಲಿ'), 'ok', 'circle-check'));
      const can = (r) => (r.active === 'yes' ? `<span class="small adm-good">${ic('circle-check')}<span>${L('Can sign in and be assigned', 'ಸೈನ್ ಇನ್ ಮತ್ತು ನಿಯೋಜನೆ ಸಾಧ್ಯ')}</span></span>` : `<span class="small adm-bad">${ic('ban')}<span>${L('Cannot sign in or be assigned', 'ಸೈನ್ ಇನ್ ಅಥವಾ ನಿಯೋಜನೆ ಸಾಧ್ಯವಿಲ್ಲ')}</span></span>`);
      const rows = list.map((r) => ({
        href: ctx.href('admin/rider-edit', { id: r.id }), tc: s === 'normal' ? 'TC-624' : r._just ? 'TC-629' : null,
        cells: [`<div class="row" style="--g:10px"><span class="avatar">${esc(ini(r.name))}</span><div><b>${esc(r.name)}</b><div class="small muted">${esc(r.id)}</div></div></div>`, `<span class="num">${esc(r.phone)}</span>`, esc(vehLabel(r.vehicle)), `<span class="num">${esc(r.reg || '-')}</span>`, r.active === 'yes' ? P.tag(L('Active', 'ಸಕ್ರಿಯ'), 'ok') : P.tag(L('Inactive', 'ನಿಷ್ಕ್ರಿಯ'), 'bad'), now(r), can(r)],
        m: `<div class="grow stack" style="--g:4px"><div class="row between" style="--g:8px"><b>${esc(r.name)}</b>${r.active === 'yes' ? P.tag(L('Active', 'ಸಕ್ರಿಯ'), 'ok') : P.tag(L('Inactive', 'ನಿಷ್ಕ್ರಿಯ'), 'bad')}</div><div class="small muted">${esc(r.id)} · ${esc(vehLabel(r.vehicle))} · ${esc(r.reg || L('no registration', 'ನೋಂದಣಿ ಇಲ್ಲ'))}</div><div class="row wrap" style="--g:8px">${now(r)}${can(r)}</div></div>`,
      }));
      const cols = [{ h: L('Rider', 'ರೈಡರ್') }, { h: L('Phone', 'ಫೋನ್'), cls: 'adm-wonly' }, { h: L('Vehicle', 'ವಾಹನ') }, { h: L('Registration', 'ನೋಂದಣಿ'), cls: 'adm-wonly' }, { h: L('Account', 'ಖಾತೆ') }, { h: L('Now', 'ಈಗ') }, { h: L('Jobs', 'ಕೆಲಸ') }];
      const top = deact ? P.banner('ok', `<b>${L('Ravi Naik (RDR-001) deactivated', 'ರವಿ ನಾಯ್ಕ್ (RDR-001) ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ')}</b><br>${L('He was online with no order, so he went offline at once and gets no new jobs. His Rider app session has ended.', 'ಅವರು ಆರ್ಡರ್ ಇಲ್ಲದೆ ಆನ್‌ಲೈನ್ ಇದ್ದರು, ಆದ್ದರಿಂದ ತಕ್ಷಣ ಆಫ್‌ಲೈನ್ ಆದರು ಮತ್ತು ಹೊಸ ಕೆಲಸ ಬರುವುದಿಲ್ಲ. ರೈಡರ್ ಆ್ಯಪ್ ಸೆಷನ್ ಮುಗಿದಿದೆ.')}`, { tc: 'TC-629' }) : '';
      return page(ctx, { ...base, body: `${top}${tbl(ctx, cols, rows)}` });
    },
  });

  SCR({
    id: 'admin/rider-edit', order: 51, flow: 'F-O02', features: ['F-O02', 'F-O03'], title: ['Add or edit rider', 'ರೈಡರ್ ಸೇರಿಸಿ ಅಥವಾ ಬದಲಿಸಿ'], tab: 'riders', next: ['admin/riders'],
    states: [
      { id: 'normal', label: 'Add rider (blank)', kind: 'normal', tcs: [] },
      { id: 'filled', label: 'Add rider (filled in)', kind: 'data', tcs: [] },
      { id: 'invalid', label: 'Form errors', kind: 'validation', tcs: ['TC-184', 'TC-185', 'TC-186', 'TC-187', 'TC-188', 'TC-625'] },
      { id: 'formats', label: 'Registrations accepted', kind: 'edge', tcs: ['TC-189', 'TC-628', 'TC-630', 'TC-627', 'TC-190'] },
      { id: 'saved', label: 'Rider saved', kind: 'success', tcs: ['TC-183'] },
      { id: 'edit', label: 'Edit rider', kind: 'data', tcs: [] },
      { id: 'busy', label: 'Deactivate with an order on hand', kind: 'edge', tcs: ['TC-626'] },
      { id: 'deactivated', label: 'Rider deactivated', kind: 'success', tcs: [] },
      { id: 'reactivated', label: 'Reactivated', kind: 'edge', tcs: ['TC-631'] },
      { id: 'saving', label: 'Saving', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not save', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const editId = ctx.q.id || (['edit', 'busy', 'reactivated', 'deactivated'].includes(s) ? 'RDR-002' : '');
      const r0 = editId ? rid(editId) : null;
      const back = ctx.href('admin/riders');
      const base = { title: r0 ? r0.name : L('Add rider', 'ರೈಡರ್ ಸೇರಿಸಿ'), sub: r0 ? `${r0.id} · ${r0.phone}` : L('Riders sign in with this phone number', 'ರೈಡರ್‌ಗಳು ಈ ಫೋನ್ ಸಂಖ್ಯೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡುತ್ತಾರೆ'), back, tab: 'riders' };
      if (s === 'saved') {
        const d = P.store.adminRider || { name: 'Manjunath Harikantra', phone: '9000000204', vehicle: 'two_wheeler', reg: 'KA01EF2468' };
        return page(ctx, { ...base, title: L('Rider saved', 'ರೈಡರ್ ಉಳಿಸಲಾಗಿದೆ'), body: `<div class="card pad">${P.ui.success({ title: L(`${d.name} added`, `${d.name} ಸೇರಿಸಲಾಗಿದೆ`), body: L(`${vehLabel(d.vehicle)}${d.reg ? ' ' + d.reg : ''} · ${d.phone}. Active: can sign in to the Rider app now and be assigned orders.`, `${vehLabel(d.vehicle)}${d.reg ? ' ' + d.reg : ''} · ${d.phone}. ಸಕ್ರಿಯ: ಈಗ ರೈಡರ್ ಆ್ಯಪ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ ಆರ್ಡರ್ ಪಡೆಯಬಹುದು.`), tc: 'TC-183', action: `<div class="row wrap" style="--g:8px;justify-content:center">${P.btn(L('All riders', 'ಎಲ್ಲ ರೈಡರ್‌ಗಳು'), { href: back, icon: 'bike' })}${P.btn(L('Add another', 'ಇನ್ನೊಬ್ಬರನ್ನು ಸೇರಿಸಿ'), { kind: 'secondary', icon: 'user-plus', attrs: 'data-to-state="normal"' })}</div>` })}</div>` });
      }
      if (s === 'error') return page(ctx, { ...base, body: P.ui.error({ title: L('Rider not saved', 'ರೈಡರ್ ಉಳಿಸಲಾಗಲಿಲ್ಲ'), body: L('No connection to the server. Your entries are kept; try again.', 'ಸರ್ವರ್ ಸಂಪರ್ಕವಿಲ್ಲ. ನಿಮ್ಮ ನಮೂದುಗಳು ಉಳಿದಿವೆ; ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'), action: P.btn(L('Try again', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ'), { icon: 'rotate-cw', attrs: 'data-to-state="filled"' }) }) });
      const inv = s === 'invalid';
      const v = r0 ? { name: r0.name, phone: r0.phone, vehicle: r0.vehicle, reg: r0.reg, active: s === 'busy' || s === 'deactivated' ? false : s === 'reactivated' ? true : r0.active === 'yes' }
        : inv ? { name: '', phone: '90000002', vehicle: '', reg: 'KA01AB1234567890123XY', active: true }
          : s === 'filled' || s === 'saving' ? { name: 'Ganesh Rider', phone: '9000000222', vehicle: 'two_wheeler', reg: 'KA 01 AB 5555', active: true }
            : s === 'formats' ? { name: 'Kiran Rider', phone: '9000000224', vehicle: 'two_wheeler', reg: 'ka01ab9012', active: true }
              : { name: '', phone: '', vehicle: '', reg: '', active: true };
      let top = '';
      const rn = r0 ? r0.name : 'Suresh Gouda', onHand = r0 ? D.orders.filter((o) => o.rider === r0.id && ACTIVE.includes(o.status)) : [];
      if (s === 'busy') {
        const bo = ctx.q.id && onHand.length ? onHand[0] : null, bn = bo ? bo.no : 1018, nm = ctx.q.id ? rn : 'Suresh Gouda';
        const msg = bo && bo.status === 'picked_up' ? L(`${nm} is delivering order #${bn} (picked up). Deactivate after it is delivered (to confirm).`, `${nm} #${bn} ಆರ್ಡರ್ ತಲುಪಿಸುತ್ತಿದ್ದಾರೆ (ಪಿಕ್ ಅಪ್ ಆಗಿದೆ). ತಲುಪಿದ ನಂತರ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿ (ದೃಢೀಕರಿಸಬೇಕು).`) : L(`${nm} is carrying order #${bn}. Reassign it first; then ${nm} can be deactivated (to confirm).`, `${nm} #${bn} ಆರ್ಡರ್ ಹೊತ್ತಿದ್ದಾರೆ. ಮೊದಲು ಮರುನಿಯೋಜಿಸಿ; ನಂತರ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಬಹುದು (ದೃಢೀಕರಿಸಬೇಕು).`);
        top = P.banner('err', `<b>${L('Cannot deactivate yet', 'ಇನ್ನೂ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗದು')}</b><br>${esc(msg)}<div class="mt-2">${P.btn(bo && bo.status === 'picked_up' ? L(`Open #${bn}`, `#${bn} ತೆರೆಯಿರಿ`) : L(`Reassign #${bn}`, `#${bn} ಮರುನಿಯೋಜಿಸಿ`), { kind: 'secondary', icon: 'repeat', href: ctx.href('admin/order', { no: bn }) })}</div>`, { tc: 'TC-626', icon: 'package' });
      }
      if (s === 'deactivated') top = P.banner('ok', `<b>${esc(L(`${rn} deactivated`, `${rn} ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ`))}</b><br>${L('The session ended at once. No sign-in or new jobs until reactivated.', 'ಸೆಷನ್ ತಕ್ಷಣ ಮುಗಿದಿದೆ. ಮರು ಸಕ್ರಿಯಗೊಳಿಸುವವರೆಗೆ ಸೈನ್ ಇನ್ ಅಥವಾ ಹೊಸ ಕೆಲಸ ಇಲ್ಲ.')}`, { icon: 'ban' });
      if (s === 'reactivated') top = P.banner('ok', `<b>${esc(L(`${rn} is active again`, `${rn} ಮತ್ತೆ ಸಕ್ರಿಯ`))}</b><br>${L('A new sign-in code is needed; the old session stays ended.', 'ಹೊಸ ಸೈನ್ ಇನ್ ಕೋಡ್ ಬೇಕು; ಹಳೆಯ ಸೆಷನ್ ಮುಗಿದೇ ಇರುತ್ತದೆ.')}`, { tc: 'TC-631' });
      const regHint = L('Saved in capitals without spaces. Not needed for bicycles.', 'ಖಾಲಿ ಜಾಗವಿಲ್ಲದೆ ದೊಡ್ಡಕ್ಷರದಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ. ಸೈಕಲ್‌ಗೆ ಬೇಕಿಲ್ಲ.');
      const form = `<form data-validate="manual" data-rider-form data-self="${r0 ? r0.id : ''}" class="stack" style="--g:16px">${P.errSummary()}
        ${sec(L('Rider', 'ರೈಡರ್'), `<div class="adm-form two">
          ${P.field({ name: 'name', label: L('Full name', 'ಪೂರ್ಣ ಹೆಸರು'), required: true, value: v.name, maxlength: 60, error: inv ? L('Enter the rider’s name', 'ರೈಡರ್ ಹೆಸರು ನಮೂದಿಸಿ') : '', tc: inv ? 'TC-186' : null, msgs: { required: ['Enter the rider’s name', 'ರೈಡರ್ ಹೆಸರು ನಮೂದಿಸಿ'] } })}
          ${P.field({ name: 'phone', type: 'tel', inputmode: 'tel', label: L('Mobile number', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ'), required: true, prefix: '+91', value: v.phone, hint: L('The rider signs in with this number.', 'ರೈಡರ್ ಈ ಸಂಖ್ಯೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡುತ್ತಾರೆ.'), error: inv ? phoneMsg('invalid') : '', tc: inv ? 'TC-187' : null, msgs: { required: ['Enter the mobile number', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ'] } })}
          ${P.field({ name: 'vehicle', type: 'select', label: L('Vehicle type', 'ವಾಹನದ ಬಗೆ'), required: true, placeholder: L('Choose', 'ಆಯ್ಕೆಮಾಡಿ'), value: v.vehicle, options: [['two_wheeler', vehLabel('two_wheeler')], ['bicycle', vehLabel('bicycle')], ['other', vehLabel('other')]], error: inv ? L('Choose a vehicle type', 'ವಾಹನದ ಬಗೆ ಆಯ್ಕೆಮಾಡಿ') : '', tc: inv ? 'TC-625' : null, msgs: { required: ['Choose a vehicle type', 'ವಾಹನದ ಬಗೆ ಆಯ್ಕೆಮಾಡಿ'] } })}
          ${P.field({ name: 'reg', label: L('Registration number', 'ನೋಂದಣಿ ಸಂಖ್ಯೆ'), value: v.reg, hint: regHint, error: inv ? L('At most 20 characters (21 typed)', 'ಗರಿಷ್ಠ 20 ಅಕ್ಷರಗಳು (21 ಟೈಪ್)') : '', tc: inv ? 'TC-185' : null, attrs: 'autocapitalize="characters"' })}
          <div class="full small" data-reg-preview aria-live="polite"></div></div>`)}
        ${sec(L('Account', 'ಖಾತೆ'), `<div class="row between" style="--g:12px"><div><b>${L('Active', 'ಸಕ್ರಿಯ')}</b><div class="small muted">${L('Inactive riders cannot sign in or get jobs. Deactivating ends their session at once.', 'ನಿಷ್ಕ್ರಿಯ ರೈಡರ್ ಸೈನ್ ಇನ್ ಆಗಲು ಅಥವಾ ಕೆಲಸ ಪಡೆಯಲು ಸಾಧ್ಯವಿಲ್ಲ. ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿದರೆ ಸೆಷನ್ ತಕ್ಷಣ ಮುಗಿಯುತ್ತದೆ.')}</div></div><button type="button" class="switch" role="switch" aria-checked="${v.active}" aria-label="${L('Active', 'ಸಕ್ರಿಯ')}" data-switch></button></div>`)}
        <div class="row wrap" style="--g:8px;justify-content:flex-end">${P.btn(L('Cancel', 'ರದ್ದುಮಾಡಿ'), { kind: 'ghost', href: back })}${s === 'saving' ? P.btn(L('Saving…', 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…'), { disabled: true, icon: 'loader-circle', lg: true }) : P.btn(r0 ? L('Save changes', 'ಬದಲಾವಣೆ ಉಳಿಸಿ') : L('Save rider', 'ರೈಡರ್ ಉಳಿಸಿ'), { type: 'submit', icon: 'check', lg: true })}</div></form>`;
      let lists = '';
      if (inv) lists = refusals(L('Every entry refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ಎಲ್ಲ ನಮೂದುಗಳು ಮತ್ತು ಸಂದೇಶ'), [
        ['TC-186', L('Name left empty', 'ಹೆಸರು ಖಾಲಿ'), L('Refused: enter the rider’s name', 'ತಿರಸ್ಕೃತ: ರೈಡರ್ ಹೆಸರು ನಮೂದಿಸಿ'), 'RDR-014'],
        ['TC-187', L('Phone 90000002 (8 digits)', 'ಫೋನ್ 90000002 (8 ಅಂಕಿ)'), L('Refused: enter a valid 10-digit mobile number', 'ತಿರಸ್ಕೃತ: ಸರಿಯಾದ 10 ಅಂಕಿಯ ಸಂಖ್ಯೆ'), 'RDR-015'],
        ['TC-188', L("Phone 9000000201 (Ravi Naik's)", 'ಫೋನ್ 9000000201 (ರವಿ ನಾಯ್ಕ್ ಅವರದು)'), L('Refused: number already used by Ravi Naik (RDR-001)', 'ತಿರಸ್ಕೃತ: ಸಂಖ್ಯೆ ರವಿ ನಾಯ್ಕ್ (RDR-001) ಬಳಸುತ್ತಿದ್ದಾರೆ'), 'RDR-016'],
        ['TC-184', L('Vehicle “car”', 'ವಾಹನ “ಕಾರು”'), L('Refused: vehicle must be two-wheeler, bicycle or other', 'ತಿರಸ್ಕೃತ: ವಾಹನ ದ್ವಿಚಕ್ರ, ಸೈಕಲ್ ಅಥವಾ ಇತರ ಆಗಿರಬೇಕು'), 'RDR-012'],
        ['TC-625', L('No Vehicle, vehicle left empty', 'No Vehicle, ವಾಹನ ಖಾಲಿ'), L('Refused: vehicle type required', 'ತಿರಸ್ಕೃತ: ವಾಹನದ ಬಗೆ ಕಡ್ಡಾಯ'), 'RDR-017'],
        ['TC-185', 'KA01AB1234567890123XY', L('Refused: registration at most 20 characters (21 typed)', 'ತಿರಸ್ಕೃತ: ನೋಂದಣಿ ಗರಿಷ್ಠ 20 ಅಕ್ಷರ (21 ಟೈಪ್)'), 'RDR-013']]);
      if (s === 'formats') lists = accepts(L('How registrations are saved', 'ನೋಂದಣಿ ಹೇಗೆ ಉಳಿಸಲಾಗುತ್ತದೆ'), [
        ['TC-189', 'ka01ab9012', L('Saved as KA01AB9012', 'KA01AB9012 ಎಂದು ಉಳಿಕೆ'), 'RDR-010'],
        ['TC-628', 'KA 01 AB 5555', toTC(L('Saved as KA01AB5555', 'KA01AB5555 ಎಂದು ಉಳಿಕೆ')), 'RDR-020'],
        ['TC-630', L('22BH1234AA (Bharat series)', '22BH1234AA (ಭಾರತ್ ಸರಣಿ)'), toTC(L('Accepted: Bharat series has no state code', 'ಸ್ವೀಕೃತ: ಭಾರತ್ ಸರಣಿಗೆ ರಾಜ್ಯ ಕೋಡ್ ಇಲ್ಲ')), 'RDR-023'],
        ['TC-627', L('KA01AB1234, same bike as Ravi Naik', 'KA01AB1234, ರವಿ ನಾಯ್ಕ್ ಅವರದೇ ಬೈಕ್'), toTC(L('Accepted; operator warned that two riders share one vehicle', 'ಸ್ವೀಕೃತ; ಇಬ್ಬರು ಒಂದೇ ವಾಹನ ಹಂಚಿಕೊಂಡಿದ್ದಾರೆ ಎಂದು ಎಚ್ಚರಿಕೆ')), 'RDR-019', 'warn'],
        ['TC-190', L('Bicycle, no registration', 'ಸೈಕಲ್, ನೋಂದಣಿ ಇಲ್ಲ'), L('Accepted: can be assigned; no registration needed', 'ಸ್ವೀಕೃತ: ನಿಯೋಜಿಸಬಹುದು; ನೋಂದಣಿ ಬೇಕಿಲ್ಲ'), 'RDR-011']]);
      return page(ctx, { ...base, body: `${top}${lists ? `<div class="adm-split"><div>${form}</div><div>${lists}</div></div>` : form}` });
    },
    mount(root, ctx) {
      const f = root.querySelector('[data-rider-form]'); if (!f) return;
      const g = (n) => f.querySelector(`[name=${n}]`), prev = f.querySelector('[data-reg-preview]');
      const sw = f.querySelector('[data-switch]');
      sw.addEventListener('click', () => sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true')));
      const sync = () => {
        const r = g('phone').value.trim() ? phoneErr(g('phone').value) : { error: 'required' };
        let m = r.error && r.error !== 'required' ? phoneMsg(r.error) : '';
        const dup = !m && r.phone && D.riders.find((x) => x.phone === r.phone && x.id !== f.dataset.self);
        if (dup) m = L(`Number already used by ${dup.name} (${dup.id})`, `ಸಂಖ್ಯೆಯನ್ನು ${dup.name} (${dup.id}) ಬಳಸುತ್ತಿದ್ದಾರೆ`);
        g('phone').setCustomValidity(m);
        const reg = regNorm(g('reg').value), veh = g('vehicle').value;
        let rm = '';
        if (!reg && veh && veh !== 'bicycle') rm = L('Enter the registration number (not needed for bicycles)', 'ನೋಂದಣಿ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ (ಸೈಕಲ್‌ಗೆ ಬೇಕಿಲ್ಲ)');
        else if (reg.length > 20) rm = L(`At most 20 characters (${reg.length} typed)`, `ಗರಿಷ್ಠ 20 ಅಕ್ಷರಗಳು (${reg.length} ಟೈಪ್)`);
        else if (reg && !/^[A-Z0-9]+$/.test(reg)) rm = L('Letters and digits only', 'ಅಕ್ಷರ ಮತ್ತು ಅಂಕಿ ಮಾತ್ರ');
        g('reg').setCustomValidity(rm);
        const shared = reg && D.riders.find((x) => x.reg === reg && x.id !== f.dataset.self);
        prev.innerHTML = reg && !rm ? `<span class="adm-good">${ic('circle-check')}<span>${L(`Will be saved as ${reg}`, `${reg} ಎಂದು ಉಳಿಸಲಾಗುತ್ತದೆ`)}</span></span>${shared ? `<span class="adm-warn mt-1">${ic('triangle-alert')}<span>${L(`Same vehicle as ${shared.name}: allowed, check with the riders (to confirm)`, `${shared.name} ಅವರದೇ ವಾಹನ: ಅನುಮತಿ ಇದೆ, ರೈಡರ್‌ಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಿ (ದೃಢೀಕರಿಸಬೇಕು)`)}</span></span>` : ''}` : '';
      };
      f.addEventListener('input', sync, true); f.addEventListener('change', sync, true); sync();
      P.validate(f, (d) => {
        if (f.dataset.self) { const on = sw.getAttribute('aria-checked') === 'true', was = rid(f.dataset.self).active === 'yes'; if (on !== was || ctx.state === 'busy') { const busy = D.orders.some((o) => o.rider === f.dataset.self && ACTIVE.includes(o.status)); P.setQ({ state: on ? 'reactivated' : busy ? 'busy' : 'deactivated' }); return; } f.insertAdjacentHTML('beforeend', P.ui.toast(L('Changes saved', 'ಬದಲಾವಣೆ ಉಳಿಸಲಾಗಿದೆ'))); return; }
        P.store.adminRider = { name: d.name.trim(), phone: phoneErr(d.phone).phone || d.phone, vehicle: d.vehicle, reg: regNorm(d.reg) };
        P.setQ({ state: 'saved' });
      });
    },
  });

  /* ======================================================================
     Delivery zones and fees (F-O04)
     ====================================================================== */
  function zoneMap(zs, hl) {
    return `<div class="mapbox adm-mapw" style="min-height:260px"><div class="road" style="left:0;right:0;top:46%;height:12px"></div><div class="road" style="top:0;bottom:0;left:38%;width:10px"></div><div class="road" style="top:0;bottom:0;left:72%;width:7px;transform:skewX(-12deg)"></div>${zs.map((z) => `<div class="adm-zone" style="left:${z.x}%;top:${z.y}%;width:${Math.min(z.km, 8) * 30}px;height:${Math.min(z.km, 8) * 30}px;${z.id === hl ? 'border-style:solid;border-width:3px' : ''}"><span>${esc(zName(z.name))}</span></div>`).join('')}<span class="maplabel">${L('Zones (prototype map)', 'ವಲಯಗಳು (ಮಾದರಿ ನಕ್ಷೆ)')}</span></div>`;
  }
  SCR({
    id: 'admin/zones', order: 60, flow: 'F-O04', features: ['F-O04'], title: ['Delivery zones and fees', 'ಡೆಲಿವರಿ ವಲಯ ಮತ್ತು ಶುಲ್ಕ'], tab: 'zones',
    states: [
      { id: 'normal', label: 'Zones', kind: 'data', tcs: ['TC-635'] },
      { id: 'saved', label: 'Zone created', kind: 'success', tcs: ['TC-198', 'TC-635'] },
      { id: 'invalid', label: 'Form errors', kind: 'validation', tcs: ['TC-199', 'TC-200', 'TC-201', 'TC-637', 'TC-638', 'TC-639', 'TC-640'] },
      { id: 'check', label: 'Check an address', kind: 'edge', tcs: ['TC-202', 'TC-204', 'TC-636', 'TC-641', 'TC-642', 'TC-643', 'TC-644'] },
      { id: 'edges', label: 'Free, large and removed zones', kind: 'edge', tcs: ['TC-203', 'TC-645', 'TC-646', 'TC-647'] },
      { id: 'empty', label: 'No zones yet', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('Delivery zones and fees', 'ಡೆಲಿವರಿ ವಲಯ ಮತ್ತು ಶುಲ್ಕ'), sub: L('Customers inside a zone can order; they pay its fee', 'ವಲಯದೊಳಗಿನ ಗ್ರಾಹಕರು ಆರ್ಡರ್ ಮಾಡಬಹುದು; ಅದರ ಶುಲ್ಕ ಪಾವತಿಸುತ್ತಾರೆ'), tab: 'zones' };
      if (s === 'loading') return page(ctx, { ...base, body: loadingBody('table', 4) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['zones', 'ವಲಯಗಳನ್ನು']) });
      const inv = s === 'invalid';
      const nz = s === 'saved' && ctx.q.zn ? (() => { const kor = ctx.q.zn.trim().toLowerCase() === 'koramangala'; return { id: kor ? 'ZON-001' : 'ZON-005', name: ctx.q.zn.trim(), lat: +ctx.q.zlat, lng: +ctx.q.zlng, km: +ctx.q.zkm, fee: +ctx.q.zfee, x: kor ? 38 : 84, y: kor ? 55 : 46, sample: kor ? 'ADR-001' : '' }; })() : null;
      const zs = nz ? ZONES.slice(1).concat([nz]) : s === 'saved' || s === 'check' || s === 'edges' ? ZONES : s === 'empty' ? [] : ZONES.slice(1);
      const v = inv ? { name: '', lat: '45.1', lng: '77.6245', km: '0', fee: '-10' } : s === 'saved' ? { name: '', lat: '', lng: '', km: '', fee: '30' } : { name: 'Koramangala', lat: '12.9352', lng: '77.6245', km: '4', fee: '30' };
      const form = `<form data-validate="manual" data-zone-form class="stack" style="--g:12px">${P.errSummary()}
        ${P.field({ name: 'zname', label: L('Zone name', 'ವಲಯದ ಹೆಸರು'), required: true, value: v.name, maxlength: 40, error: inv ? L('Enter the zone name', 'ವಲಯದ ಹೆಸರು ನಮೂದಿಸಿ') : '', tc: inv ? 'TC-640' : null, msgs: { required: ['Enter the zone name', 'ವಲಯದ ಹೆಸರು ನಮೂದಿಸಿ'] } })}
        <div class="row top" style="--g:10px">${P.field({ name: 'zlat', type: 'number', step: 'any', inputmode: 'decimal', label: L('Centre latitude', 'ಕೇಂದ್ರ ಅಕ್ಷಾಂಶ'), required: true, min: 6, max: 37, value: v.lat, error: inv ? L('Invalid location: latitude must be within India (6 to 37)', 'ತಪ್ಪು ಸ್ಥಳ: ಅಕ್ಷಾಂಶ ಭಾರತದೊಳಗೆ (6–37)') : '', tc: inv ? ['TC-201', 'TC-639'] : null, msgs: { required: ['Enter the centre latitude', 'ಕೇಂದ್ರ ಅಕ್ಷಾಂಶ ನಮೂದಿಸಿ'], min: ['Invalid location: latitude must be within India (6 to 37)', 'ತಪ್ಪು ಸ್ಥಳ: ಅಕ್ಷಾಂಶ ಭಾರತದೊಳಗೆ (6–37)'], max: ['Invalid location: latitude must be within India (6 to 37)', 'ತಪ್ಪು ಸ್ಥಳ: ಅಕ್ಷಾಂಶ ಭಾರತದೊಳಗೆ (6–37)'] } })}
        ${P.field({ name: 'zlng', type: 'number', step: 'any', inputmode: 'decimal', label: L('Centre longitude', 'ಕೇಂದ್ರ ರೇಖಾಂಶ'), required: true, min: 68, max: 98, value: v.lng, msgs: { required: ['Enter the centre longitude', 'ಕೇಂದ್ರ ರೇಖಾಂಶ ನಮೂದಿಸಿ'], min: ['Invalid location: longitude must be within India (68 to 98)', 'ತಪ್ಪು ಸ್ಥಳ: ರೇಖಾಂಶ ಭಾರತದೊಳಗೆ (68–98)'], max: ['Invalid location: longitude must be within India (68 to 98)', 'ತಪ್ಪು ಸ್ಥಳ: ರೇಖಾಂಶ ಭಾರತದೊಳಗೆ (68–98)'] } })}</div>
        <div class="row top" style="--g:10px">${P.field({ name: 'zkm', type: 'number', step: 'any', inputmode: 'decimal', label: L('Radius (km)', 'ತ್ರಿಜ್ಯ (km)'), required: true, min: 0.1, value: v.km, error: inv ? L('Radius must be above 0 km', 'ತ್ರಿಜ್ಯ 0 km ಗಿಂತ ಹೆಚ್ಚು ಇರಬೇಕು') : '', tc: inv ? ['TC-199', 'TC-637'] : null, msgs: { required: ['Enter the radius in km', 'ತ್ರಿಜ್ಯ km ನಲ್ಲಿ ನಮೂದಿಸಿ'], min: ['Radius must be above 0 km', 'ತ್ರಿಜ್ಯ 0 km ಗಿಂತ ಹೆಚ್ಚು ಇರಬೇಕು'] } })}
        ${P.field({ name: 'zfee', type: 'number', step: 1, inputmode: 'numeric', label: L('Delivery fee (₹)', 'ಡೆಲಿವರಿ ಶುಲ್ಕ (₹)'), required: true, min: 0, value: v.fee, error: inv ? L('Fee cannot be negative', 'ಶುಲ್ಕ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು') : '', tc: inv ? ['TC-200', 'TC-638'] : null, msgs: { required: ['Enter the fee (0 for free delivery)', 'ಶುಲ್ಕ ನಮೂದಿಸಿ (ಉಚಿತಕ್ಕೆ 0)'], min: ['Fee cannot be negative', 'ಶುಲ್ಕ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು'], step: ['Whole rupees only', 'ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ'], type: ['Whole rupees only', 'ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ'] } })}</div>
        <div class="small" data-zone-warn aria-live="polite"></div>
        ${P.btn(L('Save zone', 'ವಲಯ ಉಳಿಸಿ'), { type: 'submit', icon: 'check', block: true })}</form>`;
      const rows = zs.map((z) => { const a = z.sample ? P.address(z.sample) : null, noS = `<span class="small muted">${L('New zone: no sample address yet', 'ಹೊಸ ವಲಯ: ಇನ್ನೂ ಮಾದರಿ ವಿಳಾಸ ಇಲ್ಲ')}</span>`; return {
        tc: s === 'normal' || s === 'saved' ? 'TC-635' : null,
        cells: [`<b>${esc(zName(z.name))}</b><div class="small muted">${z.id}</div>`, `<span class="num small">${z.lat}, ${z.lng}</span>`, `<span class="num">${z.km} km</span>`, `<b class="num">${P.money(z.fee)}</b>`, (a ? `<span class="small adm-good">${ic('circle-check')}<span>${esc(a.street)} (${z.sample}): ${L('inside, fee', 'ಒಳಗೆ, ಶುಲ್ಕ')} ${P.money(z.fee)}</span></span>` : noS)],
        m: `<div class="grow stack" style="--g:4px"><div class="row between"><b>${esc(zName(z.name))}</b><b class="num">${P.money(z.fee)}</b></div><div class="small muted">${z.id} · ${z.km} km · ${z.lat}, ${z.lng}</div>${a ? `<span class="small adm-good">${ic('circle-check')}<span>${z.sample}: ${L('inside, fee', 'ಒಳಗೆ, ಶುಲ್ಕ')} ${P.money(z.fee)}</span></span>` : noS}</div>` }; });
      const cols = [{ h: L('Zone', 'ವಲಯ') }, { h: L('Centre', 'ಕೇಂದ್ರ'), cls: 'adm-wonly' }, { h: L('Radius', 'ತ್ರಿಜ್ಯ') }, { h: L('Fee', 'ಶುಲ್ಕ'), cls: 'num' }, { h: L('Sample address', 'ಮಾದರಿ ವಿಳಾಸ') }];
      const listBox = zs.length ? `${tbl(ctx, cols, rows)}${zoneMap(zs, s === 'saved' ? (nz ? nz.id : 'ZON-001') : '')}` : P.ui.empty({ icon: 'map', title: L('No delivery zones yet', 'ಇನ್ನೂ ಡೆಲಿವರಿ ವಲಯ ಇಲ್ಲ'), body: L('Until a zone exists, no address can order. Create the first zone on the right.', 'ವಲಯ ಇರುವವರೆಗೆ ಯಾವ ವಿಳಾಸವೂ ಆರ್ಡರ್ ಮಾಡಲಾಗದು. ಮೊದಲ ವಲಯ ರಚಿಸಿ.') });
      let top = '', lists = '';
      if (s === 'saved') { const z = nz || ZONES[0]; top = P.banner('ok', `<b>${esc(L(`${z.name} zone created (${z.id})`, `${zName(z.name)} ವಲಯ ರಚಿಸಲಾಗಿದೆ (${z.id})`))}</b><br>${L(`Addresses within ${z.km} km of the centre can order now; ${z.fee > 0 ? `the delivery fee is ${P.money(z.fee)}` : 'delivery is free'}.`, `ಕೇಂದ್ರದಿಂದ ${z.km} km ಒಳಗಿನ ವಿಳಾಸಗಳು ಈಗ ಆರ್ಡರ್ ಮಾಡಬಹುದು; ${z.fee > 0 ? `ಡೆಲಿವರಿ ಶುಲ್ಕ ${P.money(z.fee)}` : 'ಡೆಲಿವರಿ ಉಚಿತ'}.`)}`, { tc: 'TC-198' }); }
      if (inv) lists = refusals(L('Every zone refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ವಲಯಗಳು ಮತ್ತು ಸಂದೇಶ'), [
        ['TC-640', L('Zone with no name', 'ಹೆಸರಿಲ್ಲದ ವಲಯ'), L('Refused: name required', 'ತಿರಸ್ಕೃತ: ಹೆಸರು ಕಡ್ಡಾಯ'), 'ZON-011'],
        [['TC-199', 'TC-637'], L('Tiny zone, radius 0 km', 'Tiny zone, ತ್ರಿಜ್ಯ 0 km'), L('Refused: radius must be above 0', 'ತಿರಸ್ಕೃತ: ತ್ರಿಜ್ಯ 0 ಗಿಂತ ಹೆಚ್ಚು'), 'ZON-008'],
        [['TC-200', 'TC-638'], L('Free zone, fee ₹-10', 'Free zone, ಶುಲ್ಕ ₹-10'), L('Refused: fee cannot be negative', 'ತಿರಸ್ಕೃತ: ಶುಲ್ಕ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು'), 'ZON-009'],
        [['TC-201', 'TC-639'], L('Far zone, centre latitude 45.1', 'Far zone, ಕೇಂದ್ರ ಅಕ್ಷಾಂಶ 45.1'), L('Refused: invalid location, outside India', 'ತಿರಸ್ಕೃತ: ತಪ್ಪು ಸ್ಥಳ, ಭಾರತದ ಹೊರಗೆ'), 'ZON-010']]);
      if (s === 'check') lists = `<div class="stack" style="--g:8px"><div class="eyebrow">${L('Address check: would checkout accept it?', 'ವಿಳಾಸ ಪರಿಶೀಲನೆ: ಚೆಕ್‌ಔಟ್ ಸ್ವೀಕರಿಸುತ್ತದೆಯೇ?')}</div><div class="grid t2" style="--g:8px">${[
        [['TC-202', 'TC-636'], L('ADR-030 Electronic City (560100), 10.7 km from Koramangala', 'ADR-030 ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ (560100), ಕೋರಮಂಗಲದಿಂದ 10.7 km'), L('Outside every zone: refused at checkout', 'ಎಲ್ಲ ವಲಯಗಳ ಹೊರಗೆ: ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ತಿರಸ್ಕೃತ'), 'bad'],
        [['TC-204', 'TC-641'], L('ADR-043 farmhouse behind Kaikondrahalli lake, exactly 4.0 km from HSR Layout', 'ADR-043 ಕೈಕೊಂಡ್ರಹಳ್ಳಿ ಕೆರೆ ಹಿಂದಿನ ತೋಟದ ಮನೆ, ಎಚ್‌ಎಸ್‌ಆರ್‌ನಿಂದ ನಿಖರ 4.0 km'), L('Inside: the boundary counts. Fee ₹30', 'ಒಳಗೆ: ಗಡಿ ಸೇರುತ್ತದೆ. ಶುಲ್ಕ ₹30'), 'good'],
        ['TC-642', L('Across the railway line from Ejipura, 1.6 km from Koramangala', 'ಈಜಿಪುರದಿಂದ ರೈಲ್ವೆ ಹಳಿ ಆಚೆ, ಕೋರಮಂಗಲದಿಂದ 1.6 km'), L('Inside by distance; no crossing nearby, so check the rider can reach it', 'ದೂರದಲ್ಲಿ ಒಳಗೆ; ಹತ್ತಿರ ದಾಟುವ ದಾರಿ ಇಲ್ಲ, ರೈಡರ್ ತಲುಪಬಹುದೇ ಪರಿಶೀಲಿಸಿ'), 'warn'],
        ['TC-643', L('ADR-010 Agara Lake: inside Koramangala (2.4 km) and HSR Layout (1.3 km)', 'ADR-010 ಅಗರ ಕೆರೆ: ಕೋರಮಂಗಲ (2.4 km) ಮತ್ತು ಎಚ್‌ಎಸ್‌ಆರ್ (1.3 km) ಎರಡರಲ್ಲೂ'), toTC(L('One fee charged: ₹30 from the nearest zone, HSR Layout', 'ಒಂದೇ ಶುಲ್ಕ: ಹತ್ತಿರದ ವಲಯ ಎಚ್‌ಎಸ್‌ಆರ್‌ನ ₹30')), 'warn'],
        ['TC-644', L('ADR-001 Koramangala, ordering from Romansiah (Indiranagar zone, 5.1 km)', 'ADR-001 ಕೋರಮಂಗಲ, ರೊಮಾನ್ಸಿಯಾದಿಂದ (ಇಂದಿರಾನಗರ ವಲಯ, 5.1 km)'), L('Romansiah is not offered to this address', 'ಈ ವಿಳಾಸಕ್ಕೆ ರೊಮಾನ್ಸಿಯಾ ತೋರಿಸುವುದಿಲ್ಲ'), 'bad']]
        .map(([tc, a, r, k]) => `<div class="card flat adm-rr"${P.tcAttr(tc)}><b class="small">${esc(a)}</b><div class="small adm-${k}">${ic(k === 'good' ? 'circle-check' : k === 'warn' ? 'triangle-alert' : 'circle-x')}<span>${esc(r)}</span></div></div>`).join('')}</div></div>`;
      if (s === 'edges') lists = accepts(L('Zone changes and what happens', 'ವಲಯ ಬದಲಾವಣೆ ಮತ್ತು ಪರಿಣಾಮ'), [
        ['TC-645', L('Indiranagar, fee ₹0', 'ಇಂದಿರಾನಗರ, ಶುಲ್ಕ ₹0'), L('Accepted: delivery is free in this zone', 'ಸ್ವೀಕೃತ: ಈ ವಲಯದಲ್ಲಿ ಉಚಿತ ಡೆಲಿವರಿ'), 'ZON-014'],
        ['TC-646', L('Whole city, 50 km around 12.9716, 77.5946', 'ಇಡೀ ನಗರ, 12.9716, 77.5946 ಸುತ್ತ 50 km'), toTC(L('Accepted with a warning above 15 km, or refused above a maximum radius', '15 km ಮೇಲೆ ಎಚ್ಚರಿಕೆಯೊಂದಿಗೆ ಸ್ವೀಕೃತ, ಅಥವಾ ಗರಿಷ್ಠ ಮಿತಿ ಮೇಲೆ ತಿರಸ್ಕೃತ')), 'ZON-015', 'warn'],
        ['TC-647', L('HSR Layout removed while #1020 and #1029 are open', '#1020 ಮತ್ತು #1029 ತೆರೆದಿರುವಾಗ ಎಚ್‌ಎಸ್‌ಆರ್ ತೆಗೆಯಲಾಗಿದೆ'), L('Open orders continue; new orders from the area are refused', 'ತೆರೆದ ಆರ್ಡರ್ ಮುಂದುವರಿಯುತ್ತವೆ; ಆ ಪ್ರದೇಶದ ಹೊಸ ಆರ್ಡರ್ ತಿರಸ್ಕೃತ'), 'ZON-016', 'warn'],
        ['TC-203', L('Activating Quick Bites Honnavar, which has no zone', 'ವಲಯವಿಲ್ಲದ ಕ್ವಿಕ್ ಬೈಟ್ಸ್ ಹೊನ್ನಾವರ ಸಕ್ರಿಯಗೊಳಿಕೆ'), L('Warned: not listed for customers until a zone is set', 'ಎಚ್ಚರಿಕೆ: ವಲಯ ಹೊಂದಿಸುವವರೆಗೆ ಗ್ರಾಹಕರಿಗೆ ಕಾಣದು'), '', 'warn']]);
      const body = `${top}<div class="adm-split"><div class="stack" style="--g:16px">${listBox}${lists}</div>${sec(L('Add a zone', 'ವಲಯ ಸೇರಿಸಿ'), form)}</div>`;
      return page(ctx, { ...base, body });
    },
    mount(root) {
      const f = root.querySelector('[data-zone-form]'); if (!f) return;
      const km = f.querySelector('[name=zkm]'), w = f.querySelector('[data-zone-warn]'), zn = f.querySelector('[name=zname]');
      const sync = () => { w.innerHTML = +km.value > 15 ? `<span class="adm-warn">${ic('triangle-alert')}<span>${L('Large zone: check riders can cover it (maximum radius to confirm)', 'ದೊಡ್ಡ ವಲಯ: ರೈಡರ್‌ಗಳು ತಲುಪಬಹುದೇ ಪರಿಶೀಲಿಸಿ (ಗರಿಷ್ಠ ತ್ರಿಜ್ಯ ದೃಢೀಕರಿಸಬೇಕು)')}</span></span>` : ''; };
      const dup = () => zn.setCustomValidity(ZONES.slice(1).some((z) => z.name.toLowerCase() === zn.value.trim().toLowerCase()) ? L('A zone with this name already exists', 'ಈ ಹೆಸರಿನ ವಲಯ ಈಗಾಗಲೇ ಇದೆ') : '');
      f.addEventListener('input', sync, true); f.addEventListener('input', dup, true); sync(); dup();
      P.validate(f, (d) => P.setQ({ state: 'saved', zn: d.zname.trim(), zlat: d.zlat, zlng: d.zlng, zkm: d.zkm, zfee: d.zfee }));
    },
  });

  /* ======================================================================
     Refund and cancellation rules (F-O07, proposed 29 Dec: TC-727, TC-730 to TC-737)
     Admin settings, not fixed in code. Values are starting values (to confirm: Q-35, Q-43, Q-44).
     ====================================================================== */
  const RR_STAGES = [
    ['placed', ['Placed (before the restaurant accepts)', 'ಆರ್ಡರ್ ಮಾಡಲಾಗಿದೆ (ರೆಸ್ಟೋರೆಂಟ್ ಒಪ್ಪುವ ಮೊದಲು)'], 0, 0],
    ['accepted', ['Accepted, not cooking yet', 'ಒಪ್ಪಲಾಗಿದೆ, ಇನ್ನೂ ಅಡುಗೆ ಆರಂಭವಾಗಿಲ್ಲ'], 0, 0],
    ['preparing', ['Preparing', 'ತಯಾರಾಗುತ್ತಿದೆ'], 50, 0],
    ['ready', ['Ready for pickup', 'ಪಿಕಪ್‌ಗೆ ಸಿದ್ಧ'], 100, 0],
  ];
  const RR_BEARERS = [['restaurant', ['Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್']], ['rider', ['Rider', 'ರೈಡರ್']], ['platform', ['Platform (Honnavar)', 'ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ (ಹೊನ್ನಾವರ)']], ['none', ['No refund', 'ಮರುಪಾವತಿ ಇಲ್ಲ']]];
  const RR_REASONS = [
    ['missing', ['Missing or wrong item', 'ಐಟಂ ಕಾಣೆ ಅಥವಾ ತಪ್ಪು'], 'restaurant'],
    ['quality', ['Food quality', 'ಊಟದ ಗುಣಮಟ್ಟ'], 'restaurant'],
    ['cannot', ['Restaurant cannot fulfil the order', 'ರೆಸ್ಟೋರೆಂಟ್ ಆರ್ಡರ್ ಪೂರೈಸಲಾಗದು'], 'restaurant'],
    ['spilled', ['Food damaged or spilled on the way', 'ದಾರಿಯಲ್ಲಿ ಊಟ ಹಾಳಾಗಿದೆ ಅಥವಾ ಚೆಲ್ಲಿದೆ'], 'rider'],
    ['notdelivered', ['Not delivered', 'ತಲುಪಿಸಿಲ್ಲ'], 'rider'],
    ['late', ['Very late because of the rider', 'ರೈಡರ್‌ನಿಂದ ತುಂಬಾ ತಡ'], 'rider'],
    ['failure', ['Payment or app failure', 'ಪಾವತಿ ಅಥವಾ ಆ್ಯಪ್ ದೋಷ'], 'platform'],
    ['norider', ['No rider available', 'ರೈಡರ್ ಲಭ್ಯವಿಲ್ಲ'], 'platform'],
    ['refused', ['Customer refused or could not be reached', 'ಗ್ರಾಹಕರು ನಿರಾಕರಿಸಿದರು ಅಥವಾ ಸಂಪರ್ಕಕ್ಕೆ ಸಿಗಲಿಲ್ಲ'], 'none'],
  ];
  const rrBearer = (v) => L(...(RR_BEARERS.find((b) => b[0] === v) || RR_BEARERS[3])[1]);
  SCR({
    id: 'admin/refund-rules', order: 72, flow: 'F-O07', features: ['F-O07', 'F-C10'], title: ['Refund and cancellation rules', 'ಮರುಪಾವತಿ ಮತ್ತು ರದ್ದತಿ ನಿಯಮಗಳು'], tab: 'refund-rules', next: ['admin/complaints'],
    states: [
      { id: 'normal', label: 'Current rules (proposed)', kind: 'data', tcs: ['TC-730', 'TC-731', 'TC-732', 'TC-733'] },
      { id: 'saved', label: 'Rules saved (proposed)', kind: 'success', tcs: ['TC-730', 'TC-734'] },
      { id: 'invalid', label: 'Invalid values (proposed)', kind: 'validation', tcs: ['TC-735'] },
      { id: 'open-orders', label: 'Open orders keep their rules (proposed)', kind: 'edge', tcs: ['TC-727', 'TC-734'] },
      { id: 'history', label: 'Change log and help page (proposed)', kind: 'data', tcs: ['TC-737'] },
      { id: 'denied', label: 'Restaurant login tries to change (proposed)', kind: 'denied', tcs: ['TC-736'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('Refund and cancellation rules', 'ಮರುಪಾವತಿ ಮತ್ತು ರದ್ದತಿ ನಿಯಮಗಳು'), sub: L('Set by the admin; each order keeps the rules it was placed under', 'ನಿರ್ವಾಹಕರು ಹೊಂದಿಸುತ್ತಾರೆ; ಪ್ರತಿ ಆರ್ಡರ್ ಮಾಡಿದಾಗಿನ ನಿಯಮಗಳನ್ನೇ ಉಳಿಸಿಕೊಳ್ಳುತ್ತದೆ'), tab: 'refund-rules' };
      if (s === 'loading') return page(ctx, { ...base, body: loadingBody('table', 6) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['the rules', 'ನಿಯಮಗಳನ್ನು']) });
      if (s === 'denied') return page(ctx, { ...base, noTabs: true, body: P.ui.denied({ title: L('Only the admin can change these rules', 'ಈ ನಿಯಮಗಳನ್ನು ನಿರ್ವಾಹಕರು ಮಾತ್ರ ಬದಲಿಸಬಹುದು'), body: L("Signed in as Ganesh (9000000301), a Nagvekar's Restaurant login. Restaurant, rider and customer logins cannot open or change the refund and cancellation rules. Nothing was changed, and the attempt was logged.", 'ಗಣೇಶ್ (9000000301), ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್ ಆಗಿ ಸೈನ್ ಇನ್. ರೆಸ್ಟೋರೆಂಟ್, ರೈಡರ್ ಮತ್ತು ಗ್ರಾಹಕ ಲಾಗಿನ್‌ಗಳು ಮರುಪಾವತಿ ಮತ್ತು ರದ್ದತಿ ನಿಯಮಗಳನ್ನು ತೆರೆಯಲು ಅಥವಾ ಬದಲಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. ಏನೂ ಬದಲಾಗಿಲ್ಲ; ಪ್ರಯತ್ನವನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ.'), tc: 'TC-736', action: P.btn(L('Sign in as operator', 'ಆಪರೇಟರ್ ಆಗಿ ಸೈನ್ ಇನ್'), { href: ctx.href('admin/login'), icon: 'log-in' }) }) });
      const inv = s === 'invalid';
      const ver = s === 'saved' || s === 'history' || s === 'open-orders' ? 2 : 1;
      const pct = (st) => (inv && st === 'preparing' ? '120' : ver === 2 && st === 'preparing' ? '60' : String(RR_STAGES.find((x) => x[0] === st)[2]));
      const fix = (st) => (inv && st === 'accepted' ? '-10' : String(RR_STAGES.find((x) => x[0] === st)[3]));
      const stageRows = RR_STAGES.map(([st, lab]) => `<div class="card flat pad stack" style="--g:8px"><b>${esc(L(...lab))}</b><div class="adm-form two" style="gap:10px">
        ${P.field({ name: `rr-${st}-pct`, type: 'number', step: 1, inputmode: 'numeric', label: L('% of food value', 'ಊಟದ ಮೌಲ್ಯದ %'), required: true, min: 0, max: 100, value: pct(st), error: inv && st === 'preparing' ? L('Charge must be between 0 and 100%', 'ಶುಲ್ಕ 0 ರಿಂದ 100% ಒಳಗಿರಬೇಕು') : '', tc: inv && st === 'preparing' ? 'TC-735' : null, msgs: { required: ['Enter a percentage (0 for none)', 'ಶೇಕಡಾ ನಮೂದಿಸಿ (ಇಲ್ಲದಿದ್ದರೆ 0)'], min: ['Charge must be between 0 and 100%', 'ಶುಲ್ಕ 0 ರಿಂದ 100% ಒಳಗಿರಬೇಕು'], max: ['Charge must be between 0 and 100%', 'ಶುಲ್ಕ 0 ರಿಂದ 100% ಒಳಗಿರಬೇಕು'], step: ['Whole numbers only', 'ಪೂರ್ಣ ಸಂಖ್ಯೆ ಮಾತ್ರ'] } })}
        ${P.field({ name: `rr-${st}-fix`, type: 'number', step: 1, inputmode: 'numeric', label: L('Plus a fixed amount (₹)', 'ಜೊತೆಗೆ ನಿಗದಿತ ಮೊತ್ತ (₹)'), required: true, min: 0, value: fix(st), error: inv && st === 'accepted' ? L('Amount cannot be negative', 'ಮೊತ್ತ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು') : '', tc: inv && st === 'accepted' ? 'TC-735' : null, msgs: { required: ['Enter an amount (0 for none)', 'ಮೊತ್ತ ನಮೂದಿಸಿ (ಇಲ್ಲದಿದ್ದರೆ 0)'], min: ['Amount cannot be negative', 'ಮೊತ್ತ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು'], step: ['Whole rupees only', 'ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ'] } })}</div></div>`).join('');
      const stages = sec(L('Cancellation charge by order stage', 'ಆರ್ಡರ್ ಹಂತದ ಪ್ರಕಾರ ರದ್ದತಿ ಶುಲ್ಕ'), `<p class="small muted">${L('The customer sees the charge before confirming a cancel. The refund is the amount paid less the charge. After pickup, see "Cancel after pickup" below.', 'ರದ್ದು ದೃಢೀಕರಿಸುವ ಮೊದಲು ಗ್ರಾಹಕರು ಶುಲ್ಕ ನೋಡುತ್ತಾರೆ. ಮರುಪಾವತಿ = ಪಾವತಿಸಿದ ಮೊತ್ತ − ಶುಲ್ಕ. ಪಿಕಪ್ ನಂತರಕ್ಕೆ ಕೆಳಗಿನ “ಪಿಕಪ್ ನಂತರ ರದ್ದತಿ” ನೋಡಿ.')}</p><div class="grid t2" style="--g:10px">${stageRows}</div>
        ${P.field({ name: 'rr-rider', type: 'select', label: L('Add the delivery cost once a rider is assigned', 'ರೈಡರ್ ನಿಯೋಜಿಸಿದ ನಂತರ ಡೆಲಿವರಿ ವೆಚ್ಚ ಸೇರಿಸಿ'), required: true, value: 'yes', options: [['yes', L('Yes: the rider is paid for the trip', 'ಹೌದು: ರೈಡರ್‌ಗೆ ಪ್ರಯಾಣದ ಹಣ')], ['no', L('No', 'ಇಲ್ಲ')]] })}`, { tc: 'TC-730' });
      const bearRows = RR_REASONS.map(([id, lab, b]) => { const bad = inv && id === 'spilled'; return `<div class="row between wrap" style="--g:8px;border-top:1px solid var(--line);padding-top:8px"><span class="grow small b">${esc(L(...lab))}</span><div style="min-width:200px">${P.field({ name: `rr-b-${id}`, type: 'select', label: L('Who bears it', 'ಯಾರು ಭರಿಸುತ್ತಾರೆ'), required: true, placeholder: L('Choose who bears this refund', 'ಈ ಮರುಪಾವತಿ ಯಾರು ಭರಿಸುತ್ತಾರೆ ಆರಿಸಿ'), value: bad ? '' : b, options: RR_BEARERS.map(([v, l]) => [v, L(...l)]), error: bad ? L('Choose who bears this refund', 'ಈ ಮರುಪಾವತಿ ಯಾರು ಭರಿಸುತ್ತಾರೆ ಆರಿಸಿ') : '', tc: bad ? 'TC-735' : null, msgs: { required: ['Choose who bears this refund', 'ಈ ಮರುಪಾವತಿ ಯಾರು ಭರಿಸುತ್ತಾರೆ ಆರಿಸಿ'] } })}</div></div>`; }).join('');
      const bearers = sec(L('Who bears each refund reason', 'ಪ್ರತಿ ಮರುಪಾವತಿ ಕಾರಣವನ್ನು ಯಾರು ಭರಿಸುತ್ತಾರೆ'), `<p class="small muted">${L('Honnavar refunds the customer through the payment gateway, then deducts the amount from the next payout of the restaurant or rider chosen here. "Platform" is not deducted from anyone.', 'ಹೊನ್ನಾವರ ಪಾವತಿ ಗೇಟ್‌ವೇ ಮೂಲಕ ಗ್ರಾಹಕರಿಗೆ ಮರುಪಾವತಿಸುತ್ತದೆ, ನಂತರ ಇಲ್ಲಿ ಆರಿಸಿದ ರೆಸ್ಟೋರೆಂಟ್ ಅಥವಾ ರೈಡರ್‌ನ ಮುಂದಿನ ಪಾವತಿಯಿಂದ ಕಡಿತಗೊಳಿಸುತ್ತದೆ. “ಪ್ಲಾಟ್‌ಫಾರ್ಮ್” ಯಾರಿಂದಲೂ ಕಡಿತವಿಲ್ಲ.')}</p><div class="stack" style="--g:0">${bearRows}</div>`, { tc: 'TC-731' });
      const windows = sec(L('Windows and other rules', 'ಸಮಯ ಮಿತಿ ಮತ್ತು ಇತರ ನಿಯಮಗಳು'), `<div class="adm-form two">
        ${P.field({ name: 'rr-free', type: 'number', step: 1, inputmode: 'numeric', label: L('Free cancel after placing (seconds)', 'ಆರ್ಡರ್ ನಂತರ ಉಚಿತ ರದ್ದತಿ (ಸೆಕೆಂಡು)'), required: true, min: 0, value: '60', tc: 'TC-732', msgs: { required: ['Enter the seconds (0 for none)', 'ಸೆಕೆಂಡು ನಮೂದಿಸಿ (ಇಲ್ಲದಿದ್ದರೆ 0)'], min: ['Window cannot be negative', 'ಸಮಯ ಮಿತಿ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು'] } })}
        ${P.field({ name: 'rr-complaint', type: 'number', step: 1, inputmode: 'numeric', label: L('Complaint window after delivery (hours)', 'ಡೆಲಿವರಿ ನಂತರ ದೂರು ನೀಡುವ ಸಮಯ (ಗಂಟೆ)'), required: true, min: 0, value: inv ? '-1' : '48', error: inv ? L('Window cannot be negative', 'ಸಮಯ ಮಿತಿ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು') : '', tc: inv ? 'TC-735' : 'TC-732', msgs: { required: ['Enter the hours', 'ಗಂಟೆ ನಮೂದಿಸಿ'], min: ['Window cannot be negative', 'ಸಮಯ ಮಿತಿ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು'] } })}
        ${P.field({ name: 'rr-pickup', type: 'select', label: L('Cancel after pickup', 'ಪಿಕಪ್ ನಂತರ ರದ್ದತಿ'), required: true, value: 'support', options: [['support', L('Support only: the operator cancels with a reason', 'ಸಹಾಯವಾಣಿ ಮೂಲಕ ಮಾತ್ರ: ಆಪರೇಟರ್ ಕಾರಣದೊಂದಿಗೆ ರದ್ದುಮಾಡುತ್ತಾರೆ')], ['app', L('Allow in the app, with a reason', 'ಕಾರಣದೊಂದಿಗೆ ಆ್ಯಪ್‌ನಲ್ಲಿ ಅನುಮತಿಸಿ')]], tc: 'TC-733' })}
        ${P.field({ name: 'rr-cash', type: 'select', label: L('Charges on cash orders', 'ನಗದು ಆರ್ಡರ್ ಮೇಲಿನ ಶುಲ್ಕ'), required: true, value: 'next', options: [['next', L('Add to the next order; cash on delivery off until paid', 'ಮುಂದಿನ ಆರ್ಡರ್‌ಗೆ ಸೇರಿಸಿ; ಪಾವತಿಸುವವರೆಗೆ ನಗದು ಡೆಲಿವರಿ ಇಲ್ಲ')], ['waive', L('Waive', 'ಮನ್ನಾ ಮಾಡಿ')]] })}</div>`);
      const form = `<form data-validate="manual" data-rr-form class="stack" style="--g:16px">${inv ? P.errSummary('TC-735') : ''}${stages}${bearers}${windows}
        <p class="small muted">${L('Saving creates a new rules version. Orders placed from then on use it; open orders keep the version they were placed under. Every change is logged.', 'ಉಳಿಸಿದಾಗ ಹೊಸ ನಿಯಮ ಆವೃತ್ತಿ ಆಗುತ್ತದೆ. ನಂತರದ ಆರ್ಡರ್‌ಗಳು ಅದನ್ನು ಬಳಸುತ್ತವೆ; ತೆರೆದ ಆರ್ಡರ್‌ಗಳು ಮಾಡಿದಾಗಿನ ಆವೃತ್ತಿಯನ್ನೇ ಉಳಿಸಿಕೊಳ್ಳುತ್ತವೆ. ಪ್ರತಿ ಬದಲಾವಣೆ ದಾಖಲಾಗುತ್ತದೆ.')}</p>
        ${P.btn(L('Save rules', 'ನಿಯಮಗಳನ್ನು ಉಳಿಸಿ'), { type: 'submit', icon: 'check', block: true })}</form>`;
      let top = P.banner('info', `<b>${toTC(L('Starting values', 'ಆರಂಭಿಕ ಮೌಲ್ಯಗಳು'))}</b><br>${L('These values are proposals until the client confirms them. The admin can change them at any time.', 'ಗ್ರಾಹಕ ಸಂಸ್ಥೆ ದೃಢೀಕರಿಸುವವರೆಗೆ ಇವು ಪ್ರಸ್ತಾವನೆಗಳು. ನಿರ್ವಾಹಕರು ಯಾವಾಗ ಬೇಕಾದರೂ ಬದಲಿಸಬಹುದು.')}`);
      if (s === 'saved') top = P.banner('ok', `<b>${L('Rules saved: version 2', 'ನಿಯಮಗಳು ಉಳಿಸಲಾಗಿದೆ: ಆವೃತ್ತಿ 2')}</b><br>${L('Preparing charge changed from 50% to 60%. Orders placed from now on use version 2; open orders keep version 1. The change is in the log.', 'ತಯಾರಿಕೆ ಹಂತದ ಶುಲ್ಕ 50% ರಿಂದ 60% ಕ್ಕೆ ಬದಲಾಗಿದೆ. ಇನ್ನು ಮುಂದಿನ ಆರ್ಡರ್‌ಗಳು ಆವೃತ್ತಿ 2 ಬಳಸುತ್ತವೆ; ತೆರೆದ ಆರ್ಡರ್‌ಗಳು ಆವೃತ್ತಿ 1 ಉಳಿಸಿಕೊಳ್ಳುತ್ತವೆ. ಬದಲಾವಣೆ ದಾಖಲೆಯಲ್ಲಿದೆ.')}`, { tc: ['TC-730', 'TC-734'] });
      if (inv) top = refusals(L('Every value refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ಮೌಲ್ಯಗಳು ಮತ್ತು ಸಂದೇಶ'), [
        ['TC-735', L('Preparing charge 120%', 'ತಯಾರಿಕೆ ಶುಲ್ಕ 120%'), L('Charge must be between 0 and 100%', 'ಶುಲ್ಕ 0 ರಿಂದ 100% ಒಳಗಿರಬೇಕು')],
        ['TC-735', L('Accepted fixed amount ₹-10', 'ಒಪ್ಪಿದ ಹಂತದ ನಿಗದಿತ ಮೊತ್ತ ₹-10'), L('Amount cannot be negative', 'ಮೊತ್ತ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು')],
        ['TC-735', L('Complaint window −1 hours', 'ದೂರು ಸಮಯ −1 ಗಂಟೆ'), L('Window cannot be negative', 'ಸಮಯ ಮಿತಿ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು')],
        ['TC-735', L('"Food damaged or spilled" with nobody chosen', '“ಊಟ ಹಾಳಾಗಿದೆ ಅಥವಾ ಚೆಲ್ಲಿದೆ” ಯಾರನ್ನೂ ಆರಿಸಿಲ್ಲ'), L('Choose who bears this refund', 'ಈ ಮರುಪಾವತಿ ಯಾರು ಭರಿಸುತ್ತಾರೆ ಆರಿಸಿ')]]);
      if (s === 'open-orders') {
        const o = P.order(1021); const food = o.itemTotal ?? (o.total - 30);
        top = `<div class="stack" style="--g:8px"${P.tcAttr(['TC-734', 'TC-727'])}><div class="eyebrow">${L('Rules changed while orders are open', 'ಆರ್ಡರ್‌ಗಳು ತೆರೆದಿರುವಾಗ ನಿಯಮ ಬದಲಾವಣೆ')}</div><div class="grid t2" style="--g:8px">
          <div class="card flat adm-rr"><b class="small">${L(`Order #1021 (${kName(o.kitchen)}), placed under version 1, cancelled while preparing`, `ಆರ್ಡರ್ #1021 (${kName(o.kitchen)}), ಆವೃತ್ತಿ 1 ರಲ್ಲಿ ಮಾಡಲಾಗಿದೆ, ತಯಾರಿಕೆ ವೇಳೆ ರದ್ದು`)}</b><div class="small adm-good">${ic('circle-check')}<span>${L(`Keeps 50%: charge ${P.money(Math.round(food * 0.5))} of ${P.money(food)} food`, `50% ಉಳಿಸಿಕೊಳ್ಳುತ್ತದೆ: ${P.money(food)} ಊಟದಲ್ಲಿ ${P.money(Math.round(food * 0.5))} ಶುಲ್ಕ`)}</span></div></div>
          <div class="card flat adm-rr"><b class="small">${L('An order placed after version 2, cancelled while preparing', 'ಆವೃತ್ತಿ 2 ನಂತರ ಮಾಡಿದ ಆರ್ಡರ್, ತಯಾರಿಕೆ ವೇಳೆ ರದ್ದು')}</b><div class="small adm-warn">${ic('triangle-alert')}<span>${L(`Uses 60%: charge ${P.money(Math.round(food * 0.6))} on the same ${P.money(food)} food`, `60% ಬಳಸುತ್ತದೆ: ಅದೇ ${P.money(food)} ಊಟಕ್ಕೆ ${P.money(Math.round(food * 0.6))} ಶುಲ್ಕ`)}</span></div></div></div></div>`;
      }
      if (s === 'history') {
        const log = [
          ['v2', '29 Dec 16:40', L('Preparing charge 50% → 60%', 'ತಯಾರಿಕೆ ಶುಲ್ಕ 50% → 60%')],
          ['v1', '29 Dec 10:00', L('Starting values set', 'ಆರಂಭಿಕ ಮೌಲ್ಯಗಳು ಹೊಂದಿಸಲಾಗಿದೆ')]];
        const cols = [{ h: L('Version', 'ಆವೃತ್ತಿ') }, { h: L('When', 'ಯಾವಾಗ') }, { h: L('Who', 'ಯಾರು') }, { h: L('Change (old → new)', 'ಬದಲಾವಣೆ (ಹಳೆಯ → ಹೊಸ)') }];
        const rows = log.map(([v, w, c]) => ({ tc: 'TC-737', cells: [`<b>${v}</b>`, `<span class="num small">${w}</span>`, 'Operations Admin (STF-001)', esc(c)], m: `<div class="grow stack" style="--g:4px"><div class="row between"><b>${v}</b><span class="num small muted">${w}</span></div><div class="small">${esc(c)}</div><div class="small muted">Operations Admin (STF-001)</div></div>` }));
        const help = `<div class="card flat pad stack" style="--g:6px"${P.tcAttr('TC-737')}><div class="eyebrow">${L('What customers see on the help page', 'ಸಹಾಯ ಪುಟದಲ್ಲಿ ಗ್ರಾಹಕರು ನೋಡುವುದು')}</div><ul class="small stack" style="--g:4px;margin:0;padding-left:18px">
          <li>${L('Free to cancel before the restaurant accepts, and within 60 seconds of ordering.', 'ರೆಸ್ಟೋರೆಂಟ್ ಒಪ್ಪುವ ಮೊದಲು ಮತ್ತು ಆರ್ಡರ್ ಮಾಡಿದ 60 ಸೆಕೆಂಡಿನೊಳಗೆ ಉಚಿತ ರದ್ದತಿ.')}</li>
          <li>${L('While the food is being prepared: 60% of the food value is charged.', 'ಊಟ ತಯಾರಾಗುತ್ತಿರುವಾಗ: ಊಟದ ಮೌಲ್ಯದ 60% ಶುಲ್ಕ.')}</li>
          <li>${L('When the food is ready: the full food value is charged.', 'ಊಟ ಸಿದ್ಧವಾದಾಗ: ಊಟದ ಪೂರ್ಣ ಮೌಲ್ಯ ಶುಲ್ಕ.')}</li>
          <li>${L('After pickup: call support. No charge if the restaurant, rider or app caused the problem.', 'ಪಿಕಪ್ ನಂತರ: ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ. ರೆಸ್ಟೋರೆಂಟ್, ರೈಡರ್ ಅಥವಾ ಆ್ಯಪ್ ಕಾರಣವಾದರೆ ಶುಲ್ಕ ಇಲ್ಲ.')}</li></ul></div>`;
        return page(ctx, { ...base, body: `${sec(L('Change log', 'ಬದಲಾವಣೆ ದಾಖಲೆ'), tbl(ctx, cols, rows), { tc: 'TC-737' })}${help}` });
      }
      return page(ctx, { ...base, body: `${top}${form}` });
    },
    mount(root) {
      const f = root.querySelector('[data-rr-form]'); if (!f) return;
      P.validate(f, () => P.setQ({ state: 'saved' }));
    },
  });

  /* ======================================================================
     Refunds and complaints (F-O07)
     ====================================================================== */
  const CT = { missing: ['Missing item', 'ಐಟಂ ಕಾಣೆಯಾಗಿದೆ'], cancelled: ['Cancelled order', 'ರದ್ದಾದ ಆರ್ಡರ್'], door: ['Refused at the door', 'ಬಾಗಿಲಲ್ಲಿ ನಿರಾಕರಣೆ'], noanswer: ['Restaurant did not answer', 'ರೆಸ್ಟೋರೆಂಟ್ ಉತ್ತರಿಸಲಿಲ್ಲ'], quality: ['Food quality', 'ಊಟದ ಗುಣಮಟ್ಟ'], late: ['Late delivery', 'ತಡವಾದ ಡೆಲಿವರಿ'] };
  const CMPS = [
    { id: 'CMP-001', no: 1033, type: 'cancelled', desc: ['Cancelled after paying by UPI', 'UPI ಪಾವತಿಯ ನಂತರ ರದ್ದು'], refund: 270, ref: '602194837715', note: ['Full refund: order cancelled', 'ಪೂರ್ಣ ಮರುಪಾವತಿ: ಆರ್ಡರ್ ರದ್ದು'], status: 'closed', date: '2026-12-12' },
    { id: 'CMP-002', no: 1035, type: 'door', desc: ['Food arrived cold; the customer refused it at the door. Paid by UPI.', 'ಊಟ ತಣ್ಣಗಿತ್ತು; ಗ್ರಾಹಕರು ಬಾಗಿಲಲ್ಲಿ ನಿರಾಕರಿಸಿದರು. UPI ಪಾವತಿ.'], refund: 0, status: 'open', date: '2026-12-14' },
    { id: 'CMP-003', no: 1010, type: 'missing', desc: ['Chapati missing', 'ಚಪಾತಿ ಕಾಣೆಯಾಗಿದೆ'], refund: 40, ref: '602194837717', note: ['Refunded the chapati', 'ಚಪಾತಿ ಹಣ ಮರುಪಾವತಿ'], status: 'closed', date: '2026-12-14' },
    { id: 'CMP-004', no: 1030, type: 'noanswer', desc: ['Rejected after 10 minutes with no answer; paid by UPI', '10 ನಿಮಿಷ ಉತ್ತರವಿಲ್ಲದೆ ತಿರಸ್ಕೃತ; UPI ಪಾವತಿ'], refund: 1520, ref: '602194837716', note: ['Full refund', 'ಪೂರ್ಣ ಮರುಪಾವತಿ'], status: 'closed', date: '2026-12-14' },
    { id: 'CMP-005', no: 1003, type: 'quality', desc: ['Biryani too salty', 'ಬಿರಿಯಾನಿ ತುಂಬಾ ಉಪ್ಪು'], refund: 0, note: ['Apologised; restaurant told', 'ಕ್ಷಮೆ ಕೇಳಲಾಗಿದೆ; ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ತಿಳಿಸಲಾಗಿದೆ'], status: 'closed', date: '2026-12-13' },
    { id: 'CMP-006', no: 1012, type: 'missing', desc: ['Butter Naan (1 of 2) missing from the bag', 'ಬ್ಯಾಗ್‌ನಲ್ಲಿ ಬಟರ್ ನಾನ್ (2 ರಲ್ಲಿ 1) ಕಾಣೆ'], refund: 0, status: 'open', date: '2026-12-11' },
  ];
  const cmp = (id) => CMPS.find((c) => c.id === id) || CMPS[5];
  const cTag = (st) => (st === 'open' ? P.tag(L('Open', 'ತೆರೆದಿದೆ'), 'warn', 'circle-dot') : P.tag(L('Closed', 'ಮುಚ್ಚಲಾಗಿದೆ'), 'ok', 'circle-check'));
  SCR({
    id: 'admin/complaints', order: 70, flow: 'F-O07', features: ['F-O07'], title: ['Refunds and complaints', 'ಮರುಪಾವತಿ ಮತ್ತು ದೂರು'], tab: 'complaints', next: ['admin/complaint'],
    states: [
      { id: 'normal', label: 'All complaints', kind: 'data', tcs: ['TC-648'] },
      { id: 'empty', label: 'No complaints', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('Refunds and complaints', 'ಮರುಪಾವತಿ ಮತ್ತು ದೂರು'), sub: L('Decide, refund, record', 'ನಿರ್ಧರಿಸಿ, ಮರುಪಾವತಿಸಿ, ದಾಖಲಿಸಿ'), tab: 'complaints' };
      if (s === 'loading') return page(ctx, { ...base, body: loadingBody('table', 6) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['complaints', 'ದೂರುಗಳನ್ನು']) });
      if (s === 'empty') return page(ctx, { ...base, body: P.ui.empty({ icon: 'message-square-warning', title: L('No complaints', 'ಯಾವುದೇ ದೂರು ಇಲ್ಲ'), body: L('Complaints raised by customers, or taken by phone, appear here.', 'ಗ್ರಾಹಕರು ಸಲ್ಲಿಸಿದ ಅಥವಾ ಫೋನ್‌ನಲ್ಲಿ ಪಡೆದ ದೂರುಗಳು ಇಲ್ಲಿ ಕಾಣುತ್ತವೆ.') }) });
      const rows = CMPS.map((c) => { const o = P.order(c.no); const cu = cust(o.customer); return {
        href: ctx.href('admin/complaint', { id: c.id }), tc: 'TC-648', attrs: ` data-grp="${c.status}"`,
        cells: [`<b>${c.id}</b><div class="small muted num">${esc(dt(c.date))}</div>`, `<span class="num">#${c.no}</span><div class="small muted">${esc(kName(o.kitchen))}</div>`, esc(cu.name), esc(L(...CT[c.type])), `<span class="small">${esc(payLabel(o.payment))} · ${P.money(o.total)}</span>`, c.refund ? `<b class="num">${P.money(c.refund)}</b><div class="small muted num">UPI ${esc(c.ref)}</div>` : '<span class="muted">-</span>', cTag(c.status)],
        m: `<div class="grow stack" style="--g:4px"><div class="row between" style="--g:8px"><b>${c.id} · #${c.no}</b>${cTag(c.status)}</div><div class="small muted">${esc(L(...CT[c.type]))} · ${esc(cu.name)}</div><div class="small">${c.refund ? L('Refunded', 'ಮರುಪಾವತಿ') + ' ' + P.money(c.refund) : L('No refund yet', 'ಇನ್ನೂ ಮರುಪಾವತಿ ಇಲ್ಲ')}</div></div>` }; });
      const cols = [{ h: L('Complaint', 'ದೂರು') }, { h: L('Order', 'ಆರ್ಡರ್') }, { h: L('Customer', 'ಗ್ರಾಹಕ') }, { h: L('Type', 'ಬಗೆ') }, { h: L('Paid', 'ಪಾವತಿ'), cls: 'adm-wonly' }, { h: L('Refund', 'ಮರುಪಾವತಿ') }, { h: L('Status', 'ಸ್ಥಿತಿ') }];
      const open = CMPS.filter((c) => c.status === 'open').length;
      return page(ctx, { ...base, body: `${chips([['all', L('All', 'ಎಲ್ಲ'), CMPS.length], ['open', L('Open', 'ತೆರೆದಿದೆ'), open], ['closed', L('Closed', 'ಮುಚ್ಚಲಾಗಿದೆ'), CMPS.length - open]], 'all')}<p class="small muted"${P.tcAttr('TC-648')}>${L('Every refund is recorded with its UPI reference. Refunds on cash orders reduce that restaurant’s weekly settlement.', 'ಪ್ರತಿ ಮರುಪಾವತಿ UPI ಉಲ್ಲೇಖದೊಂದಿಗೆ ದಾಖಲಾಗುತ್ತದೆ. ನಗದು ಆರ್ಡರ್‌ಗಳ ಮರುಪಾವತಿ ಆ ರೆಸ್ಟೋರೆಂಟ್‌ನ ವಾರದ ಸೆಟಲ್‌ಮೆಂಟ್ ಕಡಿಮೆ ಮಾಡುತ್ತದೆ.')}</p>${tbl(ctx, cols, rows)}` });
    },
    mount(root) {
      root.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
        root.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        root.querySelectorAll('[data-grp]').forEach((r) => { r.style.display = b.dataset.filter === 'all' || r.dataset.grp === b.dataset.filter ? '' : 'none'; });
      }));
    },
  });

  const USED_REFS = { '602194837715': 'CMP-001', '602194837716': 'CMP-004', '602194837717': 'CMP-003', '602194837719': 'CMP-007' };
  SCR({
    id: 'admin/complaint', order: 71, flow: 'F-O07', features: ['F-O07', 'F-O08'], title: ['Complaint and refund', 'ದೂರು ಮತ್ತು ಮರುಪಾವತಿ'], tab: 'complaints', next: ['admin/complaints'],
    states: [
      { id: 'normal', label: 'Open complaint', kind: 'data', tcs: [] },
      { id: 'door', label: 'Paid order refused at the door', kind: 'edge', tcs: [] },
      { id: 'invalid', label: 'Refund refused', kind: 'validation', tcs: ['TC-220', 'TC-221', 'TC-222', 'TC-649', 'TC-650', 'TC-651', 'TC-654', 'TC-655', 'TC-656', 'TC-657', 'TC-658'] },
      { id: 'recorded', label: 'Refund recorded', kind: 'success', tcs: ['TC-219', 'TC-648'] },
      { id: 'linked', label: 'Duplicate or reopened', kind: 'edge', tcs: ['TC-223', 'TC-652', 'TC-662'] },
      { id: 'edges', label: 'Unusual refunds', kind: 'edge', tcs: ['TC-225', 'TC-659', 'TC-660', 'TC-661', 'TC-663'] },
      { id: 'denied', label: "Complaint on another's order", kind: 'denied', tcs: ['TC-224', 'TC-653'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const c = cmp(ctx.q.id || (s === 'door' ? 'CMP-002' : 'CMP-006'));
      const o = P.order(c.no), cu = cust(o.customer), back = ctx.href('admin/complaints');
      const base = { title: L(`Complaint ${c.id}`, `ದೂರು ${c.id}`), sub: `#${c.no} · ${kName(o.kitchen)}`, back, tab: 'complaints' };
      if (s === 'loading') return page(ctx, { ...base, body: P.ui.loading('detail', 2) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['this complaint', 'ಈ ದೂರು']) });
      if (s === 'denied') return page(ctx, { ...base, title: L('New complaint refused', 'ಹೊಸ ದೂರು ತಿರಸ್ಕೃತ'), sub: '', body: P.ui.denied({ title: L('Only the customer who ordered can complain', 'ಆರ್ಡರ್ ಮಾಡಿದ ಗ್ರಾಹಕರು ಮಾತ್ರ ದೂರು ನೀಡಬಹುದು'), body: L('Suma Naik (CUS-002) tried to raise “Missing item” on order #1001, which belongs to Ganapati Hegde (CUS-001). Refused: no complaint was created and nothing was refunded (CMP-013).', 'ಸುಮಾ ನಾಯ್ಕ್ (CUS-002) ಗಣಪತಿ ಹೆಗಡೆ (CUS-001) ಅವರ #1001 ಆರ್ಡರ್ ಮೇಲೆ “ಐಟಂ ಕಾಣೆ” ದೂರು ನೀಡಲು ಪ್ರಯತ್ನಿಸಿದರು. ತಿರಸ್ಕೃತ: ದೂರು ಆಗಿಲ್ಲ, ಮರುಪಾವತಿ ಇಲ್ಲ (CMP-013).'), tc: ['TC-224', 'TC-653'], action: P.btn(L('Back to complaints', 'ದೂರುಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { kind: 'secondary', href: back }) }) });
      const paid = o.payment === 'upi' || o.status === 'delivered' ? o.total : 0;
      const already = CMPS.filter((x) => x.no === o.no && x.id !== c.id).reduce((a, x) => a + x.refund, 0);
      const naan = o.items[0];
      const amt = c.id === 'CMP-002' ? o.total : naan.price;
      if (s === 'recorded') {
        const set0 = 1530;
        // What the operator entered (from the form); the demo values when the state is opened directly.
        const rAmt = ctx.q.amt != null && ctx.q.amt !== '' ? Math.round(+ctx.q.amt) || 0 : amt, rM = ctx.q.m || 'upi', rRef = ctx.q.ref || '602194837725';
        const how = rM === 'none' || rAmt <= 0 ? L(`No refund for ${c.id}.`, `${c.id} ಗೆ ಮರುಪಾವತಿ ಇಲ್ಲ.`)
          : rM === 'cash' ? L(`Paid back in cash for ${c.id}.`, `${c.id} ಗೆ ನಗದಾಗಿ ಹಿಂದಿರುಗಿಸಲಾಗಿದೆ.`)
          : L(`UPI reference ${rRef} for ${c.id}.`, `${c.id} ಗೆ UPI ಉಲ್ಲೇಖ ${rRef}.`);
        const title = rM === 'none' || rAmt <= 0 ? L('Decision recorded', 'ನಿರ್ಧಾರ ದಾಖಲಿಸಲಾಗಿದೆ') : L(`Refund of ${P.money(rAmt)} recorded`, `${P.money(rAmt)} ಮರುಪಾವತಿ ದಾಖಲಿಸಲಾಗಿದೆ`);
        // Only refunds on cash orders come out of the restaurant's weekly settlement; UPI went to the restaurant directly.
        const settle = o.payment === 'cod' && rAmt > 0
          ? `<div class="card flat pad"${P.tcAttr('TC-219')}><div class="eyebrow">${L('Settlement reduced (cash order)', 'ಸೆಟಲ್‌ಮೆಂಟ್ ಕಡಿಮೆಯಾಗಿದೆ (ನಗದು ಆರ್ಡರ್)')}</div><div class="row between wrap mt-2" style="--g:8px"><span>${esc(kName(o.kitchen))} · 7–13 Dec</span><b class="num">${P.money(set0)} → ${P.money(set0 - rAmt)}</b></div></div>`
          : `<div class="card flat pad"><div class="eyebrow">${L('Settlement unchanged', 'ಸೆಟಲ್‌ಮೆಂಟ್ ಬದಲಾಗಿಲ್ಲ')}</div><p class="small muted mt-2">${o.payment === 'cod' ? L('No refund, so the restaurant’s weekly settlement stays the same.', 'ಮರುಪಾವತಿ ಇಲ್ಲ, ಆದ್ದರಿಂದ ರೆಸ್ಟೋರೆಂಟ್‌ನ ವಾರದ ಸೆಟಲ್‌ಮೆಂಟ್ ಬದಲಾಗುವುದಿಲ್ಲ.') : L('Paid by UPI: the refund does not change the restaurant’s weekly settlement. Only refunds on cash orders do.', 'UPI ಮೂಲಕ ಪಾವತಿ: ಈ ಮರುಪಾವತಿ ರೆಸ್ಟೋರೆಂಟ್‌ನ ವಾರದ ಸೆಟಲ್‌ಮೆಂಟ್ ಬದಲಿಸುವುದಿಲ್ಲ. ನಗದು ಆರ್ಡರ್‌ಗಳ ಮರುಪಾವತಿ ಮಾತ್ರ ಬದಲಿಸುತ್ತದೆ.')}</p></div>`;
        return page(ctx, { ...base, body: `<div class="card pad">${P.ui.success({ title, body: `${how} ${L(`${cu.name} was told by SMS. The complaint is closed with your note.`, `${cu.name} ಅವರಿಗೆ SMS ಹೋಗಿದೆ. ನಿಮ್ಮ ಟಿಪ್ಪಣಿಯೊಂದಿಗೆ ದೂರು ಮುಚ್ಚಲಾಗಿದೆ.`)}`, tc: ['TC-219', 'TC-648'], action: P.btn(L('Back to complaints', 'ದೂರುಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: back, icon: 'arrow-left' }) })}</div>
          ${settle}` });
      }
      const inv = s === 'invalid';
      const v = inv ? { amt: '12.5', method: 'upi', ref: '60219483771', note: '', st: 'closed' } : c.id === 'CMP-002' ? { amt: String(o.total), method: 'upi', ref: '602194837726', note: L('Refused at the door: full refund to the UPI account that paid', 'ಬಾಗಿಲಲ್ಲಿ ನಿರಾಕರಣೆ: ಪಾವತಿಸಿದ UPI ಖಾತೆಗೆ ಪೂರ್ಣ ಮರುಪಾವತಿ'), st: 'closed' } : { amt: String(amt), method: 'upi', ref: '602194837725', note: L(`Refunded the missing ${naan.name}`, `ಕಾಣೆಯಾದ ${naan.name} ಹಣ ಮರುಪಾವತಿ`), st: 'closed' };
      const info = sec('', `<div class="row between wrap" style="--g:8px"><div class="row wrap" style="--g:8px">${cTag(c.status)}<span class="tag">${esc(L(...CT[c.type]))}</span></div><span class="small muted num">${esc(dt(c.date))}</span></div>
        <p>${esc(L(...c.desc))}</p>${kv([[L('Raised by', 'ಸಲ್ಲಿಸಿದವರು'), `${esc(cu.name)} (${cu.id}) · <a class="b" style="color:var(--sea-600)" href="tel:${cu.phone}">${ic('phone', 'i-14')} ${cu.phone}</a>`], [L('Order', 'ಆರ್ಡರ್'), `<a class="b" style="color:var(--tile-700)" href="${ctx.href('admin/order', { no: o.no })}">#${o.no}</a> · ${esc(kName(o.kitchen))} · ${P.status(o.status)}`], [L('Paid', 'ಪಾವತಿ'), `${P.money(o.total)} · ${esc(payLabel(o.payment))}`], [L('Already refunded', 'ಈಗಾಗಲೇ ಮರುಪಾವತಿ'), P.money(already)], [L('Items', 'ಐಟಂಗಳು'), esc(o.items.map((i) => `${i.qty} × ${i.name}`).join(', '))]])}`);
      const form = `<form data-validate="manual" data-refund data-max="${paid - already}" data-paid="${paid}" class="stack" style="--g:12px">${P.errSummary()}
        ${c.id === 'CMP-002' ? P.banner('info', L('Paid by UPI and refused at the door: the customer paid, so a refund is due. Decide full or partial and record the reference.', 'UPI ಪಾವತಿ, ಬಾಗಿಲಲ್ಲಿ ನಿರಾಕರಣೆ: ಗ್ರಾಹಕರು ಪಾವತಿಸಿದ್ದಾರೆ, ಮರುಪಾವತಿ ಬಾಕಿ. ಪೂರ್ಣ ಅಥವಾ ಭಾಗಶಃ ನಿರ್ಧರಿಸಿ ಉಲ್ಲೇಖ ದಾಖಲಿಸಿ.'), { icon: 'door-open' }) : ''}
        <div class="adm-form two">
        ${P.field({ name: 'amt', type: 'number', inputmode: 'numeric', label: L('Refund amount (₹)', 'ಮರುಪಾವತಿ ಮೊತ್ತ (₹)'), required: true, min: 0, step: 1, value: v.amt, hint: L(`At most ${P.money(paid - already)} (paid less earlier refunds). Whole rupees.`, `ಗರಿಷ್ಠ ${P.money(paid - already)} (ಪಾವತಿ ಮೈನಸ್ ಹಿಂದಿನ ಮರುಪಾವತಿ). ಪೂರ್ಣ ರೂಪಾಯಿ.`), error: inv ? L('Whole rupees only', 'ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ') : '', tc: inv ? 'TC-656' : null, msgs: { required: ['Enter the refund amount (0 for none)', 'ಮರುಪಾವತಿ ಮೊತ್ತ ನಮೂದಿಸಿ (ಇಲ್ಲದಿದ್ದರೆ 0)'], step: ['Whole rupees only', 'ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ'], min: ['The amount cannot be negative', 'ಮೊತ್ತ ಋಣಾತ್ಮಕವಾಗಿರಬಾರದು'], type: ['Whole rupees only', 'ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ'] } })}
        ${P.field({ name: 'method', type: 'select', label: L('Refund method', 'ಮರುಪಾವತಿ ವಿಧಾನ'), required: true, value: v.method, options: [['upi', L('UPI transfer', 'UPI ವರ್ಗಾವಣೆ')], ['cash', L('Cash at the door (to confirm)', 'ಬಾಗಿಲಲ್ಲಿ ನಗದು (ದೃಢೀಕರಿಸಬೇಕು)')], ['none', L('No refund', 'ಮರುಪಾವತಿ ಇಲ್ಲ')]] })}
        ${P.field({ name: 'ref', inputmode: 'numeric', label: L('UPI reference', 'UPI ಉಲ್ಲೇಖ'), value: v.ref, hint: L('12 digits; each reference is used once.', '12 ಅಂಕಿ; ಪ್ರತಿ ಉಲ್ಲೇಖ ಒಮ್ಮೆ ಮಾತ್ರ.'), error: inv ? L('The UPI reference must be 12 digits', 'UPI ಉಲ್ಲೇಖ 12 ಅಂಕಿ ಇರಬೇಕು') : '', tc: inv ? 'TC-654' : null })}
        ${P.field({ name: 'st', type: 'select', label: L('Complaint status', 'ದೂರಿನ ಸ್ಥಿತಿ'), required: true, value: v.st, options: [['open', L('Open', 'ತೆರೆದಿದೆ')], ['closed', L('Closed', 'ಮುಚ್ಚಲಾಗಿದೆ')]] })}
        <div class="full">${P.field({ name: 'note', type: 'textarea', rows: 2, label: L('Resolution note', 'ಪರಿಹಾರ ಟಿಪ್ಪಣಿ'), value: v.note, maxlength: 300, hint: L('Required to close. The customer sees it in the SMS.', 'ಮುಚ್ಚಲು ಕಡ್ಡಾಯ. ಗ್ರಾಹಕರು SMS ನಲ್ಲಿ ನೋಡುತ್ತಾರೆ.'), error: inv ? L('Enter a resolution note to close the complaint', 'ದೂರು ಮುಚ್ಚಲು ಪರಿಹಾರ ಟಿಪ್ಪಣಿ ನಮೂದಿಸಿ') : '', tc: inv ? ['TC-651', 'TC-222'] : null })}</div></div>
        ${P.btn(L('Record decision', 'ನಿರ್ಧಾರ ದಾಖಲಿಸಿ'), { type: 'submit', icon: 'check', block: true })}</form>`;
      let lists = '';
      if (inv) lists = refusals(L('Every refund refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ಮರುಪಾವತಿಗಳು ಮತ್ತು ಸಂದೇಶ'), [
        [['TC-649', 'TC-220'], L('#1005 (₹110, UPI): refund ₹200', '#1005 (₹110, UPI): ₹200 ಮರುಪಾವತಿ'), L('Refused: refund above the order total (₹110)', 'ತಿರಸ್ಕೃತ: ಆರ್ಡರ್ ಮೊತ್ತಕ್ಕಿಂತ (₹110) ಹೆಚ್ಚು'), 'CMP-009'],
        [['TC-650', 'TC-221'], L('#1034 (₹670, cash, cancelled before delivery): refund ₹670', '#1034 (₹670, ನಗದು, ಡೆಲಿವರಿ ಮುಂಚೆ ರದ್ದು): ₹670'), L('Refused: nothing was paid', 'ತಿರಸ್ಕೃತ: ಏನೂ ಪಾವತಿಯಾಗಿಲ್ಲ'), 'CMP-010'],
        [['TC-651', 'TC-222'], L('#1009: set Closed with no resolution note', '#1009: ಟಿಪ್ಪಣಿ ಇಲ್ಲದೆ ಮುಚ್ಚಲಾಗಿದೆ'), L('Refused: resolution note required', 'ತಿರಸ್ಕೃತ: ಪರಿಹಾರ ಟಿಪ್ಪಣಿ ಕಡ್ಡಾಯ'), 'CMP-011'],
        ['TC-654', L('#1011: UPI reference 60219483771 (11 digits)', '#1011: UPI ಉಲ್ಲೇಖ 60219483771 (11 ಅಂಕಿ)'), L('Refused: reference must be 12 digits', 'ತಿರಸ್ಕೃತ: ಉಲ್ಲೇಖ 12 ಅಂಕಿ ಇರಬೇಕು'), 'CMP-014'],
        ['TC-655', L('#1010 (₹1180): ₹40 refunded already, now ₹1150', '#1010 (₹1180): ಈಗಾಗಲೇ ₹40, ಈಗ ₹1150'), L('Refused: total refunds would be above the amount paid', 'ತಿರಸ್ಕೃತ: ಒಟ್ಟು ಮರುಪಾವತಿ ಪಾವತಿಗಿಂತ ಹೆಚ್ಚು'), 'CMP-015'],
        ['TC-656', L('#1012: refund ₹12.50', '#1012: ₹12.50 ಮರುಪಾವತಿ'), L('Refused: whole rupees only', 'ತಿರಸ್ಕೃತ: ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ'), 'CMP-017'],
        ['TC-657', L('#1010: UPI reference 602194837717 again', '#1010: UPI ಉಲ್ಲೇಖ 602194837717 ಮತ್ತೆ'), L('Refused: refund reference already used (CMP-003)', 'ತಿರಸ್ಕೃತ: ಉಲ್ಲೇಖ ಈಗಾಗಲೇ ಬಳಕೆ (CMP-003)'), 'CMP-020'],
        ['TC-658', L('#1033, fully refunded in CMP-001: ₹50 more', '#1033, CMP-001 ರಲ್ಲಿ ಪೂರ್ಣ ಮರುಪಾವತಿ: ಇನ್ನೂ ₹50'), L('Refused: order already fully refunded', 'ತಿರಸ್ಕೃತ: ಆರ್ಡರ್‌ಗೆ ಈಗಾಗಲೇ ಪೂರ್ಣ ಮರುಪಾವತಿ'), 'CMP-021']]);
      if (s === 'linked') lists = accepts(L('Linked complaints', 'ಜೋಡಿಸಿದ ದೂರುಗಳು'), [
        [['TC-652', 'TC-223'], L('Savita Shanbhag: “Chapati missing (again)” on #1010', 'ಸವಿತಾ ಶಾನಭಾಗ್: #1010 ಮೇಲೆ “ಚಪಾತಿ ಕಾಣೆ (ಮತ್ತೆ)”'), L('Linked to CMP-003; no second refund', 'CMP-003 ಗೆ ಜೋಡಿಸಲಾಗಿದೆ; ಎರಡನೇ ಮರುಪಾವತಿ ಇಲ್ಲ'), 'CMP-012', 'warn'],
        ['TC-662', L('Shobha Shetty replies after “Late delivery” on #1004 was closed', '#1004 “ತಡ ಡೆಲಿವರಿ” ಮುಚ್ಚಿದ ನಂತರ ಶೋಭಾ ಶೆಟ್ಟಿ ಉತ್ತರ'), L('Reopened and linked to the same complaint', 'ಮತ್ತೆ ತೆರೆಯಲಾಗಿದೆ, ಅದೇ ದೂರಿಗೆ ಜೋಡಣೆ'), 'CMP-018']]);
      if (s === 'edges') lists = accepts(L('Unusual refunds and how they are recorded', 'ಅಸಾಮಾನ್ಯ ಮರುಪಾವತಿ ಮತ್ತು ದಾಖಲೆ'), [
        [['TC-659', 'TC-225'], L('#1013: ₹120, paid from a relative’s UPI', '#1013: ₹120, ಸಂಬಂಧಿಕರ UPI ಇಂದ ಪಾವತಿ'), L('Refund recorded to the account that paid (602194837719); customer told by SMS', 'ಪಾವತಿಸಿದ ಖಾತೆಗೆ ಮರುಪಾವತಿ ದಾಖಲು (602194837719); ಗ್ರಾಹಕರಿಗೆ SMS'), 'CMP-007'],
        ['TC-660', L('#1007: raised 3 days after delivery', '#1007: ಡೆಲಿವರಿಯ 3 ದಿನಗಳ ನಂತರ'), toTC(L('Accepted or refused by the complaint time limit', 'ದೂರಿನ ಸಮಯ ಮಿತಿಯಂತೆ ಸ್ವೀಕೃತ ಅಥವಾ ತಿರಸ್ಕೃತ')), 'CMP-008', 'warn'],
        ['TC-661', L('#1002: ₹60 after Prameela’s week was paid', '#1002: ಪ್ರಮೀಳಾ ವಾರ ಪಾವತಿಯ ನಂತರ ₹60'), L('Refund taken from next week’s settlement (14–20 Dec)', 'ಮುಂದಿನ ವಾರದ ಸೆಟಲ್‌ಮೆಂಟ್‌ನಿಂದ ಕಡಿತ (14–20 ಡಿಸೆಂ)'), 'CMP-016'],
        ['TC-663', L('#1006: rider hands back ₹80 cash at the door', '#1006: ರೈಡರ್ ಬಾಗಿಲಲ್ಲಿ ₹80 ನಗದು ಹಿಂದಿರುಗಿಸಿದರು'), toTC(L('Recorded with cash as the refund method', 'ನಗದು ವಿಧಾನವಾಗಿ ದಾಖಲು')), 'CMP-019', 'warn']]);
      return page(ctx, { ...base, body: `<div class="adm-split"><div class="stack" style="--g:16px">${info}${lists}</div>${sec(L('Refund decision', 'ಮರುಪಾವತಿ ನಿರ್ಧಾರ'), form)}</div>` });
    },
    mount(root) {
      const f = root.querySelector('[data-refund]'); if (!f) return;
      const g = (n) => f.querySelector(`[name=${n}]`);
      const sync = () => {
        const a = g('amt').value, n = +a, max = +f.dataset.max;
        let m = '';
        if (a !== '' && !Number.isInteger(n)) m = L('Whole rupees only', 'ಪೂರ್ಣ ರೂಪಾಯಿ ಮಾತ್ರ');
        else if (n > 0 && +f.dataset.paid === 0) m = L('Nothing was paid: a cash order that was not delivered has nothing to refund', 'ಏನೂ ಪಾವತಿಯಾಗಿಲ್ಲ: ತಲುಪದ ನಗದು ಆರ್ಡರ್‌ಗೆ ಮರುಪಾವತಿ ಇಲ್ಲ');
        else if (n > 0 && max <= 0) m = L('Order already fully refunded', 'ಆರ್ಡರ್‌ಗೆ ಈಗಾಗಲೇ ಪೂರ್ಣ ಮರುಪಾವತಿ');
        else if (n > max) m = L(`Refund above the amount paid: at most ${P.money(max)}`, `ಪಾವತಿಗಿಂತ ಹೆಚ್ಚು: ಗರಿಷ್ಠ ${P.money(max)}`);
        g('amt').setCustomValidity(m);
        const ref = g('ref').value.trim();
        let rm = '';
        if (g('method').value === 'upi' && n > 0) { if (!/^\d{12}$/.test(ref)) rm = L('The UPI reference must be 12 digits', 'UPI ಉಲ್ಲೇಖ 12 ಅಂಕಿ ಇರಬೇಕು'); else if (USED_REFS[ref]) rm = L(`Refund reference already used (${USED_REFS[ref]})`, `ಉಲ್ಲೇಖ ಈಗಾಗಲೇ ಬಳಕೆ (${USED_REFS[ref]})`); }
        g('ref').setCustomValidity(rm);
        g('note').setCustomValidity(g('st').value === 'closed' && !g('note').value.trim() ? L('Enter a resolution note to close the complaint', 'ದೂರು ಮುಚ್ಚಲು ಪರಿಹಾರ ಟಿಪ್ಪಣಿ ನಮೂದಿಸಿ') : '');
      };
      f.addEventListener('input', sync, true); f.addEventListener('change', sync, true); sync();
      P.validate(f, () => P.setQ({ state: 'recorded', amt: g('amt').value, m: g('method').value, ref: g('ref').value.replace(/\D/g, '') }));
    },
  });

  /* ======================================================================
     Weekly settlements (F-O08)
     ====================================================================== */
  const WEEK = ['2026-12-07', '2026-12-13'];
  function stmt(key, from = WEEK[0], to = WEEK[1]) {
    const os = D.orders.filter((o) => o.kitchen === key && o.placedAt.slice(0, 10) >= from && o.placedAt.slice(0, 10) <= to);
    const del = os.filter((o) => o.status === 'delivered');
    const cash = del.filter((o) => o.payment === 'cod').reduce((a, o) => a + o.itemTotal, 0);
    const upi = del.filter((o) => o.payment === 'upi').reduce((a, o) => a + o.itemTotal, 0);
    const refunds = 0;
    return { key, del, cash, upi, refunds, pay: cash - refunds, excluded: os.filter((o) => ['rejected', 'cancelled'].includes(o.status)), status: key === 'prameela' ? 'paid' : 'pending' };
  }
  const sTag = (st) => (st === 'paid' ? P.tag(L('Paid', 'ಪಾವತಿಯಾಗಿದೆ'), 'ok', 'circle-check') : P.tag(L('Pending', 'ಬಾಕಿ'), 'warn', 'hourglass'));
  const WEEK_L = () => L('7–13 Dec 2026 (Mon to Sun)', '7–13 ಡಿಸೆಂ 2026 (ಸೋಮ–ಭಾನು)');
  const rangeL = (a, b) => (a === WEEK[0] && b === WEEK[1] ? WEEK_L() : `${dmy(a)} – ${dmy(b)}`);
  SCR({
    id: 'admin/settlements', order: 80, flow: 'F-O08', features: ['F-O08'], title: ['Weekly settlements', 'ವಾರದ ಸೆಟಲ್‌ಮೆಂಟ್'], tab: 'settlements', next: ['admin/settlement'],
    states: [
      { id: 'normal', label: 'Week 7–13 Dec', kind: 'data', tcs: ['TC-664', 'TC-227'] },
      { id: 'edges', label: 'Suspended, owed, year end', kind: 'edge', tcs: ['TC-229', 'TC-668', 'TC-230', 'TC-669', 'TC-670', 'TC-232'] },
      { id: 'invalid', label: 'Week end before start', kind: 'validation', tcs: ['TC-666'] },
      { id: 'empty', label: 'Week with no deliveries', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('Weekly settlements', 'ವಾರದ ಸೆಟಲ್‌ಮೆಂಟ್'), sub: L('Payable = delivered cash items less refunds on cash orders', 'ಪಾವತಿಸಬೇಕಾದದ್ದು = ತಲುಪಿದ ನಗದು ಐಟಂಗಳು ಮೈನಸ್ ನಗದು ಆರ್ಡರ್ ಮರುಪಾವತಿ'), tab: 'settlements' };
      const inv = s === 'invalid';
      const from = ctx.q.from || WEEK[0], to = ctx.q.to || WEEK[1];
      const range = `<form data-validate="manual" data-week class="row wrap top" style="--g:10px;align-items:flex-end">${P.field({ name: 'wfrom', type: 'date', label: L('Week start', 'ವಾರದ ಆರಂಭ'), required: true, value: inv ? '2026-12-07' : s === 'empty' ? '2026-12-21' : from, msgs: { required: ['Enter the week start', 'ವಾರದ ಆರಂಭ ನಮೂದಿಸಿ'] } })}${P.field({ name: 'wto', type: 'date', label: L('Week end', 'ವಾರದ ಕೊನೆ'), required: true, value: inv ? '2026-12-06' : s === 'empty' ? '2026-12-27' : to, error: inv ? L('Week end is before the start', 'ವಾರದ ಕೊನೆ ಆರಂಭಕ್ಕಿಂತ ಮುಂಚೆ ಇದೆ') : '', tc: inv ? 'TC-666' : null, msgs: { required: ['Enter the week end', 'ವಾರದ ಕೊನೆ ನಮೂದಿಸಿ'] } })}${P.btn(L('Show', 'ತೋರಿಸಿ'), { type: 'submit', kind: 'secondary', icon: 'calendar-range' })}</form>`;
      if (s === 'loading') return page(ctx, { ...base, body: range + loadingBody('table', 8) });
      if (s === 'error') return page(ctx, { ...base, body: range + errBody(['settlements', 'ಸೆಟಲ್‌ಮೆಂಟ್']) });
      if (s === 'empty') return page(ctx, { ...base, body: range + P.ui.empty({ icon: 'landmark', title: L('No delivered orders in 21–27 Dec yet', '21–27 ಡಿಸೆಂನಲ್ಲಿ ಇನ್ನೂ ತಲುಪಿದ ಆರ್ಡರ್ ಇಲ್ಲ'), body: L('Statements are made for every active restaurant at the end of the week; until then each shows ₹0.', 'ವಾರದ ಕೊನೆಗೆ ಪ್ರತಿ ಸಕ್ರಿಯ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಹೇಳಿಕೆ; ಅಲ್ಲಿಯವರೆಗೆ ₹0.') }) });
      if (inv) return page(ctx, { ...base, body: range + refusals(L('Refused', 'ತಿರಸ್ಕೃತ'), [['TC-666', L('Romansiah, week 2026-12-07 to 2026-12-06', 'ರೊಮಾನ್ಸಿಯಾ, ವಾರ 2026-12-07 ರಿಂದ 2026-12-06'), L('Refused: week end before start', 'ತಿರಸ್ಕೃತ: ವಾರದ ಕೊನೆ ಆರಂಭಕ್ಕಿಂತ ಮುಂಚೆ'), 'STL-013']]) });
      if (ctx.q.from && !D.orders.some((o) => o.status === 'delivered' && o.placedAt.slice(0, 10) >= from && o.placedAt.slice(0, 10) <= to)) return page(ctx, { ...base, body: range + P.ui.empty({ icon: 'landmark', title: L(`No delivered orders in ${rangeL(from, to)}`, `${rangeL(from, to)} ರಲ್ಲಿ ತಲುಪಿದ ಆರ್ಡರ್ ಇಲ್ಲ`), body: L('Statements are made for every active restaurant at the end of the week; until then each shows ₹0.', 'ವಾರದ ಕೊನೆಗೆ ಪ್ರತಿ ಸಕ್ರಿಯ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಹೇಳಿಕೆ; ಅಲ್ಲಿಯವರೆಗೆ ₹0.') }) });
      const keys = D.kitchens.filter((k) => k.status !== 'pending').map((k) => k.key);
      const rows = keys.map((k) => { const x = stmt(k, from, to); return {
        href: ctx.href('admin/settlement', ctx.q.from ? { k, from, to } : { k }), tc: 'TC-664',
        cells: [`<b>${esc(kName(k))}</b>${K(k).status === 'suspended' ? `<div>${P.tag(L('Suspended', 'ಅಮಾನತು'), 'bad')}</div>` : ''}`, `<span class="num">${x.del.length}</span>`, `<span class="num">${P.money(x.cash)}</span>`, `<span class="num">${P.money(x.upi)}</span>`, `<span class="num">${P.money(x.refunds)}</span>`, `<b class="num">${P.money(x.pay)}</b>`, sTag(x.status)],
        m: `<div class="grow stack" style="--g:4px"><div class="row between" style="--g:8px"><b>${esc(kName(k))}</b>${sTag(x.status)}</div><div class="small muted">${L(`${x.del.length} delivered · cash ${P.money(x.cash)} · UPI ${P.money(x.upi)}`, `${x.del.length} ತಲುಪಿದೆ · ನಗದು ${P.money(x.cash)} · UPI ${P.money(x.upi)}`)}</div><div class="row between small"><span>${L('Payable', 'ಪಾವತಿಸಬೇಕು')}</span><b class="num">${P.money(x.pay)}</b></div></div>` }; });
      const cols = [{ h: L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್') }, { h: L('Delivered', 'ತಲುಪಿದೆ'), cls: 'num' }, { h: L('Cash items', 'ನಗದು ಐಟಂ'), cls: 'num' }, { h: L('UPI items', 'UPI ಐಟಂ'), cls: 'num adm-wonly' }, { h: L('Refunds (cash)', 'ಮರುಪಾವತಿ (ನಗದು)'), cls: 'num adm-wonly' }, { h: L('Payable', 'ಪಾವತಿಸಬೇಕು'), cls: 'num' }, { h: L('Status', 'ಸ್ಥಿತಿ') }];
      const excl = D.orders.filter((o) => ['rejected', 'cancelled'].includes(o.status) && o.placedAt.slice(0, 10) >= from && o.placedAt.slice(0, 10) <= to);
      const exclNote = `<div class="card flat pad small"${P.tcAttr('TC-227')}>${ic('circle-x', 'i-14')} <b>${L('Not included:', 'ಸೇರಿಸಿಲ್ಲ:')}</b> ${excl.map((o) => `#${o.no} ${esc(kName(o.kitchen))} (${esc(P.statusLabel(o.status))})`).join(', ') || L('none', 'ಯಾವುದೂ ಇಲ್ಲ')}. ${L('Rejected and cancelled orders never count.', 'ತಿರಸ್ಕೃತ ಮತ್ತು ರದ್ದಾದ ಆರ್ಡರ್‌ಗಳು ಎಣಿಕೆಯಾಗುವುದಿಲ್ಲ.')}</div>`;
      let lists = '';
      if (s === 'edges') lists = accepts(L('Statements that look unusual', 'ಅಸಾಮಾನ್ಯ ಹೇಳಿಕೆಗಳು'), [
        [['TC-668', 'TC-229'], L('Quick Bites Honnavar (suspended), 7–13 Dec', 'ಕ್ವಿಕ್ ಬೈಟ್ಸ್ (ಅಮಾನತು), 7–13 ಡಿಸೆಂ'), L('Statement still produced: 0 orders, payable ₹0', 'ಹೇಳಿಕೆ ತಯಾರಾಗುತ್ತದೆ: 0 ಆರ್ಡರ್, ₹0'), 'STL-010'],
        [['TC-669', 'TC-230'], L("Nagvekar's, 14–20 Dec: cash ₹0, UPI ₹1150, refunds ₹40", 'ನಾಗ್ವೇಕರ್ಸ್, 14–20 ಡಿಸೆಂ: ನಗದು ₹0, UPI ₹1150, ಮರುಪಾವತಿ ₹40'), toTC(L('Payable ₹-40: owed by the restaurant, carried to the next week', 'ಪಾವತಿ ₹-40: ರೆಸ್ಟೋರೆಂಟ್ ಬಾಕಿ, ಮುಂದಿನ ವಾರಕ್ಕೆ')), 'STL-011', 'warn'],
        ['TC-670', L('Romansiah, 28 Dec 2026 to 3 Jan 2027, order #1069 ₹950', 'ರೊಮಾನ್ಸಿಯಾ, 28 ಡಿಸೆಂ 2026–3 ಜನ 2027, #1069 ₹950'), L('One statement for the whole week across the year end: ₹950', 'ವರ್ಷಾಂತ್ಯ ದಾಟುವ ವಾರಕ್ಕೆ ಒಂದೇ ಹೇಳಿಕೆ: ₹950'), 'STL-015'],
        ['TC-232', L('Order placed Sun 13 Dec 23:59, delivered Mon 00:40', 'ಭಾನು 13 ಡಿಸೆಂ 23:59 ಆರ್ಡರ್, ಸೋಮ 00:40 ತಲುಪಿದೆ'), L('Counted in the week of the placed date: 7–13 Dec', 'ಆರ್ಡರ್ ದಿನಾಂಕದ ವಾರದಲ್ಲಿ: 7–13 ಡಿಸೆಂ'), '']]);
      return page(ctx, { ...base, body: `${range}<div class="row between wrap" style="--g:8px"><h2 class="section-title">${esc(rangeL(from, to))}</h2><span class="small muted"${P.tcAttr(s === 'normal' ? 'TC-664' : null)}>${L('Matches the Orders tab for the same week', 'ಅದೇ ವಾರದ ಆರ್ಡರ್ ಪಟ್ಟಿಗೆ ಹೊಂದುತ್ತದೆ')}</span></div>${lists}${tbl(ctx, cols, rows)}${exclNote}` });
    },
    mount(root) {
      const f = root.querySelector('[data-week]'); if (!f) return;
      const a = f.querySelector('[name=wfrom]'), b = f.querySelector('[name=wto]');
      const sync = () => b.setCustomValidity(a.value && b.value && b.value < a.value ? L('Week end is before the start', 'ವಾರದ ಕೊನೆ ಆರಂಭಕ್ಕಿಂತ ಮುಂಚೆ ಇದೆ') : '');
      f.addEventListener('input', sync, true); f.addEventListener('change', sync, true); sync();
      P.validate(f, (d) => P.setQ({ state: 'normal', from: d.wfrom, to: d.wto }));
    },
  });

  SCR({
    id: 'admin/settlement', order: 81, flow: 'F-O08', features: ['F-O08', 'F-O07'], title: ['Settlement for a restaurant', 'ರೆಸ್ಟೋರೆಂಟ್ ಸೆಟಲ್‌ಮೆಂಟ್'], tab: 'settlements', next: ['admin/settlements'],
    states: [
      { id: 'normal', label: 'Pending week', kind: 'data', tcs: [] },
      { id: 'invalid', label: 'Paid without a date', kind: 'validation', tcs: ['TC-667'] },
      { id: 'paid', label: 'Marked paid', kind: 'success', tcs: ['TC-226'] },
      { id: 'already', label: 'Already paid', kind: 'validation', tcs: ['TC-228', 'TC-665'] },
      { id: 'locked', label: 'Change to a paid week', kind: 'edge', tcs: ['TC-231', 'TC-661'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const key = ctx.q.k || (s === 'already' || s === 'locked' ? 'prameela' : 'babas-cafe');
      const from = ctx.q.from || WEEK[0], to = ctx.q.to || WEEK[1], x = stmt(key, from, to), back = ctx.href('admin/settlements', ctx.q.from ? { from, to } : {});
      const paidNow = s === 'paid';
      const status = paidNow ? 'paid' : x.status;
      const base = { title: kName(key), sub: rangeL(from, to), back, tab: 'settlements' };
      if (s === 'loading') return page(ctx, { ...base, body: P.ui.loading('detail', 2) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['this statement', 'ಈ ಹೇಳಿಕೆ']) });
      let top = '';
      if (paidNow) { const pd = dmy(ctx.q.pd || '2026-12-16'), pr = ctx.q.pr || 'HDFC0000123456'; top = P.banner('ok', `<b>${L(`Week marked Paid: ${P.money(x.pay)}`, `ವಾರ ಪಾವತಿ ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ: ${P.money(x.pay)}`)}</b><br>${esc(L(`Paid on ${pd}, bank reference ${pr}. Amount = delivered cash orders less refunds. The restaurant sees it under Payouts.`, `${pd} ರಂದು ಪಾವತಿ, ಬ್ಯಾಂಕ್ ಉಲ್ಲೇಖ ${pr}. ಮೊತ್ತ = ತಲುಪಿದ ನಗದು ಆರ್ಡರ್ ಮೈನಸ್ ಮರುಪಾವತಿ. ರೆಸ್ಟೋರೆಂಟ್ “ಪಾವತಿ” ಯಲ್ಲಿ ನೋಡುತ್ತದೆ.`))}`, { tc: 'TC-226' }); }
      if (s === 'already') top = P.banner('err', `<b>${L('This week is already paid', 'ಈ ವಾರ ಈಗಾಗಲೇ ಪಾವತಿಯಾಗಿದೆ')}</b><br>${L('Prameela 7–13 Dec was marked Paid on 15 Dec 2026. Marking it paid again is refused (STL-012 duplicates STL-002).', 'ಪ್ರಮೀಳಾ 7–13 ಡಿಸೆಂ ವಾರ 15 ಡಿಸೆಂ 2026 ರಂದು ಪಾವತಿಯಾಗಿದೆ. ಮತ್ತೆ ಪಾವತಿ ಗುರುತು ತಿರಸ್ಕೃತ (STL-012).')}`, { tc: ['TC-228', 'TC-665'], icon: 'ban' });
      if (s === 'locked') top = P.banner('warn', `<b>${L('Paid weeks cannot be changed', 'ಪಾವತಿಯಾದ ವಾರ ಬದಲಿಸಲಾಗದು')}</b><br>${L('Refund ₹60 on #1002 (CMP-016) came after this week was paid. It is not added here; it is taken from the next week, 14–20 Dec.', '#1002 ಮೇಲಿನ ₹60 ಮರುಪಾವತಿ (CMP-016) ವಾರ ಪಾವತಿಯ ನಂತರ ಬಂತು. ಇಲ್ಲಿ ಸೇರಿಸುವುದಿಲ್ಲ; ಮುಂದಿನ ವಾರ 14–20 ಡಿಸೆಂನಿಂದ ಕಡಿತ.')}`, { tc: ['TC-231', 'TC-661'], icon: 'lock' });
      const summary = sec(L('Statement', 'ಹೇಳಿಕೆ'), `<div class="row wrap" style="--g:8px">${sTag(status)}</div>${kv([[L('Delivered orders', 'ತಲುಪಿದ ಆರ್ಡರ್'), String(x.del.length)], [L('Cash items', 'ನಗದು ಐಟಂ'), P.money(x.cash)], [L('UPI items (paid to the platform)', 'UPI ಐಟಂ (ವೇದಿಕೆಗೆ ಪಾವತಿ)'), P.money(x.upi)], [L('Refunds on cash orders', 'ನಗದು ಆರ್ಡರ್ ಮರುಪಾವತಿ'), '− ' + P.money(x.refunds)]])}<hr class="hr"><div class="adm-total big"><span>${L('Payable to restaurant', 'ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಪಾವತಿ')}</span><span class="num">${P.money(x.pay)}</span></div>${status === 'paid' && !paidNow ? `<p class="small muted">${L('Paid on 15 Dec 2026 · ref ICIC0000987654', '15 ಡಿಸೆಂ 2026 ರಂದು ಪಾವತಿ · ಉಲ್ಲೇಖ ICIC0000987654')}</p>` : ''}`);
      const ordRows = x.del.concat(x.excluded).map((o) => ({ href: ctx.href('admin/order', { no: o.no }), cells: [`<b class="num">#${o.no}</b>`, `<span class="num">${esc(dt(o.placedAt))}</span>`, P.status(o.status), esc(payLabel(o.payment)), `<span class="num">${P.money(o.itemTotal)}</span>`, o.status === 'delivered' ? P.tag(L('Counted', 'ಎಣಿಕೆ'), 'ok') : P.tag(L('Not counted', 'ಎಣಿಕೆ ಇಲ್ಲ'), '')], m: `<div class="grow stack" style="--g:4px"><div class="row between"><b class="num">#${o.no}</b>${P.status(o.status)}</div><div class="row between small"><span>${esc(payLabel(o.payment))}</span><b class="num">${P.money(o.itemTotal)}</b></div></div>` }));
      const orders = sec(L('Orders this week', 'ಈ ವಾರದ ಆರ್ಡರ್‌ಗಳು'), ordRows.length ? tbl(ctx, [{ h: L('Order', 'ಆರ್ಡರ್') }, { h: L('Placed', 'ಸಮಯ') }, { h: L('Status', 'ಸ್ಥಿತಿ') }, { h: L('Payment', 'ಪಾವತಿ') }, { h: L('Items', 'ಐಟಂ'), cls: 'num' }, { h: '' }], ordRows) : `<p class="muted small">${L('No orders this week; the statement shows ₹0.', 'ಈ ವಾರ ಆರ್ಡರ್ ಇಲ್ಲ; ಹೇಳಿಕೆ ₹0.')}</p>`);
      const inv = s === 'invalid';
      const form = status === 'paid' ? `${P.btn(L('Mark paid', 'ಪಾವತಿ ಎಂದು ಗುರುತಿಸಿ'), { disabled: true, icon: 'lock', block: true })}${s === 'locked' ? `<p class="small muted mt-2">${L('Next week (14–20 Dec): ₹60 deducted for CMP-016.', 'ಮುಂದಿನ ವಾರ (14–20 ಡಿಸೆಂ): CMP-016 ಗೆ ₹60 ಕಡಿತ.')}</p>` : ''}`
        : `<form data-validate="manual" data-pay-form class="stack" style="--g:12px">${P.errSummary()}
          ${P.field({ name: 'pstatus', type: 'select', label: L('Status', 'ಸ್ಥಿತಿ'), required: true, value: 'paid', options: [['pending', L('Pending', 'ಬಾಕಿ')], ['paid', L('Paid', 'ಪಾವತಿಯಾಗಿದೆ')]] })}
          ${P.field({ name: 'pdate', type: 'date', label: L('Paid on', 'ಪಾವತಿ ದಿನಾಂಕ'), required: true, max: '2026-12-17', value: inv ? '' : '2026-12-16', error: inv ? L('Paid date required', 'ಪಾವತಿ ದಿನಾಂಕ ಕಡ್ಡಾಯ') : '', tc: inv ? 'TC-667' : null, msgs: { required: ['Paid date required', 'ಪಾವತಿ ದಿನಾಂಕ ಕಡ್ಡಾಯ'], max: ['The paid date cannot be in the future', 'ಪಾವತಿ ದಿನಾಂಕ ಭವಿಷ್ಯದಲ್ಲಿರಬಾರದು'] } })}
          ${P.field({ name: 'pref', label: L('Bank reference', 'ಬ್ಯಾಂಕ್ ಉಲ್ಲೇಖ'), required: true, value: inv ? 'HDFC0000123456' : 'HDFC0000123456', pattern: '[A-Za-z0-9]{8,22}', msgs: { required: ['Enter the bank reference', 'ಬ್ಯಾಂಕ್ ಉಲ್ಲೇಖ ನಮೂದಿಸಿ'], pattern: ['8 to 22 letters or digits', '8 ರಿಂದ 22 ಅಕ್ಷರ ಅಥವಾ ಅಂಕಿ'] } })}
          ${P.btn(L('Save', 'ಉಳಿಸಿ'), { type: 'submit', icon: 'check', block: true })}</form>`;
      return page(ctx, { ...base, body: `${top}<div class="adm-split"><div class="stack" style="--g:16px">${summary}${orders}</div>${sec(L('Payment', 'ಪಾವತಿ'), form)}</div>` });
    },
    mount(root) {
      const f = root.querySelector('[data-pay-form]'); if (!f) return;
      P.validate(f, (d) => {
        if (d.pstatus === 'paid') { P.setQ({ state: 'paid', pd: d.pdate, pr: d.pref.trim() }); return; }
        f.querySelector('.toast')?.remove(); f.insertAdjacentHTML('beforeend', P.ui.toast(L('Saved: the week stays Pending', 'ಉಳಿಸಲಾಗಿದೆ: ವಾರ ಬಾಕಿಯಾಗಿಯೇ ಇದೆ')));
      });
    },
  });

  /* ======================================================================
     Customers: list, search, block / unblock (F-O09)
     ====================================================================== */
  const nOrders = (id) => D.orders.filter((o) => o.customer === id);
  const openOf = (id) => D.orders.find((o) => o.customer === id && (o.status === 'placed' || ACTIVE.includes(o.status)));
  SCR({
    id: 'admin/customers', order: 90, flow: 'F-O09', features: ['F-O09'], title: ['Customers', 'ಗ್ರಾಹಕರು'], tab: 'customers',
    states: [
      { id: 'normal', label: 'All customers', kind: 'data', tcs: [] },
      { id: 'search', label: 'Search “Naik”', kind: 'data', tcs: [] },
      { id: 'block', label: 'Block: give a reason', kind: 'validation', tcs: [] },
      { id: 'blocked', label: 'Customer blocked', kind: 'success', tcs: ['TC-237', 'TC-238'] },
      { id: 'delete', label: 'Delete on request: details (proposed)', kind: 'validation', tcs: [] },
      { id: 'deleted', label: 'Account deleted on request (proposed)', kind: 'success', tcs: ['TC-706'] },
      { id: 'delete-active', label: 'Delete refused: order in progress (proposed)', kind: 'denied', tcs: ['TC-707'] },
      { id: 'empty', label: 'No match', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('Customers', 'ಗ್ರಾಹಕರು'), sub: L(`${D.customers.length} customers`, `${D.customers.length} ಗ್ರಾಹಕರು`), tab: 'customers' };
      const q = s === 'search' ? 'naik' : s === 'empty' ? 'zzz' : '';
      const search = `<div class="input">${ic('search')}<input type="search" data-search aria-label="${L('Search customers', 'ಗ್ರಾಹಕರನ್ನು ಹುಡುಕಿ')}" placeholder="${L('Name, phone or ID', 'ಹೆಸರು, ಫೋನ್ ಅಥವಾ ID')}" value="${s === 'search' ? 'Naik' : s === 'empty' ? 'zzz' : ''}"></div>`;
      if (s === 'loading') return page(ctx, { ...base, body: search + loadingBody('table', 8) });
      if (s === 'error') return page(ctx, { ...base, body: search + errBody(['customers', 'ಗ್ರಾಹಕರನ್ನು']) });
      if (s === 'empty') return page(ctx, { ...base, body: search + P.ui.empty({ icon: 'search-x', title: L('No customer matches “zzz”', '“zzz” ಗೆ ಹೊಂದುವ ಗ್ರಾಹಕರಿಲ್ಲ'), body: L('Try a name, a 10-digit phone number or an ID like CUS-004.', 'ಹೆಸರು, 10 ಅಂಕಿಯ ಫೋನ್ ಅಥವಾ CUS-004 ರೀತಿಯ ID ಪ್ರಯತ್ನಿಸಿ.'), action: P.btn(L('Clear search', 'ಹುಡುಕಾಟ ತೆರವು'), { kind: 'secondary', attrs: 'data-to-state="normal"' }) }) });
      const blockedId = s === 'blocked' ? ctx.q.c || 'CUS-004' : '';
      // Proposed 22 Dec (FR-C12-07, TC-706/707): until in-app deletion arrives in Part B, the operator deletes an account when the customer asks.
      const deletedId = s === 'deleted' ? ctx.q.c || 'CUS-011' : '';
      const list = D.customers.filter((c) => !q || (c.name + c.phone + c.id).toLowerCase().includes(q));
      const st = (c) => (c.id === deletedId ? P.tag(L('Deleted', 'ಅಳಿಸಲಾಗಿದೆ'), 'bad', 'user-x') : c.id === blockedId ? P.tag(L('Blocked', 'ನಿರ್ಬಂಧಿತ'), 'bad', 'ban') : P.tag(L('Active', 'ಸಕ್ರಿಯ'), 'ok'));
      const cname = (c) => (c.id === deletedId ? L('Deleted customer', 'ಅಳಿಸಿದ ಗ್ರಾಹಕ') : c.name);
      const cphone = (c) => (c.id === deletedId ? '-' : c.phone);
      const delBtn = (c) => P.btn(L('Delete on request', 'ವಿನಂತಿಯಂತೆ ಅಳಿಸಿ'), { kind: 'ghost', icon: 'user-x', href: ctx.href('admin/customers', { state: openOf(c.id) ? 'delete-active' : 'delete', c: c.id }) });
      const act = (c) => (c.id === deletedId ? '' : `<div class="row wrap" style="--g:6px">${c.id === blockedId ? P.btn(L('Unblock', 'ನಿರ್ಬಂಧ ತೆಗೆಯಿರಿ'), { kind: 'secondary', icon: 'circle-play', attrs: 'data-to-state="normal"' }) : P.btn(L('Block', 'ನಿರ್ಬಂಧಿಸಿ'), { kind: 'ghost', icon: 'ban', href: ctx.href('admin/customers', { state: 'block', c: c.id }) })}${delBtn(c)}</div>`);
      const rows = list.map((c) => { const os = nOrders(c.id); const last = os.map((o) => o.placedAt).sort().pop(); return {
        attrs: ` data-text="${esc((cname(c) + ' ' + cphone(c) + ' ' + c.id).toLowerCase())}"`,
        cells: [`<div class="row" style="--g:10px"><span class="avatar">${esc(ini(cname(c)))}</span><div><b>${esc(cname(c))}</b><div class="small muted">${c.id}</div></div></div>`, `<span class="num">${esc(cphone(c))}</span>`, `<span class="num">${os.length}</span>`, `<span class="num small">${last ? esc(dt(last)) : '-'}</span>`, st(c), act(c)],
        m: `<div class="grow stack" style="--g:4px"><div class="row between" style="--g:8px"><b>${esc(cname(c))}</b>${st(c)}</div><div class="small muted">${c.id} · ${esc(cphone(c))} · ${L(`${os.length} orders`, `${os.length} ಆರ್ಡರ್`)}</div><div>${act(c)}</div></div>` }; });
      const cols = [{ h: L('Customer', 'ಗ್ರಾಹಕ') }, { h: L('Phone', 'ಫೋನ್') }, { h: L('Orders', 'ಆರ್ಡರ್'), cls: 'num' }, { h: L('Last order', 'ಕೊನೆಯ ಆರ್ಡರ್'), cls: 'adm-wonly' }, { h: L('Status', 'ಸ್ಥಿತಿ') }, { h: '' }];
      let top = '', overlay = '';
      const bc = cust(ctx.q.c || 'CUS-004'), bOn = openOf(bc.id);
      if (s === 'blocked') { const why = ctx.q.why || L('repeated fake cash orders', 'ಪದೇಪದೇ ನಕಲಿ ನಗದು ಆರ್ಡರ್'); top = `<div class="stack" style="--g:10px">${P.banner('ok', `<b>${esc(L(`${bc.name} (${bc.id}) blocked`, `${bc.name} (${bc.id}) ನಿರ್ಬಂಧಿತ`))}</b><br>${esc(L(`Reason: ${why}. Logged with your name.`, `ಕಾರಣ: ${why}. ನಿಮ್ಮ ಹೆಸರಿನೊಂದಿಗೆ ದಾಖಲು.`))}`)}
        <div class="card flat pad small"${P.tcAttr('TC-237')}><b>${esc(L(`If ${bc.name} tries to order:`, `${bc.name} ಆರ್ಡರ್ ಮಾಡಲು ಪ್ರಯತ್ನಿಸಿದರೆ:`))}</b> ${L('refused with “Your account is on hold. Please call Honnavar support.”', '“ನಿಮ್ಮ ಖಾತೆ ತಡೆಹಿಡಿಯಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಹೊನ್ನಾವರ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.” ಎಂದು ತಿರಸ್ಕೃತ')}</div>
        <div class="card flat pad small"${P.tcAttr('TC-238')}><b>${L('Order on the way:', 'ದಾರಿಯಲ್ಲಿರುವ ಆರ್ಡರ್:')}</b> ${bOn ? esc(L(`#${bOn.no} (${kName(bOn.kitchen)}, ${P.statusLabel(bOn.status).toLowerCase()}) still completes; blocking stops only new orders.`, `#${bOn.no} (${kName(bOn.kitchen)}, ${P.statusLabel(bOn.status)}) ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ; ನಿರ್ಬಂಧ ಹೊಸ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾತ್ರ ತಡೆಯುತ್ತದೆ.`)) : L('none. Blocking stops new orders only.', 'ಯಾವುದೂ ಇಲ್ಲ. ನಿರ್ಬಂಧ ಹೊಸ ಆರ್ಡರ್‌ಗಳನ್ನು ಮಾತ್ರ ತಡೆಯುತ್ತದೆ.')}</div></div>`; }
      if (s === 'block') overlay = P.ui.sheet(`<form data-validate="manual" data-block-form class="stack" style="--g:14px"><h2 class="modal-h">${esc(L(`Block ${bc.name} (${bc.id})?`, `${bc.name} (${bc.id}) ನಿರ್ಬಂಧಿಸಬೇಕೇ?`))}</h2><p class="small muted">${esc(L(`${bc.name} will not be able to place new orders.${bOn ? ` The order on the way (#${bOn.no}) still completes.` : ''}`, `ಅವರು ಹೊಸ ಆರ್ಡರ್ ಮಾಡಲಾಗದು.${bOn ? ` ದಾರಿಯಲ್ಲಿರುವ #${bOn.no} ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ.` : ''}`))}</p>${P.errSummary()}
        ${P.field({ name: 'breason', type: 'textarea', rows: 3, label: L('Reason', 'ಕಾರಣ'), required: true, value: '', maxlength: 300, error: ctx.q.c ? '' : L('Enter a reason to block', 'ನಿರ್ಬಂಧಕ್ಕೆ ಕಾರಣ ನಮೂದಿಸಿ'), msgs: { required: ['Enter a reason to block', 'ನಿರ್ಬಂಧಕ್ಕೆ ಕಾರಣ ನಮೂದಿಸಿ'] } })}
        <div class="row wrap" style="--g:8px;justify-content:flex-end">${P.btn(L('Cancel', 'ರದ್ದುಮಾಡಿ'), { kind: 'ghost', attrs: 'data-to-state="normal"' })}${P.btn(L('Block', 'ನಿರ್ಬಂಧಿಸಿ'), { kind: 'danger', type: 'submit', icon: 'ban' })}</div></form>`);
      const dc = cust(ctx.q.c || 'CUS-011'), dPast = nOrders(dc.id).map((o) => '#' + o.no);
      if (s === 'deleted') { const via = { call: L('phone call', 'ಫೋನ್ ಕರೆ'), whatsapp: L('WhatsApp message', 'ವಾಟ್ಸ್‌ಆ್ಯಪ್ ಸಂದೇಶ'), email: L('email', 'ಇಮೇಲ್') }[ctx.q.via || 'call'] || ctx.q.via, why = ctx.q.why || L('No longer uses the service', 'ಸೇವೆಯನ್ನು ಇನ್ನು ಬಳಸುವುದಿಲ್ಲ'); top = `<div class="stack" style="--g:10px">${P.banner('ok', `<b>${esc(L(`Account deleted: ${dc.name} (${dc.id})`, `ಖಾತೆ ಅಳಿಸಲಾಗಿದೆ: ${dc.name} (${dc.id})`))}</b><br>${L('Name, phone number, saved addresses and voice notes removed. Every session ended, so this account cannot be signed in to again.', 'ಹೆಸರು, ಫೋನ್ ಸಂಖ್ಯೆ, ಉಳಿಸಿದ ವಿಳಾಸಗಳು ಮತ್ತು ಧ್ವನಿ ಟಿಪ್ಪಣಿಗಳನ್ನು ತೆಗೆದುಹಾಕಲಾಗಿದೆ. ಎಲ್ಲಾ ಸೆಷನ್‌ಗಳು ಮುಗಿದಿವೆ, ಈ ಖಾತೆಗೆ ಮತ್ತೆ ಸೈನ್ ಇನ್ ಆಗಲು ಸಾಧ್ಯವಿಲ್ಲ.')}`, { tc: 'TC-706', icon: 'user-x' })}
        <div class="card flat pad small"${P.tcAttr('TC-706')}><b>${dPast.length ? L(`Past orders ${dPast.join(', ')}:`, `ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು ${dPast.join(', ')}:`) : L('Past orders:', 'ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು:')}</b> ${dPast.length ? L('kept for the records and shown as “Deleted customer”, with no name, phone or address.', 'ದಾಖಲೆಗಾಗಿ ಉಳಿಸಲಾಗಿದೆ ಮತ್ತು ಹೆಸರು, ಫೋನ್ ಅಥವಾ ವಿಳಾಸವಿಲ್ಲದೆ “ಅಳಿಸಿದ ಗ್ರಾಹಕ” ಎಂದು ತೋರಿಸಲಾಗುತ್ತದೆ.') : L('none.', 'ಯಾವುದೂ ಇಲ್ಲ.')}</div>
        <div class="card flat pad small"${P.tcAttr('TC-706')}><b>${L('Logged:', 'ದಾಖಲಿಸಲಾಗಿದೆ:')}</b> ${esc(L(`request by ${via} on 17 Dec, 11:20 · reason “${why}” · deleted by ${opName()}.`, `ಡಿಸೆಂ 17, 11:20 ರ ${via} ವಿನಂತಿ · ಕಾರಣ “${why}” · ಅಳಿಸಿದವರು ${opName()}.`))}</div></div>`; }
      if (s === 'delete') overlay = P.ui.sheet(`<form data-validate="manual" data-del-form class="stack" style="--g:14px"><h2 class="modal-h">${esc(L(`Delete ${dc.name} (${dc.id}) on request?`, `${dc.name} (${dc.id}) ಅವರ ವಿನಂತಿಯಂತೆ ಅಳಿಸಬೇಕೇ?`))}</h2>
        <p class="small muted">${L('The name, phone, addresses and voice notes are removed and every session ends. Past orders stay for the records as “Deleted customer”. This cannot be undone.', 'ಅವರ ಹೆಸರು, ಫೋನ್, ವಿಳಾಸಗಳು ಮತ್ತು ಧ್ವನಿ ಟಿಪ್ಪಣಿಗಳನ್ನು ತೆಗೆದುಹಾಕಲಾಗುತ್ತದೆ ಮತ್ತು ಎಲ್ಲಾ ಸೆಷನ್‌ಗಳು ಮುಗಿಯುತ್ತವೆ. ಹಿಂದಿನ ಆರ್ಡರ್‌ಗಳು “ಅಳಿಸಿದ ಗ್ರಾಹಕ” ಎಂದು ದಾಖಲೆಗಾಗಿ ಉಳಿಯುತ್ತವೆ. ಇದನ್ನು ಹಿಂತಿರುಗಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.')}</p>${P.errSummary()}
        ${P.field({ name: 'dvia', type: 'select', label: L('How the customer asked', 'ಗ್ರಾಹಕರು ಹೇಗೆ ಕೇಳಿದರು'), required: true, value: 'call', options: [['call', L('Phone call to support', 'ಬೆಂಬಲಕ್ಕೆ ಫೋನ್ ಕರೆ')], ['whatsapp', L('WhatsApp message', 'ವಾಟ್ಸ್‌ಆ್ಯಪ್ ಸಂದೇಶ')], ['email', L('Email', 'ಇಮೇಲ್')]] })}
        ${P.field({ name: 'dreason', type: 'textarea', rows: 3, label: L('Reason given', 'ನೀಡಿದ ಕಾರಣ'), required: true, value: '', maxlength: 300, error: ctx.q.c ? '' : L('Enter the reason the customer gave', 'ಗ್ರಾಹಕರು ನೀಡಿದ ಕಾರಣ ನಮೂದಿಸಿ'), msgs: { required: ['Enter the reason the customer gave', 'ಗ್ರಾಹಕರು ನೀಡಿದ ಕಾರಣ ನಮೂದಿಸಿ'] } })}
        <div class="row wrap" style="--g:8px;justify-content:flex-end">${P.btn(L('Cancel', 'ರದ್ದುಮಾಡಿ'), { kind: 'ghost', attrs: 'data-to-state="normal"' })}${P.btn(L('Delete account', 'ಖಾತೆ ಅಳಿಸಿ'), { kind: 'danger', type: 'submit', icon: 'user-x' })}</div></form>`);
      if (s === 'delete-active') { const ac = cust(ctx.q.c || 'CUS-007'), ao = openOf(ac.id), an = ao ? ao.no : 1027; overlay = P.ui.sheet(`<div class="stack" style="--g:14px"><h2 class="modal-h">${esc(L(`${ac.name} (${ac.id}) cannot be deleted yet`, `${ac.name} (${ac.id}) ಅವರನ್ನು ಈಗ ಅಳಿಸಲಾಗದು`))}</h2>
        ${P.banner('err', `<b>${L(`Refused: order #${an} is still open`, `ತಿರಸ್ಕರಿಸಲಾಗಿದೆ: ಆರ್ಡರ್ #${an} ಇನ್ನೂ ತೆರೆದಿದೆ`)}</b><br>${L('Delete the account after the order is delivered or cancelled. Nothing was deleted.', 'ಆರ್ಡರ್ ತಲುಪಿದ ಅಥವಾ ರದ್ದಾದ ನಂತರ ಖಾತೆ ಅಳಿಸಿ. ಏನನ್ನೂ ಅಳಿಸಲಾಗಿಲ್ಲ.')}`, { tc: 'TC-707', icon: 'shield-x' })}
        <div class="row wrap" style="--g:8px;justify-content:flex-end">${P.btn(L(`Open order #${an}`, `ಆರ್ಡರ್ #${an} ತೆರೆಯಿರಿ`), { kind: 'secondary', href: ctx.href('admin/order', { no: an }) })}${P.btn(L('Close', 'ಮುಚ್ಚಿ'), { attrs: 'data-to-state="normal"' })}</div></div>`); }
      return page(ctx, { ...base, body: `${top}${search}${tbl(ctx, cols, rows)}`, overlay });
    },
    mount(root) {
      const i = root.querySelector('[data-search]');
      const bf = root.querySelector('[data-block-form]'); if (bf) P.validate(bf, (d) => P.setQ({ state: 'blocked', why: (d.breason || '').trim() }));
      const df = root.querySelector('[data-del-form]'); if (df) P.validate(df, (d) => P.setQ({ state: 'deleted', why: (d.dreason || '').trim(), via: d.dvia }));
      i?.addEventListener('input', () => { const q = i.value.trim().toLowerCase(); root.querySelectorAll('[data-text]').forEach((r) => { r.style.display = !q || r.dataset.text.includes(q) ? '' : 'none'; }); });
    },
  });

  /* ======================================================================
     Reports (F-O09, PRD success metrics)
     ====================================================================== */
  SCR({
    id: 'admin/reports', order: 91, flow: 'F-O09', features: ['F-O09'], title: ['Reports', 'ವರದಿಗಳು'], tab: 'reports',
    states: [
      { id: 'normal', label: 'Week report', kind: 'data', tcs: ['TC-233'] },
      { id: 'invalid', label: 'End date before start', kind: 'validation', tcs: ['TC-234'] },
      { id: 'empty', label: 'Range with no data', kind: 'empty', tcs: ['TC-235'] },
      { id: 'deleted', label: 'Deleted account in repeats', kind: 'edge', tcs: ['TC-239'] },
      { id: 'denied', label: 'Restaurant login opens Reports', kind: 'denied', tcs: ['TC-236'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('Reports', 'ವರದಿಗಳು'), sub: L('Orders, delivery time, ratings and repeat customers', 'ಆರ್ಡರ್, ಡೆಲಿವರಿ ಸಮಯ, ರೇಟಿಂಗ್ ಮತ್ತು ಮರಳಿ ಬರುವ ಗ್ರಾಹಕರು'), tab: 'reports' };
      if (s === 'denied') return page(ctx, { ...base, noTabs: true, body: P.ui.denied({ title: L('Reports are for operators only', 'ವರದಿಗಳು ಆಪರೇಟರ್‌ಗಳಿಗೆ ಮಾತ್ರ'), body: L("Imran (9000000304, Romansiah) is signed in with a restaurant login. Opening Reports was refused; restaurants see their own daily orders and weekly payout in the Restaurant app.", 'ಇಮ್ರಾನ್ (9000000304, ರೊಮಾನ್ಸಿಯಾ) ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್‌ನಿಂದ ಸೈನ್ ಇನ್. ವರದಿ ತೆರೆಯುವುದು ತಿರಸ್ಕೃತ; ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ತಮ್ಮ ದೈನಂದಿನ ಆರ್ಡರ್ ಮತ್ತು ವಾರದ ಪಾವತಿಯನ್ನು ರೆಸ್ಟೋರೆಂಟ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ನೋಡುತ್ತವೆ.'), tc: 'TC-236', action: P.btn(L('Sign in as operator', 'ಆಪರೇಟರ್ ಆಗಿ ಸೈನ್ ಇನ್'), { href: ctx.href('admin/login'), icon: 'log-in' }) }) });
      const inv = s === 'invalid';
      const from = s === 'empty' ? '2027-01-04' : ctx.q.from || '2026-12-07', to = inv ? '2026-12-01' : s === 'empty' ? '2027-01-10' : ctx.q.to || '2026-12-13';
      const emp = s === 'empty' || !D.orders.some((o) => o.placedAt.slice(0, 10) >= from && o.placedAt.slice(0, 10) <= to);
      const range = `<form data-validate="manual" data-range class="row wrap top" style="--g:10px;align-items:flex-end">${P.field({ name: 'rfrom', type: 'date', label: L('From', 'ಇಂದ'), required: true, value: from, msgs: { required: ['Enter the start date', 'ಆರಂಭ ದಿನಾಂಕ ನಮೂದಿಸಿ'] } })}${P.field({ name: 'rto', type: 'date', label: L('To', 'ವರೆಗೆ'), required: true, value: to, error: inv ? L('The end date cannot be before the start date', 'ಕೊನೆಯ ದಿನಾಂಕ ಆರಂಭಕ್ಕಿಂತ ಮುಂಚೆ ಇರಬಾರದು') : '', tc: inv ? 'TC-234' : null, msgs: { required: ['Enter the end date', 'ಕೊನೆಯ ದಿನಾಂಕ ನಮೂದಿಸಿ'] } })}${P.btn(L('Run report', 'ವರದಿ ನೋಡಿ'), { type: 'submit', kind: 'secondary', icon: 'chart-column' })}</form>`;
      if (s === 'loading') return page(ctx, { ...base, body: range + P.ui.loading('cards', 3) });
      if (s === 'error') return page(ctx, { ...base, body: range + errBody(['the report', 'ವರದಿ']) });
      if (inv) return page(ctx, { ...base, body: range + P.banner('err', L('Report not run: pick an end date on or after 7 Dec 2026.', 'ವರದಿ ನಡೆದಿಲ್ಲ: 7 ಡಿಸೆಂ 2026 ಅಥವಾ ನಂತರದ ಕೊನೆಯ ದಿನಾಂಕ ಆರಿಸಿ.'), { tc: 'TC-234' }) });
      const os = emp ? [] : D.orders.filter((o) => o.placedAt.slice(0, 10) >= from && o.placedAt.slice(0, 10) <= to);
      const del = os.filter((o) => o.status === 'delivered');
      const by = {}; os.forEach((o) => { by[o.customer] = (by[o.customer] || 0) + 1; });
      const custs = Object.keys(by).length, rep = Object.values(by).filter((n) => n > 1).length + (s === 'deleted' ? 1 : 0);
      const kpi = (v, k, tc) => `<div class="card flat kpi"${P.tcAttr(tc)}><div class="v num">${v}</div><div class="k">${esc(k)}</div></div>`;
      const tcs = s === 'normal' ? 'TC-233' : emp ? 'TC-235' : null;
      const kpis = `<div class="adm-kpis">${kpi(os.length, L('Orders placed', 'ಆರ್ಡರ್‌ಗಳು'), tcs)}${kpi(del.length, L('Delivered', 'ತಲುಪಿದೆ'), tcs)}${kpi(emp ? '0 min' : '34 min', L('Average delivery time (target 40)', 'ಸರಾಸರಿ ಡೆಲಿವರಿ ಸಮಯ (ಗುರಿ 40)'), tcs)}${kpi(emp ? '0.0 ★' : '4.3 ★', L(emp ? 'Average rating (0 ratings)' : 'Average rating (9 ratings)', emp ? 'ಸರಾಸರಿ ರೇಟಿಂಗ್ (0)' : 'ಸರಾಸರಿ ರೇಟಿಂಗ್ (9 ರೇಟಿಂಗ್)'), tcs)}${kpi(`${rep} / ${custs + (s === 'deleted' ? 1 : 0)}`, L('Repeat customers', 'ಮರಳಿ ಬಂದ ಗ್ರಾಹಕರು'), s === 'deleted' ? 'TC-239' : tcs)}</div>`;
      const top = emp ? P.banner('info', L('No orders in this range: every figure is zero. Nothing is wrong.', 'ಈ ಅವಧಿಯಲ್ಲಿ ಆರ್ಡರ್ ಇಲ್ಲ: ಎಲ್ಲವೂ ಸೊನ್ನೆ. ಯಾವುದೇ ದೋಷವಿಲ್ಲ.'), { tc: 'TC-235' }) : s === 'deleted' ? `<div class="card flat pad small"${P.tcAttr('TC-239')}>${ic('user-round-x', 'i-14')} ${L('One repeat customer deleted their account (DEL-001). They are still counted, shown as “Deleted customer” with no name or phone.', 'ಒಬ್ಬ ಮರಳಿ ಬಂದ ಗ್ರಾಹಕರು ಖಾತೆ ಅಳಿಸಿದ್ದಾರೆ (DEL-001). ಅವರನ್ನು ಎಣಿಸಲಾಗುತ್ತದೆ, ಹೆಸರು ಅಥವಾ ಫೋನ್ ಇಲ್ಲದೆ “ಅಳಿಸಿದ ಗ್ರಾಹಕ” ಎಂದು ತೋರಿಸಲಾಗುತ್ತದೆ.')}</div>` : '';
      const keys = [...new Set(os.map((o) => o.kitchen))];
      const max = Math.max(1, ...keys.map((k) => os.filter((o) => o.kitchen === k).length));
      const rows = keys.map((k) => { const ko = os.filter((o) => o.kitchen === k); const kd = ko.filter((o) => o.status === 'delivered').length; return {
        cells: [`<b>${esc(kName(k))}</b>`, `<span class="num">${ko.length}</span>`, `<span class="num">${kd}</span>`, `<span class="num">${ko.length - kd}</span>`, `<div class="adm-bar" style="min-width:90px"><span style="width:${Math.round((ko.length / max) * 100)}%"></span></div>`],
        m: `<div class="grow stack" style="--g:6px"><div class="row between"><b>${esc(kName(k))}</b><span class="num small">${ko.length} · ${L('delivered', 'ತಲುಪಿದೆ')} ${kd}</span></div><div class="adm-bar"><span style="width:${Math.round((ko.length / max) * 100)}%"></span></div></div>` }; });
      const repeats = s === 'deleted' ? sec(L('Repeat customers', 'ಮರಳಿ ಬಂದ ಗ್ರಾಹಕರು'), `<div class="card flat adm-mlist">${Object.entries(by).filter(([, n]) => n > 1).slice(0, 3).map(([id, n]) => `<div class="adm-mrow"><span class="grow">${esc(cust(id).name)} <span class="muted small">${id}</span></span><span class="num">${n}</span></div>`).join('')}<div class="adm-mrow"${P.tcAttr('TC-239')}><span class="grow"><i>${L('Deleted customer', 'ಅಳಿಸಿದ ಗ್ರಾಹಕ')}</i> <span class="muted small">DEL-001</span></span><span class="num">3</span></div></div>`) : '';
      const table = keys.length ? sec(L('By restaurant', 'ರೆಸ್ಟೋರೆಂಟ್ ಪ್ರಕಾರ'), tbl(ctx, [{ h: L('Restaurant', 'ರೆಸ್ಟೋರೆಂಟ್') }, { h: L('Orders', 'ಆರ್ಡರ್'), cls: 'num' }, { h: L('Delivered', 'ತಲುಪಿದೆ'), cls: 'num' }, { h: L('Not delivered', 'ತಲುಪಿಲ್ಲ'), cls: 'num' }, { h: L('Share', 'ಪಾಲು') }], rows)) : '';
      return page(ctx, { ...base, body: `${range}${top}${kpis}${repeats}${table}` });
    },
    mount(root) {
      const f = root.querySelector('[data-range]'); if (!f) return;
      const a = f.querySelector('[name=rfrom]'), b = f.querySelector('[name=rto]');
      const sync = () => b.setCustomValidity(a.value && b.value && b.value < a.value ? L('The end date cannot be before the start date', 'ಕೊನೆಯ ದಿನಾಂಕ ಆರಂಭಕ್ಕಿಂತ ಮುಂಚೆ ಇರಬಾರದು') : '');
      f.addEventListener('input', sync, true); f.addEventListener('change', sync, true); sync();
      P.validate(f, (d) => P.setQ({ state: 'normal', from: d.rfrom, to: d.rto }));
    },
  });

  /* ======================================================================
     System: backups, monitoring, sign-in audit (TC-283, TC-288)
     ====================================================================== */
  SCR({
    id: 'admin/system', order: 95, flow: 'F-O09', features: ['F-X07'], title: ['Security, backups and monitoring', 'ಸುರಕ್ಷತೆ, ಬ್ಯಾಕಪ್ ಮತ್ತು ಮೇಲ್ವಿಚಾರಣೆ'], tab: 'system',
    states: [
      { id: 'normal', label: 'All healthy', kind: 'data', tcs: ['TC-283', 'TC-288'] },
      { id: 'restoring', label: 'Restore test running', kind: 'loading', tcs: [] },
      { id: 'restored', label: 'Restore test passed', kind: 'success', tcs: ['TC-283'] },
      { id: 'incident', label: 'New error reported', kind: 'edge', tcs: ['TC-288'] },
      { id: 'protection', label: 'Encryption, limits and change history (proposed)', kind: 'data', tcs: ['TC-708', 'TC-709', 'TC-710', 'TC-711'] },
      { id: 'messages-down', label: 'SMS and WhatsApp down (proposed)', kind: 'edge', tcs: ['TC-712'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const base = { title: L('System', 'ಸಿಸ್ಟಂ'), sub: L('Security, backups and monitoring', 'ಸುರಕ್ಷತೆ, ಬ್ಯಾಕಪ್ ಮತ್ತು ಮೇಲ್ವಿಚಾರಣೆ'), tab: 'system' };
      if (s === 'loading') return page(ctx, { ...base, body: P.ui.loading('detail', 3) });
      if (s === 'error') return page(ctx, { ...base, body: errBody(['system status', 'ಸಿಸ್ಟಂ ಸ್ಥಿತಿ']) });
      const row = (icn, t, sub, right, tc) => `<div class="adm-mrow"${P.tcAttr(tc)}>${ic(icn)}<div class="grow"><b>${t}</b><div class="small muted">${sub}</div></div>${right || ''}</div>`;
      const restoreBtn = s === 'restoring' ? P.btn(L('Restoring to test database…', 'ಪರೀಕ್ಷಾ ಡೇಟಾಬೇಸ್‌ಗೆ ಮರುಸ್ಥಾಪನೆ…'), { disabled: true, icon: 'loader-circle' }) : P.btn(L('Run restore test now', 'ಈಗ ಮರುಸ್ಥಾಪನೆ ಪರೀಕ್ಷೆ'), { kind: 'secondary', icon: 'database', attrs: 'data-to-state="restoring"' });
      const restoredWhen = s === 'restored' ? L('Today 19:48', 'ಇಂದು 19:48') : L('14 Dec 2026, 03:10', '14 ಡಿಸೆಂ 2026, 03:10');
      const backups = sec(L('Backups', 'ಬ್ಯಾಕಪ್'), `${s === 'restored' ? P.banner('ok', `<b>${L('Restore test passed', 'ಮರುಸ್ಥಾಪನೆ ಪರೀಕ್ಷೆ ಯಶಸ್ವಿ')}</b><br>${L("Today's 02:00 backup was restored to the test database. Data matches: orders 36/36, customers 20/20, restaurants 11/11, riders 9/9.", 'ಇಂದಿನ 02:00 ಬ್ಯಾಕಪ್ ಪರೀಕ್ಷಾ ಡೇಟಾಬೇಸ್‌ಗೆ ಮರುಸ್ಥಾಪಿಸಲಾಗಿದೆ. ಡೇಟಾ ಹೊಂದುತ್ತದೆ: ಆರ್ಡರ್ 36/36, ಗ್ರಾಹಕರು 20/20, ರೆಸ್ಟೋರೆಂಟ್ 11/11, ರೈಡರ್ 9/9.')}`, { tc: 'TC-283' }) : ''}
        <div class="card flat adm-mlist">${row('hard-drive', L('Daily backup', 'ದೈನಂದಿನ ಬ್ಯಾಕಪ್'), L('Every day at 02:00 · last: today 02:00, 41 MB, kept 30 days', 'ಪ್ರತಿದಿನ 02:00 · ಕೊನೆಯದು: ಇಂದು 02:00, 41 MB, 30 ದಿನ ಇಡಲಾಗುತ್ತದೆ'), P.tag(L('OK', 'ಸರಿ'), 'ok', 'circle-check'))}
        ${row('database', L('Last restore test', 'ಕೊನೆಯ ಮರುಸ್ಥಾಪನೆ ಪರೀಕ್ಷೆ'), `${esc(restoredWhen)} · ${L('restored to a test database; row counts and totals match', 'ಪರೀಕ್ಷಾ ಡೇಟಾಬೇಸ್‌ಗೆ ಮರುಸ್ಥಾಪನೆ; ಸಾಲು ಸಂಖ್ಯೆ ಮತ್ತು ಒಟ್ಟು ಹೊಂದುತ್ತದೆ')}`, P.tag(L('Data matches', 'ಡೇಟಾ ಹೊಂದುತ್ತದೆ'), 'ok', 'circle-check'), s === 'normal' ? 'TC-283' : null)}</div>${restoreBtn}`);
      const inc = s === 'incident';
      const mon = sec(L('Error monitoring', 'ದೋಷ ಮೇಲ್ವಿಚಾರಣೆ'), `${inc ? P.banner('warn', `<b>${L('New error: checkout page, 3 times in 10 minutes', 'ಹೊಸ ದೋಷ: ಚೆಕ್‌ಔಟ್ ಪುಟ, 10 ನಿಮಿಷದಲ್ಲಿ 3 ಬಾರಿ')}</b><br>${L('Happened 19:30:05; reported here at 19:31:12 (within minutes). The team was emailed.', '19:30:05 ಕ್ಕೆ ಸಂಭವಿಸಿದೆ; 19:31:12 ಕ್ಕೆ ಇಲ್ಲಿ ವರದಿ (ನಿಮಿಷಗಳಲ್ಲಿ). ತಂಡಕ್ಕೆ ಇಮೇಲ್ ಹೋಗಿದೆ.')}`, { tc: 'TC-288', icon: 'bug' }) : ''}
        <div class="card flat adm-mlist">${row('activity', L('Error reporting', 'ದೋಷ ವರದಿ'), L('On for all four apps and the server', 'ನಾಲ್ಕೂ ಆ್ಯಪ್ ಮತ್ತು ಸರ್ವರ್‌ಗೆ ಚಾಲೂ'), P.tag(L('On', 'ಚಾಲೂ'), 'ok'))}
        ${row('bug', L('Last test error', 'ಕೊನೆಯ ಪರೀಕ್ಷಾ ದೋಷ'), L('Forced at 19:30:05 · appeared in monitoring at 19:31:12 (1 min)', '19:30:05 ಕ್ಕೆ ಬಲವಂತವಾಗಿ · 19:31:12 ಕ್ಕೆ ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ (1 ನಿಮಿಷ)'), P.tag(L('Seen', 'ಕಂಡಿದೆ'), 'ok', 'eye'), s === 'normal' ? 'TC-288' : null)}
        ${row('server', L('Open errors', 'ತೆರೆದ ದೋಷಗಳು'), inc ? L('1 new, checkout page', '1 ಹೊಸದು, ಚೆಕ್‌ಔಟ್ ಪುಟ') : L('None in the last 24 hours', 'ಕಳೆದ 24 ಗಂಟೆಯಲ್ಲಿ ಇಲ್ಲ'), inc ? P.tag('1', 'warn') : P.tag('0', 'ok'))}</div>`);
      const audit = [['19:02', 'Operations Admin · 9000000001', L('Operator console', 'ಆಪರೇಟರ್ ಕನ್ಸೋಲ್'), 'ok', L('Signed in', 'ಸೈನ್ ಇನ್')], ['18:55', 'Ganesh · 9000000301', L('Operator console', 'ಆಪರೇಟರ್ ಕನ್ಸೋಲ್'), 'bad', L('Refused: restaurant login', 'ತಿರಸ್ಕೃತ: ರೆಸ್ಟೋರೆಂಟ್ ಲಾಗಿನ್')], ['18:40', '9000009999', L('Rider app', 'ರೈಡರ್ ಆ್ಯಪ್'), 'bad', L('Refused: not a rider', 'ತಿರಸ್ಕೃತ: ರೈಡರ್ ಅಲ್ಲ')], ['18:31', 'ಗಣಪತಿ ಹೆಗಡೆ · 9000002104', L('Customer app', 'ಗ್ರಾಹಕ ಆ್ಯಪ್'), 'warn', L('Locked 30 min: 5 wrong codes', '30 ನಿಮಿಷ ಲಾಕ್: 5 ತಪ್ಪು ಕೋಡ್')], ['18:10', 'Ravi Naik · 9000000201', L('Rider app', 'ರೈಡರ್ ಆ್ಯಪ್'), 'ok', L('Signed in', 'ಸೈನ್ ಇನ್')]];
      const auditRows = audit.map(([t, who, app, k, res]) => ({ cells: [`<span class="num">${t}</span>`, esc(who), esc(app), P.tag(res, k)], m: `<div class="grow stack" style="--g:4px"><div class="row between"><b class="small">${esc(who)}</b><span class="num small muted">${t}</span></div><div class="row between wrap" style="--g:6px"><span class="small muted">${esc(app)}</span>${P.tag(res, k)}</div></div>` }));
      const sec3 = sec(L('Security and sign-in audit', 'ಸುರಕ್ಷತೆ ಮತ್ತು ಸೈನ್ ಇನ್ ದಾಖಲೆ'), `${kv([[L('Sign-in', 'ಸೈನ್ ಇನ್'), L('Mobile number and 6-digit code; no passwords', 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು 6 ಅಂಕಿಯ ಕೋಡ್; ಪಾಸ್‌ವರ್ಡ್ ಇಲ್ಲ')], [L('Lock', 'ಲಾಕ್'), L('30 minutes after 5 wrong codes', '5 ತಪ್ಪು ಕೋಡ್ ನಂತರ 30 ನಿಮಿಷ')], [L('Sessions', 'ಸೆಷನ್'), L('Each app separate; end after 30 days unused', 'ಪ್ರತಿ ಆ್ಯಪ್ ಪ್ರತ್ಯೇಕ; 30 ದಿನ ಬಳಸದಿದ್ದರೆ ಮುಗಿಯುತ್ತದೆ')]])}${tbl(ctx, [{ h: L('Time', 'ಸಮಯ') }, { h: L('Who', 'ಯಾರು') }, { h: L('App', 'ಆ್ಯಪ್') }, { h: L('Result', 'ಫಲಿತಾಂಶ') }], auditRows)}`);
      // Proposed 23 Dec (TC-708 to TC-712): encryption, request limits, change history and messages kept while providers are down.
      const pr = s === 'protection';
      const prot = sec(L('Encryption and request limits', 'ಗೂಢಲಿಪೀಕರಣ ಮತ್ತು ವಿನಂತಿ ಮಿತಿ'), `<div class="card flat adm-mlist">
        ${row('lock', L('HTTPS only', 'HTTPS ಮಾತ್ರ'), L('All four apps and the server; a page opened with http:// is sent to https://', 'ನಾಲ್ಕೂ ಆ್ಯಪ್ ಮತ್ತು ಸರ್ವರ್; http:// ನಲ್ಲಿ ತೆರೆದ ಪುಟ https:// ಗೆ ಹೋಗುತ್ತದೆ'), P.tag(L('On', 'ಚಾಲೂ'), 'ok', 'check'), pr ? 'TC-708' : null)}
        ${row('shield-check', L('Encrypted at rest', 'ಸಂಗ್ರಹದಲ್ಲಿ ಗೂಢಲಿಪೀಕರಣ'), L('Database and daily backups, at the host (AES-256); checked 14 Dec 2026', 'ಡೇಟಾಬೇಸ್ ಮತ್ತು ದೈನಂದಿನ ಬ್ಯಾಕಪ್, ಹೋಸ್ಟ್‌ನಲ್ಲಿ (AES-256); 14 ಡಿಸೆಂ 2026 ರಂದು ಪರಿಶೀಲಿಸಲಾಗಿದೆ'), P.tag(L('On', 'ಚಾಲೂ'), 'ok', 'check'), pr ? 'TC-709' : null)}
        ${row('gauge', L('Request limits', 'ವಿನಂತಿ ಮಿತಿ'), L('30 order attempts a minute per account (to confirm); sign-in codes 3 per 15 minutes. Today: 1 account paused for a minute at 18:47', 'ಪ್ರತಿ ಖಾತೆಗೆ ನಿಮಿಷಕ್ಕೆ 30 ಆರ್ಡರ್ ಪ್ರಯತ್ನ (ದೃಢೀಕರಿಸಬೇಕು); ಸೈನ್ ಇನ್ ಕೋಡ್ 15 ನಿಮಿಷಕ್ಕೆ 3. ಇಂದು: 18:47 ಕ್ಕೆ 1 ಖಾತೆ ಒಂದು ನಿಮಿಷ ತಡೆಯಲಾಗಿದೆ'), P.tag(L('On', 'ಚಾಲೂ'), 'ok', 'check'), pr ? 'TC-711' : null)}</div>`);
      const changes = [[L('16 Dec 18:52', '16 ಡಿಸೆಂ 18:52'), 'Operations Admin', L('Rider RDR-003 (Prakash Shet): Active → Inactive', 'ರೈಡರ್ RDR-003 (ಪ್ರಕಾಶ್ ಶೇಟ್): ಸಕ್ರಿಯ → ನಿಷ್ಕ್ರಿಯ'), L('Vehicle under repair this week', 'ಈ ವಾರ ವಾಹನ ದುರಸ್ತಿಯಲ್ಲಿದೆ')],
        [L('16 Dec 18:30', '16 ಡಿಸೆಂ 18:30'), 'Operations Admin', L("Role: 9000000309 (Vanita) added as Sharavathi Home Meals' sign-in", 'ಪಾತ್ರ: 9000000309 (ವನಿತಾ) ಶರಾವತಿ ಹೋಂ ಮೀಲ್ಸ್ ಸೈನ್ ಇನ್ ಆಗಿ ಸೇರಿದೆ'), L('New home kitchen onboarded', 'ಹೊಸ ಮನೆ ಅಡುಗೆಮನೆ ಸೇರ್ಪಡೆ')],
        [L('12 Dec 19:05', '12 ಡಿಸೆಂ 19:05'), 'Operations Admin', L('Refund recorded: order #1033, ₹270 (CMP-001)', 'ಮರುಪಾವತಿ ದಾಖಲು: ಆರ್ಡರ್ #1033, ₹270 (CMP-001)'), L('Cancelled order; UPI reference 602194837715', 'ರದ್ದಾದ ಆರ್ಡರ್; UPI ಉಲ್ಲೇಖ 602194837715')],
        [L('10 Dec 18:50', '10 ಡಿಸೆಂ 18:50'), 'Operations Admin', L('Order #1036: Picked up → Cancelled', 'ಆರ್ಡರ್ #1036: ಪಿಕ್ ಅಪ್ → ರದ್ದು'), L('Customer phone switched off, rider waited 15 min', 'ಗ್ರಾಹಕರ ಫೋನ್ ಸ್ವಿಚ್ ಆಫ್, ರೈಡರ್ 15 ನಿಮಿಷ ಕಾದರು')]];
      const chRows = changes.map(([t, who, what, why]) => ({ cells: [`<span class="num">${t}</span>`, esc(who), esc(what), esc(why)], m: `<div class="grow stack" style="--g:4px"><div class="row between"><b class="small">${esc(what)}</b><span class="num small muted">${t}</span></div><span class="small muted">${esc(who)} · ${esc(why)}</span></div>` }));
      const hist = sec(L('Change history', 'ಬದಲಾವಣೆ ಇತಿಹಾಸ'), `<div${P.tcAttr(pr ? 'TC-710' : null)}><p class="small muted mb-2">${L('Every change to an order status, a refund, a role or an account status, with who, when and why.', 'ಆರ್ಡರ್ ಸ್ಥಿತಿ, ಮರುಪಾವತಿ, ಪಾತ್ರ ಅಥವಾ ಖಾತೆ ಸ್ಥಿತಿಯ ಪ್ರತಿ ಬದಲಾವಣೆ, ಯಾರು, ಯಾವಾಗ, ಏಕೆ ಎಂಬುದರೊಂದಿಗೆ.')}</p>${tbl(ctx, [{ h: L('Time', 'ಸಮಯ') }, { h: L('Who', 'ಯಾರು') }, { h: L('Change', 'ಬದಲಾವಣೆ') }, { h: L('Why', 'ಏಕೆ') }], chRows)}</div>`);
      const md = s === 'messages-down';
      const msgs = sec(L('Message providers', 'ಸಂದೇಶ ಸೇವೆಗಳು'), `${md ? P.banner('warn', `<b>${L('SMS and WhatsApp are both down since 19:40', 'SMS ಮತ್ತು WhatsApp ಎರಡೂ 19:40 ರಿಂದ ಸ್ಥಗಿತ')}</b><br>${L('Orders carry on as normal. 4 updates are waiting and will be sent once each, in order, when either provider is back. Customers still see every step in the app.', 'ಆರ್ಡರ್‌ಗಳು ಎಂದಿನಂತೆ ನಡೆಯುತ್ತವೆ. 4 ಮಾಹಿತಿ ಕಾಯುತ್ತಿವೆ; ಯಾವುದಾದರೂ ಸೇವೆ ಮರಳಿದಾಗ ಕ್ರಮವಾಗಿ ಒಮ್ಮೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ಗ್ರಾಹಕರು ಆ್ಯಪ್‌ನಲ್ಲಿ ಪ್ರತಿ ಹಂತ ನೋಡುತ್ತಾರೆ.')}`, { tc: 'TC-712', icon: 'message-square-warning' }) : ''}
        <div class="card flat adm-mlist">${row('message-circle', 'WhatsApp', md ? L('Down since 19:40 · retrying every minute', '19:40 ರಿಂದ ಸ್ಥಗಿತ · ಪ್ರತಿ ನಿಮಿಷ ಮರುಪ್ರಯತ್ನ') : L('Working · last sent 19:38', 'ಕಾರ್ಯನಿರತ · ಕೊನೆಯದು 19:38'), md ? P.tag(L('Down', 'ಸ್ಥಗಿತ'), 'bad') : P.tag(L('OK', 'ಸರಿ'), 'ok', 'check'))}
        ${row('message-square', 'SMS', md ? L('Down since 19:40 · retrying every minute', '19:40 ರಿಂದ ಸ್ಥಗಿತ · ಪ್ರತಿ ನಿಮಿಷ ಮರುಪ್ರಯತ್ನ') : L('Working · last sent 19:35', 'ಕಾರ್ಯನಿರತ · ಕೊನೆಯದು 19:35'), md ? P.tag(L('Down', 'ಸ್ಥಗಿತ'), 'bad') : P.tag(L('OK', 'ಸರಿ'), 'ok', 'check'))}
        ${row('inbox', L('Waiting to send', 'ಕಳುಹಿಸಲು ಕಾಯುತ್ತಿವೆ'), md ? L('#1021 Accepted · #1021 Picked up · #1022 Accepted · #1023 Delivered', '#1021 ಒಪ್ಪಿಕೊಂಡಿದೆ · #1021 ಪಿಕಪ್ · #1022 ಒಪ್ಪಿಕೊಂಡಿದೆ · #1023 ತಲುಪಿದೆ') : L('Nothing waiting', 'ಏನೂ ಕಾಯುತ್ತಿಲ್ಲ'), P.tag(md ? '4' : '0', md ? 'warn' : 'ok'))}</div>`);
      return page(ctx, { ...base, body: `<div class="grid w2" style="--g:16px;align-items:start">${backups}${mon}</div><div class="grid w2" style="--g:16px;align-items:start">${prot}${msgs}</div>${hist}${sec3}` });
    },
  });
})();
