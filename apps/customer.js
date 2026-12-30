/* Customer app, discovery to order placed.
   F-C02 discovery, F-C03 menus and cart, F-C04 checkout (cash, saved landmark address),
   F-C05 UPI QR payment, F-X02 pictures over words, F-X03 order in 4 taps, F-X05 weak networks,
   and TC-681 (ordering needs sign-in).
   The cart is live: Add, the steppers, the replace-cart prompt and Place order all work and are kept
   in this browser (a reload keeps them). An order placed here is added to DATA.orders for this
   browser so the order screens can open it. Screen states never read the live cart except "normal". */
(function () {
  'use strict';
  const P = window.P, D = P.D, { esc, icon: ic, L } = P;
  const money = P.money, nm = P.nm;

  // Addresses a customer adds or edits in the prototype are kept for this browser session, so they
  // show in the address list, at checkout and on the order (29 Dec fix: a new customer could not order).
  const ADDR_KEY = 'hp.cust.addrs';
  const sessAddrs = () => { try { return JSON.parse(sessionStorage.getItem(ADDR_KEY) || '[]'); } catch (e) { return []; } };
  const upsertAddr = (a) => { const i = D.addresses.findIndex((x) => x.id === a.id); if (i >= 0) D.addresses[i] = a; else D.addresses.push(a); };
  sessAddrs().forEach(upsertAddr);
  P.saveAddr = (a) => {
    upsertAddr(a);
    const list = sessAddrs().filter((x) => x.id !== a.id).concat([a]);
    try { sessionStorage.setItem(ADDR_KEY, JSON.stringify(list)); } catch (e) { /* storage blocked: kept until reload */ }
    return a;
  };
  P.newAddrId = () => { let n = 901; while (D.addresses.some((x) => x.id === `ADR-${n}`)) n++; return `ADR-${n}`; };

  /* ---------- styles (Coast mockups: home.html, kitchen.html, cart.html) ---------- */
  const CSS = `
  .cu-gut { padding: 0 var(--gutter); }
  .cu-ph { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: var(--tile-700); font-size: 12px; font-weight: 650; text-align: center; padding: 6px; }
  .cu-ph .lucide { width: 28px; height: 28px; color: var(--tile-500); }
  .cu-head { padding: 12px var(--gutter) 0; display: flex; flex-direction: column; gap: 8px; }
  .cu-deliver { display: flex; align-items: center; gap: 8px; min-height: 48px; max-width: 100%; }
  .cu-deliver > .lucide:first-child { color: var(--sea-600); width: 22px; height: 22px; }
  .cu-deliver span { min-width: 0; display: block; }
  .cu-deliver small { display: block; font-size: 12.5px; color: var(--ink-3); font-weight: 650; line-height: 1.3; }
  .cu-deliver b { display: block; font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.35; }
  .cu-h { font-size: 25px; font-weight: 760; font-stretch: var(--wdth-head); line-height: var(--lh-tight); letter-spacing: -0.015em; }
  .cu-h:lang(kn) { font-size: 23px; line-height: var(--lh-tight-kn); letter-spacing: 0; }
  .cu-h em { font-style: normal; color: var(--tile-600); }
  .cu-search .input { padding-right: 4px; }
  /* 22 Dec suggestions: bestsellers, favourites, recent searches, note for the kitchen */
  .cu-best { display: inline-flex; align-items: center; gap: 4px; font-size: 12.5px; font-weight: 700; color: #9a3412; background: #ffedd5; border-radius: 999px; padding: 2px 8px 2px 6px; margin-left: 6px; vertical-align: middle; }
  .cu-best .lucide { width: 14px; height: 14px; }
  .cu-fav { width: 48px; height: 48px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--surface-2, #f5efe6); color: var(--ink-2); border: 0; }
  .cu-fav[aria-pressed="true"] { background: #ffe4e6; color: #e11d48; }
  .cu-fav[aria-pressed="true"] .lucide { fill: currentColor; }
  .cu-kfav { color: #e11d48; width: 16px; height: 16px; fill: currentColor; vertical-align: -2px; margin-left: 4px; }
  .cu-shead { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .cu-shead button { border: 0; background: none; color: var(--tile-700); font-weight: 700; font-size: 14px; min-height: 40px; padding: 0 4px; }
  .cu-note textarea { width: 100%; min-height: 64px; resize: vertical; border: 1.5px solid var(--line-2); border-radius: var(--r-md); padding: 10px 12px; background: var(--surface); font-size: 16px; line-height: 1.4; }
  .cu-note textarea:focus { outline: 0; border-color: var(--sea-600); box-shadow: 0 0 0 4px rgb(14 110 103 / 0.14); }
  .cu-note .chip .face { height: 36px; }
  .cu-notebox { display: flex; gap: 8px; align-items: flex-start; padding: 10px 12px; border-radius: var(--r-md); background: #fff7ed; border: 1px solid #fed7aa; font-size: 14.5px; }
  .cu-notebox .lucide { color: #c2410c; flex: none; margin-top: 2px; }
  .cu-qbox { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; }
  .cu-qbox input { position: relative; z-index: 1; width: 100%; padding: 0; -webkit-appearance: none; appearance: none; }
  .cu-ghost { position: absolute; inset: 0; display: flex; align-items: center; white-space: pre; overflow: hidden; font-size: 16px; pointer-events: none; }
  .cu-ghost .t { color: transparent; }
  .cu-ghost .g { color: var(--ink-3); opacity: .75; }
  .cu-go { width: 44px; height: 44px; border-radius: 12px; border: 0; flex: none; background: var(--tile-600); display: grid; place-items: center; }
  .cu-go .lucide, .input .cu-go .lucide { color: #fff; }
  .cu-filters { margin-top: 6px; }
  .topbar .cu-signin { min-height: 38px; padding: 0 14px; }
  .cu-finding { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 16px var(--gutter) 0; font-weight: 650; color: var(--ink-2); }
  .cu-spin { width: 20px; height: 20px; border-radius: 50%; border: 2.5px solid var(--line-2); border-top-color: var(--tile-600); animation: spin .9s linear infinite; }
  .cu-divider { width: 1px; background: var(--line-2); margin: 12px 6px; flex: none; }
  .cu-ongoing { display: flex; align-items: center; gap: 10px; padding: 10px 12px; margin: 10px var(--gutter) 0; min-height: 56px; }
  .cu-ongoing .tx { flex: 1; min-width: 0; font-size: 14.5px; line-height: 1.35; }
  .cu-ongoing .tx b { display: block; }
  .cu-ongoing .go { color: var(--tile-700); font-weight: 700; display: inline-flex; align-items: center; white-space: nowrap; }
  .cu-klist { margin: 14px var(--gutter) 16px; padding: 0 12px; }
  .cu-klist.in { margin: 0; }
  .cu-krow { display: flex; align-items: flex-start; gap: 12px; padding: 12px 0; min-height: 120px; }
  .cu-krow + .cu-krow { border-top: 1px solid var(--line); }
  .cu-kthumb { width: 96px; height: 96px; border-radius: var(--r-md); flex: none; }
  .cu-kbody { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding-top: 2px; }
  .cu-kbody h3 { font-size: 17.5px; font-weight: 720; font-stretch: var(--wdth-head); line-height: 1.25; letter-spacing: -0.01em; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .cu-kbody h3:lang(kn) { line-height: var(--lh-snug-kn); letter-spacing: 0; }
  .cu-kbadges { display: flex; flex-wrap: wrap; gap: 6px; }
  .cu-kmeta { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 12px; font-size: 14px; line-height: 1.4; }
  .cu-st { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 14px; }
  .cu-st.open { color: var(--open); } .cu-st.closed { color: var(--closed); }
  .cu-st .lucide { width: 16px; height: 16px; stroke-width: 2.3; }
  .cu-eta, .cu-dist { display: inline-flex; align-items: center; gap: 5px; font-weight: 650; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .cu-eta .lucide { width: 17px; height: 17px; color: var(--sea-600); }
  .cu-dist { color: var(--ink-2); font-weight: 600; }
  .cu-dist .lucide { width: 15px; height: 15px; color: var(--ink-3); }
  .cu-krow.is-closed h3 { color: var(--ink-2); }
  .cu-vegn { font-size: 13px; font-weight: 650; color: var(--veg); display: inline-flex; gap: 6px; align-items: center; }
  .cu-list-end { text-align: center; font-size: 13.5px; color: var(--ink-3); padding: 0 var(--gutter) 20px; }
  .cu-hero { height: 148px; }
  .cu-hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to bottom, rgb(30 16 8 / 0.25), transparent 45%); pointer-events: none; }
  .cu-hero .icon-btn { position: absolute; top: 12px; left: 12px; z-index: 1; }
  .cu-khead { position: relative; margin: -44px var(--gutter) 0; padding: 16px 16px 4px; z-index: 2; }
  .cu-ktitle { display: flex; align-items: flex-start; gap: 12px; }
  .cu-ktitle h1 { flex: 1; min-width: 0; font-size: var(--fs-title); font-weight: 760; font-stretch: var(--wdth-head); line-height: var(--lh-tight); letter-spacing: -0.015em; padding-top: 4px; }
  .cu-ktitle h1:lang(kn) { line-height: var(--lh-tight-kn); letter-spacing: 0; }
  .cu-call { width: 48px; height: 48px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--sea-100); color: var(--sea-700); }
  .cu-khead .cu-kbadges { margin-top: 8px; }
  .cu-khead .badge { white-space: normal; height: auto; min-height: 26px; padding-top: 4px; padding-bottom: 3px; line-height: 1.25; }
  .cu-keta { display: flex; align-items: center; gap: 6px 10px; margin-top: 10px; font-size: 15px; font-weight: 600; flex-wrap: wrap; }
  .cu-keta > .lucide { color: var(--sea-600); }
  .cu-kmore { margin-top: 10px; border-top: 1px solid var(--line); }
  .cu-kmore summary { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 6px 0 4px; cursor: pointer; list-style: none; }
  .cu-kmore summary::-webkit-details-marker { display: none; }
  .cu-kmore summary > .lucide { color: var(--ink-3); width: 18px; height: 18px; }
  .cu-kmore summary .tx { flex: 1; min-width: 0; font-size: 14px; color: var(--ink-2); line-height: 1.35; }
  .cu-kmore summary .tx:lang(kn) { line-height: 1.55; }
  .cu-kmore summary .tx b { color: var(--ink); font-weight: 680; display: block; font-size: 14.5px; }
  .cu-kmore summary .tx span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cu-kmore summary .chev { color: var(--tile-700); transition: transform var(--t-base) var(--ease); }
  .cu-kmore[open] summary .chev { transform: rotate(180deg); }
  .cu-kmore .body { padding: 2px 0 12px; font-size: 14px; color: var(--ink-2); display: grid; gap: 8px; }
  .cu-hours { display: grid; grid-template-columns: auto 1fr; gap: 2px 14px; }
  .cu-hours .today { font-weight: 720; color: var(--ink); }
  .cu-df { margin-top: 14px; }
  .cu-cat { margin-top: 18px; }
  .cu-cathead { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 0 var(--gutter) 4px; }
  .cu-cathead span { font-size: 13.5px; color: var(--ink-3); font-weight: 600; white-space: nowrap; }
  .cu-dishes { margin: 6px var(--gutter) 0; padding: 0 14px; }
  .cu-dish { display: flex; gap: 14px; padding: 16px 0 30px; border-bottom: 1px solid var(--line); }
  .cu-dish:last-child { border-bottom: 0; }
  .cu-dish.cu-hl { background: var(--saffron-100); margin: 0 -14px; padding-left: 14px; padding-right: 14px; }
  .cu-dish-tx { flex: 1; min-width: 0; padding-top: 2px; }
  .cu-dish-tx h3 { font-size: 16.5px; font-weight: 650; line-height: 1.3; margin-top: 6px; overflow-wrap: anywhere; }
  .cu-dish-tx h3:lang(kn) { line-height: 1.5; }
  .cu-price { margin-top: 6px; font-size: 16px; font-weight: 720; font-variant-numeric: tabular-nums; }
  .cu-desc { margin-top: 4px; font-size: 13.5px; color: var(--ink-3); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .cu-vlabel { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 650; }
  .cu-vlabel.nv { color: var(--nonveg); } .cu-vlabel.v { color: var(--veg); }
  .cu-media { position: relative; width: 118px; flex: none; }
  .cu-media .photo { width: 118px; height: 104px; border-radius: var(--r-md); box-shadow: var(--e-1); }
  .cu-media .cu-add, .cu-media .stepper, .cu-media .cu-sold { position: absolute; left: 50%; bottom: -22px; transform: translateX(-50%); }
  .cu-add { min-height: 48px; width: 104px; padding: 2px 0 0; gap: 4px; background: var(--surface); color: var(--tile-700); border: 1.5px solid var(--tile-200); border-radius: var(--r-md); font-weight: 760; font-size: 16px; box-shadow: var(--e-2); }
  .cu-add .lucide { width: 17px; height: 17px; stroke-width: 2.8; }
  .cu-add[disabled] { color: var(--ink-3); border-color: var(--line-2); background: var(--surface-2); box-shadow: none; cursor: not-allowed; }
  .cu-media .stepper { width: 118px; justify-content: space-between; }
  .stepper button[disabled] { opacity: 0.4; cursor: not-allowed; }
  .cu-sold { min-height: 44px; width: 112px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; border-radius: var(--r-md); background: var(--closed-bg); color: var(--closed); font-weight: 720; font-size: 14px; border: 1px solid var(--line-2); white-space: nowrap; }
  .cu-sold .lucide { width: 15px; height: 15px; }
  .cu-dish.is-off .photo img { filter: grayscale(0.9); opacity: 0.75; }
  .cu-dish.is-off h3, .cu-dish.is-off .cu-price { color: var(--ink-3); }
  .cu-photo-wait { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 11.5px; font-weight: 650; color: var(--ink-3); }
  .cu-cartstrip { display: flex; align-items: center; gap: 10px; margin: 12px var(--gutter) 0; padding: 8px 12px; border-radius: var(--r-md); background: var(--tile-50); border: 1px solid var(--tile-100); color: var(--tile-700); font-weight: 680; min-height: 52px; }
  .cu-cartstrip .tx { flex: 1; min-width: 0; line-height: 1.35; }
  .cu-cartstrip .go { display: inline-flex; align-items: center; white-space: nowrap; }
  /* Bestsellers on home (proposed 31 Dec): tall dish cards that slide sideways, between search and filters. */
  .cu-best { display: block; width: 100%; flex: 1 1 100%; margin: 14px 0 2px; min-width: 0; max-width: 100%; contain: inline-size; box-sizing: border-box; }
  .cu-best .hd { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 0 var(--gutter); }
  .cu-best .hd h2 { font-size: 16.5px; font-weight: 760; font-stretch: var(--wdth-head); }
  .cu-best .hd span { font-size: 13px; color: var(--ink-3); }
  .cu-rail { display: flex; gap: 10px; overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scroll-padding-inline: var(--gutter); padding: 8px var(--gutter) 4px; scrollbar-width: none; -ms-overflow-style: none; }
  .cu-rail::-webkit-scrollbar { display: none; }
  .cu-bcard { flex: 0 0 122px; scroll-snap-align: start; background: var(--surface); border-radius: var(--r-md); box-shadow: var(--e-1), 0 0 0 1px rgb(92 52 24 / .05); overflow: hidden; display: flex; flex-direction: column; min-width: 0; }
  .cu-bcard .ph { display: block; height: 112px; background: var(--surface-2); }
  .cu-bcard .ph img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .cu-bcard .bd { padding: 7px 8px 8px; display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
  .cu-bcard .nm { display: flex; gap: 5px; align-items: flex-start; font-weight: 700; font-size: 13px; line-height: 1.25; color: var(--ink); overflow-wrap: anywhere; }
  .cu-bcard .nm .vmark, .cu-bcard .nm svg { flex: none; }
  .cu-bcard .kn { font-size: 11.5px; color: var(--ink-3); line-height: 1.3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cu-bcard .ct { font-size: 11.5px; color: var(--tile-700); font-weight: 650; }
  .cu-bcard .r2 { margin-top: auto; padding-top: 6px; display: flex; flex-direction: column; gap: 6px; }
  .cu-bcard .r2 b { font-size: 14px; font-variant-numeric: tabular-nums; }
  .cu-bcard .r2 .btn, .cu-bcard .r2 .stepper { width: 100%; }
  .cu-bcard .r2 .btn { font-size: 14px; padding-inline: 6px; }
  .cu-side { position: sticky; top: 0; }
  .cu-side .cu-sl { display: flex; gap: 8px; justify-content: space-between; font-size: 14px; padding: 4px 0; }
  .cu-wrap { padding: 14px var(--gutter) 24px; display: flex; flex-direction: column; gap: 14px; }
  .cu-narrow { max-width: 620px; width: 100%; margin: 0 auto; }
  .cu-cols { display: grid; gap: 14px; }
  .cu-sech { display: flex; align-items: center; gap: 8px; margin: 6px 2px -4px; }
  .cu-sech .lucide { width: 18px; height: 18px; color: var(--tile-600); }
  .cu-sech h2 { font-size: 16px; font-weight: 740; font-stretch: var(--wdth-head); line-height: 1.3; }
  .cu-kstrip { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-bottom: 1px solid var(--line); }
  .cu-kstrip .th { width: 48px; height: 48px; border-radius: 12px; overflow: hidden; flex: none; background: var(--tile-50); }
  .cu-kstrip .th img { width: 100%; height: 100%; object-fit: cover; }
  .cu-kstrip b { display: block; font-size: 16px; font-weight: 720; line-height: 1.25; }
  .cu-kstrip .meta { font-size: 13.5px; margin-top: 2px; }
  .cu-kstrip .meta .lucide { color: var(--sea-600); }
  .cu-line { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; align-items: center; padding: 14px; border-bottom: 1px solid var(--line); }
  .cu-line:last-child { border-bottom: 0; }
  .cu-line .nm { display: flex; gap: 8px; align-items: flex-start; font-size: 16px; font-weight: 620; line-height: 1.3; min-width: 0; overflow-wrap: anywhere; }
  .cu-line .nm .vmark { margin-top: 2px; }
  .cu-line .each { font-size: 13.5px; color: var(--ink-3); padding-left: 24px; font-variant-numeric: tabular-nums; }
  .cu-line .right { display: flex; align-items: center; gap: 12px; grid-row: 1 / span 2; grid-column: 2; }
  .cu-line .tot { font-size: 16px; font-weight: 740; text-align: right; min-width: 52px; font-variant-numeric: tabular-nums; }
  .cu-line .stepper.light { height: 44px; }
  .cu-line .stepper.light button { height: 48px; }
  .cu-line .qty { font-weight: 700; color: var(--ink-2); font-variant-numeric: tabular-nums; }
  .cu-line.gone .nm { text-decoration: line-through; color: var(--ink-3); }
  .cu-was { font-size: 12.5px; color: var(--warning); font-weight: 700; }
  .cu-clear { display: flex; justify-content: flex-end; margin-top: -8px; }
  .cu-clear .btn { color: var(--ink-2); font-weight: 600; font-size: 14.5px; }
  .cu-bill { padding: 14px 16px; display: grid; gap: 8px; }
  .cu-bill .r { display: flex; justify-content: space-between; gap: 12px; font-size: 15px; color: var(--ink-2); }
  .cu-bill .r span:last-child { font-variant-numeric: tabular-nums; color: var(--ink); font-weight: 600; white-space: nowrap; }
  .cu-bill .grand { border-top: 1px dashed var(--line-2); padding-top: 10px; margin-top: 2px; font-size: 18px; color: var(--ink); font-weight: 760; }
  .cu-bill .grand span:last-child { font-weight: 800; }
  .cu-sum { display: flex; align-items: center; gap: 12px; padding: 12px 14px; min-height: 64px; }
  .cu-sum + .cu-sum { border-top: 1px solid var(--line); }
  .cu-sum .bd { flex: 1; min-width: 0; }
  .cu-sum .bd small { display: block; font-size: 12.5px; color: var(--ink-3); font-weight: 650; }
  .cu-sum .bd b { display: block; font-size: 15.5px; font-weight: 700; line-height: 1.35; }
  .cu-sum .bd p { font-size: 13.5px; color: var(--ink-2); line-height: 1.4; }
  .cu-ic { width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; background: var(--surface-2); flex: none; color: var(--ink-2); }
  .radio-card[aria-checked="true"] .cu-ic { background: var(--surface); color: var(--tile-600); }
  .cu-opts { display: grid; gap: 8px; }
  .cu-rc { cursor: pointer; }
  .cu-rc .bd { flex: 1; min-width: 0; }
  .cu-rc .bd b { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; font-size: 16px; font-weight: 700; line-height: 1.3; }
  .cu-rc .bd p { font-size: 14px; color: var(--ink-2); line-height: 1.4; margin-top: 2px; overflow-wrap: anywhere; }
  .cu-rc .bd small { display: flex; gap: 5px; align-items: center; font-size: 13.5px; color: var(--ink-3); margin-top: 2px; }
  .cu-rc .bd small.cu-bad, .cu-bad { color: var(--danger); font-weight: 700; }
  .cu-rc .radio { margin-top: 8px; }
  .cu-rc.invalid { border-color: var(--danger); box-shadow: 0 0 0 3px rgb(180 35 24 / .12); }
  .cu-rc[aria-disabled="true"] { opacity: 0.6; cursor: not-allowed; }
  .cu-addrow { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 14px; color: var(--tile-700); font-weight: 680; font-size: 15px; border-radius: var(--r-md); border: 1.5px dashed var(--line-2); }
  .cu-addrow .lucide { width: 18px; height: 18px; }
  .cu-pay { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .cu-pay .radio-card { align-items: center; padding: 12px; }
  .cu-pay .radio-card .radio { margin-top: 0; }
  .cu-pay .bd p { font-size: 12.5px; }
  .cu-placebtn { width: 100%; justify-content: space-between; padding: 2px 18px 0 20px; }
  .cu-placebtn .amt { display: inline-flex; align-items: center; gap: 8px; font-variant-numeric: tabular-nums; }
  .cu-placebtn .amt::before { content: ""; width: 1px; height: 22px; background: rgb(255 255 255 / 0.35); }
  .cu-placebtn[disabled] { background: var(--line-2); color: var(--ink-2); box-shadow: none; cursor: not-allowed; }
  .cu-taps { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 13px; color: var(--ink-2); }
  .cu-taps .t { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px 3px 4px; border-radius: 999px; background: var(--surface); border: 1px solid var(--line-2); font-weight: 650; }
  .cu-taps .t.on { border-color: var(--tile-600); color: var(--tile-700); }
  .cu-taps .n { width: 20px; height: 20px; border-radius: 50%; background: var(--tile-600); color: #fff; font-size: 12px; display: grid; place-items: center; font-weight: 800; line-height: 1; }
  .cu-taps .lucide { color: var(--ink-3); }
  .cu-taps .muted { flex-basis: 100%; }
  .cu-rule { padding: 10px 12px; display: grid; gap: 4px; }
  .cu-res { display: flex; gap: 6px; align-items: flex-start; font-size: 14px; font-weight: 650; line-height: 1.4; }
  .cu-res .lucide { margin-top: 2px; }
  .cu-res.ok { color: var(--success); } .cu-res.bad { color: var(--danger); } .cu-res.warn { color: var(--warning); }
  .cu-code { font-family: ui-monospace, monospace; font-size: 13.5px; background: var(--surface-2); border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px; overflow-wrap: anywhere; }
  .cu-sugg { padding: 6px 0 4px; overflow: hidden; }
  .cu-sugg h4 { font-size: 12.5px; font-weight: 750; letter-spacing: 0.07em; text-transform: uppercase; color: var(--ink-3); padding: 10px 16px 4px; }
  .cu-sugg h4:lang(kn) { letter-spacing: 0; text-transform: none; font-size: 13.5px; }
  .cu-hit { display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 6px 14px 6px 12px; }
  .cu-hit + .cu-hit { border-top: 1px solid var(--line); }
  .cu-sugg .cu-hit + .cu-hit { border-top: 0; }
  .cu-hit .th { width: 44px; height: 44px; border-radius: 12px; overflow: hidden; flex: none; background: var(--tile-50); }
  .cu-hit .th img { width: 100%; height: 100%; object-fit: cover; }
  .cu-hit .th.closed img { filter: grayscale(0.85); }
  .cu-hit .tx { flex: 1; min-width: 0; }
  .cu-hit .nm { font-size: 16px; font-weight: 560; line-height: 1.3; display: flex; align-items: center; gap: 6px; min-width: 0; }
  .cu-hit .nm > span:last-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cu-hit .nm b { font-weight: 800; color: var(--tile-700); }
  .cu-hit .sb { display: block; font-size: 13.5px; color: var(--ink-2); line-height: 1.35; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px; }
  .cu-hit .pr { font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .cu-hit .chev { color: var(--ink-3); }
  .cu-hit.all { color: var(--tile-700); font-weight: 650; border-top: 1px solid var(--line); min-height: 52px; }
  .cu-tries { display: flex; flex-wrap: wrap; gap: 8px; }
  .cu-tries .chip .face { height: 40px; }
  .cu-done { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 18px 8px 6px; }
  .cu-done .ill { width: 84px; height: 84px; border-radius: 28px; display: grid; place-items: center; background: var(--success-bg); color: var(--success); }
  .cu-done .ill .lucide { width: 44px; height: 44px; stroke-width: 1.8; }
  .cu-done h2 { font-size: 24px; font-weight: 780; font-stretch: var(--wdth-head); line-height: 1.2; }
  .cu-done .no { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: center; font-size: 17px; font-weight: 720; }
  .cu-done p { color: var(--ink-2); max-width: 40ch; }
  .cu-kv { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 8px 14px; padding: 12px 16px 16px; font-size: 14.5px; border-top: 1px solid var(--line); }
  .cu-kv dt { color: var(--ink-3); display: flex; gap: 6px; align-items: center; }
  .cu-kv dt .lucide { width: 16px; height: 16px; }
  .cu-kv dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
  .cu-qr { display: grid; place-items: center; padding: 16px; gap: 10px; text-align: center; }
  .cu-qr svg { width: 196px; height: 196px; border-radius: 12px; box-shadow: var(--e-1); }
  .cu-amt { font-size: 30px; font-weight: 800; font-stretch: var(--wdth-head); font-variant-numeric: tabular-nums; line-height: 1.1; }
  .cu-steps { display: grid; gap: 8px; counter-reset: s; font-size: 14.5px; }
  .cu-steps li { display: flex; gap: 10px; align-items: flex-start; line-height: 1.4; }
  .cu-steps li::before { counter-increment: s; content: counter(s); width: 24px; height: 24px; border-radius: 50%; background: var(--sea-100); color: var(--sea-700); font-weight: 800; font-size: 13px; display: grid; place-items: center; flex: none; line-height: 1; }
  .cu-wait { display: grid; gap: 6px; }
  .cu-wait .bar { height: 6px; border-radius: 3px; background: var(--sea-100); overflow: hidden; }
  .cu-wait .bar > span { display: block; height: 100%; width: 40%; background: var(--sea-600); border-radius: 3px; animation: cu-slide 1.6s infinite var(--ease); }
  @keyframes cu-slide { from { transform: translateX(-100%); } to { transform: translateX(260%); } }
  .cu-progress { display: flex; gap: 8px; flex-wrap: wrap; }
  .cu-progress .s { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 680; padding: 6px 10px; border-radius: 999px; background: var(--surface); border: 1px solid var(--line-2); }
  .cu-progress .s.done { color: var(--success); border-color: #b6dfc5; background: var(--success-bg); }
  .cu-progress .s.now { color: var(--tile-700); border-color: var(--tile-600); }
  .cu-zoom { zoom: 1.3; }
  .cu-row-ph { width: 96px; height: 96px; border-radius: var(--r-md); }
  @container app (min-width: 700px) {
    .cu-head, .cu-list-end, .cu-gut { padding-left: 0; padding-right: 0; }
    .cu-filters.chip-row, .cu-df.dishfilter { padding-left: 0; padding-right: 0; }
    .cu-ongoing { margin-left: 0; margin-right: 0; }
    .cu-klist { margin: 16px 0; background: transparent; box-shadow: none; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    .cu-klist.in { margin: 0; }
    .cu-krow, .cu-krow + .cu-krow { background: var(--surface); border-radius: var(--r-lg); box-shadow: var(--e-1); border: 1px solid var(--line); padding: 12px; }
    .cu-hero { height: 220px; border-radius: var(--r-xl); }
    .cu-hero .icon-btn { display: none; }
    .cu-khead { margin: -60px 24px 0; }
    .cu-cathead, .cu-dishes, .cu-cartstrip { margin-left: 0; margin-right: 0; }
    .cu-cathead { padding-left: 0; padding-right: 0; }
    .cu-kgrid { display: grid; grid-template-columns: minmax(0, 1fr) 290px; gap: 22px; align-items: start; margin-top: 16px; }
    .cu-wrap { padding: 0 0 24px; }
    .cu-cols { grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); align-items: start; gap: 20px; }
  }
  @container app (min-width: 1100px) {
    .cu-klist { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .cu-klist.two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }`;
  const st = document.createElement('style');
  st.id = 'cu-style';
  st.textContent = CSS;
  document.head.appendChild(st);

  /* ---------- clock, places, kitchens ---------- */
  // The prototype's clock: Thursday 17 Dec 2026, 7:30 pm (DATA.today).
  const NOW = { day: 4, t: '19:30', date: D.today || '2026-12-17' };
  const DAYS = [null, ['Monday', 'ಸೋಮವಾರ'], ['Tuesday', 'ಮಂಗಳವಾರ'], ['Wednesday', 'ಬುಧವಾರ'], ['Thursday', 'ಗುರುವಾರ'], ['Friday', 'ಶುಕ್ರವಾರ'], ['Saturday', 'ಶನಿವಾರ'], ['Sunday', 'ಭಾನುವಾರ']];
  const MONTHS = [['Jan', 'ಜನವರಿ'], ['Feb', 'ಫೆಬ್ರವರಿ'], ['Mar', 'ಮಾರ್ಚ್'], ['Apr', 'ಏಪ್ರಿಲ್'], ['May', 'ಮೇ'], ['Jun', 'ಜೂನ್'], ['Jul', 'ಜುಲೈ'], ['Aug', 'ಆಗಸ್ಟ್'], ['Sep', 'ಸೆಪ್ಟೆಂಬರ್'], ['Oct', 'ಅಕ್ಟೋಬರ್'], ['Nov', 'ನವೆಂಬರ್'], ['Dec', 'ಡಿಸೆಂಬರ್']];
  const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  const hhmm = (m) => `${Math.floor((m % 1440) / 60)}:${String(m % 60).padStart(2, '0')}`;
  const addMin = (t, n) => hhmm(toMin(t) + n);
  function fmtT(t) {
    const m = toMin(t) % 1440, h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'), h12 = h % 12 || 12;
    const part = h < 4 ? 'ರಾತ್ರಿ' : h < 12 ? 'ಬೆಳಿಗ್ಗೆ' : h < 16 ? 'ಮಧ್ಯಾಹ್ನ' : h < 20 ? 'ಸಂಜೆ' : 'ರಾತ್ರಿ';
    return L(`${h12}:${mm} ${h < 12 ? 'am' : 'pm'}`, `${part} ${h12}:${mm}`);
  }
  // '2026-12-10 13:07' -> '10 Dec, 1:07 pm'
  function fmtDT(s) {
    const [d, t] = String(s).split(' ');
    const [, mo, day] = d.split('-').map(Number);
    const isToday = d === NOW.date;
    const date = isToday ? L('Today', 'ಇಂದು') : L(`${day} ${MONTHS[mo - 1][0]}`, `${day} ${MONTHS[mo - 1][1]}`);
    return `${date}, ${fmtT(t || '0:00')}`;
  }
  function hoursAt(k, at = NOW) {
    const H = k.hours || {}, now = toMin(at.t);
    const cur = (H[at.day] || []).find((s) => now >= toMin(s.opens) && now < toMin(s.closes));
    if (cur) return { open: true, closes: cur.closes };
    for (let i = 0; i < 8; i++) {
      const d = ((at.day - 1 + i) % 7) + 1;
      const next = (H[d] || []).filter((s) => i > 0 || toMin(s.opens) > now).sort((a, b) => toMin(a.opens) - toMin(b.opens))[0];
      if (next) return { open: false, inDays: i, day: d, opens: next.opens };
    }
    return { open: false, never: true };
  }
  const whenTxt = (h) => (h.inDays === 0 ? L('today', 'ಇಂದು') : h.inDays === 1 ? L('tomorrow', 'ನಾಳೆ') : L(...DAYS[h.day]));
  function openTxt(h, long) {
    if (h.never) return L('Closed · no opening hours set', 'ಮುಚ್ಚಿದೆ · ತೆರೆಯುವ ಸಮಯ ಇಲ್ಲ');
    if (h.open) return long ? L(`Open now · closes ${fmtT(h.closes)}`, `ಈಗ ತೆರೆದಿದೆ · ${fmtT(h.closes)} ಕ್ಕೆ ಮುಚ್ಚುತ್ತದೆ`) : L('Open now', 'ಈಗ ತೆರೆದಿದೆ');
    return L(`Closed · opens ${whenTxt(h)} ${fmtT(h.opens)}`, `ಮುಚ್ಚಿದೆ · ${whenTxt(h)} ${fmtT(h.opens)} ಕ್ಕೆ ತೆರೆಯುತ್ತದೆ`);
  }
  const stTxt = (h, tc) => (h.open
    ? `<span class="cu-st open"${P.tcAttr(tc)}><span class="dot"></span>${esc(openTxt(h))}</span>`
    : `<span class="cu-st closed"${P.tcAttr(tc)}>${ic('moon')}${esc(openTxt(h))}</span>`);

  const TYPE = {
    restaurant: { icon: 'store', en: 'Restaurant', kn: 'ರೆಸ್ಟೋರೆಂಟ್' },
    home_kitchen: { icon: 'house', en: 'Home kitchen', kn: 'ಮನೆ ಅಡುಗೆ' },
    cloud_kitchen: { icon: 'cloud', en: 'Cloud kitchen', kn: 'ಕ್ಲೌಡ್ ಕಿಚನ್' },
  };
  const typeBadge = (k) => { const t = TYPE[k.type] || TYPE.restaurant; return `<span class="badge">${ic(t.icon)}${esc(L(t.en, t.kn))}</span>`; };
  const pvBadge = (k) => (k.pureVeg ? `<span class="badge pureveg">${P.vmark(true)}${esc(L('Pure veg', 'ಶುದ್ಧ ಸಸ್ಯಾಹಾರ'))}</span>` : '');
  // Road distance from the customer's home (ADR-001, Koramangala 4th Block) to each kitchen, in km.
  const KM = { nagvekars: 0.6, 'new-rameshwaram': 1.4, 'babas-cafe': 2.2, 'ammana-adige': 2.6, 'karavali-mane-oota': 3.1, prameela: 3.6, romansiah: 5.2, 'pingar-dhaba': 5.9, 'samrat-sea-food': 6.8, 'sharavathi-home-meals': 4.5, 'quick-bites-honnavar': 9.4 };
  const km = (k) => `${(KM[k.key] ?? 5).toFixed(1)} km`;
  const ETA = () => L('About 40 min', 'ಸುಮಾರು 40 ನಿಮಿಷ');
  const dishOf = (kKey, dKey) => P.dishes(kKey).find((d) => d.key === dKey);
  const img = (src, alt) => (src ? `<img src="${esc(src)}" alt="${esc(alt || '')}" decoding="async">` : '');
  const phBox = (cls, tc) => `<div class="photo cu-ph ${cls || ''}"${P.tcAttr(tc)}>${ic('utensils')}<span>${esc(L('No photo yet', 'ಇನ್ನೂ ಫೋಟೋ ಇಲ್ಲ'))}</span></div>`;

  /* ---------- the customer and addresses ---------- */
  // The signed-in customer: Ganapati Hegde (CUS-001), or the new demo customer after a fresh sign-in.
  const ME = 'CUS-001';
  const me = () => (P.person('customer') || {}).id || ME;
  const myAddrs = () => D.addresses.filter((a) => a.customer === me());
  const LBL = {
    home: { icon: 'house', en: 'Home', kn: 'ಮನೆ' },
    work: { icon: 'briefcase-business', en: 'Work', kn: 'ಕೆಲಸ' },
    other: { icon: 'map-pin', en: 'Other', kn: 'ಇತರೆ' },
  };
  const AREA = { 'ADR-001': ['Koramangala', 'ಕೋರಮಂಗಲ'], 'ADR-002': ['Ejipura', 'ಈಜಿಪುರ'], 'ADR-009': ['Madiwala', 'ಮಡಿವಾಳ'], 'ADR-030': ['Electronic City', 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ'] };
  // Test-case addresses that are not in the dataset (typed from the test cases).
  const ELEC = { id: 'ADR-030', customer: ME, label: 'other', house: 'Plot 14, 2nd Cross', street: 'Electronic City Phase 1', pin: '560100', landmark: 'Near Infosys Gate 1', note: '' };
  const NO_LM = { id: 'ADR-033', customer: ME, label: 'other', house: 'Flat 5, 3rd Cross', street: 'Viveknagar', pin: '560047', landmark: '', note: '' };
  const KN_ADDR = { id: 'ADR-029', customer: ME, label: 'other', house: 'ಮನೆ ಸಂಖ್ಯೆ 7, 2ನೇ ಅಡ್ಡರಸ್ತೆ', street: 'ಆಡುಗೋಡಿ, ಬೆಂಗಳೂರು', pin: '560030', landmark: 'ಫೋರಂ ಮಾಲ್ ಹಿಂಭಾಗದ ಗೇಟ್ ಹತ್ತಿರ', note: 'ಹಸಿರು ಗೇಟ್' };
  const addrLine = (a) => [a.house, a.street, a.pin].filter(Boolean).join(', ');
  const lbl = (a) => { const x = LBL[a.label] || LBL.other; return L(x.en, x.kn); };
  const lblIcon = (a) => ic((LBL[a.label] || LBL.other).icon);

  /* ---------- live cart, preferences and placed orders (kept in this browser) ---------- */
  const KEY = { cart: 'hp.cust.cart', prefs: 'hp.cust.prefs', orders: 'hp.cust.orders', note: 'hp.cust.note', recent: 'hp.cust.recent', fav: 'hp.cust.fav' };
  const store = {
    get(k) { try { const raw = localStorage.getItem(k); return raw == null ? null : JSON.parse(raw); } catch (e) { return { broken: true }; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: nothing kept */ } },
  };
  // {k, lines: [[dishKey, qty]]}; null = never used. A cart that does not match the menu is reset (TC-030).
  function liveCart() {
    const c = store.get(KEY.cart);
    if (c == null) return null;
    const empty = { k: null, lines: [] };
    if (typeof c !== 'object' || !Array.isArray(c.lines)) { store.set(KEY.cart, empty); return { ...empty, reset: true }; }
    if (!c.lines.length) return empty;
    const k = P.kitchen(c.k);
    const ok = k && k.status === 'active' && c.lines.length <= 30 && c.lines.every((l) => Array.isArray(l) && dishOf(c.k, l[0]) && Number.isInteger(l[1]) && l[1] >= 1 && l[1] <= 20);
    if (!ok) { store.set(KEY.cart, empty); return { ...empty, reset: true }; }
    return c;
  }
  // CRT-001 to CRT-003: Nagvekar's, two dishes added, one raised to 2.
  const SAMPLE = { k: 'nagvekars', lines: [['nagvekars-thali', 2], ['bangda-tawa-fry', 1], ['ginger-kokum-soda', 2]] };
  const viewCart = () => liveCart() ?? { ...SAMPLE, sample: true };
  function calc(c) {
    const k = c && c.k ? P.kitchen(c.k) : null;
    const lines = k ? c.lines.map(([key, qty, price]) => { const d = dishOf(k.key, key); if (!d) return null; const p = price ?? d.priceRupees; return { d, qty, price: p, total: p * qty }; }).filter(Boolean) : [];
    const itemTotal = lines.reduce((a, l) => a + l.total, 0), count = lines.reduce((a, l) => a + l.qty, 0);
    return { k, lines, itemTotal, count, fee: D.deliveryFee, total: itemTotal + D.deliveryFee, sample: !!(c && c.sample), reset: !!(c && c.reset) };
  }
  /* ---------- one cart from several kitchens (proposed 31 Dec, Q-45 to Q-49, C-16) ----------
     The main cart is the first kitchen; the other kitchens are kept beside it. At checkout each
     kitchen becomes its own order, with its own delivery fee, rider and tracking. */
  const MAXK = 3;   // kitchens per cart (Q-45, to confirm)
  KEY.cart2 = 'hp.cust.cart2';
  function extraCarts() {
    const v = store.get(KEY.cart2);
    if (!Array.isArray(v)) return [];
    return v.filter((c) => { const k = c && P.kitchen(c.k); return k && k.status === 'active' && Array.isArray(c.lines) && c.lines.length && c.lines.every((l) => Array.isArray(l) && dishOf(c.k, l[0]) && Number.isInteger(l[1]) && l[1] >= 1 && l[1] <= 20); });
  }
  const setExtras = (a) => store.set(KEY.cart2, a);
  const liveGroups = () => { const c = liveCart(); return (c && c.lines.length ? [c] : []).concat(extraCarts()); };
  function calcAll(gs) {
    const cs = gs.map((g) => calc(g)).filter((c) => c.count);
    const itemTotal = cs.reduce((a, c) => a + c.itemTotal, 0), fee = cs.reduce((a, c) => a + c.fee, 0), count = cs.reduce((a, c) => a + c.count, 0);
    return { groups: cs, itemTotal, fee, total: itemTotal + fee, count, multi: cs.length > 1 };
  }
  const MULTI = [SAMPLE, { k: 'prameela', lines: [['fish-thali', 1], ['butter-naan', 2]] }];
  const prefs = () => ({ addr: 'ADR-001', pay: 'cod', ...(store.get(KEY.prefs) || {}) });
  const setPrefs = (p) => store.set(KEY.prefs, { ...prefs(), ...p });
  P.setCustPrefs = setPrefs;
  // The address an order goes to: the chosen one if it is this customer's, else their first.
  const orderAddr = () => { const mine = myAddrs(); return (mine.find((a) => a.id === prefs().addr) || mine[0] || {}).id || prefs().addr; };
  const liveOrders = () => { const v = store.get(KEY.orders); return Array.isArray(v) ? v.filter((o) => o && o.no && o.items) : []; };
  liveOrders().forEach((o) => { if (!P.order(o.no)) D.orders.push(o); });
  // A fresh sign-in starts with an empty cart and no orders.
  (P.freshReset = P.freshReset || []).push(() => {
    store.set(KEY.prefs, {});
    const fid = P.PEOPLE.customer.fresh.id;
    store.set(KEY.orders, liveOrders().filter((o) => o.customer !== fid));
    for (let i = D.orders.length - 1; i >= 0; i--) if (D.orders[i].customer === fid) D.orders.splice(i, 1);
    const fv = store.get(KEY.fav); if (fv && typeof fv === 'object' && !fv.broken) { delete fv[fid]; store.set(KEY.fav, fv); }
  });
  const lastLive = () => { const l = liveOrders(); return l.length ? P.order(l[l.length - 1].no) : null; };
  function placeOrder(c, pay, addrId, ref, noteOverride) {
    const no = Math.max(1036, ...D.orders.map((o) => Number(o.no) || 0)) + 1;
    const o = {
      no, customer: me(), address: addrId || (P.isFresh('customer') ? '' : 'ADR-001'), kitchen: c.k.key, status: 'placed', payment: pay === 'upi' ? 'upi' : 'cod',
      itemTotal: c.itemTotal, fee: c.fee, total: c.total, rider: '', reason: '', reasonNote: '', placedAt: `${NOW.date} ${NOW.t}`,
      items: c.lines.map((l) => ({ name: l.d.name.en, veg: l.d.isVeg, price: l.price, qty: l.qty, total: l.total })), upiRef: ref || '', live: true, note: noteOverride ?? kNote(),
    };
    D.orders.push(o);
    store.set(KEY.orders, liveOrders().concat([o]));
    store.set(KEY.cart, { k: null, lines: [] });
    store.set(KEY.note, '');
    return o;
  }

  /* ---------- 22 Dec suggestions (to approve as change requests) ---------- */
  // Note for the kitchen: optional, up to 140 characters, sent with the order.
  const NOTE_MAX = 140;
  const kNote = () => { const v = store.get(KEY.note); return typeof v === 'string' ? v.slice(0, NOTE_MAX) : ''; };
  const NOTE_CHIPS = [['Less spicy', 'ಕಡಿಮೆ ಖಾರ'], ['No onion', 'ಈರುಳ್ಳಿ ಬೇಡ'], ['No garlic', 'ಬೆಳ್ಳುಳ್ಳಿ ಬೇಡ'], ['Gravy in a separate box', 'ಗ್ರೇವಿ ಬೇರೆ ಡಬ್ಬದಲ್ಲಿ']];
  // Favourite kitchens, per customer on this phone. The demo customer starts with two.
  const DEMO_FAVS = ['ammana-adige', 'karavali-mane-oota'];
  function favs() {
    const m = store.get(KEY.fav), all = m && typeof m === 'object' && !m.broken ? m : {};
    const a = Array.isArray(all[me()]) ? all[me()] : me() === ME ? DEMO_FAVS : [];
    return a.filter((k) => { const x = P.kitchen(k); return x && x.status === 'active'; });
  }
  function toggleFav(kKey) {
    const m = store.get(KEY.fav), all = m && typeof m === 'object' && !m.broken ? m : {};
    const a = favs(), on = a.includes(kKey);
    all[me()] = on ? a.filter((k) => k !== kKey) : a.concat([kKey]);
    store.set(KEY.fav, all);
    return !on;
  }
  // Recent searches on this phone (5 at most, newest first) and popular dishes from real orders.
  function recents() { const v = store.get(KEY.recent); return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 5) : []; }
  function addRecent(raw) {
    const q = norm(raw).trim(); const n = [...q].length;
    if (n < 2 || n > 80) return;
    store.set(KEY.recent, [q].concat(recents().filter((x) => x.toLowerCase() !== q.toLowerCase())).slice(0, 5));
  }
  const DONE = (o) => !['cancelled', 'rejected'].includes(o.status);
  let SOLD = null;   // {kitchenKey: {dishKey: count}} from orders that went through
  function sold() {
    if (SOLD) return SOLD;
    SOLD = {};
    D.orders.filter(DONE).forEach((o) => o.items.forEach((it) => {
      const d = P.dishes(o.kitchen).find((x) => x.name.en === it.name);
      if (d) { const m = (SOLD[o.kitchen] = SOLD[o.kitchen] || {}); m[d.key] = (m[d.key] || 0) + it.qty; }
    }));
    return SOLD;
  }
  // Bestsellers: a kitchen's top 3 dishes ordered at least twice.
  const bestOf = (kKey) => Object.entries(sold()[kKey] || {}).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  function popular() {
    const t = {};
    Object.entries(sold()).forEach(([kk, m]) => Object.entries(m).forEach(([dk, n]) => { const d = dishOf(kk, dk); if (d) { const key = d.name.en.replace(/\s*\(.*\)$/, ''); t[key] = t[key] || { n: 0, d }; t[key].n += n; } }));
    return Object.values(t).sort((a, b) => b.n - a.n).slice(0, 6).map((x) => nm(x.d.name).replace(/\s*\(.*\)$/, ''));
  }

  // The Cart tab shows how many dishes are in the cart (a getter on the shared tab definition).
  let TAB_COUNT = null;
  const cartTab = ((P.apps.customer || {}).tabs || []).find((t) => t.id === 'cart');
  if (cartTab) Object.defineProperty(cartTab, 'count', { enumerable: true, configurable: true, get() { const n = TAB_COUNT ?? calcAll(liveGroups()).count; return n || undefined; } });
  function shell(ctx, o, count) { TAB_COUNT = count ?? null; try { return P.shell(ctx, o); } finally { TAB_COUNT = null; } }

  /* ---------- re-render keeping the scroll position; one-off toast; replace-cart prompt ---------- */
  let FLASH = null, PENDING = null, SCROLL = null;
  function takeFlash() { const f = FLASH; if (f) setTimeout(() => { if (FLASH === f) FLASH = null; }, 60); return f ? P.ui.toast(f.text, { err: f.err }) : ''; }
  function refresh(ctx, state, extra = {}) {
    const { path, q } = P.parse();
    const nq = { ...q, state: state || ctx.state, ...extra };
    const changed = Object.keys(nq).some((k) => String(nq[k] ?? '') !== String(q[k] ?? ''));
    if (changed) { location.hash = P.href(path, nq); return; }
    SCROLL = {};
    document.querySelectorAll('.dev > .app').forEach((a) => { const sc = a.querySelector('.scroll, .bodyw'); if (sc) SCROLL[a.parentElement.dataset.device] = sc.scrollTop; });
    P.render();
    SCROLL = null;
  }
  function keepScroll(root, ctx) {
    if (!SCROLL || SCROLL[ctx.device] == null) return false;
    const sc = root.querySelector('.scroll, .bodyw'); if (sc) sc.scrollTop = SCROLL[ctx.device];
    return true;
  }
  function cartOp(ctx, op, kKey, dKey, seed) {
    let c = liveCart();
    if ((!c || !c.lines.length) && seed) c = JSON.parse(JSON.stringify(seed));
    if (!c || !c.lines.length) c = { k: kKey, lines: [] };
    let extras = extraCarts(), target = c, joined = false;
    const again = () => refresh(ctx, 'normal', ctx.screen.id === 'customer/kitchen' ? { k: kKey } : {});
    if (c.k !== kKey) {
      target = extras.find((g) => g.k === kKey);
      if (!target) {
        if (op === 'dec') return;
        // Another kitchen joins the same cart and is delivered separately (proposed 31 Dec).
        if (1 + extras.length >= MAXK) { FLASH = { err: true, text: L(`Up to ${MAXK} restaurants per order (to confirm)`, `ಒಂದು ಆರ್ಡರ್‌ಗೆ ಗರಿಷ್ಠ ${MAXK} ರೆಸ್ಟೋರೆಂಟ್ (ದೃಢೀಕರಿಸಬೇಕು)`) }; again(); return; }
        target = { k: kKey, lines: [] }; extras.push(target); joined = true;
      }
    }
    const d = dishOf(kKey, dKey); if (!d) return;
    const line = target.lines.find((l) => l[0] === dKey), name = nm(d.name);
    if (op === 'add' || op === 'inc') {
      if (line && line[1] >= 20) FLASH = { err: true, text: L(`At most 20 of one dish. ${name} stays at 20.`, `ಒಂದು ಖಾದ್ಯ ಗರಿಷ್ಠ 20. ${name} 20 ರಲ್ಲೇ ಇರುತ್ತದೆ.`) };
      else if (line) line[1]++;
      else if (target.lines.length >= 30) FLASH = { err: true, text: L('Cart is full: at most 30 different dishes', 'ಕಾರ್ಟ್ ತುಂಬಿದೆ: ಗರಿಷ್ಠ 30 ಬೇರೆ ಬೇರೆ ಖಾದ್ಯಗಳು') };
      else {
        target.lines.push([dKey, 1]);
        const kn = nm(P.kitchen(kKey).name);
        FLASH = { text: joined ? L(`${name} added. ${kn} is delivered separately (proposed)`, `${name} ಸೇರಿದೆ. ${kn} ಬೇರೆಯಾಗಿ ತಲುಪಿಸಲಾಗುತ್ತದೆ (ಪ್ರಸ್ತಾವಿತ)`) : L(`${name} added to the cart`, `${name} ಕಾರ್ಟ್‌ಗೆ ಸೇರಿದೆ`) };
      }
    } else if (line) { line[1]--; if (line[1] < 1) target.lines.splice(target.lines.indexOf(line), 1); }
    extras = extras.filter((g) => g.lines.length);
    if (!c.lines.length && extras.length) c = extras.shift();
    store.set(KEY.cart, c); setExtras(extras);
    again();
  }
  function doPlace(ctx, btn) {
    const all = calcAll(liveGroups());
    if (all.multi) {
      if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }
      const pay = (btn && btn.dataset.place) || prefs().pay, note = kNote(), ad = orderAddr();
      // One order per kitchen; one online payment covers them all (proposed, Q-48).
      const nos = all.groups.map((g) => placeOrder(g, pay === 'upi' ? 'upi' : 'cod', ad, '', note).no);
      setExtras([]);
      location.hash = ctx.href('customer/placed', { nos: nos.join(',') });
      return;
    }
    const c = calc(viewCart());
    if (!c.count) return;
    if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); }  // a second tap does nothing (TC-039)
    const pay = (btn && btn.dataset.place) || prefs().pay;
    if (pay === 'upi') { location.hash = ctx.href('customer/upi'); return; }
    const o = placeOrder(c, 'cod', orderAddr());
    location.hash = ctx.href('customer/placed', { no: o.no });
  }

  /* ---------- shared pieces ---------- */
  const RES = { ok: { icon: 'circle-check' }, bad: { icon: 'circle-x' }, warn: { icon: 'circle-alert' } };
  // Rows of "what was tried" and "what happens", for data-heavy test cases.
  const rows = (title, list) => `<div class="stack" style="--g:8px">${title ? `<div class="eyebrow">${esc(title)}</div>` : ''}${list.map(([tc, what, res, kind = 'ok']) => `<div class="card flat cu-rule"${P.tcAttr(tc)}><div class="small">${what}</div><div class="cu-res ${kind}">${ic(RES[kind].icon, 'i-16')}<span>${res}</span></div></div>`).join('')}</div>`;
  const code = (s) => `<span class="cu-code">${esc(s)}</span>`;
  const sech = (icon, text) => `<div class="cu-sech">${icon}<h2>${esc(text)}</h2></div>`;
  const bill = (c, tc) => `<section class="card cu-bill" aria-label="${esc(L('Bill', 'ಬಿಲ್'))}"${P.tcAttr(tc)}>
    <div class="r"><span>${esc(L(`Item total (${c.count})`, `ಖಾದ್ಯಗಳ ಮೊತ್ತ (${c.count})`))}</span><span>${money(c.itemTotal)}</span></div>
    <div class="r"><span>${esc(L('Delivery fee', 'ಡೆಲಿವರಿ ಶುಲ್ಕ'))}</span><span>${money(c.fee)}</span></div>
    <div class="r grand"><span>${esc(L('Grand total', 'ಒಟ್ಟು ಮೊತ್ತ'))}</span><span>${money(c.total)}</span></div></section>`;
  const eachTxt = (p) => L(`${money(p)} each`, `ಒಂದಕ್ಕೆ ${money(p)}`);
  // Several kitchens in one cart (proposed 31 Dec): one card per kitchen, and a bill per kitchen.
  const delTag = (i, n) => `<span class="tag">${esc(L(`Delivery ${i + 1} of ${n}`, `${n} ರಲ್ಲಿ ${i + 1}ನೇ ಡೆಲಿವರಿ`))}</span>`;
  const groupCards = (all, o = {}) => all.groups.map((c, i) => `<section class="card"${P.tcAttr(i === 1 ? o.tc : null)}>${kstrip(c.k, delTag(i, all.groups.length))}${o.closedKey === c.k.key ? `<div class="cu-gut mt-2">${P.banner('off', `<b>${esc(L(`${nm(c.k.name)} has closed`, `${nm(c.k.name)} ಮುಚ್ಚಿದೆ`))}</b><br>${esc(L('Remove it to check out the other restaurant.', 'ಇನ್ನೊಂದು ರೆಸ್ಟೋರೆಂಟ್ ಚೆಕ್‌ಔಟ್ ಮಾಡಲು ಇದನ್ನು ತೆಗೆಯಿರಿ.'))}`, { tc: o.tcClosed, icon: 'moon' })}</div>` : ''}${c.lines.map((l) => lineRow(c.k, l, { readonly: o.readonly })).join('')}</section>`).join('');
  const billMulti = (all, tc) => `<section class="card cu-bill" aria-label="${esc(L('Bill', 'ಬಿಲ್'))}"${P.tcAttr(tc)}>${all.groups.map((c) => `<div class="r"><span><b>${esc(nm(c.k.name))}</b> · ${esc(L(`items (${c.count})`, `ಖಾದ್ಯ (${c.count})`))}</span><span>${money(c.itemTotal)}</span></div><div class="r"><span>${esc(L('Delivery fee', 'ಡೆಲಿವರಿ ಶುಲ್ಕ'))}</span><span>${money(c.fee)}</span></div>`).join('')}
    <div class="r grand"><span>${esc(L(`Grand total (${all.groups.length} orders)`, `ಒಟ್ಟು ಮೊತ್ತ (${all.groups.length} ಆರ್ಡರ್)`))}</span><span>${money(all.total)}</span></div></section>`;
  const multiNote = (tc) => P.banner('info', `<b>${esc(L('Proposed: one cart, separate deliveries', 'ಪ್ರಸ್ತಾವಿತ: ಒಂದು ಕಾರ್ಟ್, ಬೇರೆ ಬೇರೆ ಡೆಲಿವರಿ'))}</b><br>${esc(L('Each restaurant becomes its own order, with its own rider, delivery fee and tracking. You check out once. To confirm with the client.', 'ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್ ತನ್ನದೇ ಆರ್ಡರ್ ಆಗುತ್ತದೆ, ತನ್ನದೇ ರೈಡರ್, ಡೆಲಿವರಿ ಶುಲ್ಕ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್. ನೀವು ಒಮ್ಮೆ ಚೆಕ್‌ಔಟ್ ಮಾಡುತ್ತೀರಿ. ಗ್ರಾಹಕ ಸಂಸ್ಥೆಯೊಂದಿಗೆ ದೃಢೀಕರಿಸಬೇಕು.'))}`, { tc, icon: 'store' });
  const stepper = (k, d, n, o = {}) => `<div class="stepper ${o.light ? 'light' : ''}" role="group" aria-label="${esc(L('Quantity', 'ಪ್ರಮಾಣ'))}"${P.tcAttr(o.tc)}>
    <button type="button" data-k="${k.key}" data-dec="${d.key}" aria-label="${esc(L('One less', 'ಒಂದು ಕಡಿಮೆ'))}">${ic('minus')}</button><output>${n}</output>
    <button type="button" data-k="${k.key}" data-inc="${d.key}" aria-label="${esc(L('One more', 'ಇನ್ನೊಂದು'))}"${n >= 20 ? ` disabled title="${esc(L('20 is the most', 'ಗರಿಷ್ಠ 20'))}"` : ''}>${ic('plus')}</button></div>`;
  function lineRow(k, l, o = {}) {
    const right = o.readonly ? `<span class="qty">× ${l.qty}</span>` : stepper(k, l.d, l.qty, { light: true, tc: o.tcStep });
    return `<div class="cu-line"${P.tcAttr(o.tc)}><div class="nm">${P.vmark(l.d.isVeg)}<span>${esc(nm(l.d.name))}</span></div><div class="right">${right}<span class="tot">${money(l.total)}</span></div><div class="each">${esc(eachTxt(l.price))}${o.was ? ` <span class="cu-was">${esc(o.was)}</span>` : ''}</div></div>`;
  }
  const kstrip = (k, extra = '') => `<div class="cu-kstrip"><span class="th">${img(k.image)}</span><div class="grow"><b>${esc(nm(k.name))}</b><div class="meta">${ic('bike')}${esc(L('Delivery in about 40 min', 'ಸುಮಾರು 40 ನಿಮಿಷದಲ್ಲಿ ಡೆಲಿವರಿ'))}</div></div>${extra}</div>`;
  const placeBtn = (c, o = {}) => `<button type="button" class="btn btn-primary btn-lg cu-placebtn" data-place="${o.pay || ''}"${o.disabled || !c.count ? ' disabled aria-disabled="true"' : ''}${P.tcAttr(o.tc)}><span>${esc(o.label || (o.pay === 'upi' ? L('Continue to pay', 'ಪಾವತಿಗೆ ಮುಂದುವರಿಸಿ') : L('Place order', 'ಆರ್ಡರ್ ಮಾಡಿ')))}</span><span class="amt">${money(c.total)}</span></button>`;
  const taps = (tc) => `<div class="cu-taps"${P.tcAttr(tc)}><span class="t"><span class="n">1</span>${esc(L('Kitchen', 'ಅಡುಗೆಮನೆ'))}</span>${ic('chevron-right', 'i-14')}<span class="t"><span class="n">2</span>${esc(L('Add', 'ಸೇರಿಸಿ'))}</span>${ic('chevron-right', 'i-14')}<span class="t"><span class="n">3</span>${esc(L('Cart', 'ಕಾರ್ಟ್'))}</span>${ic('chevron-right', 'i-14')}<span class="t on"><span class="n">4</span>${esc(L('Place order', 'ಆರ್ಡರ್ ಮಾಡಿ'))}</span><span class="muted">${esc(L('4 taps from home: your saved address and payment are already chosen.', 'ಮುಖಪುಟದಿಂದ 4 ಟ್ಯಾಪ್: ಉಳಿಸಿದ ವಿಳಾಸ ಮತ್ತು ಪಾವತಿ ಈಗಾಗಲೇ ಆಯ್ಕೆಯಾಗಿವೆ.'))}</span></div>`;
  const itemName = (k, en) => { const d = P.dishes(k.key).find((x) => x.name.en === en); return d ? nm(d.name) : en; };
  const PAY = {
    cod: { icon: 'banknote', en: 'Cash on delivery', kn: 'ಡೆಲಿವರಿ ವೇಳೆ ನಗದು', sen: 'Pay the rider in cash', skn: 'ರೈಡರ್‌ಗೆ ನಗದು ಕೊಡಿ' },
    upi: { icon: 'qr-code', en: 'UPI', kn: 'UPI', sen: "Scan the restaurant's QR, then enter the reference", skn: 'ರೆಸ್ಟೋರೆಂಟ್ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ, ನಂತರ ರೆಫರೆನ್ಸ್ ನಮೂದಿಸಿ' },
  };

  /* ---------- kitchen rows (home, search) ---------- */
  function krow(ctx, k, o = {}) {
    const h = o.h || hoursAt(k, o.at);
    const href = ctx.href('customer/kitchen', { k: k.key, diet: o.diet });
    const vegN = o.diet === 'veg' ? P.dishes(k.key).filter((d) => d.isVeg && d.available).length : 0;
    const extra = vegN ? `<span class="cu-vegn">${P.vmark(true)}${esc(L(`${vegN} veg dishes`, `${vegN} ಸಸ್ಯಾಹಾರಿ ಖಾದ್ಯಗಳು`))}</span>` : '';
    return `<a class="cu-krow ${h.open ? '' : 'is-closed'}" href="${href}"${P.tcAttr(o.tc)}>
      <span class="photo cu-kthumb ${h.open ? '' : 'closed'}">${img(k.image)}</span>
      <div class="cu-kbody"><h3>${esc(nm(k.name))}${o.fav ? ic('heart', 'cu-kfav') : ''}</h3>${badges(k)}
        <div class="cu-kmeta">${stTxt(h, o.tcOpen)}<span class="cu-dist">${ic('map-pin')}${km(k)}</span></div>${extra}</div></a>`;
  }
  // Only what tells kitchens apart: most are restaurants and all deliver in about 40 minutes, so
  // neither is repeated on every card (18 Dec review).
  function badges(k) { const b = (k.type !== 'restaurant' ? typeBadge(k) : '') + pvBadge(k); return b ? `<div class="cu-kbadges">${b}</div>` : ''; }
  function homeF(q) { return { open: q.open || '', pv: q.pv || '', type: q.type || '', diet: q.diet || '', fav: q.fav || '' }; }
  function kitchensFor(f, at) {
    const fv = f.fav ? favs() : null;
    return D.kitchens.filter((k) => k.status === 'active').map((k) => ({ k, h: hoursAt(k, at) }))
      .filter(({ k, h }) => (!fv || fv.includes(k.key)) && (!f.open || h.open) && (!f.pv || k.pureVeg) && (!f.type || k.type === f.type)
        && (!f.diet || P.dishes(k.key).some((d) => d.available && (f.diet === 'veg' ? d.isVeg : !d.isVeg))))
      .sort((a, b) => (Number(b.h.open) - Number(a.h.open)) || ((KM[a.k.key] ?? 9) - (KM[b.k.key] ?? 9)));
  }

  /* ======================================================================
     HOME (F-C02)
     ====================================================================== */
  // Deliver-to line and search. No page heading: the kitchens start right under the filters (18 Dec review).
  function homeHead(ctx, a, o = {}) {
    const dl = (icon, text, href) => `<${href ? `a href="${href}"` : 'span'} class="cu-deliver">${ic(icon)}<span><small>${esc(L('Deliver to', 'ಇಲ್ಲಿಗೆ ತಲುಪಿಸಿ'))}</small><b>${esc(text)}</b></span>${href ? ic('chevron-down') : ''}</${href ? 'a' : 'span'}>`;
    let deliver;
    if (o.noAddr) deliver = dl('locate-off', L('Location not set', 'ಸ್ಥಳ ಹೊಂದಿಸಿಲ್ಲ'));
    else if (o.fresh) {
      deliver = dl(P.who.cplaceOut ? 'map-pin-off' : P.who.cplace === 'gps' || P.who.cplaceNow ? 'locate-fixed' : 'map-pin', P.placeLine(), ctx.href('customer/location', { state: 'denied' }));
    } else deliver = dl('map-pin', `${lbl(a)} · ${a.landmark || addrLine(a)}`, ctx.href('customer/addresses', { pick: 1 }));
    return `<div class="cu-head">${deliver}${searchForm(ctx, '', { home: true })}</div>`;
  }
  // The box shows the rest of the likely word in grey behind the typed text (22 Dec): "bir" shows "yani".
  // Space, Tab or → takes the whole word.
  function searchForm(ctx, value, o = {}) {
    const g = o.ghost ? predict(value) : '';
    return `<form class="cu-search" role="search" data-search${P.tcAttr(o.tc)}><label class="sr-only" for="cu-q">${esc(L('Search kitchens and dishes', 'ಅಡುಗೆಮನೆ ಮತ್ತು ಖಾದ್ಯ ಹುಡುಕಿ'))}</label>
      <div class="input ${o.focus ? 'focus' : ''}">${ic('search')}<span class="cu-qbox"><span class="cu-ghost" aria-hidden="true"${P.tcAttr(g ? o.tcGhost : null)}><span class="t">${esc(value)}</span><span class="g">${esc(g)}</span></span><input id="cu-q" name="q" type="search" value="${esc(value)}" maxlength="80" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${esc(L('For example: neer dose', 'ಉದಾಹರಣೆಗೆ: ನೀರ್ ದೋಸೆ'))}"></span><button class="cu-go" type="submit" aria-label="${esc(L('Search', 'ಹುಡುಕಿ'))}">${ic('arrow-right')}</button></div></form>`;
  }
  // One short row of filters (18 Dec review): veg / non-veg and home kitchens. "Open now" and "Pure veg"
  // are not filters any more: closed kitchens are already last and greyed, and pure-veg places carry a badge.
  // A type opened from a link (e.g. cloud kitchen) shows as a pressed chip so it can be cleared.
  function filterBar(ctx, f, o = {}) {
    const go = (patch) => ctx.href('customer/home', { ...f, ...patch });
    const chip = (on, label, icon, patch) => `<button type="button" class="chip" aria-pressed="${on}" data-go="${go(patch)}"><span class="face">${icon}${esc(label)}</span></button>`;
    const diet = (v, en, kn, veg) => chip(f.diet === v, L(en, kn), P.vmark(veg), { diet: f.diet === v ? '' : v });
    const other = f.type && f.type !== 'home_kitchen' && TYPE[f.type] ? chip(true, L(TYPE[f.type].en, TYPE[f.type].kn), ic(TYPE[f.type].icon), { type: '' }) : '';
    return `<div class="chip-row cu-filters" role="group" aria-label="${esc(L('Filter kitchens', 'ಅಡುಗೆಮನೆ ಫಿಲ್ಟರ್'))}">
      ${diet('veg', 'Veg', 'ಸಸ್ಯಾಹಾರ', true)}${diet('nonveg', 'Non-veg', 'ಮಾಂಸಾಹಾರ', false)}${chip(f.type === 'home_kitchen', L('Home kitchens', 'ಮನೆ ಅಡುಗೆ'), ic('house'), { type: f.type === 'home_kitchen' ? '' : 'home_kitchen' })}${o.favs ? chip(!!f.fav, L('Favourites', 'ಮೆಚ್ಚಿನವು'), ic('heart'), { fav: f.fav ? '' : 1 }) : ''}${other}</div>`;
  }
  function ongoing(ctx) {
    const act = ['placed', 'accepted', 'preparing', 'ready', 'picked_up'];
    const o = [...D.orders].reverse().find((x) => x.customer === me() && act.includes(x.status));
    if (!o) return '';
    const k = P.kitchen(o.kitchen);
    // Order status floats in a bottom pop-up (closable), so the kitchen list does not move (18 Dec review).
    return P.ui.popup(`<a href="${ctx.href('customer/order', { no: o.no })}">${P.status(o.status)}<span class="tx"><b>${esc(L(`Order #${o.no}`, `ಆರ್ಡರ್ #${o.no}`))}</b>${esc(nm(k.name))}</span><span class="go">${esc(L('Track', 'ಟ್ರ್ಯಾಕ್'))}${ic('chevron-right')}</span></a>`, { id: 'order-' + o.no });
  }
  function klist(ctx, list, f, o = {}) {
    const fv = o.favs || [];
    return `<div class="card cu-klist ${o.cls || ''}"${P.tcAttr(o.tc)}>${list.map(({ k, h }) => krow(ctx, k, { h, diet: f.diet, fav: fv.includes(k.key) })).join('')}${o.extraRows || ''}</div>`;
  }
  P.screen({
    id: 'customer/home', app: 'customer', order: 10, flow: 'F-C02', features: ['F-C02', 'F-X02', 'F-X03', 'F-X05'], tab: 'home',
    title: ['Home: kitchens near you', 'ಮುಖಪುಟ: ಹತ್ತಿರದ ಅಡುಗೆಮನೆಗಳು'], roles: ['Customer', 'Not signed in'], next: ['customer/kitchen', 'customer/search'],
    states: [
      { id: 'normal', label: 'Kitchens near home, bestsellers (proposed)', kind: 'data', tcs: ['TC-253', 'TC-749'] },
      { id: 'filtered', label: 'Veg dishes + Open now', kind: 'data', tcs: ['TC-014'] },
      { id: 'no-match', label: 'No kitchen matches', kind: 'empty', tcs: [] },
      { id: 'loading', label: 'Loading on 3G', kind: 'loading', tcs: ['TC-269'] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
      { id: 'offline', label: 'Offline', kind: 'offline', tcs: ['TC-271'] },
      { id: 'no-area', label: 'Outside every delivery area', kind: 'empty', tcs: ['TC-020'] },
      { id: 'no-location', label: 'Location refused', kind: 'edge', tcs: ['TC-021'] },
      { id: 'boundary', label: 'Address on the zone edge', kind: 'edge', tcs: ['TC-024'] },
      { id: 'kannada-name', label: 'Kannada-only kitchen name', kind: 'edge', tcs: ['TC-023'] },
      { id: 'favourites', label: 'Favourite kitchens (proposed)', kind: 'data', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, mob = ctx.device === 'mobile';
      const f = s === 'favourites' ? { ...homeF(ctx.q), fav: 1 } : s === 'filtered' ? { ...homeF(ctx.q), diet: 'veg' } : s === 'no-match' ? { ...homeF({}), diet: 'veg', type: 'cloud_kitchen' } : homeF(ctx.q);
      const addr = s === 'no-area' ? ELEC : s === 'boundary' ? P.address('ADR-009') : P.address(prefs().addr) || P.address('ADR-001');
      // Guest (not signed in) or new customer: the place comes from the location pop-up, not a saved address.
      const own = (ctx.guest || ctx.fresh) && ['normal', 'filtered', 'loading'].includes(s);
      const askLoc = own && !ctx.q.state && !P.who.locAsked;
      const head = homeHead(ctx, addr, { noAddr: s === 'no-location' || askLoc, fresh: own && !askLoc });
      const signIn = ctx.guest ? P.btn(L('Sign in', 'ಸೈನ್ ಇನ್'), { href: ctx.href('customer/login'), kind: 'tonal', cls: 'cu-signin' }) : '';
      const out = (body, overlay) => shell(ctx, { title: mob ? undefined : L('Order food', 'ಊಟ ಆರ್ಡರ್ ಮಾಡಿ'), actions: signIn, body: body + takeFlash(), overlay });
      // First open: the phone asks for location over the landing page; refusing opens manual entry.
      if (askLoc) return out(`${head}<p class="cu-finding" role="status"><span class="cu-spin" aria-hidden="true"></span>${esc(L('Waiting for your location…', 'ನಿಮ್ಮ ಸ್ಥಳಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದ್ದೇವೆ…'))}</p>${P.ui.loading('list', 4)}`,
        LOC.step === 'manual' ? P.ui.sheet(`<div class="stack" style="--g:12px">${P.locManual({ sheet: true, value: LOC.place === 'pin' ? '' : LOC.place })}</div>`)
          : LOC.step === 'confirm' ? P.ui.sheet(P.locConfirm(LOC.place)) : LOC.step === 'outside' ? P.ui.sheet(P.locOutside(LOC.place)) : P.locDialog());
      // A place outside every delivery area (typed by a guest or new customer): nothing can be ordered (TC-020).
      if (own && P.who.cplaceOut && s !== 'loading') {
        const c = P.placeCheck(P.who.cplace), where = c.area ? `${c.area} (${c.pin})` : c.pin || P.who.cplace;
        return out(`${head}${P.ui.empty({ icon: 'map-pin-off', tc: 'TC-020', title: L('No restaurants deliver here yet', 'ಇಲ್ಲಿಗೆ ಇನ್ನೂ ಯಾವ ರೆಸ್ಟೋರೆಂಟ್ ತಲುಪಿಸುವುದಿಲ್ಲ'),
          body: esc(L(`${where} is outside every delivery area, so nothing can be ordered here. We deliver in Koramangala, HSR Layout, Indiranagar and BTM Layout.`, `${where} ಯಾವುದೇ ಡೆಲಿವರಿ ವಲಯದಲ್ಲಿಲ್ಲ, ಆದ್ದರಿಂದ ಇಲ್ಲಿಗೆ ಆರ್ಡರ್ ಮಾಡಲಾಗದು. ಕೋರಮಂಗಲ, ಎಚ್‌ಎಸ್‌ಆರ್ ಲೇಔಟ್, ಇಂದಿರಾನಗರ ಮತ್ತು ಬಿಟಿಎಂ ಲೇಔಟ್‌ನಲ್ಲಿ ತಲುಪಿಸುತ್ತೇವೆ.`)),
          action: P.btn(L('Change the area', 'ಪ್ರದೇಶ ಬದಲಿಸಿ'), { href: ctx.href('customer/location', { state: 'denied' }), icon: 'map-pin', lg: true }) })}`);
      }
      if (s === 'loading' && ctx.boot) return out(`${head}<p class="cu-finding" role="status"><span class="cu-spin" aria-hidden="true"></span>${esc(L('Finding kitchens near you…', 'ನಿಮ್ಮ ಹತ್ತಿರದ ಅಡುಗೆಮನೆಗಳನ್ನು ಹುಡುಕುತ್ತಿದ್ದೇವೆ…'))}</p>${P.ui.loading('list', 4)}`);
      if (s === 'loading') return out(`${head}${P.ui.loading('list', 4)}<p class="cu-list-end"${P.tcAttr('TC-269')}>${esc(L('Loading kitchens on a 3G connection: names first, photos after. Target: under 5 seconds (to confirm).', '3G ಸಂಪರ್ಕದಲ್ಲಿ ಅಡುಗೆಮನೆಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ: ಮೊದಲು ಹೆಸರು, ನಂತರ ಫೋಟೋ. ಗುರಿ: 5 ಸೆಕೆಂಡ್ ಒಳಗೆ (ದೃಢೀಕರಿಸಬೇಕು).'))}</p>`);
      if (s === 'error') return out(`${head}${P.ui.error({ title: L('Could not load kitchens', 'ಅಡುಗೆಮನೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ') })}`);
      if (s === 'no-area') {
        return out(`${head}${P.ui.empty({ icon: 'map-pin-off', tc: 'TC-020', title: L('No restaurants deliver here yet', 'ಇಲ್ಲಿಗೆ ಇನ್ನೂ ಯಾವ ರೆಸ್ಟೋರೆಂಟ್ ತಲುಪಿಸುವುದಿಲ್ಲ'),
          body: esc(L('Electronic City is outside every delivery area, so nothing can be ordered to this address. Choose another saved address.', 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ ಯಾವುದೇ ಡೆಲಿವರಿ ವಲಯದಲ್ಲಿಲ್ಲ, ಆದ್ದರಿಂದ ಈ ವಿಳಾಸಕ್ಕೆ ಆರ್ಡರ್ ಮಾಡಲಾಗದು. ಬೇರೆ ಉಳಿಸಿದ ವಿಳಾಸ ಆಯ್ಕೆಮಾಡಿ.')),
          action: P.btn(L('Choose another address', 'ಬೇರೆ ವಿಳಾಸ ಆಯ್ಕೆಮಾಡಿ'), { href: ctx.href('customer/addresses', { pick: 1 }), icon: 'map-pin', lg: true }) })}`);
      }
      if (s === 'no-location') {
        const opts = myAddrs().map((a) => `<a class="li link" href="${ctx.href('customer/home')}">${lblIcon(a)}<div class="grow"><b>${esc(lbl(a))}</b><div class="small muted">${esc(a.landmark)}</div></div>${ic('chevron-right')}</a>`).join('');
        return out(`${head}<div class="cu-wrap"><div class="stack" style="--g:12px"${P.tcAttr('TC-021')}>${P.banner('info', `<b>${esc(L('Location is off', 'ಸ್ಥಳ ಅನುಮತಿ ಇಲ್ಲ'))}</b><br>${esc(L('No problem. Pick a saved address or drop a pin on the map, and we show kitchens that deliver there.', 'ಪರವಾಗಿಲ್ಲ. ಉಳಿಸಿದ ವಿಳಾಸ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇಡಿ; ಅಲ್ಲಿಗೆ ತಲುಪಿಸುವ ಅಡುಗೆಮನೆಗಳನ್ನು ತೋರಿಸುತ್ತೇವೆ.'))}`, { icon: 'locate-off' })}
          ${sech(ic('bookmark'), L('Saved addresses', 'ಉಳಿಸಿದ ವಿಳಾಸಗಳು'))}<div class="card list">${opts}</div>
          ${sech(ic('map-pinned'), L('Or drop a pin', 'ಅಥವಾ ಪಿನ್ ಇಡಿ'))}${P.ui.map([{ x: 50, y: 48 }], { h: 150, label: L('Drag the map to place the pin', 'ಪಿನ್ ಇಡಲು ನಕ್ಷೆ ಸರಿಸಿ') })}
          ${P.btn(L('Use this pin', 'ಈ ಪಿನ್ ಬಳಸಿ'), { href: ctx.href('customer/address-edit'), kind: 'sea', icon: 'map-pin', block: true, lg: true })}</div></div>`);
      }
      let list = kitchensFor(f);
      let pre = '', extraRows = '', tc = s === 'normal' ? 'TC-253' : s === 'filtered' ? 'TC-014' : null;
      if (s === 'offline') pre = `<div class="cu-gut mt-3">${P.banner('off', `<b>${esc(L('No internet connection', 'ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಇಲ್ಲ'))}</b><br>${esc(L('Showing the kitchens saved at 7:20 pm. You can look around; ordering needs a connection.', 'ಸಂಜೆ 7:20 ಕ್ಕೆ ಉಳಿಸಿದ ಅಡುಗೆಮನೆಗಳನ್ನು ತೋರಿಸುತ್ತಿದ್ದೇವೆ. ನೋಡಬಹುದು; ಆರ್ಡರ್ ಮಾಡಲು ಸಂಪರ್ಕ ಬೇಕು.'))}`, { tc: 'TC-271', icon: 'wifi-off' })}</div>`;
      if (s === 'boundary') pre = `<div class="cu-gut mt-3">${P.banner('info', `<b>${esc(L('Your address is right on the edge of the delivery zone', 'ನಿಮ್ಮ ವಿಳಾಸ ಡೆಲಿವರಿ ವಲಯದ ಅಂಚಿನಲ್ಲೇ ಇದೆ'))}</b><br>${esc(L('Exactly at the zone radius counts as inside, so these kitchens deliver here.', 'ವಲಯದ ತ್ರಿಜ್ಯದ ಅಂಚೂ ಒಳಗೆ ಎಂದೇ ಎಣಿಕೆ, ಆದ್ದರಿಂದ ಈ ಅಡುಗೆಮನೆಗಳು ಇಲ್ಲಿಗೆ ತಲುಪಿಸುತ್ತವೆ.'))}`, { tc: 'TC-024', icon: 'map-pin-check' })}</div>`;
      if (s === 'kannada-name') {
        pre = `<div class="cu-gut mt-3">${P.banner('info', esc(L('A kitchen saved with only a Kannada name shows that name in English too, so nothing is blank.', 'ಕನ್ನಡ ಹೆಸರು ಮಾತ್ರ ಇರುವ ಅಡುಗೆಮನೆಯ ಹೆಸರನ್ನು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲೂ ಅದೇ ತೋರಿಸಲಾಗುತ್ತದೆ; ಯಾವುದೂ ಖಾಲಿ ಇರುವುದಿಲ್ಲ.')))}</div>`;
        extraRows = `<div class="cu-krow"${P.tcAttr('TC-023')}><span class="photo cu-kthumb cu-ph">${ic('store')}</span><div class="cu-kbody"><h3 lang="kn">ಗಣೇಶ ಟಿಫಿನ್ ರೂಮ್</h3><div class="cu-kbadges"><span class="badge">RST-012</span></div><div class="cu-kmeta">${stTxt({ open: true })}</div></div></div>`;
        list = list.slice(0, 3);
      }
      const ong = (s === 'normal' || s === 'filtered') && !ctx.boot && !ctx.guest ? ongoing(ctx) : '';
      const signedIn = !ctx.guest && !ctx.fresh, fv = signedIn ? favs() : [];
      const listHtml = list.length || extraRows
        ? `${klist(ctx, list, f, { tc, extraRows, favs: fv })}<p class="cu-list-end"${s === 'filtered' ? P.tcAttr('TC-014') : ''}>${esc(f.open || f.diet || f.pv || f.type || f.fav
          ? f.fav ? L(`${list.length} favourite kitchens · tap the heart on a kitchen to add or remove`, `${list.length} ಮೆಚ್ಚಿನ ಅಡುಗೆಮನೆಗಳು · ಸೇರಿಸಲು ಅಥವಾ ತೆಗೆಯಲು ಅಡುಗೆಮನೆಯ ಹೃದಯ ಚಿಹ್ನೆ ಒತ್ತಿ`) : L(`${list.length} kitchens match · nearest first`, `${list.length} ಅಡುಗೆಮನೆಗಳು ಹೊಂದುತ್ತವೆ · ಹತ್ತಿರದವು ಮೊದಲು`)
          : L(`Showing all ${list.length} kitchens · nearest first, closed kitchens last`, `ಎಲ್ಲಾ ${list.length} ಅಡುಗೆಮನೆಗಳು · ಹತ್ತಿರದವು ಮೊದಲು, ಮುಚ್ಚಿದವು ಕೊನೆಗೆ`))}</p>`
        : f.fav ? P.ui.empty({ icon: 'heart', title: L('No favourite kitchens yet', 'ಇನ್ನೂ ಮೆಚ್ಚಿನ ಅಡುಗೆಮನೆ ಇಲ್ಲ'), body: esc(L('Open a kitchen and tap the heart to keep it here.', 'ಅಡುಗೆಮನೆ ತೆರೆದು ಹೃದಯ ಚಿಹ್ನೆ ಒತ್ತಿ; ಅದು ಇಲ್ಲಿ ಉಳಿಯುತ್ತದೆ.')), action: P.btn(L('See all kitchens', 'ಎಲ್ಲಾ ಅಡುಗೆಮನೆ ನೋಡಿ'), { href: ctx.href('customer/home'), kind: 'secondary' }) })
        : P.ui.empty({ icon: 'search-x', title: L('No kitchen matches these filters', 'ಈ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಯಾವ ಅಡುಗೆಮನೆಯೂ ಹೊಂದುವುದಿಲ್ಲ'), body: esc(L('Try fewer filters.', 'ಕಡಿಮೆ ಫಿಲ್ಟರ್ ಬಳಸಿ.')), action: P.btn(L('Clear filters', 'ಫಿಲ್ಟರ್ ತೆಗೆಯಿರಿ'), { href: ctx.href('customer/home'), kind: 'secondary', icon: 'x' }) });
      const best = ['normal', 'filtered', 'favourites'].includes(s) ? homeBest(ctx, { tc: s === 'normal' ? 'TC-749' : null }) : '';
      return out(`${head}${pre}${best}${filterBar(ctx, f, { favs: signedIn })}${listHtml}`, ong);
    },
    mount(root, ctx) {
      wireSearchForms(root, ctx);
      const rail = root.querySelector('.cu-rail');
      if (rail) rail.addEventListener('click', (e) => {
        const b = e.target.closest('[data-add],[data-inc],[data-dec]');
        if (!b || b.disabled) return;
        e.preventDefault();
        const op = b.hasAttribute('data-add') ? 'add' : b.hasAttribute('data-inc') ? 'inc' : 'dec';
        cartOp(ctx, op, b.dataset.k, b.dataset.add || b.dataset.inc || b.dataset.dec, null);
      });
      if (!root.querySelector('[data-perm], [data-area-form], [data-confirm], [data-out]')) return;
      const set = (pl, o) => { P.setPlace(pl, o); LOC.step = 'ask'; LOC.place = ''; P.booting.customer = true; P.render(); };
      P.wireLoc(root, {
        place: (pl, perm) => set(pl, { perm }),
        deny: () => { LOC.step = 'manual'; P.render(); },
        manual: (pl) => { LOC.step = 'confirm'; LOC.place = pl; P.render(); },
        confirm: (k) => set(LOC.place, { now: k === 'current' }),
        edit: () => { LOC.step = 'manual'; P.render(); },
        outside: (pl) => { LOC.step = 'outside'; LOC.place = pl; P.render(); },
        browse: () => set(LOC.place, { out: true }),
      });
    },
  });
  // Location pop-up steps on the landing page: ask → (refused) manual → confirm.
  const LOC = { step: 'ask', place: '' };

  /* ======================================================================
     SEARCH (F-C02)
     ====================================================================== */
  const norm = (s) => String(s ?? '').normalize('NFC');
  function searchAll(raw, o = {}) {
    const q0 = norm(raw).trim(), len = [...q0].length;
    if (len < 2 || len > 80) return { q: q0, len, skipped: len < 2 ? 'short' : 'long', kitchens: [], dishes: [] };
    const q = q0.toLowerCase();
    const has = (v) => v != null && norm(v).toLowerCase().includes(q);   // plain text: % and quotes are ordinary characters
    const kitchens = [], dishes = [], closeKitchens = [], closeDishes = [];
    // Fuzzy (18 Dec review follow-up, 21 Dec meeting): from 3 letters, close spellings also match ("biriyani" finds Biryani).
    const fz = len >= 3 && FUZZY_OK.test(q0) ? (v) => v != null && fuzzy(v, q) : () => false;
    D.kitchens.filter((k) => k.status === 'active').forEach((k) => {
      const kHit = has(k.name.en) || has(k.name.kn) || (!o.namesOnly && (has(k.description?.en) || has(k.description?.kn)));
      const exact = (d) => has(d.name.en) || has(d.name.kn) || (!o.namesOnly && (has(d.category?.en) || has(d.category?.kn) || has(d.description?.en) || has(d.description?.kn)));
      const ds = P.dishes(k.key).filter((d) => (!o.veg || d.isVeg) && exact(d));
      if (o.veg ? ds.length : kHit || ds.length) if (kHit || o.veg) kitchens.push(k);
      ds.forEach((d) => dishes.push({ k, d }));
      P.dishes(k.key).filter((d) => (!o.veg || d.isVeg) && !exact(d) && (fz(d.name.en) || fz(d.name.kn))).forEach((d) => closeDishes.push({ k, d }));
      if (!kHit && !o.veg && (fz(k.name.en) || fz(k.name.kn))) closeKitchens.push(k);
    });
    return { q: q0, len, kitchens, dishes, closeKitchens, closeDishes: closeDishes.slice(0, 12) };
  }
  const FUZZY_OK = /^[\p{L}\p{M}\s'.-]+$/u;   // letters only: codes like %% or ' OR 1=1 are never fuzzy-matched
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    let p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
    return p[b.length];
  }
  // Every typed word (3+ letters) is within 1 edit of a word in the name, or 2 edits for long words; a word may also be the start of a name word.
  function fuzzy(text, q) {
    const words = norm(text).toLowerCase().split(/[^\p{L}\p{M}]+/u).filter(Boolean);
    const qw = q.split(/\s+/).filter(Boolean);
    return qw.every((w) => {
      if ([...w].length < 3) return words.some((x) => x.startsWith(w));
      const tol = [...w].length >= 7 ? 2 : 1;
      return words.some((x) => lev(w, x) <= tol || (x.length > w.length + 1 && lev(w, x.slice(0, w.length)) <= tol));
    });
  }
  // Dishes of one kitchen that match a search, exact first then close; used to put them at the top of the menu.
  function kitchenMatches(k, q) {
    const q0 = norm(q || '').trim(); if ([...q0].length < 2) return [];
    const r = searchAll(q0, { namesOnly: true });
    return r.dishes.concat(r.closeDishes).filter((x) => x.k.key === k.key).map((x) => x.d.key);
  }
  // Inline prediction: dish and kitchen names and their words, the most used first ("biryani" is in many dish names).
  let VOCAB = null;
  function vocab() {
    if (VOCAB) return VOCAB;
    const n = new Map(), add = (t, w) => { if (t && [...t].length >= 3 && !/\d/.test(t)) n.set(t, (n.get(t) || 0) + w); };
    const take = (name, w) => {
      if (!name) return;
      const s = norm(name).toLowerCase().replace(/\s*\([^)]*\)/g, '').trim();   // "Neer Dose (3 pcs)" predicts as "neer dose"
      add(s, w);
      s.split(/\s+/).forEach((x) => add(x.replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, ''), 1));
    };
    D.kitchens.filter((k) => k.status === 'active').forEach((k) => { take(k.name.en, 2); take(k.name.kn, 2); P.dishes(k.key).forEach((d) => { take(d.name.en, 1); take(d.name.kn, 1); }); });
    VOCAB = [...n].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).map((x) => x[0]);
    return VOCAB;
  }
  // The rest of the likely word or name for what is typed ('' when nothing fits). After a space only a whole
  // name can be guessed: "neer " → "dose".
  function predict(raw) {
    const t = norm(raw || '');
    if (!t.trim() || [...t.trim()].length < 2) return '';
    const low = t.toLowerCase(), V = vocab();
    const whole = V.find((v) => v.length > low.trimStart().length && v.startsWith(low.trimStart()));
    if (whole) return whole.slice(low.trimStart().length);
    const last = low.split(/\s+/).pop();
    if ([...last].length < 2) return '';
    const w = V.find((v) => !/\s/.test(v) && v.length > last.length && v.startsWith(last));
    return w ? w.slice(last.length) : '';
  }
  function mark(text, q) {
    const t = String(text), i = q ? t.toLowerCase().indexOf(norm(q).toLowerCase()) : -1;
    return i < 0 ? esc(t) : `${esc(t.slice(0, i))}<b>${esc(t.slice(i, i + q.length))}</b>${esc(t.slice(i + q.length))}`;
  }
  function dishHit(ctx, { k, d }, o = {}) {
    const h = hoursAt(k, o.at);
    return `<a class="cu-hit" href="${ctx.href('customer/kitchen', { k: k.key, dish: d.key, q: o.q || undefined })}"${P.tcAttr(o.tc)}><span class="th ${h.open ? '' : 'closed'}">${img(d.image)}</span>
      <span class="tx"><span class="nm">${P.vmark(d.isVeg)}<span>${mark(nm(d.name), o.q)}</span></span><span class="sb">${esc(nm(k.name))}${h.open ? '' : ` · ${esc(L('Closed', 'ಮುಚ್ಚಿದೆ'))}`}</span></span><span class="pr">${money(d.priceRupees)}</span></a>`;
  }
  function kitchenHit(ctx, k, o = {}) {
    const h = hoursAt(k, o.at), t = TYPE[k.type] || TYPE.restaurant;
    return `<a class="cu-hit" href="${ctx.href('customer/kitchen', { k: k.key })}"${P.tcAttr(o.tc)}><span class="th ${h.open ? '' : 'closed'}">${img(k.image)}</span>
      <span class="tx"><span class="nm"><span>${mark(nm(k.name), o.q)}</span></span><span class="sb">${esc(L(t.en, t.kn))} · ${h.open ? esc(L('Open now', 'ಈಗ ತೆರೆದಿದೆ')) : esc(openTxt(h))}</span></span>${ic('chevron-right', 'chev')}</a>`;
  }
  function resultsHtml(ctx, r, o = {}) {
    if (r.skipped === 'short') return P.banner('info', esc(L('Type at least 2 letters to search.', 'ಹುಡುಕಲು ಕನಿಷ್ಠ 2 ಅಕ್ಷರ ಟೈಪ್ ಮಾಡಿ.')), { icon: 'keyboard' });
    if (r.skipped === 'long') return P.banner('info', esc(L('Searches can be up to 80 characters.', 'ಹುಡುಕಾಟ 80 ಅಕ್ಷರಗಳವರೆಗೆ.')), { icon: 'keyboard' });
    const close = (r.closeDishes || []).length + (r.closeKitchens || []).length;
    if (!r.kitchens.length && !r.dishes.length && !close) return '';
    const exactNone = !r.kitchens.length && !r.dishes.length;
    return `<div class="stack" style="--g:10px"${P.tcAttr(o.tc)}>
      ${r.dishes.length ? `${sech(ic('utensils'), L(`Dishes (${r.dishes.length})`, `ಖಾದ್ಯಗಳು (${r.dishes.length})`))}<div class="card">${r.dishes.map((x) => dishHit(ctx, x, { q: r.q, at: o.at })).join('')}</div>` : ''}
      ${r.kitchens.length ? `${sech(ic('store'), L(`Kitchens (${r.kitchens.length})`, `ಅಡುಗೆಮನೆಗಳು (${r.kitchens.length})`))}<div class="card cu-klist in two">${r.kitchens.map((k) => krow(ctx, k, { at: o.at, tcOpen: o.tcOpen })).join('')}</div>` : ''}
      ${close ? `${exactNone ? P.banner('info', esc(L(`No exact match for “${r.q}”. Did you mean one of these?`, `“${r.q}” ಗೆ ನಿಖರ ಹೊಂದಾಣಿಕೆ ಇಲ್ಲ. ಇವುಗಳಲ್ಲಿ ಒಂದೇ?`)), { icon: 'sparkles', tc: o.tcClose }) : ''}${sech(ic('sparkles'), L(`Close matches (${close})`, `ಹತ್ತಿರದ ಹೊಂದಾಣಿಕೆಗಳು (${close})`))}<div class="card"${P.tcAttr(exactNone ? null : o.tcClose)}>${(r.closeKitchens || []).map((k) => kitchenHit(ctx, k, { at: o.at })).join('')}${(r.closeDishes || []).map((x) => dishHit(ctx, x, { q: r.q, at: o.at })).join('')}</div>` : ''}</div>`;
  }
  // What the search page shows for the text in the box; it changes with every letter typed (22 Dec).
  const nothingFor = (ctx, q) => P.ui.empty({ icon: 'search-x', title: L(`Nothing found for “${q}”`, `“${q}” ಗೆ ಏನೂ ಸಿಗಲಿಲ್ಲ`), body: esc(L('Try another dish or kitchen name, such as dosa or biryani.', 'ಬೇರೆ ಖಾದ್ಯ ಅಥವಾ ಅಡುಗೆಮನೆ ಹೆಸರು ಪ್ರಯತ್ನಿಸಿ, ಉದಾ: ದೋಸೆ, ಬಿರಿಯಾನಿ.')), action: P.btn(L('See all kitchens', 'ಎಲ್ಲಾ ಅಡುಗೆಮನೆ ನೋಡಿ'), { href: ctx.href('customer/home'), kind: 'secondary' }) });
  function liveHtml(ctx, q, o = {}) {
    if (!norm(q).trim()) return tries(ctx);
    return resultsHtml(ctx, searchAll(q, { veg: o.veg }), { tc: o.tc, tcClose: o.tcClose }) || nothingFor(ctx, norm(q).trim());
  }
  let focusSearch = false;   // set when typing on home opens the search page, so the box keeps the cursor
  function wireSearchForms(root, ctx) {
    root.querySelectorAll('form[data-search]').forEach((f) => {
      const inp = f.querySelector('input'), ghost = f.querySelector('.cu-ghost'), live = root.querySelector('[data-live]');
      const veg = !!ctx.q.veg;
      f.addEventListener('submit', (e) => { e.preventDefault(); addRecent(inp.value); location.hash = ctx.href('customer/search', { state: 'results', q: inp.value, veg: veg ? 1 : '' }); });
      // Home: the first letter opens the search page with what was typed.
      if (!live) {
        inp.addEventListener('input', () => { if (!inp.value.trim()) return; focusSearch = true; location.hash = ctx.href('customer/search', { state: 'start', q: inp.value }); });
        return;
      }
      let prev = inp.value, g = '';
      const atEnd = () => inp.selectionStart === inp.value.length && inp.selectionEnd === inp.value.length;
      const showGhost = () => {
        g = document.activeElement === inp && !atEnd() ? '' : predict(inp.value);
        ghost.firstChild.textContent = inp.value; ghost.lastChild.textContent = g;
        ghost.style.visibility = g && inp.scrollWidth <= inp.clientWidth + 1 ? '' : 'hidden';
      };
      const update = () => {
        live.innerHTML = liveHtml(ctx, inp.value, { veg, tc: 'TC-350' });
        root.querySelectorAll('[data-seg]').forEach((b) => { b.dataset.go = ctx.href('customer/search', { state: ctx.state === 'veg' ? (b.dataset.seg === 'veg' ? 'veg' : 'results') : ctx.state, q: inp.value, veg: b.dataset.seg === 'veg' ? 1 : '' }); });
        try { history.replaceState(null, '', ctx.href('customer/search', { state: ['start', 'normal'].includes(ctx.state) ? ctx.state : 'start', q: inp.value, veg: veg ? 1 : '' })); } catch (e) { /* file pages in some browsers */ }
      };
      const accept = (extra) => { if (!g) return false; inp.value = prev + g + extra; prev = inp.value; inp.setSelectionRange(inp.value.length, inp.value.length); showGhost(); update(); return true; };
      inp.addEventListener('input', () => {
        // Space while a word is half typed takes the whole word (works with phone keyboards, which send no key
        // code). After a finished word Space is just a space, so "chicken 65" can still be typed.
        if (g && inp.value === prev + ' ' && !/^\s/.test(g) && !/\s$/.test(prev)) { accept(' '); return; }
        prev = inp.value; showGhost(); update();
      });
      inp.addEventListener('keydown', (e) => {
        if ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'ArrowRight' && atEnd())) { if (accept('')) e.preventDefault(); }
      });
      ['click', 'keyup', 'focus', 'blur'].forEach((ev) => inp.addEventListener(ev, showGhost));
      inp.addEventListener('scroll', showGhost);
      // Opening a result keeps the search as a recent one; Clear empties the list.
      live.addEventListener('click', (e) => {
        if (e.target.closest('[data-clear-recent]')) { e.preventDefault(); store.set(KEY.recent, []); live.innerHTML = liveHtml(ctx, inp.value, { veg, tc: 'TC-350' }); return; }
        if (e.target.closest('a.cu-hit, a.cu-krow') && inp.value.trim()) addRecent(inp.value);
      });
      if (focusSearch) { focusSearch = false; inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
      showGhost();
    });
  }
  // Search start (22 Dec suggestion): recent searches on this phone, then dishes people order most.
  function tries(ctx, o = {}) {
    const rec = o.recent || recents(), pop = popular();
    const chip = (t, icon) => `<a class="chip" href="${ctx.href('customer/search', { state: 'results', q: t })}"><span class="face">${icon}${esc(t)}</span></a>`;
    const recHtml = rec.length ? `<div class="stack" style="--g:6px"><div class="cu-shead"><div class="eyebrow">${esc(L('Recent searches', 'ಇತ್ತೀಚಿನ ಹುಡುಕಾಟಗಳು'))}</div><button type="button" data-clear-recent>${esc(L('Clear', 'ಅಳಿಸಿ'))}</button></div><div class="cu-tries">${rec.map((t) => chip(t, ic('rotate-ccw-clock'))).join('')}</div></div>` : '';
    return `<div class="stack" style="--g:16px">${recHtml}<div class="stack" style="--g:8px"><div class="eyebrow">${esc(L('Popular near you', 'ನಿಮ್ಮ ಹತ್ತಿರ ಜನಪ್ರಿಯ'))}</div><div class="cu-tries">${pop.map((t) => chip(t, ic('trending-up'))).join('')}</div></div></div>`;
  }

  P.screen({
    id: 'customer/search', app: 'customer', order: 11, flow: 'F-C02', features: ['F-C02'], tab: 'home',
    title: ['Search kitchens and dishes', 'ಅಡುಗೆಮನೆ ಮತ್ತು ಖಾದ್ಯ ಹುಡುಕಿ'], roles: ['Customer', 'Not signed in'], next: ['customer/kitchen'],
    states: [
      { id: 'start', label: 'Search box', kind: 'normal', tcs: [] },
      { id: 'normal', label: 'Results while typing', kind: 'data', tcs: ['TC-350'] },
      { id: 'recent', label: 'Recent and popular searches (proposed)', kind: 'data', tcs: [] },
      { id: 'results', label: 'Results', kind: 'data', tcs: ['TC-350', 'TC-356'] },
      { id: 'kannada', label: 'Search in Kannada', kind: 'edge', tcs: ['TC-022', 'TC-357', 'TC-361', 'TC-365'] },
      { id: 'veg', label: 'Veg only: chicken', kind: 'edge', tcs: ['TC-362'] },
      { id: 'closed', label: 'Closed kitchen found', kind: 'edge', tcs: ['TC-363'] },
      { id: 'fuzzy', label: 'Misspelt search: close matches', kind: 'edge', tcs: ['TC-360'] },
      { id: 'none', label: 'Nothing found', kind: 'empty', tcs: ['TC-018', 'TC-015', 'TC-016', 'TC-353', 'TC-355', 'TC-358', 'TC-359', 'TC-360'] },
      { id: 'limits', label: 'Too short or too long', kind: 'validation', tcs: ['TC-019', 'TC-351', 'TC-352', 'TC-354', 'TC-364'] },
      { id: 'loading', label: 'Searching', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Search failed', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state;
      const DEF = { start: '', recent: '', normal: 'bir', results: 'dosa', fuzzy: 'biriyani', kannada: 'ಮೀನು', veg: 'chicken', closed: 'Nagvekar', none: 'pizza', limits: 't', loading: 'biryani', error: 'biryani' };
      const q = ['start', 'normal', 'results'].includes(s) && ctx.q.q != null ? ctx.q.q : DEF[s];
      const veg = s === 'veg' || !!ctx.q.veg;
      const at = s === 'closed' ? { day: 4, t: '16:00' } : NOW;
      const vegSeg = `<div class="dishfilter" style="padding:0"><span class="lbl">${esc(L('Dishes', 'ಖಾದ್ಯಗಳು'))}</span><div class="seg" role="radiogroup">
        <button type="button" role="radio" aria-checked="${!veg}" data-seg="all" data-go="${ctx.href('customer/search', { state: s === 'veg' ? 'results' : s, q })}">${esc(L('All', 'ಎಲ್ಲಾ'))}</button>
        <button type="button" role="radio" aria-checked="${veg}" data-seg="veg" data-go="${ctx.href('customer/search', { state: s === 'veg' ? 'veg' : s, q, veg: 1 })}"${P.tcAttr(s === 'veg' ? 'TC-362' : null)}>${P.vmark(true)}${esc(L('Veg only', 'ಸಸ್ಯಾಹಾರ ಮಾತ್ರ'))}</button></div></div>`;
      let inner = '';
      // Start and typing: results change with every letter; the grey prediction in the box fills in on Space (22 Dec).
      if (s === 'recent') inner = `<div data-live>${tries(ctx, { recent: recents().length ? recents() : ['biryani', 'neer dose', 'Nagvekar'] })}</div>`;
      else if (s === 'start' || s === 'normal') inner = `${s === 'normal' ? `<p class="cap muted">${esc(L('Results change as you type. The grey letters are a guess: press Space to take the whole word.', 'ಟೈಪ್ ಮಾಡುತ್ತಿದ್ದಂತೆ ಫಲಿತಾಂಶ ಬದಲಾಗುತ್ತದೆ. ಬೂದು ಅಕ್ಷರಗಳು ಊಹೆ: ಪೂರ್ಣ ಪದಕ್ಕೆ ಸ್ಪೇಸ್ ಒತ್ತಿ.'))}</p>` : ''}<div data-live>${liveHtml(ctx, q, { veg, tc: 'TC-350' })}</div>`;
      else if (s === 'loading') inner = P.ui.loading('list', 4);
      else if (s === 'error') inner = P.ui.error({ title: L('Search did not work', 'ಹುಡುಕಾಟ ಆಗಲಿಲ್ಲ'), body: esc(L('Check your internet and try again. Your search text is kept.', 'ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ. ನಿಮ್ಮ ಹುಡುಕಾಟ ಪಠ್ಯ ಉಳಿದಿದೆ.')) });
      else if (s === 'results') {
        const r = searchAll(q, { veg });
        const same = q.trim() === 'dosa' && searchAll('   dosa   ', { veg }).dishes.length === r.dishes.length;
        inner = (r.kitchens.length || r.dishes.length || r.closeDishes?.length || r.closeKitchens?.length || r.skipped ? resultsHtml(ctx, r, { tc: 'TC-350' }) : P.ui.empty({ icon: 'search-x', title: L(`Nothing found for “${q}”`, `“${q}” ಗೆ ಏನೂ ಸಿಗಲಿಲ್ಲ`), body: esc(L('Try another dish or kitchen name, such as dosa or biryani.', 'ಬೇರೆ ಖಾದ್ಯ ಅಥವಾ ಅಡುಗೆಮನೆ ಹೆಸರು ಪ್ರಯತ್ನಿಸಿ, ಉದಾ: ದೋಸೆ, ಬಿರಿಯಾನಿ.')), action: P.btn(L('See all kitchens', 'ಎಲ್ಲಾ ಅಡುಗೆಮನೆ ನೋಡಿ'), { href: ctx.href('customer/home'), kind: 'secondary' }) }))
          + (same ? `<div class="card flat cu-rule"${P.tcAttr('TC-356')}><div class="small">${esc(L('Typed with spaces around it:', 'ಸುತ್ತ ಖಾಲಿ ಜಾಗದೊಂದಿಗೆ ಟೈಪ್ ಮಾಡಿದ್ದು:'))} ${code('   dosa   ')}</div><div class="cu-res ok">${ic('circle-check', 'i-16')}<span>${esc(L(`Same ${r.dishes.length} dishes as “dosa”: the spaces are removed`, `“dosa” ಗೆ ಬಂದ ಅದೇ ${r.dishes.length} ಖಾದ್ಯಗಳು: ಖಾಲಿ ಜಾಗ ತೆಗೆಯಲಾಗಿದೆ`))}</span></div></div>` : '');
      } else if (s === 'kannada') {
        const r = searchAll(q);
        const amma = searchAll('ಅಮ್ಮನ'.normalize('NFD')).kitchens.map((k) => nm(k.name)).join(', ');
        const doN = searchAll('ದೋ').dishes.length, dose = searchAll('dose').dishes.map((x) => nm(x.d.name)).join(', ');
        inner = resultsHtml(ctx, r, { tc: 'TC-022' }) + rows(L('Other Kannada searches', 'ಇತರ ಕನ್ನಡ ಹುಡುಕಾಟಗಳು'), [
          ['TC-357', `${code('ಅಮ್ಮನ')} ${esc(L('typed on a keyboard that stores the letters in another order', 'ಅಕ್ಷರಗಳನ್ನು ಬೇರೆ ಕ್ರಮದಲ್ಲಿ ಉಳಿಸುವ ಕೀಬೋರ್ಡ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಾಡಿದ್ದು'))}`, esc(L(`Found: ${amma} (text is normalised first)`, `ಸಿಕ್ಕಿತು: ${amma} (ಮೊದಲು ಪಠ್ಯ ಸರಿಪಡಿಸಲಾಗುತ್ತದೆ)`))],
          ['TC-365', `${code('ದೋ')} ${esc(L('one syllable, 2 characters (ದ + ೋ)', 'ಒಂದು ಅಕ್ಷರ, 2 ಚಿಹ್ನೆ (ದ + ೋ)'))}`, esc(L(`Searched: ${doN} dishes found`, `ಹುಡುಕಲಾಗಿದೆ: ${doN} ಖಾದ್ಯಗಳು ಸಿಕ್ಕಿವೆ`))],
          ['TC-361', `${code('dose')} ${esc(L('typed in English letters in the Kannada app', 'ಕನ್ನಡ ಆ್ಯಪ್‌ನಲ್ಲಿ ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳಲ್ಲಿ ಟೈಪ್ ಮಾಡಿದ್ದು'))}`, esc(L(`Finds only English names (${dose}); Kannada-only names such as ಮಸಾಲೆ ದೋಸೆ are not found (to confirm: support Kannada typed in English letters?)`, `ಇಂಗ್ಲಿಷ್ ಹೆಸರು ಮಾತ್ರ ಸಿಗುತ್ತದೆ (${dose}); ಮಸಾಲೆ ದೋಸೆ ಮುಂತಾದ ಕನ್ನಡ ಹೆಸರು ಸಿಗುವುದಿಲ್ಲ (ದೃಢೀಕರಿಸಬೇಕು)`)), 'warn'],
        ]);
      } else if (s === 'veg') {
        const r = searchAll(q, { veg: true });
        inner = (resultsHtml(ctx, r) || P.ui.empty({ icon: 'leaf', tc: 'TC-362', title: L('No veg dishes match “chicken”', '“chicken” ಗೆ ಹೊಂದುವ ಸಸ್ಯಾಹಾರಿ ಖಾದ್ಯ ಇಲ್ಲ'), body: esc(L('Veg only is on: chicken dishes are hidden, and kitchens show only when they have a matching veg dish.', 'ಸಸ್ಯಾಹಾರ ಮಾತ್ರ ಆನ್ ಆಗಿದೆ: ಚಿಕನ್ ಖಾದ್ಯಗಳು ಮರೆಯಾಗಿವೆ; ಹೊಂದುವ ಸಸ್ಯಾಹಾರಿ ಖಾದ್ಯ ಇದ್ದರೆ ಮಾತ್ರ ಅಡುಗೆಮನೆ ಕಾಣುತ್ತದೆ.')), action: P.btn(L('Show all dishes', 'ಎಲ್ಲಾ ಖಾದ್ಯ ತೋರಿಸಿ'), { href: ctx.href('customer/search', { state: 'results', q }), kind: 'secondary' }) }));
      } else if (s === 'closed') {
        inner = P.banner('info', esc(L('At 4:00 pm Nagvekar’s is between lunch and dinner. It still shows in search, marked Closed; its menu opens but Add stays off until 6:30 pm.', 'ಮಧ್ಯಾಹ್ನ 4:00 ಕ್ಕೆ ನಾಗ್ವೇಕರ್ಸ್ ಮಧ್ಯಾಹ್ನ ಮತ್ತು ರಾತ್ರಿ ಊಟದ ನಡುವೆ ಮುಚ್ಚಿದೆ. ಹುಡುಕಾಟದಲ್ಲಿ "ಮುಚ್ಚಿದೆ" ಎಂದು ಕಾಣುತ್ತದೆ; ಸಂಜೆ 6:30 ರವರೆಗೆ ಸೇರಿಸಲಾಗದು.')), { icon: 'clock' }) + resultsHtml(ctx, searchAll(q, { at }), { at, tcOpen: 'TC-363' });
      } else if (s === 'fuzzy') {
        inner = resultsHtml(ctx, searchAll(q, { veg }), { tcClose: 'TC-360' });
      } else if (s === 'none') {
        const n80 = 'nagvekar'.repeat(10);
        inner = P.ui.empty({ icon: 'search-x', tc: 'TC-018', title: L('Nothing found for “pizza”', '“pizza” ಗೆ ಏನೂ ಸಿಗಲಿಲ್ಲ'), body: esc(L('No kitchen near you makes pizza. Try another dish or kitchen name, such as dosa or biryani.', 'ಹತ್ತಿರದ ಯಾವ ಅಡುಗೆಮನೆಯೂ ಪಿಜ್ಜಾ ಮಾಡುವುದಿಲ್ಲ. ಬೇರೆ ಖಾದ್ಯ ಅಥವಾ ಅಡುಗೆಮನೆ ಹೆಸರು ಪ್ರಯತ್ನಿಸಿ.')), action: P.btn(L('Back to all kitchens', 'ಎಲ್ಲಾ ಅಡುಗೆಮನೆಗಳಿಗೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('customer/home'), kind: 'secondary', icon: 'arrow-left' }) })
          + rows(L('Also nothing found (and no error)', 'ಇವುಗಳಿಗೂ ಏನೂ ಸಿಗುವುದಿಲ್ಲ (ದೋಷವೂ ಇಲ್ಲ)'), [
            [['TC-015', 'TC-353'], code('Sharavathi Home Meals'), esc(L('Not listed: the kitchen is waiting for approval', 'ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ: ಅಡುಗೆಮನೆ ಅನುಮೋದನೆಗೆ ಕಾಯುತ್ತಿದೆ')), 'bad'],
            ['TC-016', code('Quick Bites'), esc(L('Not listed: the kitchen is suspended', 'ಪಟ್ಟಿಯಲ್ಲಿಲ್ಲ: ಅಡುಗೆಮನೆ ಅಮಾನತಾಗಿದೆ')), 'bad'],
            ['TC-358', code('%%'), esc(L('No results: % is searched as a plain character, not “match everything”', 'ಫಲಿತಾಂಶ ಇಲ್ಲ: % ಅನ್ನು ಸಾಮಾನ್ಯ ಚಿಹ್ನೆಯಾಗಿ ಹುಡುಕಲಾಗುತ್ತದೆ')), 'bad'],
            ['TC-359', code("' OR 1=1 --"), esc(L('No results; nothing else happens', 'ಫಲಿತಾಂಶ ಇಲ್ಲ; ಬೇರೇನೂ ಆಗುವುದಿಲ್ಲ')), 'bad'],
            ['TC-360', code('biriyani'), esc(L(`Not “nothing found”: from 3 letters close spellings match, so ${searchAll('biriyani').closeDishes.length} biryani dishes show under Close matches (see the Misspelt search state)`, `“ಏನೂ ಸಿಗಲಿಲ್ಲ” ಅಲ್ಲ: 3 ಅಕ್ಷರದಿಂದ ಹತ್ತಿರದ ಕಾಗುಣಿತಗಳೂ ಹೊಂದುತ್ತವೆ, ಆದ್ದರಿಂದ ${searchAll('biriyani').closeDishes.length} ಬಿರಿಯಾನಿ ಖಾದ್ಯಗಳು ಹತ್ತಿರದ ಹೊಂದಾಣಿಕೆಗಳಲ್ಲಿ ಕಾಣುತ್ತವೆ`)), 'ok'],
            ['TC-355', `${code(n80.slice(0, 24) + '…')} ${esc(L('(exactly 80 characters)', '(ನಿಖರವಾಗಿ 80 ಅಕ್ಷರ)'))}`, esc(L(`Searched: ${searchAll(n80).dishes.length + searchAll(n80).kitchens.length} results`, `ಹುಡುಕಲಾಗಿದೆ: ${searchAll(n80).dishes.length + searchAll(n80).kitchens.length} ಫಲಿತಾಂಶ`)), 'ok'],
          ]);
      } else if (s === 'limits') {
        const th = searchAll('th'), n81 = 'nagvekar'.repeat(10) + 's';
        inner = P.banner('info', esc(L('Type at least 2 letters to search. The list stays as it was.', 'ಹುಡುಕಲು ಕನಿಷ್ಠ 2 ಅಕ್ಷರ ಟೈಪ್ ಮಾಡಿ. ಪಟ್ಟಿ ಹಾಗೆಯೇ ಇರುತ್ತದೆ.')), { icon: 'keyboard', tc: 'TC-351' })
          + rows(L('How long a search can be', 'ಹುಡುಕಾಟ ಎಷ್ಟು ಉದ್ದ ಇರಬಹುದು'), [
            ['TC-351', `${code('t')} ${esc(L('(1 character)', '(1 ಅಕ್ಷರ)'))}`, esc(L('Not searched; no error', 'ಹುಡುಕುವುದಿಲ್ಲ; ದೋಷ ಇಲ್ಲ')), 'warn'],
            ['TC-364', `${code('🍕')} ${esc(L('(one emoji counts as 1 character)', '(ಒಂದು ಎಮೋಜಿ = 1 ಅಕ್ಷರ)'))}`, esc(L('Not searched', 'ಹುಡುಕುವುದಿಲ್ಲ')), 'warn'],
            ['TC-354', `${code('th')} ${esc(L('(2 characters, the minimum)', '(2 ಅಕ್ಷರ, ಕನಿಷ್ಠ)'))}`, esc(L(`Searched: ${th.dishes.length} dishes and ${th.kitchens.length} kitchens shown`, `ಹುಡುಕಲಾಗಿದೆ: ${th.dishes.length} ಖಾದ್ಯ ಮತ್ತು ${th.kitchens.length} ಅಡುಗೆಮನೆ`)), 'ok'],
            ['TC-352', `${code(n81.slice(0, 22) + '…')} ${esc(L('(81 characters)', '(81 ಅಕ್ಷರ)'))}`, esc(L('Over 80: treated as no search; empty lists, no error', '80 ಮೀರಿದೆ: ಹುಡುಕಾಟ ಇಲ್ಲ; ಖಾಲಿ ಪಟ್ಟಿ, ದೋಷ ಇಲ್ಲ')), 'warn'],
            ['TC-019', esc(L('A 200-character text pasted into the box', 'ಬಾಕ್ಸ್‌ಗೆ ಅಂಟಿಸಿದ 200 ಅಕ್ಷರದ ಪಠ್ಯ')), esc(L('The box keeps the first 80 characters and searches those; no error', 'ಬಾಕ್ಸ್ ಮೊದಲ 80 ಅಕ್ಷರ ಇಟ್ಟು ಅವನ್ನೇ ಹುಡುಕುತ್ತದೆ; ದೋಷ ಇಲ್ಲ')), 'ok'],
          ]);
      }
      const body = `<div class="cu-wrap">${searchForm(ctx, q, { focus: s !== 'loading' && s !== 'error', ghost: s === 'start' || s === 'normal' || s === 'recent' })}${['results', 'veg', 'start', 'normal'].includes(s) ? vegSeg : ''}${inner}</div>`;
      return shell(ctx, { title: L('Search', 'ಹುಡುಕಿ'), back: ctx.href('customer/home'), body });
    },
    mount(root, ctx) { wireSearchForms(root, ctx); if (ctx.state === 'results' && ctx.q.q) addRecent(ctx.q.q); },
  });

  /* ======================================================================
     KITCHEN MENU (F-C02, F-C03, F-X02)
     ====================================================================== */
  const DEMO_MAX = { k: 'ammana-adige', lines: [['holige-2-pcs', 20]] };   // CRT-004: 20 holige for a family function
  const PHOTO_KB = { nagvekars: 592, prameela: 240, 'ammana-adige': 262, 'new-rameshwaram': 213 };
  function dishAct(k, d, n, o = {}) {
    if (!d.available) return `<span class="cu-sold"${P.tcAttr(o.tcSold)}>${ic('ban')}${esc(L('Sold out', 'ಖಾಲಿಯಾಗಿದೆ'))}</span>`;
    if (o.closed) return `<button type="button" class="btn cu-add" disabled aria-disabled="true"${P.tcAttr(o.tcClosed)}>${esc(L('Add', 'ಸೇರಿಸಿ'))}${ic('plus')}</button>`;
    if (n > 0) return stepper(k, d, n, { tc: o.tcStep });
    return `<button type="button" class="btn cu-add" data-k="${k.key}" data-add="${d.key}" aria-label="${esc(L(`Add ${nm(d.name)}`, `${nm(d.name)} ಸೇರಿಸಿ`))}"${P.tcAttr(o.tcAdd)}>${esc(L('Add', 'ಸೇರಿಸಿ'))}${ic('plus')}</button>`;
  }
  // Bestsellers on home (proposed 31 Dec, extends the 22 Dec bestseller suggestion): the most-ordered dishes
  // (ordered at least twice) from kitchens open now, most ordered first.
  function homeBest(ctx, o = {}) {
    const items = [];
    Object.entries(sold()).forEach(([kk, m]) => {
      const k = P.kitchen(kk); if (!k || k.status !== 'active' || !hoursAt(k, NOW).open) return;
      Object.entries(m).forEach(([dk, n]) => { const d = dishOf(kk, dk); if (d && d.available && n >= 2) items.push({ k, d, n }); });
    });
    items.sort((a, b) => b.n - a.n || a.d.priceRupees - b.d.priceRupees);
    const top = items.slice(0, 8);
    if (!top.length) return '';
    const gs = liveGroups();
    const qtyOf = (k, d) => { const g = gs.find((x) => x.k === k.key); const l = g && g.lines.find((x) => x[0] === d.key); return l ? l[1] : 0; };
    const cards = top.map(({ k, d, n }) => { const href = ctx.href('customer/kitchen', { k: k.key, dish: d.key });
      return `<article class="cu-bcard"><a class="ph photo" href="${href}" tabindex="-1" aria-hidden="true">${d.image ? img(d.image) : ic('utensils')}</a><div class="bd">
        <a class="nm" href="${href}">${P.vmark(d.isVeg)}<span>${esc(nm(d.name))}</span></a><span class="kn">${esc(nm(k.name))}</span><span class="ct">${esc(L(`Ordered ${n} times`, `${n} ಬಾರಿ ಆರ್ಡರ್ ಆಗಿದೆ`))}</span>
        <div class="r2"><b>${money(d.priceRupees)}</b>${dishAct(k, d, qtyOf(k, d))}</div></div></article>`; }).join('');
    return `<section class="cu-best" aria-label="${esc(L('Bestsellers near you', 'ನಿಮ್ಮ ಹತ್ತಿರದ ಹೆಚ್ಚು ಮಾರಾಟವಾದವು'))}"${P.tcAttr(o.tc)}><div class="hd"><h2>${esc(L('Bestsellers near you', 'ನಿಮ್ಮ ಹತ್ತಿರದ ಹೆಚ್ಚು ಮಾರಾಟವಾದವು'))}</h2><span>${esc(L('most ordered · slide for more', 'ಹೆಚ್ಚು ಆರ್ಡರ್ ಆದವು · ಇನ್ನಷ್ಟಕ್ಕೆ ಸರಿಸಿ'))}</span></div><div class="cu-rail">${cards}</div></section>`;
  }
  function dishRow(ctx, k, d, n, o = {}) {
    const photo = o.slow ? `<div class="photo skel cu-photo-wait">${ic('image')}<span>${esc(L('Photo loading', 'ಫೋಟೋ ಬರುತ್ತಿದೆ'))}</span></div>`
      : d.image ? `<div class="photo">${img(d.image, nm(d.name))}</div>` : phBox('', o.tcPh);
    const desc = d.description ? `<p class="cu-desc">${esc(nm(d.description))}</p>` : '';
    return `<article class="cu-dish ${d.available ? '' : 'is-off'} ${o.hl ? 'cu-hl' : ''}" data-dish="${d.key}">
      <div class="cu-dish-tx"><span class="cu-vlabel ${d.isVeg ? 'v' : 'nv'}"${P.tcAttr(o.tcVeg)}>${P.vmark(d.isVeg)}${esc(d.isVeg ? L('Veg', 'ಸಸ್ಯಾಹಾರ') : L('Non-veg', 'ಮಾಂಸಾಹಾರ'))}</span>${o.best ? `<span class="cu-best">${ic('flame')}${esc(L('Bestseller', 'ಹೆಚ್ಚು ಮಾರಾಟ'))}</span>` : ''}<h3>${esc(nm(d.name))}</h3><div class="cu-price">${money(d.priceRupees)}</div>${desc}</div>
      <div class="cu-media">${photo}${dishAct(k, d, n, o)}</div></article>`;
  }
  function khead(ctx, k, h, o = {}) {
    const today = (k.hours[NOW.day] || []).map((x) => `${fmtT(x.opens)}–${fmtT(x.closes)}`).join(', ') || L('Closed today', 'ಇಂದು ರಜೆ');
    const week = [1, 2, 3, 4, 5, 6, 7].map((d) => { const sl = (k.hours[d] || []).map((x) => `${fmtT(x.opens)}–${fmtT(x.closes)}`).join(', ') || L('Closed', 'ರಜೆ'); return `<span class="${d === NOW.day ? 'today' : ''}">${esc(L(...DAYS[d]))}</span><span class="${d === NOW.day ? 'today' : ''}">${esc(sl)}</span>`; }).join('');
    const phone = (k.contacts && k.contacts[0] && k.contacts[0].phone) || '';
    const fav = o.guest ? `<a class="cu-fav" href="${ctx.href('customer/login')}" aria-label="${esc(L('Sign in to save this kitchen', 'ಈ ಅಡುಗೆಮನೆ ಉಳಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ'))}">${ic('heart')}</a>`
      : `<button type="button" class="cu-fav" data-fav="${k.key}" aria-pressed="${favs().includes(k.key)}" aria-label="${esc(L('Favourite kitchen', 'ಮೆಚ್ಚಿನ ಅಡುಗೆಮನೆ'))}">${ic('heart')}</button>`;
    return `<section class="card cu-khead"><div class="cu-ktitle"><h1>${esc(nm(k.name))}</h1>${fav}${phone ? `<a class="cu-call" href="tel:${esc(phone)}" aria-label="${esc(L(`Call the kitchen on ${phone}`, `ಅಡುಗೆಮನೆಗೆ ${phone} ಗೆ ಕರೆ ಮಾಡಿ`))}">${ic('phone')}</a>` : ''}</div>
      <div class="cu-kbadges">${typeBadge(k)}${pvBadge(k)}<span class="badge ${h.open ? 'open' : 'closed'}"${P.tcAttr(o.tcOpen)}>${h.open ? '<span class="dot"></span>' : ic('moon')}${esc(openTxt(h, true))}</span></div>
      <div class="cu-keta">${ic('bike')}<span>${esc(L('Delivery in about 40 min', 'ಸುಮಾರು 40 ನಿಮಿಷದಲ್ಲಿ ಡೆಲಿವರಿ'))}</span><span class="cu-dist">${ic('map-pin')}${km(k)}</span></div>
      <details class="cu-kmore"><summary>${ic('map-pin')}<span class="tx"><b>${esc(L('Address and hours', 'ವಿಳಾಸ ಮತ್ತು ಸಮಯ'))}</b><span>${esc(k.landmark || '')} · ${esc(today)}</span></span>${ic('chevron-down', 'chev')}</summary>
      <div class="body"><div>${esc(k.address || '')}</div><div class="cu-hours">${week}</div>${k.description ? `<p>${esc(nm(k.description))}</p>` : ''}</div></details></section>`;
  }
  const cartStrip = (ctx, c, tc) => (c.count ? `<a class="cu-cartstrip" href="${ctx.href('customer/cart')}"${P.tcAttr(tc)}>${ic('shopping-bag')}<span class="tx">${esc(c.multi ? L(`${c.count} in your cart from ${c.groups.length} restaurants · ${money(c.itemTotal)}`, `${c.groups.length} ರೆಸ್ಟೋರೆಂಟ್‌ಗಳಿಂದ ಕಾರ್ಟ್‌ನಲ್ಲಿ ${c.count} · ${money(c.itemTotal)}`) : L(`${c.count} in your cart · ${money(c.itemTotal)}`, `ಕಾರ್ಟ್‌ನಲ್ಲಿ ${c.count} · ${money(c.itemTotal)}`))}</span><span class="go">${esc(L('View cart', 'ಕಾರ್ಟ್ ನೋಡಿ'))}${ic('chevron-right')}</span></a>` : '');
  function sideCart(ctx, c, k, tc) {
    const head = `<div class="cu-sech" style="margin:0 0 6px">${ic('shopping-bag')}<h2>${esc(L('Your cart', 'ನಿಮ್ಮ ಕಾರ್ಟ್'))}</h2></div>`;
    if (!c.count) return `<aside class="card pad cu-side hide-m">${head}<p class="small muted">${esc(L('Empty. Tap Add under a photo to start.', 'ಖಾಲಿ. ಆರಂಭಿಸಲು ಫೋಟೋ ಕೆಳಗಿನ "ಸೇರಿಸಿ" ಟ್ಯಾಪ್ ಮಾಡಿ.'))}</p></aside>`;
    if (c.k.key !== k.key) return `<aside class="card pad cu-side hide-m">${head}<p class="small muted">${esc(L(`Your cart has ${c.count} dishes from ${nm(c.k.name)}.`, `ನಿಮ್ಮ ಕಾರ್ಟ್‌ನಲ್ಲಿ ${nm(c.k.name)} ನ ${c.count} ಖಾದ್ಯಗಳಿವೆ.`))}</p><div class="mt-3">${P.btn(L('Go to cart', 'ಕಾರ್ಟ್‌ಗೆ ಹೋಗಿ'), { href: ctx.href('customer/cart'), kind: 'secondary', block: true })}</div></aside>`;
    return `<aside class="card pad cu-side hide-m"${P.tcAttr(tc)}>${head}${c.lines.map((l) => `<div class="cu-sl"><span>${P.vmark(l.d.isVeg)} ${esc(nm(l.d.name))} × ${l.qty}</span><b class="num">${money(l.total)}</b></div>`).join('')}
      <div class="hr" style="margin:8px 0"></div><div class="cu-sl"><span>${esc(L('Item total', 'ಖಾದ್ಯಗಳ ಮೊತ್ತ'))}</span><b class="num">${money(c.itemTotal)}</b></div><div class="mt-3">${P.btn(L('Go to cart', 'ಕಾರ್ಟ್‌ಗೆ ಹೋಗಿ'), { href: ctx.href('customer/cart'), block: true, lg: true, iconEnd: 'arrow-right' })}</div></aside>`;
  }
  function replaceSheet(ctx, from, to, d) {
    return P.ui.sheet(`<div class="stack" style="--g:12px"${P.tcAttr('TC-029')}>
      <h2 class="modal-h">${esc(L('Start a new cart?', 'ಹೊಸ ಕಾರ್ಟ್ ಆರಂಭಿಸಬೇಕೆ?'))}</h2>
      <p class="muted">${esc(L(`Your cart has ${from.count} items from ${nm(from.k.name)}. A cart holds dishes from one kitchen. Nothing changes until you choose.`, `ನಿಮ್ಮ ಕಾರ್ಟ್‌ನಲ್ಲಿ ${nm(from.k.name)} ನ ${from.count} ಖಾದ್ಯಗಳಿವೆ. ಒಂದು ಕಾರ್ಟ್‌ನಲ್ಲಿ ಒಂದೇ ಅಡುಗೆಮನೆಯ ಖಾದ್ಯ. ನೀವು ಆಯ್ಕೆ ಮಾಡುವವರೆಗೆ ಏನೂ ಬದಲಾಗುವುದಿಲ್ಲ.`))}</p>
      <div class="card flat cu-rule"${P.tcAttr('TC-370')}><div class="small">${esc(L('If you replace:', 'ಬದಲಿಸಿದರೆ:'))}</div><div class="cu-res ok">${ic('circle-check', 'i-16')}<span>${esc(L(`the ${nm(from.k.name)} cart is emptied; the new cart has 1 line: ${nm(d.name)} × 1 from ${nm(to.name)}`, `${nm(from.k.name)} ಕಾರ್ಟ್ ಖಾಲಿಯಾಗುತ್ತದೆ; ಹೊಸ ಕಾರ್ಟ್‌ನಲ್ಲಿ 1 ಸಾಲು: ${nm(to.name)} ನ ${nm(d.name)} × 1`))}</span></div></div>
      <div class="stack" style="--g:8px">${P.btn(L(`Empty cart and add ${nm(d.name)}`, `ಕಾರ್ಟ್ ಖಾಲಿ ಮಾಡಿ ${nm(d.name)} ಸೇರಿಸಿ`), { attrs: `data-replace data-k="${to.key}" data-d="${d.key}"`, block: true, lg: true, icon: 'replace' })}${P.btn(L('Keep my cart', 'ನನ್ನ ಕಾರ್ಟ್ ಇರಲಿ'), { kind: 'secondary', attrs: `data-keep data-k="${to.key}"`, block: true, lg: true })}</div>
      <p class="cap muted"${P.tcAttr('TC-255')}>${esc(L('This extra tap appears only when you switch kitchens.', 'ಅಡುಗೆಮನೆ ಬದಲಿಸಿದಾಗ ಮಾತ್ರ ಈ ಹೆಚ್ಚುವರಿ ಟ್ಯಾಪ್.'))}</p></div>`);
  }

  P.screen({
    id: 'customer/kitchen', app: 'customer', order: 20, flow: 'F-C03', features: ['F-C02', 'F-C03', 'F-X02', 'F-X03', 'F-X05'], tab: 'home',
    title: ['Kitchen menu', 'ಅಡುಗೆಮನೆ ಮೆನು'], roles: ['Customer', 'Not signed in'], next: ['customer/cart'],
    states: [
      { id: 'normal', label: 'Menu with photos', kind: 'data', tcs: ['TC-247', 'TC-250'] },
      { id: 'adding', label: 'Dishes in the cart', kind: 'data', tcs: ['TC-025', 'TC-256'] },
      { id: 'max', label: '20 of one dish', kind: 'validation', tcs: ['TC-026', 'TC-032'] },
      { id: 'unavailable', label: 'Sold-out dish', kind: 'edge', tcs: ['TC-028'] },
      { id: 'closed', label: 'Kitchen closed', kind: 'edge', tcs: ['TC-017'] },
      { id: 'searched', label: 'Opened from search: matches first', kind: 'data', tcs: [] },
      { id: 'menu-updated', label: 'Menu changed by the kitchen (proposed)', kind: 'edge', tcs: ['TC-713'] },
      { id: 'switch', label: 'Dish from a second kitchen (approved: one kitchen per cart)', kind: 'edge', tcs: ['TC-029', 'TC-255', 'TC-370'] },
      { id: 'multi-add', label: 'Dish from a second kitchen (proposed: same cart)', kind: 'edge', tcs: ['TC-738'] },
      { id: 'no-photo', label: 'Dish without a photo', kind: 'edge', tcs: ['TC-033', 'TC-248'] },
      { id: 'slow', label: 'Slow network: text first', kind: 'edge', tcs: ['TC-249', 'TC-274'] },
      { id: 'large-text', label: 'Largest text, small phone', kind: 'edge', tcs: ['TC-251', 'TC-252', 'TC-260'] },
      { id: 'not-listed', label: 'Kitchen not listed', kind: 'edge', tcs: ['TC-366'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, mob = ctx.device === 'mobile';
      const FORCE = { 'menu-updated': 'nagvekars', adding: 'nagvekars', closed: 'nagvekars', unavailable: 'prameela', max: 'ammana-adige', switch: 'prameela', 'multi-add': 'prameela', 'no-photo': 'new-rameshwaram', 'not-listed': 'sharavathi-home-meals', slow: 'nagvekars' };
      const k = P.kitchen(FORCE[s] || ctx.q.k || 'nagvekars');
      const back = ctx.href('customer/home');
      const out = (body, o = {}) => shell(ctx, { title: mob ? undefined : (k ? nm(k.name) : L('Kitchen', 'ಅಡುಗೆಮನೆ')), back: mob ? undefined : back, body: body + takeFlash(), overlay: o.overlay }, o.count);
      if (!k || k.status !== 'active') {
        return out(`<div class="cu-wrap">${P.ui.empty({ icon: 'store', tc: 'TC-366', title: L('This kitchen is not available', 'ಈ ಅಡುಗೆಮನೆ ಲಭ್ಯವಿಲ್ಲ'), body: esc(L('The link opens a kitchen that is not listed for customers (it is waiting for approval or paused). Nothing can be ordered from it.', 'ಈ ಲಿಂಕ್ ಗ್ರಾಹಕರಿಗೆ ಪಟ್ಟಿ ಮಾಡದ ಅಡುಗೆಮನೆಯದು (ಅನುಮೋದನೆಗೆ ಕಾಯುತ್ತಿದೆ ಅಥವಾ ನಿಲ್ಲಿಸಲಾಗಿದೆ). ಇಲ್ಲಿಂದ ಆರ್ಡರ್ ಮಾಡಲಾಗದು.')), action: P.btn(L('See kitchens near you', 'ಹತ್ತಿರದ ಅಡುಗೆಮನೆ ನೋಡಿ'), { href: back, icon: 'arrow-left' }) })}</div>`);
      }
      const hero = `<div class="photo cu-hero">${s === 'slow' ? '' : img(k.image)}${mob ? `<a class="icon-btn on-photo" href="${back}" aria-label="${esc(L('All kitchens', 'ಎಲ್ಲಾ ಅಡುಗೆಮನೆಗಳು'))}">${ic('arrow-left')}</a>` : ''}</div>`;
      if (s === 'loading') return out(`<div class="photo cu-hero skel"></div>${P.ui.loading('list', 4)}`);
      if (s === 'error') return out(`${hero}<div class="cu-wrap">${P.ui.error({ title: L('Could not load the menu', 'ಮೆನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ') })}</div>`);
      const at = s === 'closed' ? { day: 4, t: '16:00' } : NOW;
      const h = hoursAt(k, at);
      const cart = s === 'adding' ? calc(SAMPLE) : s === 'max' ? calc(DEMO_MAX) : s === 'switch' ? calc(SAMPLE) : s === 'multi-add' ? calc(MULTI[1]) : calc(liveGroups().find((g) => g.k === k.key) || liveCart());
      const allK = s === 'multi-add' ? calcAll(MULTI) : ['normal', 'searched'].includes(s) ? calcAll(liveGroups()) : null;
      const mine = cart.k && cart.k.key === k.key;
      const qty = (d) => (mine ? (cart.lines.find((l) => l.d.key === d.key) || {}).qty || 0 : 0);
      const diet = ctx.q.diet || '';
      const pend = s === 'switch' ? { k: 'prameela', d: 'fish-thali' } : (PENDING && PENDING.k === k.key && s === 'normal' ? PENDING : null);
      let firstVeg = true, firstClosed = true;
      // Searched dishes come first (21 Dec meeting): the matches for the search text, or the one dish tapped in search.
      const sq = s === 'searched' ? ctx.q.q || 'fry' : ctx.q.q;
      const hits = s === 'normal' || s === 'searched' ? (sq ? kitchenMatches(k, sq) : ctx.q.dish ? [ctx.q.dish] : []) : [];
      const hitDs = hits.map((key) => P.dishes(k.key).find((d) => d.key === key)).filter((d) => d && (!diet || (diet === 'veg' ? d.isVeg : !d.isVeg)));
      const top = hitDs.length ? `<section class="cu-cat" data-hits><div class="cu-cathead"><h2 class="section-title">${esc(sq ? L(`Matches for “${sq}”`, `“${sq}” ಗೆ ಹೊಂದುವವು`) : L('The dish you searched', 'ನೀವು ಹುಡುಕಿದ ಖಾದ್ಯ'))}</h2><span>${esc(L(`${hitDs.length} items`, `${hitDs.length} ಖಾದ್ಯಗಳು`))}</span></div>
        <div class="card flat cu-dishes">${hitDs.map((d) => dishRow(ctx, k, d, qty(d), { closed: !h.open, hl: true, best: bestOf(k.key).includes(d.key) })).join('')}</div></section>` : '';
      // Bestsellers first (22 Dec suggestion): the kitchen's most ordered dishes, from real orders.
      const best = bestOf(k.key);
      const bestDs = s === 'normal' && !hitDs.length ? best.map((key) => dishOf(k.key, key)).filter((d) => d && d.available && (!diet || (diet === 'veg' ? d.isVeg : !d.isVeg))) : [];
      const bestSec = bestDs.length ? `<section class="cu-cat" data-best><div class="cu-cathead"><h2 class="section-title">${esc(L('Bestsellers', 'ಹೆಚ್ಚು ಮಾರಾಟವಾದವು'))}</h2><span>${esc(L('most ordered here', 'ಇಲ್ಲಿ ಹೆಚ್ಚು ಆರ್ಡರ್ ಆದವು'))}</span></div>
        <div class="card flat cu-dishes">${bestDs.map((d) => dishRow(ctx, k, d, qty(d), { closed: !h.open, best: true })).join('')}</div></section>` : '';
      const cats = k.categories.map((c) => {
        let ds = c.dishes.filter((d) => !diet || (diet === 'veg' ? d.isVeg : !d.isVeg));
        // TC-713 (proposed): the kitchen raised a price and marked a dish sold out; the next load shows both.
        if (s === 'menu-updated') ds = ds.map((d) => (d.key === 'bangda-tawa-fry' ? { ...d, priceRupees: 190 } : d.key === 'prawns-ghee-roast' ? { ...d, available: false } : d));
        if (s === 'no-photo' && c.key === 'meals-sweets') ds = ds.concat([{ key: 'dharwad-pedha', name: { en: 'Dharwad Pedha', kn: 'ಧಾರವಾಡ ಪೇಡ' }, priceRupees: 35, isVeg: true, available: true, image: '', description: { en: 'Milk sweet from Dharwad (2 pcs)', kn: 'ಧಾರವಾಡದ ಹಾಲಿನ ಸಿಹಿ (2)' } }]);
        if (hitDs.length) ds = ds.filter((d) => !hits.includes(d.key));
        if (!ds.length) return '';
        return `<section class="cu-cat"><div class="cu-cathead"><h2 class="section-title">${esc(nm(c.name))}</h2><span>${esc(L(`${ds.length} items`, `${ds.length} ಖಾದ್ಯಗಳು`))}</span></div>
          <div class="card flat cu-dishes">${ds.map((d) => {
            const o = { closed: !h.open, slow: s === 'slow', best: best.includes(d.key), hl: (!hitDs.length && ctx.q.dish === d.key) || (s === 'max' && d.key === 'holige-2-pcs') };
            if (firstVeg && s === 'normal') { o.tcVeg = 'TC-250'; firstVeg = false; }
            if (!h.open && firstClosed) { o.tcClosed = 'TC-017'; firstClosed = false; }
            if (s === 'unavailable' && !d.available) o.tcSold = 'TC-028';
            if (s === 'no-photo' && !d.image) o.tcPh = ['TC-033', 'TC-248'];
            if (s === 'max' && d.key === 'holige-2-pcs') o.tcStep = 'TC-026';
            if (s === 'large-text' && d.key === 'nagvekars-thali') o.tcAdd = 'TC-260';
            return dishRow(ctx, k, d, qty(d), o);
          }).join('')}</div></section>`;
      }).join('');
      const df = `<div class="dishfilter cu-df"><span class="lbl" id="cu-kdf">${esc(L('Show dishes', 'ಖಾದ್ಯ ತೋರಿಸಿ'))}</span><div class="seg" role="radiogroup" aria-labelledby="cu-kdf">${[['', L('All', 'ಎಲ್ಲಾ'), ''], ['veg', L('Veg only', 'ಸಸ್ಯಾಹಾರ ಮಾತ್ರ'), P.vmark(true)], ['nonveg', L('Non-veg only', 'ಮಾಂಸಾಹಾರ ಮಾತ್ರ'), P.vmark(false)]].map(([v, t, m]) => `<button type="button" role="radio" aria-checked="${diet === v}" data-go="${ctx.href('customer/kitchen', { k: k.key, diet: v, state: s === 'normal' ? undefined : s })}">${m}${esc(t)}</button>`).join('')}</div></div>`;
      let notes = '';
      if (s === 'closed') notes = P.banner('off', `<b>${esc(L('Closed now', 'ಈಗ ಮುಚ್ಚಿದೆ'))}</b><br>${esc(L(`It is 4:00 pm. Nagvekar’s opens today at ${fmtT('18:30')}. You can see the menu; Add buttons are off until then.`, `ಈಗ ಮಧ್ಯಾಹ್ನ 4:00. ನಾಗ್ವೇಕರ್ಸ್ ಇಂದು ${fmtT('18:30')} ಕ್ಕೆ ತೆರೆಯುತ್ತದೆ. ಮೆನು ನೋಡಬಹುದು; ಅಲ್ಲಿಯವರೆಗೆ ಸೇರಿಸುವ ಬಟನ್ ಆಫ್.`))}`, { tc: 'TC-017', icon: 'moon' });
      if (s === 'unavailable') notes = P.banner('info', esc(L('Pomfret Tandoor is sold out today: it shows greyed out and cannot be added.', 'ಪಾಂಪ್ಲೆಟ್ ತಂದೂರ್ ಇಂದು ಖಾಲಿಯಾಗಿದೆ: ಬೂದು ಬಣ್ಣದಲ್ಲಿ ಕಾಣುತ್ತದೆ, ಸೇರಿಸಲಾಗದು.')), { tc: 'TC-028', icon: 'ban' });
      if (s === 'max') notes = P.banner('warn', `<b>${esc(L('At most 20 of one dish', 'ಒಂದು ಖಾದ್ಯ ಗರಿಷ್ಠ 20'))}</b><br>${esc(L('Holige (2 pcs) is at 20, so + is off. For more, call the kitchen.', 'ಹೋಳಿಗೆ (2) 20 ಆಗಿದೆ, ಆದ್ದರಿಂದ + ಆಫ್. ಹೆಚ್ಚು ಬೇಕಾದರೆ ಅಡುಗೆಮನೆಗೆ ಕರೆ ಮಾಡಿ.'))}`, { tc: 'TC-026' });
      if (s === 'menu-updated') notes = P.banner('info', `<b>${esc(L('Menu updated by the kitchen just now', 'ಅಡುಗೆಮನೆ ಈಗಷ್ಟೇ ಮೆನು ಬದಲಿಸಿದೆ'))}</b><br>${esc(L('Bangda Tawa Fry is now ₹190 (was ₹180) and Prawns Ghee Roast is sold out. This load shows both, and checkout uses the new price.', 'ಬಂಗುಡೆ ತವಾ ಫ್ರೈ ಈಗ ₹190 (ಹಿಂದೆ ₹180), ಪ್ರಾನ್ಸ್ ಘೀ ರೋಸ್ಟ್ ಖಾಲಿಯಾಗಿದೆ. ಈ ಲೋಡ್ ಎರಡನ್ನೂ ತೋರಿಸುತ್ತದೆ; ಚೆಕ್‌ಔಟ್ ಹೊಸ ಬೆಲೆ ಬಳಸುತ್ತದೆ.'))}`, { tc: 'TC-713', icon: 'refresh-cw' });
      if (s === 'multi-add') notes = P.banner('ok', `<b>${esc(L('Fish Thali and Butter Naan added', 'ಫಿಶ್ ಥಾಲಿ ಮತ್ತು ಬಟರ್ ನಾನ್ ಸೇರಿವೆ'))}</b><br>${esc(L('Your cart now has dishes from 2 restaurants. Prameela is delivered separately, with its own rider and fee (proposed).', 'ನಿಮ್ಮ ಕಾರ್ಟ್‌ನಲ್ಲಿ ಈಗ 2 ರೆಸ್ಟೋರೆಂಟ್‌ಗಳ ಖಾದ್ಯಗಳಿವೆ. ಪ್ರಮೀಳಾ ಬೇರೆಯಾಗಿ, ತನ್ನದೇ ರೈಡರ್ ಮತ್ತು ಶುಲ್ಕದೊಂದಿಗೆ ತಲುಪುತ್ತದೆ (ಪ್ರಸ್ತಾವಿತ).'))}`, { tc: 'TC-738', icon: 'store' });
      if (s === 'adding') notes = P.banner('ok', esc(L('Back from the cart: your dishes are still here.', 'ಕಾರ್ಟ್‌ನಿಂದ ಹಿಂತಿರುಗಿದ್ದೀರಿ: ನಿಮ್ಮ ಖಾದ್ಯಗಳು ಇಲ್ಲೇ ಇವೆ.')), { tc: 'TC-256', icon: 'undo-2' });
      if (s === 'slow') notes = P.banner('info', `<b>${esc(L('Slow network', 'ನಿಧಾನ ನೆಟ್‌ವರ್ಕ್'))}</b><br>${esc(L('Names and prices come first; photos load after. You can add dishes now.', 'ಹೆಸರು ಮತ್ತು ಬೆಲೆ ಮೊದಲು ಬರುತ್ತವೆ; ಫೋಟೋ ನಂತರ. ಈಗಲೇ ಖಾದ್ಯ ಸೇರಿಸಬಹುದು.'))}`, { tc: 'TC-249', icon: 'signal-low' })
        + `<p class="cap muted mt-2"${P.tcAttr('TC-274')}>${esc(L(`This menu’s ${P.dishes(k.key).length + 1} photos are small WebP files, about ${PHOTO_KB[k.key] || 250} KB in all (budget to confirm).`, `ಈ ಮೆನುವಿನ ${P.dishes(k.key).length + 1} ಫೋಟೋಗಳು ಸಣ್ಣ WebP ಫೈಲ್‌ಗಳು, ಒಟ್ಟು ಸುಮಾರು ${PHOTO_KB[k.key] || 250} KB (ಮಿತಿ ದೃಢೀಕರಿಸಬೇಕು).`))}</p>`;
      if (s === 'no-photo') notes = P.banner('info', esc(L('Dharwad Pedha has no photo yet: a placeholder keeps the layout.', 'ಧಾರವಾಡ ಪೇಡಕ್ಕೆ ಇನ್ನೂ ಫೋಟೋ ಇಲ್ಲ: ಬದಲಿ ಚಿತ್ರ ಜಾಗ ಕಾಯ್ದಿರಿಸುತ್ತದೆ.')), { icon: 'image-off' });
      if (s === 'normal') notes = `<p class="cap muted"${P.tcAttr('TC-247')}>${esc(L('Every dish has a photo (or a placeholder) and a veg or non-veg mark with its word.', 'ಪ್ರತಿ ಖಾದ್ಯಕ್ಕೂ ಫೋಟೋ (ಅಥವಾ ಬದಲಿ ಚಿತ್ರ) ಮತ್ತು ಪದ ಸಹಿತ ಸಸ್ಯಾಹಾರ/ಮಾಂಸಾಹಾರ ಗುರುತು ಇದೆ.'))}</p>`;
      if (s === 'large-text') notes = P.banner('info', esc(L('Phone text at the largest size on a 360-pixel-wide phone: everything wraps, nothing scrolls sideways.', '360 ಪಿಕ್ಸೆಲ್ ಅಗಲದ ಫೋನ್‌ನಲ್ಲಿ ಅತಿ ದೊಡ್ಡ ಅಕ್ಷರ ಗಾತ್ರ: ಎಲ್ಲವೂ ಸುತ್ತಿಕೊಳ್ಳುತ್ತದೆ, ಪಕ್ಕಕ್ಕೆ ಸ್ಕ್ರೋಲ್ ಇಲ್ಲ.')), { tc: ['TC-251', 'TC-252'], icon: 'a-large-small' })
        + `<p class="cap muted mt-2"${P.tcAttr('TC-260')}>${esc(L('Add and the steppers are 48 px or more and sit low under each photo, in reach of one thumb.', '"ಸೇರಿಸಿ" ಮತ್ತು +/− ಬಟನ್‌ಗಳು 48 px ಗಿಂತ ದೊಡ್ಡವು, ಪ್ರತಿ ಫೋಟೋ ಕೆಳಗೆ ಹೆಬ್ಬೆರಳಿಗೆ ಸಿಗುವಂತೆ.'))}</p>`;
      const stripTc = s === 'adding' ? ['TC-025', 'TC-256'] : s === 'max' ? 'TC-032' : null;
      const strip = mine ? cartStrip(ctx, allK && allK.multi ? allK : cart, s === 'multi-add' ? 'TC-738' : stripTc) : '';
      const maxNote = s === 'max' ? `<div class="cu-gut mt-2"><p class="cap"${P.tcAttr('TC-032')}><b>${esc(L('20 × Holige (2 pcs) = ₹1,200 · accepted', '20 × ಹೋಳಿಗೆ (2) = ₹1,200 · ಸ್ವೀಕೃತ'))}</b></p></div>` : '';
      const menu = `${notes ? `<div class="cu-gut mt-3">${notes}</div>` : ''}${strip}${maxNote}${df}${top}${bestSec}${cats}<div style="height:24px"></div>`;
      let body = `${hero}${khead(ctx, k, h, { tcOpen: s === 'normal' ? 'TC-250' : null, guest: !!ctx.guest })}<div class="cu-kgrid"><div>${menu}</div>${sideCart(ctx, cart, k, stripTc)}</div>`;
      if (s === 'large-text') body = `<div class="cu-zoom">${body}</div>`;
      const overlay = pend ? replaceSheet(ctx, calc(liveCart() && liveCart().lines.length ? liveCart() : SAMPLE), k, dishOf(pend.k, pend.d)) : '';
      return out(body, { overlay, count: s === 'multi-add' ? allK.count : s === 'adding' || s === 'max' || s === 'switch' ? cart.count : null });
    },
    mount(root, ctx) {
      const restored = keepScroll(root, ctx);
      const seed = ctx.state === 'adding' ? SAMPLE : ctx.state === 'max' ? DEMO_MAX : null;
      root.addEventListener('click', (e) => {
        const fb = e.target.closest('[data-fav]');
        if (fb) { e.preventDefault(); const on = toggleFav(fb.dataset.fav); FLASH = { text: on ? L('Saved to your favourite kitchens', 'ಮೆಚ್ಚಿನ ಅಡುಗೆಮನೆಗಳಿಗೆ ಉಳಿಸಲಾಗಿದೆ') : L('Removed from your favourite kitchens', 'ಮೆಚ್ಚಿನ ಅಡುಗೆಮನೆಗಳಿಂದ ತೆಗೆಯಲಾಗಿದೆ') }; refresh(ctx, ctx.state === 'searched' ? 'searched' : 'normal', { k: fb.dataset.fav }); return; }
        const b = e.target.closest('[data-add],[data-inc],[data-dec],[data-replace],[data-keep]');
        if (!b || b.disabled) return;
        e.preventDefault();
        if (b.hasAttribute('data-keep')) { PENDING = null; refresh(ctx, 'normal', { k: b.dataset.k }); return; }
        if (b.hasAttribute('data-replace')) {
          const d = dishOf(b.dataset.k, b.dataset.d); PENDING = null;
          store.set(KEY.cart, { k: b.dataset.k, lines: [[b.dataset.d, 1]] }); setExtras([]);
          FLASH = { text: L(`New cart: ${nm(d.name)} × 1`, `ಹೊಸ ಕಾರ್ಟ್: ${nm(d.name)} × 1`) };
          location.hash = ctx.href('customer/cart');
          return;
        }
        const op = b.hasAttribute('data-add') ? 'add' : b.hasAttribute('data-inc') ? 'inc' : 'dec';
        cartOp(ctx, op, b.dataset.k, b.dataset.add || b.dataset.inc || b.dataset.dec, seed);
      });
      if (ctx.q.dish && !restored) {
        const el = root.querySelector(`[data-dish="${CSS.escape(ctx.q.dish)}"]`), sc = root.querySelector('.scroll, .bodyw');
        if (el && sc) { let y = 0, n = el; while (n && n !== sc) { y += n.offsetTop; n = n.offsetParent; } if (n === sc) sc.scrollTop = Math.max(0, y - 90); }
      }
    },
  });

  /* ======================================================================
     CART (F-C03, F-X03)
     ====================================================================== */
  function sumRows(ctx, o = {}) {
    // A new customer has no saved address yet: it is added once, at checkout.
    if (ctx.fresh && !myAddrs().length) return `<section class="card pad stack" style="--g:8px"><div class="row">${ic('map-pin-plus')}<b>${esc(L('Add your delivery address at checkout', 'ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿ ಡೆಲಿವರಿ ವಿಳಾಸ ಸೇರಿಸಿ'))}</b></div><p class="small muted">${esc(L('Once, with a landmark. It is saved for your next orders.', 'ಒಮ್ಮೆ, ಹೆಗ್ಗುರುತಿನೊಂದಿಗೆ. ಮುಂದಿನ ಆರ್ಡರ್‌ಗಳಿಗೆ ಉಳಿಯುತ್ತದೆ.'))}</p></section>`;
    const pr = prefs(), a = P.address(orderAddr()) || P.address('ADR-001'), p = PAY[o.pay || pr.pay] || PAY.cod;
    const change = `<a class="btn btn-ghost" href="${ctx.href('customer/checkout')}">${esc(L('Change', 'ಬದಲಿಸಿ'))}</a>`;
    return `<section class="card" aria-label="${esc(L('Delivery and payment', 'ಡೆಲಿವರಿ ಮತ್ತು ಪಾವತಿ'))}">
      <div class="cu-sum"><span class="cu-ic">${lblIcon(a)}</span><div class="bd"><small>${esc(L('Deliver to', 'ಇಲ್ಲಿಗೆ ತಲುಪಿಸಿ'))}</small><b>${esc(lbl(a))}</b><p>${esc(a.landmark)}</p></div>${change}</div>
      <div class="cu-sum"><span class="cu-ic">${ic(p.icon)}</span><div class="bd"><small>${esc(L('Payment', 'ಪಾವತಿ'))}</small><b>${esc(L(p.en, p.kn))}</b><p>${esc(L(p.sen, p.skn))}</p></div>${change}</div></section>`;
  }
  function cartPage(ctx, c, o = {}) {
    const mob = ctx.device === 'mobile';
    const items = `<section class="card" aria-label="${esc(L('Items', 'ಖಾದ್ಯಗಳು'))}"${P.tcAttr(o.tcLines)}>${kstrip(c.k, c.sample ? `<span class="demo-tag">${esc(L('Sample', 'ಮಾದರಿ'))}</span>` : '')}
      ${o.linesHtml || c.lines.map((l) => lineRow(c.k, l, { readonly: o.readonly })).join('')}${o.moreLines || ''}</section>`;
    const clear = o.readonly ? '' : `<div class="cu-clear"><button type="button" class="btn btn-ghost" data-clear>${ic('trash')}${esc(L('Empty the cart', 'ಕಾರ್ಟ್ ಖಾಲಿ ಮಾಡಿ'))}</button></div>`;
    const btn = o.signIn
      ? P.btn(L('Sign in to check out', 'ಚೆಕ್‌ಔಟ್‌ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ'), { href: ctx.href('customer/login'), lg: true, block: true, icon: 'log-in' })
      : ctx.fresh && !o.lock ? P.btn(L('Continue to checkout', 'ಚೆಕ್‌ಔಟ್‌ಗೆ ಮುಂದುವರಿಸಿ'), { href: ctx.href('customer/checkout'), lg: true, block: true, iconEnd: 'arrow-right' })
      : placeBtn(c, { disabled: o.lock, pay: prefs().pay, label: o.lock ? L('Cannot check out', 'ಚೆಕ್‌ಔಟ್ ಸಾಧ್ಯವಿಲ್ಲ') : null });
    const left = `${o.top || ''}${items}${clear}${bill(c, o.tcBill)}`;
    const right = `${o.signIn ? o.signIn : sumRows(ctx)}${o.after || ''}`;
    const body = `<div class="cu-wrap"><div class="cu-cols"><div class="stack" style="--g:14px">${left}</div><div class="stack" style="--g:14px">${right}${mob ? '' : btn}</div></div></div>`;
    return { body, footer: mob ? btn : '' };
  }
  function cartPageMulti(ctx, all, o = {}) {
    const mob = ctx.device === 'mobile';
    const clear = o.readonly ? '' : `<div class="cu-clear"><button type="button" class="btn btn-ghost" data-clear>${ic('trash')}${esc(L('Empty the cart', 'ಕಾರ್ಟ್ ಖಾಲಿ ಮಾಡಿ'))}</button></div>`;
    const btn = ctx.fresh && !o.lock ? P.btn(L('Continue to checkout', 'ಚೆಕ್‌ಔಟ್‌ಗೆ ಮುಂದುವರಿಸಿ'), { href: ctx.href('customer/checkout'), lg: true, block: true, iconEnd: 'arrow-right' })
      : placeBtn(all, { disabled: o.lock, pay: prefs().pay, label: o.lock ? L('Cannot check out', 'ಚೆಕ್‌ಔಟ್ ಸಾಧ್ಯವಿಲ್ಲ') : L(`Place ${all.groups.length} orders`, `${all.groups.length} ಆರ್ಡರ್ ಮಾಡಿ`) });
    const left = `${o.top || ''}${groupCards(all, o)}${clear}${billMulti(all, o.tcBill)}`;
    const right = `${multiNote(o.tcNote)}${sumRows(ctx)}${o.after || ''}`;
    return { body: `<div class="cu-wrap"><div class="cu-cols"><div class="stack" style="--g:14px">${left}</div><div class="stack" style="--g:14px">${right}${mob ? '' : btn}</div></div></div>`, footer: mob ? btn : '' };
  }
  const emptyCart = (ctx, o = {}) => P.ui.empty({ icon: 'shopping-bag', tc: o.tc, title: o.title || L('Your cart is empty', 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗಿದೆ'), body: esc(o.body || L('Add dishes from a kitchen to place an order.', 'ಆರ್ಡರ್ ಮಾಡಲು ಅಡುಗೆಮನೆಯಿಂದ ಖಾದ್ಯ ಸೇರಿಸಿ.')), action: P.btn(L('Find a kitchen', 'ಅಡುಗೆಮನೆ ಹುಡುಕಿ'), { href: ctx.href('customer/home'), icon: 'utensils', lg: true }) });
  const fromOrder = (no) => { const o = P.order(no); return { k: o.kitchen, lines: o.items.map((it) => { const d = P.dishes(o.kitchen).find((x) => x.name.en === it.name); return d ? [d.key, it.qty] : null; }).filter(Boolean) }; };

  P.screen({
    id: 'customer/cart', app: 'customer', order: 30, fresh: () => (calc(liveCart()).count ? 'normal' : 'empty'), guest: () => (calc(liveCart()).count ? 'signed-out' : 'empty'), flow: 'F-C03', features: ['F-C03', 'F-X03', 'F-X07'], tab: 'cart',
    title: ['Cart', 'ಕಾರ್ಟ್'], roles: ['Customer'], next: ['customer/placed', 'customer/checkout', 'customer/upi'],
    states: [
      { id: 'normal', label: 'Items, bill, place order', kind: 'data', tcs: ['TC-025', 'TC-254'] },
      { id: 'empty', label: 'Empty cart', kind: 'empty', tcs: ['TC-035'] },
      { id: 'signed-out', label: 'Not signed in', kind: 'denied', tcs: ['TC-681'] },
      { id: 'full', label: 'Cart full (30 dishes)', kind: 'validation', tcs: ['TC-027', 'TC-369'] },
      { id: 'menu-changed', label: 'Price changed, dish removed', kind: 'edge', tcs: ['TC-031', 'TC-372'] },
      { id: 'suspended', label: 'Kitchen suspended', kind: 'error', tcs: ['TC-373'] },
      { id: 'reset', label: 'Saved cart could not be read', kind: 'edge', tcs: ['TC-030'] },
      { id: 'after-order', label: 'Back after placing', kind: 'edge', tcs: ['TC-375'] },
      { id: 'reorder', label: 'Reorder a rejected order', kind: 'data', tcs: ['TC-376'] },
      { id: 'this-phone', label: 'Cart kept on this phone', kind: 'edge', tcs: ['TC-371', 'TC-374'] },
      { id: 'multi', label: 'Two restaurants in one cart (proposed)', kind: 'data', tcs: ['TC-738'] },
      { id: 'multi-limit', label: 'Restaurant limit reached (proposed)', kind: 'validation', tcs: ['TC-739'] },
      { id: 'multi-closed', label: 'One restaurant closed (proposed)', kind: 'edge', tcs: ['TC-740'] },
      { id: 'loading', label: 'Loading', kind: 'loading', tcs: [] },
      { id: 'error', label: 'Could not load', kind: 'error', tcs: [] },
    ],
    render(ctx) {
      const s = ctx.state, mob = ctx.device === 'mobile';
      const out = (body, footer, count, backK) => shell(ctx, { title: L('Your cart', 'ನಿಮ್ಮ ಕಾರ್ಟ್'), back: ctx.href('customer/kitchen', backK ? { k: backK } : {}), body: body + takeFlash(), footer, noTabs: mob && !!footer }, count);
      if (s === 'loading') return out(P.ui.loading('list', 3));
      if (s === 'error') return out(`<div class="cu-wrap">${P.ui.error({ title: L('Could not load your cart', 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ') })}</div>`);
      if (s === 'empty') return out(`<div class="cu-wrap">${emptyCart(ctx, { tc: 'TC-035', body: L('Add dishes from a kitchen first. Place order stays off while the cart is empty.', 'ಮೊದಲು ಅಡುಗೆಮನೆಯಿಂದ ಖಾದ್ಯ ಸೇರಿಸಿ. ಕಾರ್ಟ್ ಖಾಲಿ ಇರುವಾಗ "ಆರ್ಡರ್ ಮಾಡಿ" ಆಫ್.') })}</div>`, '', 0);
      if (s === 'reset') return out(`<div class="cu-wrap">${P.banner('info', esc(L('Your saved cart could not be read, so it was cleared. Prices always come from the menu; nothing was charged.', 'ಉಳಿಸಿದ ಕಾರ್ಟ್ ಓದಲಾಗಲಿಲ್ಲ, ಆದ್ದರಿಂದ ಖಾಲಿ ಮಾಡಲಾಗಿದೆ. ಬೆಲೆ ಯಾವಾಗಲೂ ಮೆನುವಿನಿಂದ; ಯಾವ ಹಣವೂ ಕಡಿತವಾಗಿಲ್ಲ.')), { tc: 'TC-030', icon: 'rotate-ccw' })}${emptyCart(ctx)}</div>`, '', 0);
      if (s === 'after-order') {
        const o = lastLive() || P.order(1016);
        return out(`<div class="cu-wrap">${P.banner('ok', `<b>${esc(L(`Order #${o.no} was placed`, `ಆರ್ಡರ್ #${o.no} ಆಗಿದೆ`))}</b><br>${esc(L('Going back does not place it again: the cart is empty and no second order is made.', 'ಹಿಂದೆ ಹೋದರೂ ಮತ್ತೆ ಆರ್ಡರ್ ಆಗುವುದಿಲ್ಲ: ಕಾರ್ಟ್ ಖಾಲಿ, ಎರಡನೇ ಆರ್ಡರ್ ಇಲ್ಲ.'))}`, { tc: 'TC-375' })}
          ${emptyCart(ctx)}<div class="center">${P.btn(L('Track order', 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ'), { href: ctx.href('customer/order', { no: o.no }), kind: 'sea', icon: 'map-pin' })}</div></div>`, '', 0);
      }
      if (s === 'multi' || s === 'multi-limit' || s === 'multi-closed') {
        const gs = s === 'multi-limit' ? MULTI.concat([{ k: 'babas-cafe', lines: [['chicken-biryani', 1]] }]) : MULTI;
        const all = calcAll(gs);
        const o = { readonly: true, tc: 'TC-738', tcNote: s === 'multi' ? 'TC-738' : null, lock: s === 'multi-closed', closedKey: s === 'multi-closed' ? 'prameela' : '', tcClosed: 'TC-740' };
        if (s === 'multi-limit') o.top = P.banner('err', `<b>${esc(L('Up to 3 restaurants per order (to confirm)', 'ಒಂದು ಆರ್ಡರ್‌ಗೆ ಗರಿಷ್ಠ 3 ರೆಸ್ಟೋರೆಂಟ್ (ದೃಢೀಕರಿಸಬೇಕು)'))}</b><br>${esc(L('Kori Rotti from Ammana Adige was not added: the cart already has 3 restaurants. Place this order first, or remove one.', 'ಅಮ್ಮನ ಅಡುಗೆಯ ಕೋರಿ ರೊಟ್ಟಿ ಸೇರಿಸಲಾಗಿಲ್ಲ: ಕಾರ್ಟ್‌ನಲ್ಲಿ ಈಗಾಗಲೇ 3 ರೆಸ್ಟೋರೆಂಟ್ ಇವೆ. ಮೊದಲು ಈ ಆರ್ಡರ್ ಮಾಡಿ, ಅಥವಾ ಒಂದನ್ನು ತೆಗೆಯಿರಿ.'))}`, { tc: 'TC-739', icon: 'store' });
        const p = cartPageMulti(ctx, all, o);
        return out(p.body, p.footer, all.count, all.groups[0].k.key);
      }
      let c, o = {};
      if (s === 'normal') {
        const allL = calcAll(liveGroups());
        if (allL.multi) { const p = cartPageMulti(ctx, allL, {}); return out(p.body, p.footer, allL.count, allL.groups[0].k.key); }
        c = calc(viewCart());
        if (!c.count) return out(`<div class="cu-wrap">${c.reset ? P.banner('info', esc(L('Your saved cart could not be read, so it was cleared.', 'ಉಳಿಸಿದ ಕಾರ್ಟ್ ಓದಲಾಗಲಿಲ್ಲ, ಆದ್ದರಿಂದ ಖಾಲಿ ಮಾಡಲಾಗಿದೆ.')), { icon: 'rotate-ccw' }) : ''}${emptyCart(ctx)}</div>`, '', 0);
        o = { tcLines: 'TC-025', after: ctx.fresh ? '' : taps('TC-254') };
      } else if (s === 'signed-out') {
        c = calc(ctx.guest ? viewCart() : SAMPLE);
        o = { signIn: `<div class="card pad stack" style="--g:10px"${P.tcAttr('TC-681')}><div class="row">${ic('log-in')}<b>${esc(L('Sign in to place the order', 'ಆರ್ಡರ್ ಮಾಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ'))}</b></div><p class="small muted">${esc(L('Ordering needs your mobile number. You go to sign-in, then come back here; your cart is kept.', 'ಆರ್ಡರ್ ಮಾಡಲು ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬೇಕು. ಸೈನ್ ಇನ್‌ಗೆ ಹೋಗಿ ಇಲ್ಲಿಗೆ ಹಿಂತಿರುಗುತ್ತೀರಿ; ನಿಮ್ಮ ಕಾರ್ಟ್ ಉಳಿಯುತ್ತದೆ.'))}</p></div>` };
      } else if (s === 'full') {
        c = calc({ k: 'nagvekars', lines: [['nagvekars-thali', 1], ['sea-food-thali', 1], ['bangda-tawa-fry', 1]] });
        c.count = 30; c.itemTotal = 6420; c.total = 6450;
        o = { readonly: true, top: P.banner('err', `<b>${esc(L('Cart is full', 'ಕಾರ್ಟ್ ತುಂಬಿದೆ'))}</b><br>${esc(L('A cart can hold 30 different dishes. Goli Baje (the 31st) was not added. Remove one to add another.', 'ಒಂದು ಕಾರ್ಟ್‌ನಲ್ಲಿ 30 ಬೇರೆ ಬೇರೆ ಖಾದ್ಯ. ಗೋಳಿ ಬಜೆ (31ನೇ) ಸೇರಿಸಲಾಗಿಲ್ಲ. ಇನ್ನೊಂದು ಸೇರಿಸಲು ಒಂದನ್ನು ತೆಗೆಯಿರಿ.'))}`, { tc: 'TC-027', icon: 'shopping-bag' }),
          moreLines: `<div class="cu-line"${P.tcAttr('TC-369')}><div class="nm">${ic('list-plus', 'i-16')}<span>${esc(L('27 more different dishes', 'ಇನ್ನೂ 27 ಬೇರೆ ಬೇರೆ ಖಾದ್ಯಗಳು'))}</span></div><div class="right"><span class="tag ok">${ic('check')}${esc(L('30 of 30 lines', '30 ರಲ್ಲಿ 30 ಸಾಲು'))}</span></div><div class="each">${esc(L('The 30th dish was accepted', '30ನೇ ಖಾದ್ಯ ಸ್ವೀಕೃತ'))}</div></div>` };
      } else if (s === 'menu-changed') {
        c = calc({ k: 'babas-cafe', lines: [['chilli-chicken', 2], ['chicken-biryani', 1]] });
        o = { top: `${P.banner('warn', `<b>${esc(L('A price changed', 'ಒಂದು ಬೆಲೆ ಬದಲಾಗಿದೆ'))}</b><br>${esc(L('BaBa’s Cafe changed Chilli Chicken from ₹180 to ₹200. The cart shows the new price before you check out.', 'ಬಾಬಾಸ್ ಕೆಫೆ ಚಿಲ್ಲಿ ಚಿಕನ್ ಬೆಲೆಯನ್ನು ₹180 ರಿಂದ ₹200 ಕ್ಕೆ ಬದಲಿಸಿದೆ. ಚೆಕ್‌ಔಟ್ ಮೊದಲು ಹೊಸ ಬೆಲೆ ತೋರಿಸಲಾಗುತ್ತದೆ.'))}`, { tc: 'TC-031', icon: 'indian-rupee' })}${P.banner('info', `<b>${esc(L('A dish was removed', 'ಒಂದು ಖಾದ್ಯ ತೆಗೆಯಲಾಗಿದೆ'))}</b><br>${esc(L('Paneer Tikka is no longer on the menu, so it was taken out of your cart. The total is updated.', 'ಪನೀರ್ ಟಿಕ್ಕಾ ಈಗ ಮೆನುವಿನಲ್ಲಿಲ್ಲ, ಆದ್ದರಿಂದ ಕಾರ್ಟ್‌ನಿಂದ ತೆಗೆಯಲಾಗಿದೆ. ಮೊತ್ತ ಸರಿಪಡಿಸಲಾಗಿದೆ.'))}`, { tc: 'TC-372', icon: 'circle-minus' })}`,
          linesHtml: c.lines.map((l) => lineRow(c.k, l, { was: l.d.key === 'chilli-chicken' ? L('was ₹180', 'ಹಿಂದೆ ₹180') : '' })).join('') };
      } else if (s === 'suspended') {
        c = calc({ k: 'samrat-sea-food', lines: [['fish-biryani', 1]] });
        o = { lock: true, top: P.banner('err', `<b>${esc(L('Samrat Sea Food is not taking orders', 'ಸಾಮ್ರಾಟ್ ಸೀ ಫುಡ್ ಆರ್ಡರ್ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿಲ್ಲ'))}</b><br>${esc(L('The kitchen has been paused, so this cart cannot be checked out. Empty the cart to order from another kitchen.', 'ಅಡುಗೆಮನೆಯನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ, ಆದ್ದರಿಂದ ಈ ಕಾರ್ಟ್ ಚೆಕ್‌ಔಟ್ ಆಗದು. ಬೇರೆ ಅಡುಗೆಮನೆಯಿಂದ ಆರ್ಡರ್ ಮಾಡಲು ಕಾರ್ಟ್ ಖಾಲಿ ಮಾಡಿ.'))}<div class="mt-2">${P.btn(L('Empty the cart', 'ಕಾರ್ಟ್ ಖಾಲಿ ಮಾಡಿ'), { kind: 'danger', icon: 'trash', attrs: 'data-clear' })}</div>`, { tc: 'TC-373', icon: 'ban' }) };
      } else if (s === 'reorder') {
        c = calc(fromOrder(1030));
        o = { top: P.banner('info', `<b>${esc(L('Reordered from order #1030 (rejected)', 'ಆರ್ಡರ್ #1030 (ತಿರಸ್ಕೃತ) ಇಂದ ಮರು-ಆರ್ಡರ್'))}</b><br>${esc(L('A new cart with today’s prices and availability. Placing it gives a new order number; #1030 stays closed.', 'ಇಂದಿನ ಬೆಲೆ ಮತ್ತು ಲಭ್ಯತೆಯೊಂದಿಗೆ ಹೊಸ ಕಾರ್ಟ್. ಆರ್ಡರ್ ಮಾಡಿದರೆ ಹೊಸ ಸಂಖ್ಯೆ; #1030 ಮುಚ್ಚಿಯೇ ಇರುತ್ತದೆ.'))}`, { tc: 'TC-376', icon: 'repeat' }) };
      } else if (s === 'this-phone') {
        c = calc(SAMPLE);
        o = { after: `<div class="stack" style="--g:8px"><div class="card flat cu-rule"${P.tcAttr('TC-374')}><div class="small b">${ic('smartphone', 'i-16')} ${esc(L('This cart is saved on this phone', 'ಈ ಕಾರ್ಟ್ ಈ ಫೋನ್‌ನಲ್ಲಿ ಉಳಿದಿದೆ'))}</div><div class="small muted">${esc(L('Adding the same dish on your other phone fills that phone’s own cart; each phone keeps its own.', 'ನಿಮ್ಮ ಇನ್ನೊಂದು ಫೋನ್‌ನಲ್ಲಿ ಸೇರಿಸಿದರೆ ಅದರದೇ ಕಾರ್ಟ್ ತುಂಬುತ್ತದೆ; ಪ್ರತಿ ಫೋನ್‌ಗೆ ಅದರದೇ ಕಾರ್ಟ್.'))}</div></div>
          <div class="card flat cu-rule"${P.tcAttr('TC-371')}><div class="small b">${ic('log-out', 'i-16')} ${esc(L('Logging out empties it', 'ಲಾಗ್ ಔಟ್ ಮಾಡಿದರೆ ಖಾಲಿಯಾಗುತ್ತದೆ'))}</div><div class="small muted">${esc(L('When you log out, this phone’s cart is cleared, so the next person who signs in here starts empty (to confirm).', 'ಲಾಗ್ ಔಟ್ ಆದಾಗ ಈ ಫೋನ್‌ನ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗುತ್ತದೆ; ಇಲ್ಲಿ ಮುಂದೆ ಸೈನ್ ಇನ್ ಆಗುವವರು ಖಾಲಿ ಕಾರ್ಟ್‌ನಿಂದ ಆರಂಭಿಸುತ್ತಾರೆ (ದೃಢೀಕರಿಸಬೇಕು).'))}</div></div></div>` };
      }
      const p = cartPage(ctx, c, o);
      return out(p.body, p.footer, c.count, c.k.key);
    },
    mount(root, ctx) {
      // "Order again" (from an order): a new cart with that order's dishes at today's prices.
      const ro = ctx.q.reorder && P.order(ctx.q.reorder);
      if (ro) {
        const c = fromOrder(ro.no);
        store.set(KEY.cart, c);
        FLASH = c.lines.length ? { text: L(`Cart filled from order #${ro.no}`, `ಆರ್ಡರ್ #${ro.no} ಇಂದ ಕಾರ್ಟ್ ತುಂಬಿಸಲಾಗಿದೆ`) } : { text: L('Those dishes are not on the menu any more', 'ಆ ಖಾದ್ಯಗಳು ಈಗ ಮೆನುವಿನಲ್ಲಿಲ್ಲ'), err: true };
        location.replace(ctx.href('customer/cart', { state: 'normal' }));
        return;
      }
      keepScroll(root, ctx);
      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-inc],[data-dec],[data-clear],[data-place]');
        if (!b || b.disabled) return;
        e.preventDefault();
        if (b.hasAttribute('data-place')) { doPlace(ctx, b); return; }
        if (b.hasAttribute('data-clear')) { store.set(KEY.cart, { k: null, lines: [] }); setExtras([]); FLASH = { text: L('Cart emptied', 'ಕಾರ್ಟ್ ಖಾಲಿ ಮಾಡಲಾಗಿದೆ') }; refresh(ctx, 'normal'); return; }
        const seed = ctx.state === 'normal' || ctx.state === 'this-phone' || ctx.state === 'signed-out' ? SAMPLE : ctx.state === 'reorder' ? fromOrder(1030) : ctx.state === 'menu-changed' ? { k: 'babas-cafe', lines: [['chilli-chicken', 2], ['chicken-biryani', 1]] } : null;
        cartOp(ctx, b.hasAttribute('data-inc') ? 'inc' : 'dec', b.dataset.k, b.dataset.inc || b.dataset.dec, seed);
      });
    },
  });

  /* ======================================================================
     CHECKOUT (F-C04, F-X03, TC-681)
     ====================================================================== */
  function addrCard(a, on, o = {}) {
    return `<div class="radio-card cu-rc ${o.invalid ? 'invalid' : ''}" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-pick-addr="${a.id}"${o.disabled ? ' aria-disabled="true"' : ''}${P.tcAttr(o.tc)}>
      <span class="cu-ic">${lblIcon(a)}</span><div class="bd"><b>${esc(lbl(a))}${o.tag || ''}</b><p${/[ಀ-೿]/.test(addrLine(a)) ? ' lang="kn"' : ''}>${esc(addrLine(a))}</p>
      ${a.landmark ? `<small>${ic('landmark', 'i-14')}<span>${esc(a.landmark)}</span></small>` : `<small class="cu-bad">${ic('circle-alert', 'i-14')}<span>${esc(L('Landmark required', 'ಹೆಗ್ಗುರುತು ಕಡ್ಡಾಯ'))}</span></small>`}${o.extra || ''}</div><span class="radio"></span></div>`;
  }
  function payCard(id, on, o = {}) {
    const p = PAY[id];
    return `<div class="radio-card cu-rc" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-pick-pay="${id}"${P.tcAttr(o.tc)}><span class="cu-ic">${ic(p.icon)}</span><div class="bd"><b>${esc(L(p.en, p.kn))}</b><p>${esc(L(p.sen, p.skn))}</p></div><span class="radio"></span></div>`;
  }
  function checkoutPage(ctx, c, o = {}) {
    const mob = ctx.device === 'mobile', pr = prefs();
    const pay = o.pay || pr.pay;
    const addrs = o.addrs || myAddrs();
    const sel = o.sel !== undefined ? o.sel : (addrs.some((a) => a.id === pr.addr) ? pr.addr : (addrs[0] || {}).id);
    const addrHtml = `${sech(ic('map-pin'), L('Deliver to', 'ಇಲ್ಲಿಗೆ ತಲುಪಿಸಿ'))}<div class="cu-opts" role="radiogroup" aria-label="${esc(L('Deliver to', 'ಇಲ್ಲಿಗೆ ತಲುಪಿಸಿ'))}"${P.tcAttr(o.tcAddr)}>${addrs.map((a) => addrCard(a, a.id === sel, (o.addrOpts || {})[a.id] || {})).join('')}
      <a class="cu-addrow" href="${ctx.href('customer/addresses', { pick: 1 })}">${ic('plus')}${esc(L('Add or change address', 'ವಿಳಾಸ ಸೇರಿಸಿ ಅಥವಾ ಬದಲಿಸಿ'))}</a></div>`;
    const payHtml = `${sech(ic('wallet'), L('Payment', 'ಪಾವತಿ'))}<div class="cu-opts" role="radiogroup" aria-label="${esc(L('Payment', 'ಪಾವತಿ'))}"${P.tcAttr(o.tcPay)}>${payCard('cod', pay === 'cod')}${payCard('upi', pay === 'upi')}</div>`;
    const btn = o.btn ?? placeBtn(o.totals || c, { pay, disabled: o.lock, tc: o.tcBtn, label: o.btnLabel });
    // Note for the kitchen (22 Dec suggestion): optional, 140 characters, quick chips add common requests.
    const nv = o.note ?? kNote();
    const noteHtml = o.lock || o.hidePay ? '' : `${sech(ic('chef-hat'), L('Note for the kitchen', 'ಅಡುಗೆಮನೆಗೆ ಸೂಚನೆ'))}<div class="card pad stack cu-note" style="--g:8px">
      <label class="sr-only" for="cu-note">${esc(L('Note for the kitchen', 'ಅಡುಗೆಮನೆಗೆ ಸೂಚನೆ'))}</label><textarea id="cu-note" rows="2" maxlength="${NOTE_MAX}" data-note placeholder="${esc(L('For example: less spicy, no onion', 'ಉದಾಹರಣೆಗೆ: ಕಡಿಮೆ ಖಾರ, ಈರುಳ್ಳಿ ಬೇಡ'))}">${esc(nv)}</textarea>
      <div class="cu-tries">${NOTE_CHIPS.map(([en, kn]) => `<button type="button" class="chip" data-note-chip="${esc(L(en, kn))}"><span class="face">${ic('plus')}${esc(L(en, kn))}</span></button>`).join('')}</div>
      <div class="cap muted cu-shead"><span>${esc(L('Optional. The kitchen sees it with your order.', 'ಐಚ್ಛಿಕ. ಅಡುಗೆಮನೆ ಇದನ್ನು ನಿಮ್ಮ ಆರ್ಡರ್ ಜೊತೆ ನೋಡುತ್ತದೆ.'))}</span><span data-note-n>${[...nv].length}/${NOTE_MAX}</span></div></div>`;
    const left = o.left ? `${o.top || ''}${o.left}` : `${o.top || ''}<section class="card"${P.tcAttr(o.tcItems)}>${kstrip(c.k)}${o.linesHtml || c.lines.map((l) => lineRow(c.k, l, { readonly: true })).join('')}</section>${bill(c, o.tcBill)}${o.afterBill || ''}`;
    const right = `${o.hideAddr ? '' : addrHtml}${o.hidePay ? '' : payHtml}${noteHtml}${o.after || ''}${mob ? '' : btn}`;
    return { body: `<div class="cu-wrap"><div class="cu-cols"><div class="stack" style="--g:14px">${left}</div><div class="stack" style="--g:14px">${right}</div></div></div>`, footer: mob ? btn : '' };
  }
  const BIG = { key: 'seafood-feast-50', name: { en: 'Seafood feast for 50', kn: 'ಸೀಫುಡ್ ಔತಣ (50 ಜನ)' }, priceRupees: 100000, isVeg: false };

  P.screen({
    id: 'customer/checkout', app: 'customer', order: 40, fresh: () => (calc(liveCart()).count ? (myAddrs().length ? 'normal' : 'first-time') : 'empty'), guest: () => (calc(liveCart()).count ? 'signed-out' : 'empty'), flow: 'F-C04', features: ['F-C04', 'F-X03', 'F-X05', 'F-X07'], tab: 'cart',
    title: ['Checkout: address and payment', 'ಚೆಕ್‌ಔಟ್: ವಿಳಾಸ ಮತ್ತು ಪಾವತಿ'], roles: ['Customer'], next: ['customer/placed', 'customer/upi', 'customer/addresses'],
    states: [
      { id: 'normal', label: 'Saved address and cash', kind: 'data', tcs: ['TC-034'] },
      { id: 'upi', label: 'UPI chosen', kind: 'data', tcs: [] },
      { id: 'kitchen-note', label: 'Note for the kitchen (proposed)', kind: 'data', tcs: [] },
      { id: 'too-many', label: 'Too many attempts (proposed)', kind: 'validation', tcs: ['TC-711'] },
      { id: 'empty', label: 'Cart is empty', kind: 'empty', tcs: ['TC-035'] },
      { id: 'placing', label: 'Placing the order', kind: 'loading', tcs: [] },
      { id: 'no-landmark', label: 'Address without a landmark', kind: 'validation', tcs: ['TC-038'] },
      { id: 'address-deleted', label: 'Address deleted elsewhere', kind: 'validation', tcs: ['TC-368'] },
      { id: 'rules', label: 'Bill checks', kind: 'validation', tcs: ['TC-380', 'TC-381', 'TC-382', 'TC-384', 'TC-385', 'TC-386', 'TC-387', 'TC-388', 'TC-389'] },
      { id: 'closed', label: 'Kitchen closed at checkout', kind: 'error', tcs: ['TC-036', 'TC-383'] },
      { id: 'suspended', label: 'Kitchen suspended at checkout', kind: 'error', tcs: ['TC-037'] },
      { id: 'network', label: 'Network dropped while placing', kind: 'error', tcs: ['TC-040', 'TC-270'] },
      { id: 'large', label: 'Large orders', kind: 'edge', tcs: ['TC-043', 'TC-400', 'TC-405', 'TC-407', 'TC-408'] },
      { id: 'kannada-address', label: 'Address in Kannada', kind: 'edge', tcs: ['TC-042'] },
      { id: 'restored', label: 'After a page refresh', kind: 'edge', tcs: ['TC-257'] },
      { id: 'first-time', label: 'First-time customer', kind: 'edge', tcs: ['TC-259'] },
      { id: 'multi', label: 'Two restaurants: one checkout (proposed)', kind: 'data', tcs: ['TC-742', 'TC-744', 'TC-745'] },
      { id: 'signed-out', label: 'Not signed in', kind: 'denied', tcs: ['TC-681'] },
      { id: 'session', label: 'Session expired', kind: 'denied', tcs: ['TC-258'] },
      { id: 'blocked', label: 'Customer blocked', kind: 'denied', tcs: ['TC-397'] },
    ],
    render(ctx) {
      const s = ctx.state, mob = ctx.device === 'mobile';
      const out = (r, count) => shell(ctx, { title: L('Checkout', 'ಚೆಕ್‌ಔಟ್'), back: ctx.href('customer/cart'), body: (r.body || r) + takeFlash(), footer: r.footer, noTabs: mob }, count);
      const wrap = (html) => `<div class="cu-wrap cu-narrow">${html}</div>`;
      const c0 = calc(ctx.guest ? viewCart() : SAMPLE);
      if (s === 'empty') return out({ body: wrap(emptyCart(ctx, { tc: 'TC-035', title: L('Nothing to check out', 'ಚೆಕ್‌ಔಟ್ ಮಾಡಲು ಏನೂ ಇಲ್ಲ'), body: L('Your cart is empty, so an order cannot be placed. Add dishes first.', 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿ, ಆದ್ದರಿಂದ ಆರ್ಡರ್ ಮಾಡಲಾಗದು. ಮೊದಲು ಖಾದ್ಯ ಸೇರಿಸಿ.') })), footer: mob ? placeBtn(calc(null), { disabled: true }) : '' }, 0);
      if (s === 'signed-out' || s === 'session') {
        const sess = s === 'session';
        return out(wrap(P.ui.denied({ tc: sess ? 'TC-258' : 'TC-681', title: sess ? L('Your session has ended', 'ನಿಮ್ಮ ಸೆಷನ್ ಮುಗಿದಿದೆ') : L('Sign in to order', 'ಆರ್ಡರ್ ಮಾಡಲು ಸೈನ್ ಇನ್ ಮಾಡಿ'),
          body: esc(sess ? L(`Sign in again to place this order. Your cart (${c0.count} items · ${money(c0.total)}) is kept and you come back to checkout.`, `ಈ ಆರ್ಡರ್ ಮಾಡಲು ಮತ್ತೆ ಸೈನ್ ಇನ್ ಮಾಡಿ. ನಿಮ್ಮ ಕಾರ್ಟ್ (${c0.count} ಖಾದ್ಯ · ${money(c0.total)}) ಉಳಿದಿದೆ, ಮತ್ತೆ ಚೆಕ್‌ಔಟ್‌ಗೆ ಬರುತ್ತೀರಿ.`)
            : L(`Checkout needs your mobile number. You are sent to sign-in; your cart (${c0.count} items · ${money(c0.total)}) is kept.`, `ಚೆಕ್‌ಔಟ್‌ಗೆ ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬೇಕು. ಸೈನ್ ಇನ್‌ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ; ನಿಮ್ಮ ಕಾರ್ಟ್ (${c0.count} ಖಾದ್ಯ · ${money(c0.total)}) ಉಳಿಯುತ್ತದೆ.`)),
          action: P.btn(L('Sign in', 'ಸೈನ್ ಇನ್'), { href: ctx.href('customer/login'), icon: 'log-in', lg: true }) })), c0.count);
      }
      if (s === 'blocked') {
        return out(wrap(P.ui.denied({ tc: 'TC-397', title: L('New orders are paused on your account', 'ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಹೊಸ ಆರ್ಡರ್ ನಿಲ್ಲಿಸಲಾಗಿದೆ'),
          body: esc(L('Order #1061 that is already on its way will be completed. New orders cannot be placed until support reopens your account.', 'ಈಗಾಗಲೇ ನಡೆಯುತ್ತಿರುವ ಆರ್ಡರ್ #1061 ಪೂರ್ಣಗೊಳ್ಳುತ್ತದೆ. ಸಹಾಯವಾಣಿ ನಿಮ್ಮ ಖಾತೆ ಮತ್ತೆ ತೆರೆಯುವವರೆಗೆ ಹೊಸ ಆರ್ಡರ್ ಮಾಡಲಾಗದು.')),
          action: P.btn(L('Call support', 'ಸಹಾಯವಾಣಿಗೆ ಕರೆ'), { kind: 'sea', icon: 'phone', lg: true }) })), c0.count);
      }
      const live = calc(viewCart());
      const c = live.count ? live : c0;
      let o = {};
      if (s === 'normal') o = { tcAddr: 'TC-034', top: c.sample ? `<p class="cap muted">${esc(L('Sample cart shown; add dishes to see your own.', 'ಮಾದರಿ ಕಾರ್ಟ್; ನಿಮ್ಮದು ನೋಡಲು ಖಾದ್ಯ ಸೇರಿಸಿ.'))} <span class="demo-tag">${esc(L('Sample', 'ಮಾದರಿ'))}</span></p>` : '' };
      if (s === 'too-many') o = { lock: true, btnLabel: L('Wait a minute', 'ಒಂದು ನಿಮಿಷ ಕಾಯಿರಿ'), top: P.banner('err', `<b>${esc(L('Too many attempts, wait a minute', 'ಹೆಚ್ಚು ಪ್ರಯತ್ನಗಳು, ಒಂದು ನಿಮಿಷ ಕಾಯಿರಿ'))}</b><br>${esc(L('This account tried to place 30 orders in the last minute, so new orders are paused for a minute. Orders already placed are not affected. Place order turns back on at 19:42.', 'ಈ ಖಾತೆ ಕಳೆದ ಒಂದು ನಿಮಿಷದಲ್ಲಿ 30 ಆರ್ಡರ್ ಮಾಡಲು ಪ್ರಯತ್ನಿಸಿದೆ, ಆದ್ದರಿಂದ ಹೊಸ ಆರ್ಡರ್ ಒಂದು ನಿಮಿಷ ನಿಲ್ಲಿಸಲಾಗಿದೆ. ಈಗಾಗಲೇ ಮಾಡಿದ ಆರ್ಡರ್‌ಗಳಿಗೆ ಏನೂ ಆಗುವುದಿಲ್ಲ. 19:42 ಕ್ಕೆ "ಆರ್ಡರ್ ಮಾಡಿ" ಮತ್ತೆ ಚಾಲೂ.'))}`, { tc: 'TC-711', icon: 'gauge' }) };
      if (s === 'kitchen-note') o = { note: kNote() || L('Less spicy, no onion', 'ಕಡಿಮೆ ಖಾರ, ಈರುಳ್ಳಿ ಬೇಡ') };
      if (s === 'upi') o = { pay: 'upi', after: P.banner('info', esc(L('Next: pay the exact amount to the restaurant’s own UPI QR, then enter the 12-digit reference.', 'ಮುಂದೆ: ರೆಸ್ಟೋರೆಂಟ್‌ನ ಸ್ವಂತ UPI QR ಗೆ ನಿಖರ ಮೊತ್ತ ಪಾವತಿಸಿ, ನಂತರ 12 ಅಂಕಿಯ ರೆಫರೆನ್ಸ್ ನಮೂದಿಸಿ.')), { icon: 'qr-code' }) };
      if (s === 'placing') o = { btn: `<button type="button" class="btn btn-primary btn-lg cu-placebtn" disabled aria-busy="true"><span>${ic('loader-circle')} ${esc(L('Placing order…', 'ಆರ್ಡರ್ ಆಗುತ್ತಿದೆ…'))}</span><span class="amt">${money(c.total)}</span></button>` };
      if (s === 'restored') o = { top: P.banner('ok', esc(L('The page was reloaded: your cart, address and payment choice are kept.', 'ಪುಟ ಮರುಲೋಡ್ ಆಯಿತು: ನಿಮ್ಮ ಕಾರ್ಟ್, ವಿಳಾಸ ಮತ್ತು ಪಾವತಿ ಆಯ್ಕೆ ಉಳಿದಿವೆ.')), { tc: 'TC-257', icon: 'rotate-cw' }) };
      if (s === 'no-landmark') {
        o = { addrs: myAddrs().concat([NO_LM]), sel: 'ADR-033', lock: true, addrOpts: { 'ADR-033': { invalid: true, tc: 'TC-038', tag: ` <span class="tag">${esc(L('New', 'ಹೊಸ'))}</span>` } },
          top: `<div class="banner err" role="alert"${P.tcAttr('TC-038')}>${ic('circle-alert')}<div><b>${esc(L('Landmark required', 'ಹೆಗ್ಗುರುತು ಕಡ್ಡಾಯ'))}</b><br>${esc(L('The new address has no landmark, so the order was not placed. Add one the rider can find, such as “Near Sony World signal”.', 'ಹೊಸ ವಿಳಾಸಕ್ಕೆ ಹೆಗ್ಗುರುತು ಇಲ್ಲ, ಆದ್ದರಿಂದ ಆರ್ಡರ್ ಆಗಿಲ್ಲ. ರೈಡರ್‌ಗೆ ಸಿಗುವಂಥದ್ದನ್ನು ಸೇರಿಸಿ, ಉದಾ: “ಸೋನಿ ವರ್ಲ್ಡ್ ಸಿಗ್ನಲ್ ಹತ್ತಿರ”.'))}<div class="mt-2">${P.btn(L('Add a landmark', 'ಹೆಗ್ಗುರುತು ಸೇರಿಸಿ'), { href: ctx.href('customer/address-edit'), kind: 'secondary', icon: 'landmark' })}</div></div></div>` };
      }
      if (s === 'address-deleted') {
        o = { sel: null, lock: true, btnLabel: L('Choose an address first', 'ಮೊದಲು ವಿಳಾಸ ಆಯ್ಕೆಮಾಡಿ'),
          top: P.banner('err', `<b>${esc(L('Choose a delivery address', 'ಡೆಲಿವರಿ ವಿಳಾಸ ಆಯ್ಕೆಮಾಡಿ'))}</b><br>${esc(L('The address you picked (Home, HSR Layout) was deleted on another phone, so it cannot be used. Pick one below.', 'ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ವಿಳಾಸ (ಮನೆ, HSR ಲೇಔಟ್) ಇನ್ನೊಂದು ಫೋನ್‌ನಲ್ಲಿ ಅಳಿಸಲಾಗಿದೆ, ಬಳಸಲಾಗದು. ಕೆಳಗೆ ಒಂದನ್ನು ಆಯ್ಕೆಮಾಡಿ.'))}`, { tc: 'TC-368', icon: 'map-pin-x' }) };
      }
      if (s === 'kannada-address') {
        o = { addrs: [KN_ADDR].concat(myAddrs()), sel: 'ADR-029', addrOpts: { 'ADR-029': { tc: 'TC-042' } },
          top: P.banner('ok', esc(L('Accepted: the restaurant and rider see this Kannada address exactly as written.', 'ಸ್ವೀಕೃತ: ರೆಸ್ಟೋರೆಂಟ್ ಮತ್ತು ರೈಡರ್ ಈ ಕನ್ನಡ ವಿಳಾಸವನ್ನು ಬರೆದಂತೆಯೇ ನೋಡುತ್ತಾರೆ.')), { tc: 'TC-042', icon: 'languages' }) };
      }
      if (s === 'first-time') {
        o = { addrs: [], sel: null, lock: true, btnLabel: L('Add an address to continue', 'ಮುಂದುವರಿಸಲು ವಿಳಾಸ ಸೇರಿಸಿ'),
          top: `<div class="card pad stack" style="--g:10px"${P.tcAttr('TC-259')}><b>${esc(L('Welcome! Two quick steps, then 4 taps for every order', 'ಸ್ವಾಗತ! ಎರಡು ಸಣ್ಣ ಹಂತ, ನಂತರ ಪ್ರತಿ ಆರ್ಡರ್‌ಗೆ 4 ಟ್ಯಾಪ್'))}</b>
            <div class="cu-progress"><span class="s done">${ic('check', 'i-16')}${esc(L('1 Signed in', '1 ಸೈನ್ ಇನ್'))}</span><span class="s now">${ic('map-pin', 'i-16')}${esc(L('2 Add address', '2 ವಿಳಾಸ ಸೇರಿಸಿ'))}</span><span class="s">${ic('shopping-bag', 'i-16')}${esc(L('3 Place order', '3 ಆರ್ಡರ್ ಮಾಡಿ'))}</span></div>
            <p class="small muted">${esc(L('Add your home with a landmark (and a map pin or voice note if you like). It is saved for next time.', 'ನಿಮ್ಮ ಮನೆಯ ವಿಳಾಸ ಹೆಗ್ಗುರುತಿನೊಂದಿಗೆ ಸೇರಿಸಿ (ಬೇಕಾದರೆ ನಕ್ಷೆ ಪಿನ್ ಅಥವಾ ಧ್ವನಿ ಸಂದೇಶ). ಮುಂದಿನ ಸಲಕ್ಕೆ ಉಳಿಯುತ್ತದೆ.'))}</p>
            ${P.btn(L('Add delivery address', 'ಡೆಲಿವರಿ ವಿಳಾಸ ಸೇರಿಸಿ'), { href: ctx.href('customer/address-edit'), icon: 'map-pin-plus', block: true, lg: true })}</div>` };
      }
      if (s === 'closed') {
        o = { lock: true, btnLabel: L('Kitchen closed', 'ಅಡುಗೆಮನೆ ಮುಚ್ಚಿದೆ'), top: `${P.banner('err', `<b>${esc(L('Refused: Nagvekar’s Restaurant is closed', 'ತಿರಸ್ಕೃತ: ನಾಗ್ವೇಕರ್ಸ್ ರೆಸ್ಟೋರೆಂಟ್ ಮುಚ್ಚಿದೆ'))}</b><br>${esc(L(`It closed at ${fmtT('22:30')} while you were at checkout. The order was not placed; your cart is kept for tomorrow ${fmtT('11:00')}.`, `ನೀವು ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿದ್ದಾಗ ${fmtT('22:30')} ಕ್ಕೆ ಮುಚ್ಚಿತು. ಆರ್ಡರ್ ಆಗಿಲ್ಲ; ನಾಳೆ ${fmtT('11:00')} ಕ್ಕೆ ನಿಮ್ಮ ಕಾರ್ಟ್ ಉಳಿದಿದೆ.`))}`, { tc: 'TC-036', icon: 'moon' })}<p class="cap muted"${P.tcAttr('TC-383')}>${esc(L('Order #1056 placed exactly at 10:30 pm counts as closed: refused.', 'ನಿಖರವಾಗಿ ರಾತ್ರಿ 10:30 ಕ್ಕೆ ಮಾಡಿದ ಆರ್ಡರ್ #1056 ಮುಚ್ಚಿದ ಸಮಯ ಎಂದು ಎಣಿಕೆ: ತಿರಸ್ಕೃತ.'))}</p>` };
      }
      if (s === 'suspended') {
        const cs = calc({ k: 'samrat-sea-food', lines: [['fish-biryani', 1], ['bangda-fry-2-pcs', 1]] });
        const r = checkoutPage(ctx, cs, { lock: true, btnLabel: L('Kitchen not available', 'ಅಡುಗೆಮನೆ ಲಭ್ಯವಿಲ್ಲ'), top: P.banner('err', `<b>${esc(L('Refused: Samrat Sea Food is not available', 'ತಿರಸ್ಕೃತ: ಸಾಮ್ರಾಟ್ ಸೀ ಫುಡ್ ಲಭ್ಯವಿಲ್ಲ'))}</b><br>${esc(L('The kitchen was paused while you were at checkout. The order was not placed and nothing was charged.', 'ನೀವು ಚೆಕ್‌ಔಟ್‌ನಲ್ಲಿದ್ದಾಗ ಅಡುಗೆಮನೆ ನಿಲ್ಲಿಸಲಾಯಿತು. ಆರ್ಡರ್ ಆಗಿಲ್ಲ, ಹಣ ಕಡಿತವಾಗಿಲ್ಲ.'))}`, { tc: 'TC-037', icon: 'ban' }) });
        return out(r, cs.count);
      }
      if (s === 'network') {
        o = { btn: P.btn(L('See order #1037', 'ಆರ್ಡರ್ #1037 ನೋಡಿ'), { href: ctx.href('customer/placed', { no: lastLive() ? lastLive().no : 1016 }), lg: true, block: true, icon: 'receipt-text' }),
          top: `${P.banner('warn', `<b>${esc(L('Weak network: still placing your order…', 'ದುರ್ಬಲ ನೆಟ್‌ವರ್ಕ್: ಆರ್ಡರ್ ಆಗುತ್ತಿದೆ…'))}</b><br>${esc(L('Retry is safe: it sends the same order key, so there is never a second order.', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವುದು ಸುರಕ್ಷಿತ: ಅದೇ ಆರ್ಡರ್ ಕೀ ಕಳುಹಿಸುತ್ತದೆ, ಎರಡನೇ ಆರ್ಡರ್ ಎಂದೂ ಆಗುವುದಿಲ್ಲ.'))}<div class="mt-2">${P.btn(L('Retry', 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ'), { kind: 'secondary', icon: 'rotate-cw' })}</div>`, { tc: 'TC-270', icon: 'signal-low' })}
            ${P.banner('ok', `<b>${esc(L('Connection back: order #1037 was placed once', 'ಸಂಪರ್ಕ ಮರಳಿದೆ: ಆರ್ಡರ್ #1037 ಒಮ್ಮೆ ಮಾತ್ರ ಆಗಿದೆ'))}</b><br>${esc(L('We checked with the server: one order exists, status Placed. Nothing else was created.', 'ಸರ್ವರ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿದೆವು: ಒಂದೇ ಆರ್ಡರ್ ಇದೆ, ಸ್ಥಿತಿ "ಆರ್ಡರ್ ಆಗಿದೆ". ಬೇರೇನೂ ಆಗಿಲ್ಲ.'))}`, { tc: 'TC-040', icon: 'circle-check' })}` };
      }
      if (s === 'large') {
        const cl = calc({ k: 'nagvekars', lines: [['nagvekars-thali', 20]] });
        const r = checkoutPage(ctx, cl, { tcBill: 'TC-043', linesHtml: lineRow(cl.k, cl.lines[0], { tcStep: 'TC-405' }),
          top: P.banner('ok', esc(L('20 × Nagvekar’s Thali: accepted. 20 is the most of one dish, so + is off; totals are exact.', '20 × ನಾಗ್ವೇಕರ್ಸ್ ಥಾಲಿ: ಸ್ವೀಕೃತ. ಒಂದು ಖಾದ್ಯ ಗರಿಷ್ಠ 20, ಆದ್ದರಿಂದ + ಆಫ್; ಮೊತ್ತ ನಿಖರ.')), { tc: ['TC-043', 'TC-405'] }),
          afterBill: rows(L('Very large orders', 'ತುಂಬಾ ದೊಡ್ಡ ಆರ್ಡರ್‌ಗಳು'), [
            ['TC-407', esc(L(`${nm(BIG.name)}: ${money(100000)} × 20 = ${money(2000000)}`, `${nm(BIG.name)}: ${money(100000)} × 20 = ${money(2000000)}`)), esc(L('Accepted; totals stay in whole rupees', 'ಸ್ವೀಕೃತ; ಮೊತ್ತ ಪೂರ್ಣ ರೂಪಾಯಿಯಲ್ಲೇ')), 'ok'],
            ['TC-400', esc(L(`Order #1065 by cash: ${money(2000030)}`, `ಆರ್ಡರ್ #1065 ನಗದು: ${money(2000030)}`)), esc(L('Accepted, or refused above a cash-order limit (to confirm)', 'ಸ್ವೀಕೃತ, ಅಥವಾ ನಗದು ಮಿತಿ ಮೀರಿದರೆ ತಿರಸ್ಕೃತ (ದೃಢೀಕರಿಸಬೇಕು)')), 'warn'],
            ['TC-408', esc(L('Order #1066 with 30 different dishes (the 30th at ₹100)', '30 ಬೇರೆ ಬೇರೆ ಖಾದ್ಯಗಳ ಆರ್ಡರ್ #1066 (30ನೇದು ₹100)')), esc(L('Accepted: 30 lines is the maximum', 'ಸ್ವೀಕೃತ: 30 ಸಾಲು ಗರಿಷ್ಠ')), 'ok'],
          ]) });
        return out(r, cl.count);
      }
      if (s === 'rules') {
        o = { hideAddr: true, hidePay: true, lock: true, btnLabel: L('Refused orders are not placed', 'ತಿರಸ್ಕೃತ ಆರ್ಡರ್ ಆಗುವುದಿಲ್ಲ'),
          after: `${P.banner('info', esc(L('Before an order is saved, the bill is checked. The app always builds a correct bill; these are what the server refuses if anything else arrives.', 'ಆರ್ಡರ್ ಉಳಿಸುವ ಮೊದಲು ಬಿಲ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ. ಆ್ಯಪ್ ಯಾವಾಗಲೂ ಸರಿಯಾದ ಬಿಲ್ ಮಾಡುತ್ತದೆ; ಬೇರೆ ಏನಾದರೂ ಬಂದರೆ ಸರ್ವರ್ ಇವನ್ನು ತಿರಸ್ಕರಿಸುತ್ತದೆ.')), { icon: 'shield-check' })}${rows(L('Bill checks', 'ಬಿಲ್ ಪರಿಶೀಲನೆ'), [
            ['TC-380', esc(L('#1041: items ₹180 + fee ₹30, grand total ₹220', '#1041: ಖಾದ್ಯ ₹180 + ಶುಲ್ಕ ₹30, ಒಟ್ಟು ₹220')), esc(L('Refused: totals do not add up', 'ತಿರಸ್ಕೃತ: ಮೊತ್ತ ಹೊಂದುತ್ತಿಲ್ಲ')), 'bad'],
            ['TC-381', esc(L('#1042: items ₹180 + fee −₹30 = ₹150', '#1042: ಖಾದ್ಯ ₹180 + ಶುಲ್ಕ −₹30 = ₹150')), esc(L('Refused: totals do not add up (fee cannot be negative)', 'ತಿರಸ್ಕೃತ: ಮೊತ್ತ ಹೊಂದುತ್ತಿಲ್ಲ (ಶುಲ್ಕ ಋಣ ಆಗದು)')), 'bad'],
            ['TC-382', esc(L('#1048: payment “card”', '#1048: ಪಾವತಿ “ಕಾರ್ಡ್”')), esc(L('Refused: invalid payment method (cash on delivery or UPI only)', 'ತಿರಸ್ಕೃತ: ಅಮಾನ್ಯ ಪಾವತಿ ವಿಧಾನ (ನಗದು ಅಥವಾ UPI ಮಾತ್ರ)')), 'bad'],
            ['TC-384', esc(L('#1064: part cash, part UPI', '#1064: ಸ್ವಲ್ಪ ನಗದು, ಸ್ವಲ್ಪ UPI')), esc(L('Refused: one payment method per order (to confirm)', 'ತಿರಸ್ಕೃತ: ಒಂದು ಆರ್ಡರ್‌ಗೆ ಒಂದೇ ಪಾವತಿ ವಿಧಾನ (ದೃಢೀಕರಿಸಬೇಕು)')), 'warn'],
            ['TC-385', esc(L('Bangda Tawa Fry: ₹180 × 0', 'ಬಂಗುಡೆ ತವಾ ಫ್ರೈ: ₹180 × 0')), esc(L('Refused: quantity out of range (1 to 20)', 'ತಿರಸ್ಕೃತ: ಪ್ರಮಾಣ ಮಿತಿ ಮೀರಿದೆ (1 ರಿಂದ 20)')), 'bad'],
            ['TC-386', esc(L('Bangda Tawa Fry: ₹180 × 21 = ₹3,780', 'ಬಂಗುಡೆ ತವಾ ಫ್ರೈ: ₹180 × 21 = ₹3,780')), esc(L('Refused: quantity out of range (1 to 20)', 'ತಿರಸ್ಕೃತ: ಪ್ರಮಾಣ ಮಿತಿ ಮೀರಿದೆ (1 ರಿಂದ 20)')), 'bad'],
            ['TC-387', esc(L('Bangda Tawa Fry: ₹180 × 2 shown as ₹361', 'ಬಂಗುಡೆ ತವಾ ಫ್ರೈ: ₹180 × 2 = ₹361 ಎಂದು')), esc(L('Refused: line total wrong', 'ತಿರಸ್ಕೃತ: ಸಾಲಿನ ಮೊತ್ತ ತಪ್ಪು')), 'bad'],
            ['TC-388', esc(L('A line with no dish name, ₹100 × 1', 'ಖಾದ್ಯದ ಹೆಸರಿಲ್ಲದ ಸಾಲು, ₹100 × 1')), esc(L('Refused: name required', 'ತಿರಸ್ಕೃತ: ಹೆಸರು ಕಡ್ಡಾಯ')), 'bad'],
            ['TC-389', esc(L('Order #1001 line 1 sent a second time', 'ಆರ್ಡರ್ #1001 ಸಾಲು 1 ಎರಡನೇ ಬಾರಿ')), esc(L('Refused: line already exists', 'ತಿರಸ್ಕೃತ: ಸಾಲು ಈಗಾಗಲೇ ಇದೆ')), 'bad'],
          ])}` };
      }
      const allL = calcAll(liveGroups());
      if (s === 'multi' || ((s === 'normal' || s === 'restored') && allL.multi)) {
        const all = s === 'multi' ? calcAll(MULTI) : allL;
        const mo = { left: `${groupCards(all, { readonly: true })}${billMulti(all, s === 'multi' ? 'TC-742' : null)}`, totals: all, btnLabel: L(`Place ${all.groups.length} orders`, `${all.groups.length} ಆರ್ಡರ್ ಮಾಡಿ`), lock: s === 'multi',
          top: multiNote(),
          after: s === 'multi' ? rows(L('How you pay for several restaurants (proposed)', 'ಹಲವು ರೆಸ್ಟೋರೆಂಟ್‌ಗಳಿಗೆ ಪಾವತಿ (ಪ್ರಸ್ತಾವಿತ)'), [
            ['TC-744', esc(L(`Online: one payment of ${money(all.total)}`, `ಆನ್‌ಲೈನ್: ${money(all.total)} ಒಂದೇ ಪಾವತಿ`)), esc(L('It covers both orders; each order records its own share', 'ಎರಡೂ ಆರ್ಡರ್‌ಗಳಿಗೆ; ಪ್ರತಿ ಆರ್ಡರ್ ತನ್ನ ಪಾಲು ದಾಖಲಿಸುತ್ತದೆ'))],
            ['TC-745', esc(L('Cash on delivery', 'ಡೆಲಿವರಿ ವೇಳೆ ನಗದು')), esc(L(`Each rider collects only their own order: ${all.groups.map((g) => `${nm(g.k.name)} ${money(g.total)}`).join(', ')}`, `ಪ್ರತಿ ರೈಡರ್ ತನ್ನ ಆರ್ಡರ್ ಮೊತ್ತ ಮಾತ್ರ ಪಡೆಯುತ್ತಾರೆ: ${all.groups.map((g) => `${nm(g.k.name)} ${money(g.total)}`).join(', ')}`))]]) : '' };
        const r = checkoutPage(ctx, all.groups[0], mo);
        return out(r, all.count);
      }
      const r = checkoutPage(ctx, c, o);
      return out(r, c.count);
    },
    mount(root, ctx) {
      keepScroll(root, ctx);
      const ta = root.querySelector('[data-note]'), cnt = root.querySelector('[data-note-n]');
      if (ta) {
        const save = () => { if (ta.value.length > NOTE_MAX) ta.value = ta.value.slice(0, NOTE_MAX); store.set(KEY.note, ta.value); if (cnt) cnt.textContent = `${[...ta.value].length}/${NOTE_MAX}`; };
        if (ctx.state === 'kitchen-note' && !kNote()) save();
        ta.addEventListener('input', save);
        root.querySelectorAll('[data-note-chip]').forEach((c) => c.addEventListener('click', () => {
          const t = c.dataset.noteChip; if (ta.value.toLowerCase().includes(t.toLowerCase())) return;
          ta.value = ta.value.trim() ? ta.value.trim().replace(/[,.]$/, '') + ', ' + t.charAt(0).toLowerCase() + t.slice(1) : t; save(); ta.focus();
        }));
      }
      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-pick-addr],[data-pick-pay],[data-place]');
        if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
        if (b.hasAttribute('data-place')) { e.preventDefault(); if (['normal', 'upi', 'restored', 'kannada-address', 'kitchen-note'].includes(ctx.state)) doPlace(ctx, b); return; }
        if (b.hasAttribute('data-pick-addr')) { if (P.address(b.dataset.pickAddr)) setPrefs({ addr: b.dataset.pickAddr }); b.parentElement.querySelectorAll('[data-pick-addr]').forEach((x) => { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; }); return; }
        setPrefs({ pay: b.dataset.pickPay });
        refresh(ctx, ctx.state === 'upi' ? 'normal' : ctx.state);
      });
    },
  });

  /* ======================================================================
     UPI QR PAYMENT (F-C05)
     ====================================================================== */
  // UPI reference: 12 digits; spaces and hyphens are removed; a leading 0 is kept.
  function upiCheck(raw) {
    const s = String(raw ?? '').trim();
    if (!s) return { error: 'required' };
    const d = s.replace(/[\s-]/g, '');
    if (/\D/.test(d)) return { error: d.length > 12 ? 'txn' : 'digits' };
    if (d.length !== 12) return { error: 'length' };
    if (USED[d]) return { error: 'used', no: USED[d] };
    return { ref: d };
  }
  const USED = { 263895142203: 1015 };   // UPI-030: the reference of order 1015, rejected and refunded
  const upiMsg = (r) => ({
    required: L('Enter the 12-digit UPI reference', '12 ಅಂಕಿಯ UPI ರೆಫರೆನ್ಸ್ ನಮೂದಿಸಿ'),
    digits: L('Digits only: the UPI reference has no letters', 'ಅಂಕಿಗಳು ಮಾತ್ರ: UPI ರೆಫರೆನ್ಸ್‌ನಲ್ಲಿ ಅಕ್ಷರಗಳಿಲ್ಲ'),
    length: L('The UPI reference must be 12 digits', 'UPI ರೆಫರೆನ್ಸ್ 12 ಅಂಕಿ ಇರಬೇಕು'),
    txn: L('Enter the 12-digit UPI reference, not the bank or app transaction ID', 'ಬ್ಯಾಂಕ್ ಅಥವಾ ಆ್ಯಪ್ ವಹಿವಾಟು ID ಅಲ್ಲ, 12 ಅಂಕಿಯ UPI ರೆಫರೆನ್ಸ್ ನಮೂದಿಸಿ'),
    used: L(`This reference is already used on order #${r.no || ''}`, `ಈ ರೆಫರೆನ್ಸ್ ಈಗಾಗಲೇ ಆರ್ಡರ್ #${r.no || ''} ನಲ್ಲಿ ಬಳಕೆಯಾಗಿದೆ`),
  }[r.error] || '');
  function qrSvg(seed) {
    const n = 25; let h = 2166136261;
    for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const rnd = () => ((h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296);
    const inF = (x, y) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
    let m = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inF(x, y) && rnd() < 0.48) m += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="${esc(L('UPI QR code', 'UPI QR ಕೋಡ್'))}"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><g fill="#2b1b12">${m}${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</g></svg>`;
  }
  const refField = (value, error, tc) => P.field({ name: 'ref', label: L('12-digit UPI reference', '12 ಅಂಕಿಯ UPI ರೆಫರೆನ್ಸ್'), required: true, inputmode: 'numeric', autocomplete: 'off', icon: 'hash', value, error, tc, maxlength: 30,
    hint: L('In your UPI app, open the payment details. It is also called UTR or UPI Ref No.', 'ನಿಮ್ಮ UPI ಆ್ಯಪ್‌ನಲ್ಲಿ ಪಾವತಿ ವಿವರ ತೆರೆಯಿರಿ. ಇದನ್ನು UTR ಅಥವಾ UPI Ref No ಎಂದೂ ಕರೆಯುತ್ತಾರೆ.') });
  function upiPay(ctx, o) {
    const k = o.k, total = o.total;
    const form = `<form data-validate="manual" data-upi-form class="stack" style="--g:12px">${P.errSummary()}${refField(o.value || '', o.error, o.tcField)}${P.btn(L('Submit reference and place order', 'ರೆಫರೆನ್ಸ್ ಸಲ್ಲಿಸಿ ಆರ್ಡರ್ ಮಾಡಿ'), { type: 'submit', block: true, lg: true, icon: 'send' })}</form>`;
    return `<div class="cu-wrap cu-narrow">${o.top || ''}
      <section class="card cu-qr"${P.tcAttr(o.tcQr)}><div class="small muted">${esc(L(`Pay ${nm(k.name)}`, `${nm(k.name)} ಗೆ ಪಾವತಿಸಿ`))}</div><div class="cu-amt">${money(total)}</div>${qrSvg(k.key)}
        <div class="small"><b>${esc(L('The restaurant’s own UPI QR', 'ರೆಸ್ಟೋರೆಂಟ್‌ನ ಸ್ವಂತ UPI QR'))}</b> <span class="demo-tag">${esc(L('Demo', 'ಡೆಮೊ'))}</span></div>
        <p class="cap muted">${esc(L('Scan with any UPI app and pay exactly this amount. Long-press the code to save it if you pay from this phone.', 'ಯಾವುದೇ UPI ಆ್ಯಪ್‌ನಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ನಿಖರವಾಗಿ ಇಷ್ಟೇ ಪಾವತಿಸಿ. ಇದೇ ಫೋನ್‌ನಿಂದ ಪಾವತಿಸುವುದಾದರೆ ಕೋಡ್ ಒತ್ತಿ ಹಿಡಿದು ಉಳಿಸಿ.'))}</p></section>
      <ol class="cu-steps"><li>${esc(L(`Pay ${money(total)} to the QR above`, `ಮೇಲಿನ QR ಗೆ ${money(total)} ಪಾವತಿಸಿ`))}</li><li>${esc(L('Copy the 12-digit UPI reference from the payment receipt', 'ಪಾವತಿ ರಸೀದಿಯಿಂದ 12 ಅಂಕಿಯ UPI ರೆಫರೆನ್ಸ್ ನಕಲಿಸಿ'))}</li><li>${esc(L('Enter it here. The restaurant checks its UPI app and confirms.', 'ಇಲ್ಲಿ ನಮೂದಿಸಿ. ರೆಸ್ಟೋರೆಂಟ್ ತನ್ನ UPI ಆ್ಯಪ್ ನೋಡಿ ದೃಢೀಕರಿಸುತ್ತದೆ.'))}</li></ol>
      ${form}${o.after || ''}</div>`;
  }
  function upiOrderCard(o, extra = '') {
    const k = P.kitchen(o.kitchen);
    return `<section class="card">${kstrip(k, P.status(o.status))}<dl class="cu-kv"><dt>${ic('receipt-text')}${esc(L('Order', 'ಆರ್ಡರ್'))}</dt><dd>#${o.no}</dd><dt>${ic('indian-rupee')}${esc(L('Amount', 'ಮೊತ್ತ'))}</dt><dd>${money(o.total)}</dd>${extra}</dl></section>`;
  }

  P.screen({
    id: 'customer/upi', app: 'customer', order: 50, flow: 'F-C05', features: ['F-C05', 'F-C04'], tab: 'cart',
    title: ['Pay by UPI QR', 'UPI QR ಮೂಲಕ ಪಾವತಿ'], roles: ['Customer'], next: ['customer/placed', 'customer/order'],
    states: [
      { id: 'normal', label: 'Scan QR, enter reference', kind: 'normal', tcs: ['TC-044'] },
      { id: 'invalid', label: 'Reference errors', kind: 'validation', tcs: ['TC-045', 'TC-046', 'TC-047', 'TC-410', 'TC-413', 'TC-414'] },
      { id: 'used', label: 'Reference already used', kind: 'validation', tcs: ['TC-048', 'TC-415'] },
      { id: 'formats', label: 'References accepted', kind: 'edge', tcs: ['TC-051', 'TC-417', 'TC-419', 'TC-421'] },
      { id: 'pending', label: 'Waiting for the restaurant', kind: 'loading', tcs: [] },
      { id: 'confirmed', label: 'Restaurant confirmed', kind: 'success', tcs: ['TC-044', 'TC-409'] },
      { id: 'not-received', label: 'Payment not received', kind: 'error', tcs: ['TC-050', 'TC-411'] },
      { id: 'short', label: 'Paid less than the bill', kind: 'error', tcs: ['TC-049', 'TC-390', 'TC-416'] },
      { id: 'rejected', label: 'Paid, then rejected', kind: 'edge', tcs: ['TC-052', 'TC-412'] },
      { id: 'overpaid', label: 'Paid more than the bill', kind: 'edge', tcs: ['TC-418'] },
      { id: 'resume', label: 'Back from the UPI app', kind: 'edge', tcs: ['TC-420'] },
    ],
    render(ctx) {
      const s = ctx.state, mob = ctx.device === 'mobile';
      const out = (body) => shell(ctx, { title: L('Pay by UPI', 'UPI ಮೂಲಕ ಪಾವತಿ'), back: ctx.href('customer/checkout', { state: 'upi' }), body: body + takeFlash(), noTabs: mob });
      const c = calc(viewCart()).count ? calc(viewCart()) : calc(SAMPLE);
      if (s === 'normal') return out(upiPay(ctx, { k: c.k, total: c.total, tcQr: 'TC-044' }));
      if (s === 'invalid') {
        return out(upiPay(ctx, { k: c.k, total: c.total, value: '45012391882', error: upiMsg({ error: 'length' }), tcField: 'TC-045',
          after: rows(L('Every reference refused, and the message shown', 'ತಿರಸ್ಕರಿಸಿದ ರೆಫರೆನ್ಸ್‌ಗಳು ಮತ್ತು ತೋರಿಸುವ ಸಂದೇಶ'), [
            ['TC-045', `${code('45012391882')} ${esc(L('11 digits', '11 ಅಂಕಿ'))}`, esc(upiMsg({ error: 'length' })), 'bad'],
            ['TC-410', `${code('1935285784197')} ${esc(L('13 digits, order #1003', '13 ಅಂಕಿ, ಆರ್ಡರ್ #1003'))}`, esc(upiMsg({ error: 'length' })), 'bad'],
            ['TC-046', code('UTR4501X2391'), esc(upiMsg({ error: 'digits' })), 'bad'],
            ['TC-047', esc(L('(left empty)', '(ಖಾಲಿ)')), esc(upiMsg({ error: 'required' })), 'bad'],
            ['TC-413', `${code('HDFCN52026121612')} ${esc(L('NEFT reference, order #1005', 'NEFT ರೆಫರೆನ್ಸ್, ಆರ್ಡರ್ #1005'))}`, esc(upiMsg({ error: 'txn' })), 'bad'],
            ['TC-414', `${code('T2612161420123456789012')} ${esc(L('app transaction ID, order #1018', 'ಆ್ಯಪ್ ವಹಿವಾಟು ID, ಆರ್ಡರ್ #1018'))}`, esc(upiMsg({ error: 'txn' })), 'bad'],
          ]) }));
      }
      if (s === 'used') {
        const k = P.kitchen('karavali-mane-oota');
        return out(upiPay(ctx, { k, total: 310, value: '263895142203', error: upiMsg({ error: 'used', no: 1015 }), tcField: ['TC-048', 'TC-415'],
          top: `<p class="small muted">${esc(L('Order #1025 · Karavali Shailiya Mane Oota', 'ಆರ್ಡರ್ #1025 · ಕರಾವಳಿ ಶೈಲಿಯ ಮನೆ ಊಟ'))}</p>`,
          after: rows('', [['TC-415', `${code('263895142203')} ${esc(L('from order #1015, which was rejected and refunded', 'ತಿರಸ್ಕೃತ ಮತ್ತು ಮರುಪಾವತಿಯಾದ ಆರ್ಡರ್ #1015 ರದ್ದು'))}`, esc(L('Refused: reference already used', 'ತಿರಸ್ಕೃತ: ರೆಫರೆನ್ಸ್ ಈಗಾಗಲೇ ಬಳಕೆಯಾಗಿದೆ')), 'bad'], ['TC-048', esc(L('The reference of another customer’s order', 'ಇನ್ನೊಬ್ಬ ಗ್ರಾಹಕರ ಆರ್ಡರ್‌ನ ರೆಫರೆನ್ಸ್')), esc(L('Refused: reference already used', 'ತಿರಸ್ಕೃತ: ರೆಫರೆನ್ಸ್ ಈಗಾಗಲೇ ಬಳಕೆಯಾಗಿದೆ')), 'bad']]) }));
      }
      if (s === 'formats') {
        return out(upiPay(ctx, { k: c.k, total: c.total, value: ' 4501 2391 8823 ',
          after: rows(L('Accepted, and saved as', 'ಸ್ವೀಕೃತ, ಹೀಗೆ ಉಳಿಸಲಾಗುತ್ತದೆ'), [
            ['TC-051', `${code(' 4501 2391 8823 ')} ${esc(L('typed with spaces by a relative', 'ಸಂಬಂಧಿಕರು ಖಾಲಿ ಜಾಗದೊಂದಿಗೆ ಟೈಪ್ ಮಾಡಿದ್ದು'))}`, esc(L('Accepted; saved as 450123918823', 'ಸ್ವೀಕೃತ; 450123918823 ಎಂದು ಉಳಿಸಲಾಗಿದೆ')), 'ok'],
            ['TC-419', `${code('4501-2391-8824')} ${esc(L('with hyphens, order #1018', 'ಹೈಫನ್ ಸಹಿತ, ಆರ್ಡರ್ #1018'))}`, esc(L('Accepted; hyphens removed: 450123918824', 'ಸ್ವೀಕೃತ; ಹೈಫನ್ ತೆಗೆಯಲಾಗಿದೆ: 450123918824')), 'ok'],
            ['TC-421', `${code('012345678901')} ${esc(L('starts with 0, order #1020', '0 ಇಂದ ಆರಂಭ, ಆರ್ಡರ್ #1020'))}`, esc(L('Accepted; the leading 0 is kept', 'ಸ್ವೀಕೃತ; ಮೊದಲ 0 ಉಳಿಯುತ್ತದೆ')), 'ok'],
            ['TC-417', `${code('869529381396')} ${esc(L('sent twice for order #1005 (network retry)', 'ಆರ್ಡರ್ #1005 ಗೆ ಎರಡು ಬಾರಿ ಕಳುಹಿಸಿದ್ದು (ನೆಟ್‌ವರ್ಕ್ ಮರುಪ್ರಯತ್ನ)'))}`, esc(L('Accepted once; the retry does not create a second payment', 'ಒಮ್ಮೆ ಮಾತ್ರ ಸ್ವೀಕೃತ; ಮರುಪ್ರಯತ್ನ ಎರಡನೇ ಪಾವತಿ ಮಾಡುವುದಿಲ್ಲ')), 'ok'],
          ]) }));
      }
      const ordOr = (dflt) => (ctx.q.no && P.order(ctx.q.no)) || P.order(dflt);
      if (s === 'pending') {
        const o = ordOr(1015), k = P.kitchen(o.kitchen);
        return out(`<div class="cu-wrap cu-narrow">${upiOrderCard({ ...o, status: 'payment_pending' }, `<dt>${ic('hash')}${esc(L('Reference', 'ರೆಫರೆನ್ಸ್'))}</dt><dd>${esc(o.upiRef || '550918273641')}</dd>`)}
          <div class="card pad cu-wait"><b>${esc(L(`Waiting for ${nm(k.name)} to confirm your payment`, `${nm(k.name)} ನಿಮ್ಮ ಪಾವತಿ ದೃಢೀಕರಿಸಲು ಕಾಯುತ್ತಿದೆ`))}</b><div class="bar"><span></span></div><p class="small muted">${esc(L('They check their UPI app; this usually takes a few minutes. You can close the app: we send an SMS when it is confirmed.', 'ಅವರು ತಮ್ಮ UPI ಆ್ಯಪ್ ನೋಡುತ್ತಾರೆ; ಸಾಮಾನ್ಯವಾಗಿ ಕೆಲವು ನಿಮಿಷ. ಆ್ಯಪ್ ಮುಚ್ಚಬಹುದು: ದೃಢೀಕರಿಸಿದಾಗ SMS ಕಳುಹಿಸುತ್ತೇವೆ.'))}</p></div>
          <div class="stack" style="--g:8px"><div class="eyebrow">${esc(L('Prototype: what the restaurant does', 'ಮಾದರಿ: ರೆಸ್ಟೋರೆಂಟ್ ಏನು ಮಾಡುತ್ತದೆ'))} <span class="demo-tag">${esc(L('Demo', 'ಡೆಮೊ'))}</span></div>
          ${P.btn(L('Restaurant confirms', 'ರೆಸ್ಟೋರೆಂಟ್ ದೃಢೀಕರಿಸುತ್ತದೆ'), { href: ctx.href('customer/upi', { state: 'confirmed', no: o.no }), kind: 'primary', icon: 'circle-check', block: true })}
          ${P.btn(L('Restaurant reports: not received', 'ರೆಸ್ಟೋರೆಂಟ್: ಹಣ ಬಂದಿಲ್ಲ'), { href: ctx.href('customer/upi', { state: 'not-received', no: o.no }), kind: 'secondary', icon: 'circle-x', block: true })}</div></div>`);
      }
      if (s === 'confirmed') {
        const o = ordOr(1018), k = P.kitchen(o.kitchen), ref = o.upiRef || '450123918824';
        const list = D.orders.filter((x) => x.payment === 'upi' && !['rejected', 'cancelled'].includes(x.status) && !x.live).slice(0, 10);
        return out(`<div class="cu-wrap cu-narrow"><div class="cu-done"${P.tcAttr('TC-044')}><div class="ill">${ic('badge-check')}</div><h2>${esc(L('Payment confirmed', 'ಪಾವತಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ'))}</h2>
          <div class="no">${esc(L(`Order #${o.no}`, `ಆರ್ಡರ್ #${o.no}`))} ${P.status(o.status === 'placed' ? 'accepted' : o.status)}</div><p>${esc(L(`${nm(k.name)} received ${money(o.total)}. Your order goes ahead. Reference ${ref} is saved on the order.`, `${nm(k.name)} ಗೆ ${money(o.total)} ಬಂದಿದೆ. ನಿಮ್ಮ ಆರ್ಡರ್ ಮುಂದುವರಿಯುತ್ತದೆ. ರೆಫರೆನ್ಸ್ ${ref} ಆರ್ಡರ್‌ನಲ್ಲಿ ಉಳಿದಿದೆ.`))}</p>
          ${P.btn(L('Track order', 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ'), { href: ctx.href('customer/order', { no: o.no }), lg: true, icon: 'map-pin' })}</div>
          <div class="stack" style="--g:8px"${P.tcAttr('TC-409')}><div class="eyebrow">${esc(L('UPI orders confirmed by their restaurant', 'ರೆಸ್ಟೋರೆಂಟ್ ದೃಢೀಕರಿಸಿದ UPI ಆರ್ಡರ್‌ಗಳು'))}</div><div class="card">${list.map((x) => `<div class="li"><span class="grow"><b>#${x.no}</b> · ${esc(nm(P.kitchen(x.kitchen).name))}<div class="small muted">${money(x.total)} · ${esc(L('reference saved once', 'ರೆಫರೆನ್ಸ್ ಒಮ್ಮೆ ಉಳಿದಿದೆ'))}</div></span>${P.status(x.status)}</div>`).join('')}</div></div></div>`);
      }
      if (s === 'not-received' || s === 'short') {
        const short = s === 'short';
        const o = short ? { no: 1053, kitchen: 'nagvekars', total: 5030, status: 'rejected' } : { ...ordOr(1015), status: 'rejected' };
        const k = P.kitchen(o.kitchen);
        return out(`<div class="cu-wrap cu-narrow">${P.banner('err', `<b>${esc(short ? L('Payment not received in full', 'ಪೂರ್ಣ ಪಾವತಿ ಬಂದಿಲ್ಲ') : L('Payment not received', 'ಪಾವತಿ ಬಂದಿಲ್ಲ'))}</b><br>${esc(short
            ? L(`${nm(k.name)} received ${money(4980)}, ${money(50)} short of ${money(5030)}. It rejected order #1053.`, `${nm(k.name)} ಗೆ ${money(4980)} ಬಂದಿದೆ, ${money(5030)} ಗೆ ${money(50)} ಕಡಿಮೆ. ಆರ್ಡರ್ #1053 ತಿರಸ್ಕರಿಸಿದೆ.`)
            : L(`${nm(k.name)} checked its UPI app and found no payment for order #${o.no}. It rejected the order.`, `${nm(k.name)} ತನ್ನ UPI ಆ್ಯಪ್ ನೋಡಿದೆ, ಆರ್ಡರ್ #${o.no} ಗೆ ಪಾವತಿ ಕಾಣಲಿಲ್ಲ. ಆರ್ಡರ್ ತಿರಸ್ಕರಿಸಿದೆ.`))}`, { tc: short ? ['TC-049', 'TC-416', 'TC-390'] : 'TC-050', icon: 'circle-x' })}
          ${upiOrderCard(o, `<dt>${ic('message-square-warning')}${esc(L('Reason', 'ಕಾರಣ'))}</dt><dd>${esc(short ? L('Payment not received in full', 'ಪೂರ್ಣ ಪಾವತಿ ಬಂದಿಲ್ಲ') : L('Payment not received', 'ಪಾವತಿ ಬಂದಿಲ್ಲ'))}</dd>`)}
          ${short ? rows('', [['TC-416', `${code(' 4501 2391 8823 ')} ${esc(L('paid by a grandson in another city', 'ಬೇರೆ ಊರಿನ ಮೊಮ್ಮಗ ಪಾವತಿಸಿದ್ದು'))}`, esc(L('Reference accepted, but the amount was short: rejected', 'ರೆಫರೆನ್ಸ್ ಸ್ವೀಕೃತ, ಆದರೆ ಮೊತ್ತ ಕಡಿಮೆ: ತಿರಸ್ಕೃತ')), 'bad'], ['TC-390', esc(L('Phone order by the operator for a caller: 20 × Nagvekar’s Thali', 'ಕರೆ ಮಾಡಿದವರಿಗೆ ಆಪರೇಟರ್ ಮಾಡಿದ ಫೋನ್ ಆರ್ಡರ್: 20 × ನಾಗ್ವೇಕರ್ಸ್ ಥಾಲಿ')), esc(L('Rejected by the restaurant: payment not received in full', 'ರೆಸ್ಟೋರೆಂಟ್ ತಿರಸ್ಕರಿಸಿದೆ: ಪೂರ್ಣ ಪಾವತಿ ಬಂದಿಲ್ಲ')), 'bad']])
            : rows('', [['TC-411', `${code('550918273641')} ${esc(L('paid to another restaurant’s QR', 'ಬೇರೆ ರೆಸ್ಟೋರೆಂಟ್‌ನ QR ಗೆ ಪಾವತಿಸಿದ್ದು'))}`, esc(L('BaBa’s Cafe did not receive it: rejected, payment not received', 'ಬಾಬಾಸ್ ಕೆಫೆಗೆ ಬಂದಿಲ್ಲ: ತಿರಸ್ಕೃತ, ಪಾವತಿ ಬಂದಿಲ್ಲ')), 'bad']])}
          <p class="small muted">${esc(L('If money left your account, call support with your UPI reference; the operator checks and refunds.', 'ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಹೋಗಿದ್ದರೆ UPI ರೆಫರೆನ್ಸ್‌ನೊಂದಿಗೆ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ; ಆಪರೇಟರ್ ಪರಿಶೀಲಿಸಿ ಮರುಪಾವತಿ ಮಾಡುತ್ತಾರೆ.'))}</p>
          <div class="row wrap" style="--g:8px">${P.btn(L('Call support', 'ಸಹಾಯವಾಣಿಗೆ ಕರೆ'), { kind: 'sea', icon: 'phone' })}${P.btn(L('Back to home', 'ಮುಖಪುಟಕ್ಕೆ'), { kind: 'secondary', href: ctx.href('customer/home') })}</div></div>`);
      }
      if (s === 'rejected') {
        const o = P.order(1030);
        return out(`<div class="cu-wrap cu-narrow">${P.banner('info', `<b>${esc(L('Refund recorded', 'ಮರುಪಾವತಿ ದಾಖಲಾಗಿದೆ'))}</b><br>${esc(L(`Udupi’s Pingar Dhaba did not answer in 10 minutes, so order #1030 was rejected. Your ${money(o.total)} refund is recorded with UPI reference 550918273642; we sent you an SMS.`, `ಉಡುಪಿಯವರ ಪಿಂಗಾರ ಢಾಬಾ 10 ನಿಮಿಷದಲ್ಲಿ ಉತ್ತರಿಸಲಿಲ್ಲ, ಆರ್ಡರ್ #1030 ತಿರಸ್ಕೃತ. ನಿಮ್ಮ ${money(o.total)} ಮರುಪಾವತಿ UPI ರೆಫರೆನ್ಸ್ 550918273642 ನೊಂದಿಗೆ ದಾಖಲಾಗಿದೆ; SMS ಕಳುಹಿಸಿದ್ದೇವೆ.`))}`, { tc: 'TC-052', icon: 'undo-2' })}
          ${upiOrderCard(o, `<dt>${ic('undo-2')}${esc(L('Refund', 'ಮರುಪಾವತಿ'))}</dt><dd>${money(o.total)} · ${esc(L('started', 'ಆರಂಭವಾಗಿದೆ'))}</dd>`)}
          ${rows('', [['TC-412', `${code('550918273642')} ${esc(L('entered after the order was rejected', 'ಆರ್ಡರ್ ತಿರಸ್ಕೃತವಾದ ನಂತರ ನಮೂದಿಸಿದ್ದು'))}`, esc(L('Refused: order already rejected; the refund process starts', 'ತಿರಸ್ಕೃತ: ಆರ್ಡರ್ ಈಗಾಗಲೇ ತಿರಸ್ಕೃತ; ಮರುಪಾವತಿ ಪ್ರಕ್ರಿಯೆ ಆರಂಭ')), 'bad']])}</div>`);
      }
      if (s === 'overpaid') {
        const o = P.order(1008), k = P.kitchen(o.kitchen);
        return out(`<div class="cu-wrap cu-narrow">${P.banner('ok', `<b>${esc(L('Payment confirmed', 'ಪಾವತಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ'))}</b><br>${esc(L(`${nm(k.name)} received ${money(150)} for a ${money(130)} bill and confirmed order #1008. The extra ${money(20)} will be returned or adjusted (to confirm).`, `${money(130)} ಬಿಲ್‌ಗೆ ${nm(k.name)} ಗೆ ${money(150)} ಬಂದಿದೆ, ಆರ್ಡರ್ #1008 ದೃಢೀಕರಿಸಿದೆ. ಹೆಚ್ಚುವರಿ ${money(20)} ಹಿಂತಿರುಗಿಸಲಾಗುತ್ತದೆ ಅಥವಾ ಹೊಂದಿಸಲಾಗುತ್ತದೆ (ದೃಢೀಕರಿಸಬೇಕು).`))}`, { tc: 'TC-418', icon: 'badge-check' })}
          ${upiOrderCard({ ...o, status: 'accepted' }, `<dt>${ic('hash')}${esc(L('Reference', 'ರೆಫರೆನ್ಸ್'))}</dt><dd>817183362396</dd><dt>${ic('coins')}${esc(L('Paid', 'ಪಾವತಿಸಿದ್ದು'))}</dt><dd>${money(150)}</dd>`)}</div>`);
      }
      // resume: the phone closed the app while the customer was in the UPI app
      const o = P.order(1020), k = P.kitchen(o.kitchen);
      return out(upiPay(ctx, { k, total: o.total, top: P.banner('info', `<b>${esc(L(`Order #1020 is waiting for your UPI reference`, 'ಆರ್ಡರ್ #1020 ನಿಮ್ಮ UPI ರೆಫರೆನ್ಸ್‌ಗೆ ಕಾಯುತ್ತಿದೆ'))}</b><br>${esc(L('The app closed while you were paying. Nothing is lost: enter the reference now and the restaurant checks it.', 'ಪಾವತಿಸುವಾಗ ಆ್ಯಪ್ ಮುಚ್ಚಿತು. ಏನೂ ಕಳೆದುಹೋಗಿಲ್ಲ: ಈಗ ರೆಫರೆನ್ಸ್ ನಮೂದಿಸಿ, ರೆಸ್ಟೋರೆಂಟ್ ಪರಿಶೀಲಿಸುತ್ತದೆ.'))}`, { tc: 'TC-420', icon: 'rotate-ccw-clock' }) }));
    },
    mount(root, ctx) {
      const f = root.querySelector('[data-upi-form]'); if (!f) return;
      const inp = f.querySelector('input[name=ref]');
      const setV = () => { const r = upiCheck(inp.value); inp.setCustomValidity(r.error && r.error !== 'required' ? upiMsg(r) : ''); };
      inp.addEventListener('input', setV); setV();
      P.validate(f, () => {
        const r = upiCheck(inp.value);
        const c = calc(viewCart()).count ? calc(viewCart()) : calc(SAMPLE);
        if (ctx.state === 'resume') { location.hash = ctx.href('customer/upi', { state: 'pending', no: 1020 }); return; }
        const o = placeOrder(c, 'upi', prefs().addr, r.ref);
        location.hash = ctx.href('customer/upi', { state: 'pending', no: o.no });
      });
    },
  });

  /* ======================================================================
     ORDER PLACED (F-C04)
     ====================================================================== */
  function orderCard(ctx, o, x = {}) {
    const k = P.kitchen(o.kitchen), a = P.address(o.address) || { label: 'home', house: '', street: '', pin: '', landmark: '' };
    const t = String(o.placedAt).slice(11) || NOW.t;
    const pay = o.payment === 'upi' ? `UPI${o.upiRef ? ` · ${esc(L('reference', 'ರೆಫರೆನ್ಸ್'))} ${esc(o.upiRef)}` : ''}` : esc(L(`Cash on delivery: pay ${money(o.total)} to the rider`, `ಡೆಲಿವರಿ ವೇಳೆ ನಗದು: ರೈಡರ್‌ಗೆ ${money(o.total)} ಕೊಡಿ`));
    return `<section class="card"${P.tcAttr(x.tc)}>${kstrip(k, P.status(o.status))}
      ${o.items.map((it) => `<div class="cu-line"><div class="nm">${P.vmark(it.veg)}<span>${esc(itemName(k, it.name))}</span></div><div class="right"><span class="qty">× ${it.qty}</span><span class="tot">${money(it.total)}</span></div><div class="each">${esc(eachTxt(it.price))}</div></div>`).join('')}
      <div class="cu-bill" style="border-top:1px solid var(--line)"><div class="r"><span>${esc(L('Item total', 'ಖಾದ್ಯಗಳ ಮೊತ್ತ'))}</span><span>${money(o.itemTotal)}</span></div><div class="r"><span>${esc(L('Delivery fee', 'ಡೆಲಿವರಿ ಶುಲ್ಕ'))}</span><span>${money(o.fee)}</span></div><div class="r grand"><span>${esc(L('Grand total', 'ಒಟ್ಟು ಮೊತ್ತ'))}</span><span>${money(o.total)}</span></div></div>
      <dl class="cu-kv"><dt>${ic('wallet')}${esc(L('Payment', 'ಪಾವತಿ'))}</dt><dd>${pay}</dd><dt>${lblIcon(a)}${esc(L('Deliver to', 'ಇಲ್ಲಿಗೆ'))}</dt><dd>${esc(lbl(a))} · ${esc(a.landmark || addrLine(a))}</dd>
      <dt>${ic('clock')}${esc(L('Placed', 'ಆರ್ಡರ್ ಸಮಯ'))}</dt><dd>${esc(fmtDT(o.placedAt))}</dd><dt>${ic('bike')}${esc(L('Expected by', 'ನಿರೀಕ್ಷಿತ ಸಮಯ'))}</dt><dd>${esc(fmtT(addMin(t, D.deliveryMinutes)))}</dd></dl></section>`;
  }
  function placedHero(ctx, o, tc) {
    const k = P.kitchen(o.kitchen);
    return `<div class="cu-done"${P.tcAttr(tc)}><div class="ill">${ic('circle-check')}</div><h2>${esc(L('Order placed', 'ಆರ್ಡರ್ ಆಗಿದೆ'))}</h2>
      <div class="no">${esc(L(`Order #${o.no}`, `ಆರ್ಡರ್ #${o.no}`))} ${P.status(o.status)}</div>
      <p><b>${esc(L(`Grand total ${money(o.total)}`, `ಒಟ್ಟು ${money(o.total)}`))}</b> = ${esc(L(`items ${money(o.itemTotal)} + delivery ${money(o.fee)}`, `ಖಾದ್ಯ ${money(o.itemTotal)} + ಡೆಲಿವರಿ ${money(o.fee)}`))}</p>
      <p>${ic('bell-ring', 'i-16')} ${esc(L(`${nm(k.name)} has been alerted and answers within ${D.acceptWindowMin} minutes. You get an SMS or WhatsApp at every step.`, `${nm(k.name)} ಗೆ ಸೂಚನೆ ಹೋಗಿದೆ, ${D.acceptWindowMin} ನಿಮಿಷದೊಳಗೆ ಉತ್ತರಿಸುತ್ತದೆ. ಪ್ರತಿ ಹಂತದಲ್ಲೂ SMS ಅಥವಾ WhatsApp ಬರುತ್ತದೆ.`))}</p></div>`;
  }
  const placedBtns = (ctx, o) => `<div class="stack" style="--g:8px">${P.btn(L('Track order', 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ'), { href: ctx.href('customer/order', { no: o.no }), lg: true, block: true, icon: 'map-pin' })}${P.btn(L('Back to home', 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('customer/home'), kind: 'secondary', block: true })}</div>`;

  P.screen({
    id: 'customer/placed', app: 'customer', order: 60, flow: 'F-C04', features: ['F-C04', 'F-X03', 'F-X05'], tab: 'orders',
    title: ['Order placed', 'ಆರ್ಡರ್ ಆಗಿದೆ'], roles: ['Customer'], next: ['customer/order'],
    states: [
      { id: 'normal', label: 'Order placed', kind: 'success', tcs: ['TC-034'] },
      { id: 'examples', label: 'Orders 1015, 1016, 1017', kind: 'data', tcs: ['TC-377', 'TC-378', 'TC-379'] },
      { id: 'double', label: 'Place order tapped twice', kind: 'edge', tcs: ['TC-039', 'TC-367'] },
      { id: 'timing', label: 'Opening, closing, midnight', kind: 'edge', tcs: ['TC-041', 'TC-391', 'TC-392', 'TC-393', 'TC-394', 'TC-395', 'TC-396', 'TC-398', 'TC-399', 'TC-401', 'TC-402', 'TC-403', 'TC-404', 'TC-406'] },
      { id: 'weak', label: 'On a 2G network', kind: 'edge', tcs: ['TC-275'] },
      { id: 'multi', label: 'Two restaurants: two orders (proposed)', kind: 'success', tcs: ['TC-741', 'TC-743'] },
      { id: 'multi-after', label: 'Two orders, each on its own (proposed)', kind: 'edge', tcs: ['TC-746', 'TC-747', 'TC-748'] },
    ],
    render(ctx) {
      const s = ctx.state;
      const out = (body) => shell(ctx, { title: L('Order placed', 'ಆರ್ಡರ್ ಆಗಿದೆ'), body: `<div class="cu-wrap cu-narrow">${body}</div>${takeFlash()}` });
      const o = (ctx.q.no && P.order(ctx.q.no)) || lastLive() || P.order(1016);
      const many = String(ctx.q.nos || '').split(',').map((n) => P.order(Number(n))).filter(Boolean);
      const multiBody = (os, tc) => `${P.banner('ok', `<b>${esc(L(`${os.length} orders placed`, `${os.length} ಆರ್ಡರ್ ಆಗಿವೆ`))}</b><br>${esc(L('One order per restaurant. Each has its own rider, delivery fee and tracking.', 'ಪ್ರತಿ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಒಂದು ಆರ್ಡರ್. ಪ್ರತಿಯೊಂದಕ್ಕೂ ತನ್ನದೇ ರೈಡರ್, ಡೆಲಿವರಿ ಶುಲ್ಕ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್.'))}`, { tc, icon: 'store' })}
        ${os.map((x) => `${orderCard(ctx, x)}<div class="row" style="--g:8px;margin-top:-4px">${P.btn(L(`Track order #${x.no}`, `ಆರ್ಡರ್ #${x.no} ಟ್ರ್ಯಾಕ್ ಮಾಡಿ`), { href: ctx.href('customer/order', { no: x.no }), kind: 'tonal', icon: 'map-pin' })}</div>`).join('')}
        ${P.btn(L('Back to home', 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ'), { href: ctx.href('customer/home'), kind: 'secondary', block: true })}`;
      if (s === 'normal' && many.length > 1) return out(multiBody(many));
      if (s === 'multi') return out(multiBody([P.order(1015), P.order(1016)], 'TC-741') + rows('', [['TC-743', esc(L('Place order tapped twice, or retried after the network dropped', '"ಆರ್ಡರ್ ಮಾಡಿ" ಎರಡು ಬಾರಿ, ಅಥವಾ ನೆಟ್‌ವರ್ಕ್ ಹೋದ ನಂತರ ಮತ್ತೆ')), esc(L('Still exactly these 2 orders: never 1, never 4', 'ಇನ್ನೂ ಇವೇ 2 ಆರ್ಡರ್: 1 ಅಲ್ಲ, 4 ಅಲ್ಲ'))]]));
      if (s === 'multi-after') return out(`${multiNote()}${rows(L('After placing: each order on its own (proposed)', 'ಆರ್ಡರ್ ನಂತರ: ಪ್ರತಿ ಆರ್ಡರ್ ಪ್ರತ್ಯೇಕ (ಪ್ರಸ್ತಾವಿತ)'), [
        ['TC-746', esc(L('#1071 Nagvekar’s accepts; #1072 Prameela rejects (too busy)', '#1071 ನಾಗ್ವೇಕರ್ಸ್ ಒಪ್ಪುತ್ತದೆ; #1072 ಪ್ರಮೀಳಾ ತಿರಸ್ಕರಿಸುತ್ತದೆ (ತುಂಬಾ ಬ್ಯುಸಿ)')), esc(L('#1072 is refunded in full (online) or there is nothing to pay (cash); #1071 continues; you get a message', '#1072 ಪೂರ್ಣ ಮರುಪಾವತಿ (ಆನ್‌ಲೈನ್) ಅಥವಾ ಪಾವತಿ ಇಲ್ಲ (ನಗದು); #1071 ಮುಂದುವರಿಯುತ್ತದೆ; ನಿಮಗೆ ಸಂದೇಶ ಬರುತ್ತದೆ')), 'warn'],
        ['TC-747', esc(L('You cancel #1072 while it is being prepared', 'ತಯಾರಾಗುತ್ತಿರುವಾಗ #1072 ರದ್ದು ಮಾಡುತ್ತೀರಿ')), esc(L('Only #1072 is cancelled, with the charge for its stage; #1071 continues', '#1072 ಮಾತ್ರ ರದ್ದು, ಅದರ ಹಂತದ ಶುಲ್ಕದೊಂದಿಗೆ; #1071 ಮುಂದುವರಿಯುತ್ತದೆ'))],
        ['TC-748', esc(L('Home and My orders', 'ಮುಖಪುಟ ಮತ್ತು ನನ್ನ ಆರ್ಡರ್‌ಗಳು')), esc(L('Both orders show, each with its own status, rider and tracking', 'ಎರಡೂ ಆರ್ಡರ್ ಕಾಣುತ್ತವೆ, ಪ್ರತಿಯೊಂದೂ ತನ್ನದೇ ಸ್ಥಿತಿ, ರೈಡರ್ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್‌ನೊಂದಿಗೆ'))]])}`);
      if (s === 'normal') return out(`${placedHero(ctx, o, 'TC-034')}${orderCard(ctx, o)}${placedBtns(ctx, o)}`);
      if (s === 'weak') return out(`${placedHero(ctx, o)}${P.banner('info', `<b>${esc(L('Weak 2G network', 'ದುರ್ಬಲ 2G ನೆಟ್‌ವರ್ಕ್'))}</b><br>${esc(L('Your order is placed. Status updates come less often on 2G, and an SMS arrives at each step, so you can follow it even without data.', 'ನಿಮ್ಮ ಆರ್ಡರ್ ಆಗಿದೆ. 2G ನಲ್ಲಿ ಸ್ಥಿತಿ ನವೀಕರಣ ನಿಧಾನ; ಪ್ರತಿ ಹಂತಕ್ಕೂ SMS ಬರುತ್ತದೆ, ಡೇಟಾ ಇಲ್ಲದಿದ್ದರೂ ತಿಳಿಯುತ್ತದೆ.'))}`, { tc: 'TC-275', icon: 'signal-low' })}${orderCard(ctx, o)}${placedBtns(ctx, o)}`);
      if (s === 'examples') {
        return out(`<p class="muted">${esc(L('Three orders placed end to end and waiting for their restaurant. Each shows on the customer, restaurant and operator screens.', 'ಕೊನೆಯಿಂದ ಕೊನೆಯವರೆಗೆ ಮಾಡಿದ ಮೂರು ಆರ್ಡರ್‌ಗಳು, ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ ಕಾಯುತ್ತಿವೆ. ಪ್ರತಿಯೊಂದೂ ಗ್ರಾಹಕ, ರೆಸ್ಟೋರೆಂಟ್ ಮತ್ತು ಆಪರೇಟರ್ ಪರದೆಗಳಲ್ಲಿ ಕಾಣುತ್ತದೆ.'))}</p>
          ${[[1015, 'TC-377'], [1016, 'TC-378'], [1017, 'TC-379']].map(([no, tc]) => `${orderCard(ctx, P.order(no), { tc })}<div class="row" style="--g:8px;margin-top:-4px">${P.btn(L(`Open order #${no}`, `ಆರ್ಡರ್ #${no} ತೆರೆಯಿರಿ`), { href: ctx.href('customer/order', { no }), kind: 'tonal', icon: 'receipt-text' })}</div>`).join('')}`);
      }
      if (s === 'double') {
        const d = { no: 1052, kitchen: 'nagvekars', address: 'ADR-001', status: 'placed', payment: 'cod', itemTotal: 250, fee: 30, total: 280, placedAt: `${NOW.date} ${NOW.t}`, items: [{ name: "Nagvekar's Thali", veg: false, price: 250, qty: 1, total: 250 }] };
        return out(`${placedHero(ctx, d)}${P.banner('info', `<b>${esc(L('Place order was tapped twice', '"ಆರ್ಡರ್ ಮಾಡಿ" ಎರಡು ಬಾರಿ ಒತ್ತಲಾಗಿದೆ'))}</b><br>${esc(L('Only one order was created (#1052). The second tap opened this same order.', 'ಒಂದೇ ಆರ್ಡರ್ ಆಗಿದೆ (#1052). ಎರಡನೇ ಟ್ಯಾಪ್ ಇದೇ ಆರ್ಡರ್ ತೆರೆಯಿತು.'))}`, { tc: 'TC-039', icon: 'mouse-pointer-click' })}
          ${rows('', [['TC-367', esc(L('Second tap on a slow network', 'ನಿಧಾನ ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲಿ ಎರಡನೇ ಟ್ಯಾಪ್')), esc(L('The cart was already emptied by the first order, so nothing is placed again', 'ಮೊದಲ ಆರ್ಡರ್‌ನಿಂದ ಕಾರ್ಟ್ ಈಗಾಗಲೇ ಖಾಲಿ, ಆದ್ದರಿಂದ ಮತ್ತೆ ಆರ್ಡರ್ ಆಗುವುದಿಲ್ಲ')), 'ok']])}${orderCard(ctx, d)}`);
      }
      // timing
      return out(`${P.banner('info', esc(L('Orders placed near opening, closing and midnight: what the customer sees.', 'ತೆರೆಯುವ, ಮುಚ್ಚುವ ಮತ್ತು ಮಧ್ಯರಾತ್ರಿ ಸಮಯದ ಹತ್ತಿರ ಮಾಡಿದ ಆರ್ಡರ್‌ಗಳು: ಗ್ರಾಹಕರಿಗೆ ಕಾಣುವುದು.')), { icon: 'clock' })}${rows('', [
        ['TC-392', esc(L(`#1055 · Nagvekar’s · placed at ${fmtT('11:00')}, the minute it opens`, `#1055 · ನಾಗ್ವೇಕರ್ಸ್ · ತೆರೆದ ಕ್ಷಣ ${fmtT('11:00')} ಕ್ಕೆ`)), esc(L('Accepted', 'ಸ್ವೀಕೃತ'))],
        ['TC-041', esc(L(`#1040 · placed at ${fmtT('22:29')}; the kitchen closes at ${fmtT('22:30')}`, `#1040 · ${fmtT('22:29')} ಕ್ಕೆ; ಅಡುಗೆಮನೆ ${fmtT('22:30')} ಕ್ಕೆ ಮುಚ್ಚುತ್ತದೆ`)), esc(L('Accepted; the restaurant can still accept or reject it', 'ಸ್ವೀಕೃತ; ರೆಸ್ಟೋರೆಂಟ್ ಇನ್ನೂ ಒಪ್ಪಬಹುದು ಅಥವಾ ತಿರಸ್ಕರಿಸಬಹುದು'))],
        ['TC-391', esc(L(`#1054 · 20 × Nagvekar’s Thali by cash, ${money(5030)} (above the ${money(5000)} cash limit), re-placed at ${fmtT('22:29')}; bicycle rider`, `#1054 · 20 × ನಾಗ್ವೇಕರ್ಸ್ ಥಾಲಿ ನಗದು, ${money(5030)} (${money(5000)} ನಗದು ಮಿತಿ ಮೀರಿ), ${fmtT('22:29')} ಕ್ಕೆ ಮರು-ಆರ್ಡರ್; ಸೈಕಲ್ ರೈಡರ್`)), esc(L('Accepted; delivered after midnight to a neighbour, with photo proof', 'ಸ್ವೀಕೃತ; ಮಧ್ಯರಾತ್ರಿ ನಂತರ ನೆರೆಯವರಿಗೆ ಫೋಟೋ ಪುರಾವೆಯೊಂದಿಗೆ ತಲುಪಿಸಲಾಗಿದೆ'))],
        ['TC-402', esc(L(`#1067 · placed at ${fmtT('21:55')}; the kitchen closes at ${fmtT('22:00')}`, `#1067 · ${fmtT('21:55')} ಕ್ಕೆ; ಅಡುಗೆಮನೆ ${fmtT('22:00')} ಕ್ಕೆ ಮುಚ್ಚುತ್ತದೆ`)), esc(L(`The restaurant can still accept until ${fmtT('22:05')} (to confirm)`, `ರೆಸ್ಟೋರೆಂಟ್ ${fmtT('22:05')} ರವರೆಗೆ ಒಪ್ಪಬಹುದು (ದೃಢೀಕರಿಸಬೇಕು)`)), 'warn'],
        ['TC-394', esc(L('#1058 · Prameela accepts 1 second before the 10-minute limit', '#1058 · 10 ನಿಮಿಷದ ಮಿತಿಗೆ 1 ಸೆಕೆಂಡ್ ಮೊದಲು ಪ್ರಮೀಳಾ ಒಪ್ಪುತ್ತದೆ')), esc(L('Accepted; no automatic rejection', 'ಸ್ವೀಕೃತ; ಸ್ವಯಂ ತಿರಸ್ಕಾರ ಇಲ್ಲ'))],
        ['TC-403', esc(L('#1068 · one of 25 lunch orders to Prameela within 5 minutes', '#1068 · 5 ನಿಮಿಷದಲ್ಲಿ ಪ್ರಮೀಳಾಗೆ ಬಂದ 25 ಮಧ್ಯಾಹ್ನದ ಆರ್ಡರ್‌ಗಳಲ್ಲಿ ಒಂದು')), esc(L('All 25 listed in order; the alert rings until each is answered; none rejected early', 'ಎಲ್ಲಾ 25 ಕ್ರಮವಾಗಿ ಪಟ್ಟಿಯಲ್ಲಿ; ಪ್ರತಿಯೊಂದಕ್ಕೂ ಉತ್ತರಿಸುವವರೆಗೆ ಅಲಾರ್ಮ್; ಯಾವುದೂ ಬೇಗ ತಿರಸ್ಕೃತವಾಗಿಲ್ಲ'))],
        [['TC-395', 'TC-396'], esc(L(`#1059 (Nagvekar’s) and #1060 (BaBa’s Cafe) · same minute, ${fmtT('13:05')}, from two phones`, `#1059 (ನಾಗ್ವೇಕರ್ಸ್) ಮತ್ತು #1060 (ಬಾಬಾಸ್ ಕೆಫೆ) · ಅದೇ ನಿಮಿಷ ${fmtT('13:05')}, ಎರಡು ಫೋನ್‌ಗಳಿಂದ`)), esc(L('Both orders created', 'ಎರಡೂ ಆರ್ಡರ್ ಆಗಿವೆ'))],
        ['TC-399', esc(L('#1063 · Romansiah closes while the order is being prepared', '#1063 · ಆರ್ಡರ್ ತಯಾರಾಗುತ್ತಿರುವಾಗ ರೊಮಾನ್ಸಿಯಾ ಮುಚ್ಚುತ್ತದೆ')), esc(L('The order continues and is delivered as normal', 'ಆರ್ಡರ್ ಮುಂದುವರಿದು ಸಾಮಾನ್ಯವಾಗಿ ತಲುಪುತ್ತದೆ'))],
        ['TC-393', esc(L(`#1057 · Romansiah · placed at ${fmtT('23:59')} on a late-night Friday`, `#1057 · ರೊಮಾನ್ಸಿಯಾ · ಶುಕ್ರವಾರ ತಡರಾತ್ರಿ ${fmtT('23:59')} ಕ್ಕೆ`)), esc(L(`Accepted; expected after midnight, by ${fmtT('00:39')}`, `ಸ್ವೀಕೃತ; ಮಧ್ಯರಾತ್ರಿ ನಂತರ ${fmtT('00:39')} ರೊಳಗೆ ನಿರೀಕ್ಷಿತ`))],
        ['TC-398', esc(L(`#1062 · placed Sunday 13 Dec at ${fmtT('23:50')}, delivered on Monday`, `#1062 · ಭಾನುವಾರ 13 ಡಿಸೆಂಬರ್ ${fmtT('23:50')} ಕ್ಕೆ, ಸೋಮವಾರ ತಲುಪಿದೆ`)), esc(L('Counted in the week it was placed (7 to 13 Dec)', 'ಆರ್ಡರ್ ಮಾಡಿದ ವಾರದಲ್ಲೇ ಎಣಿಕೆ (7 ರಿಂದ 13 ಡಿಸೆಂಬರ್)'))],
        ['TC-404', esc(L(`#1069 · placed 31 Dec at ${fmtT('23:58')}`, `#1069 · 31 ಡಿಸೆಂಬರ್ ${fmtT('23:58')} ಕ್ಕೆ`)), esc(L('Order numbers and history continue into the new year; counted in the week it was placed', 'ಆರ್ಡರ್ ಸಂಖ್ಯೆ ಮತ್ತು ಇತಿಹಾಸ ಹೊಸ ವರ್ಷಕ್ಕೂ ಮುಂದುವರಿಯುತ್ತದೆ; ಆರ್ಡರ್ ಮಾಡಿದ ವಾರದಲ್ಲೇ ಎಣಿಕೆ'))],
        ['TC-401', esc(L(`#1066 · the zone fee changed to ${money(40)} after the order was placed`, `#1066 · ಆರ್ಡರ್ ನಂತರ ವಲಯ ಶುಲ್ಕ ${money(40)} ಕ್ಕೆ ಬದಲಾಯಿತು`)), esc(L(`The order keeps the ${money(30)} fee it was placed with`, `ಆರ್ಡರ್ ಮಾಡಿದಾಗಿನ ${money(30)} ಶುಲ್ಕವೇ ಉಳಿಯುತ್ತದೆ`))],
        ['TC-406', esc(L(`#1001 · Bangda Tawa Fry’s price changed after the order`, '#1001 · ಆರ್ಡರ್ ನಂತರ ಬಂಗುಡೆ ತವಾ ಫ್ರೈ ಬೆಲೆ ಬದಲಾಯಿತು')), esc(L(`The bill keeps ${money(160)} × 1 = ${money(160)}, the price at order time`, `ಬಿಲ್‌ನಲ್ಲಿ ಆರ್ಡರ್ ಸಮಯದ ಬೆಲೆ ${money(160)} × 1 = ${money(160)} ಉಳಿಯುತ್ತದೆ`))],
      ])}`);
    },
  });

  /* ---------- test cases with nothing a screen could show ---------- */
  P.notOnScreen(['TC-272'], 'App download size (under 15 MB) is measured on the installed build, not shown on a screen.');
  P.notOnScreen(['TC-273'], 'Crash-free use on a 2 GB RAM Android 8 phone is checked on the device during Part A; there is no screen state for it.');
})();
