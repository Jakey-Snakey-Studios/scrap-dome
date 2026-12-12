// ---------- daily challenges ----------
// Three small goals a day, picked fresh each morning. Each pays $750; clear all three for a $1,000 bonus.
// They're all things you'd do anyway while having fun: no extra difficulty.
const DAILY = {
 wreck: {n: 'Wreck 6 Cars', need: 6}, air: {n: '5 Seconds Of Air', need: 5}, smash: {n: 'Smash 20 Street Props', need: 20},
 job: {n: 'Finish 2 Side Jobs', need: 2}, speed: {n: 'Hit 160 km/h', need: 1}, win: {n: 'Win An Arena Match', need: 1},
 near: {n: '8 Near Misses', need: 8}, drift: {n: '6 Drifts In Scrap City', need: 6}, pick: {n: 'Grab 10 Pickups', need: 10}};
function dayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() }
function dailyGet() { const k = dayKey(); if (!S.daily || S.daily.d !== k) { let sd = 0; for (const ch of k) sd = (sd * 31 + ch.charCodeAt(0)) % 100003; const pool = Object.keys(DAILY), g = [];
  while (g.length < 3) { sd = (sd * 16807) % 2147483647; const p = pool[sd % pool.length]; if (!g.includes(p)) g.push(p) } S.daily = {d: k, g: g.map(q => ({k: q, n: 0})), bonus: 0}; save() } return S.daily }
function daily(k, amt = 1) { if (!G || G.demo) return; const D = dailyGet(), q = D.g.find(x => x.k === k); if (!q || q.n >= DAILY[k].need) return;
 q.n = M.min(DAILY[k].need, q.n + amt); if (q.n >= DAILY[k].need) { S.money += 750; sfx.cash && sfx.cash(); feed(`<b style="color:#ffd23f">★ Daily done: ${DAILY[k].n} · +$750</b>`);
  if (D.g.every(x => x.n >= DAILY[x.k].need) && !D.bonus) { D.bonus = 1; S.money += 1000; setTimeout(() => say('ALL DAILIES DONE +$1,000', 2, 'good'), 900) } save() } }
// 0.13.18: each open challenge is a button that goes straight to the mode for it (Jacob, Dec 12: "when I click on a goal on the menu i should have a button that takes me right to the game mode to get it")
const GOAL_GO = {city: 'Scrap City', brawl: 'Quick Match', career: 'Career', survival: 'Survival', garage: 'Garage'};
const goBtn = (g, cls) => `<button class="${cls}" data-go="${g}">${GOAL_GO[g]} ›</button>`;
function dailyHtml() { const D = dailyGet(); return `<div class="dly"><h5>Daily Challenges</h5>${D.g.map(q => { const t = DAILY[q.k], dn = q.n >= t.need, g = q.k === 'win' ? 'brawl' : 'city'; return `<div class="${dn ? 'dn' : 'dgo'}"${dn ? '' : ` data-go="${g}" role="button" tabindex="0"`}><span>${dn ? '✓ ' : ''}${t.n}</span><i>${t.need > 1 ? M.floor(q.n) + '/' + t.need : dn ? 'Done' : ''}</i>${dn ? '' : `<b>${GOAL_GO[g]} ›</b>`}</div>` }).join('')}<small>$750 each · all three +$1,000 · tap one to play it</small></div>` }
// watch the run for daily progress: wrecks you cause, airtime, top speed
const DW = {alive: new Set(), air: 0};
function dailyStep(dt) { if (!G || G.demo || G.state !== 'run') return; const me = G.me; if (!me) return;
 for (const c of G.cars) { if (c.me) continue; if (c.alive) DW.alive.add(c); else if (DW.alive.has(c)) { DW.alive.delete(c); if (c.lastHit && c.lastHit.by === me) daily('wreck') } }
 if (me.air && me.alive) { DW.air += dt; if (DW.air >= 1) { DW.air -= 1; daily('air') } }
 if (M.hypot(me.vx, me.vz) * 3.6 >= 160) daily('speed') }
