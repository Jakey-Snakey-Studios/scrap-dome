// ---------- records and trophies (the Wreck Rally system, built on Scrap Dome's own stats) ----------
// Title footer > Trophies opens a page with two tabs: Records (career stats) and Trophies (30 goals, each pays cash
// once you claim it). Trophies only count things you'd do anyway while having fun, never harder ones.
const hm = sec => { sec = M.round(sec || 0); const h = M.floor(sec / 3600), m = M.floor(sec / 60) % 60; return h ? h + 'h ' + m + 'm' : m + 'm' };
const own = () => CARS.filter((c, i) => !c.off && S.owned[i]).length, ownAll = () => CARS.filter(c => !c.off).length;
const wrk = () => (S.st.wrecks || 0) + (S.cw || 0);
const boss = t => S.ev[evKey(t, 'boss')] === 1, bosses = () => [0, 1, 2, 3].filter(boss).length;
const rounds = () => Object.values(S.ev).filter(p => p === 1).length;
const svHalf = () => CARS.some((c, i) => S.owned[i] && (S.sv[i] || []).some(v => v >= 50)), ffAny = () => CARS.some((c, i) => S.owned[i] && S.ff[i]);
const n2 = (v, n) => M.min(M.floor(v || 0), n) + '/' + n;
// [id, name, description, done(), cash reward, progress()]
const TROPH = [
 ['w1', 'First Blood', 'Win your first match.', () => S.st.wins >= 1, 500, () => n2(S.st.wins, 1)],
 ['w10', 'Regular', 'Win 10 matches.', () => S.st.wins >= 10, 2500, () => n2(S.st.wins, 10)],
 ['w50', 'Veteran', 'Win 50 matches.', () => S.st.wins >= 50, 12000, () => n2(S.st.wins, 50)],
 ['m25', 'Dome Rat', 'Play 25 matches or city runs.', () => S.st.matches >= 25, 2000, () => n2(S.st.matches, 25)],
 ['k50', 'Wrecking Crew', 'Wreck 50 cars.', () => wrk() >= 50, 1500, () => n2(wrk(), 50)],
 ['k500', 'Scrap Merchant', 'Wreck 500 cars.', () => wrk() >= 500, 12000, () => n2(wrk(), 500)],
 ['k2000', 'Public Menace', 'Wreck 2,000 cars.', () => wrk() >= 2000, 45000, () => n2(wrk(), 2000)],
 ['d10k', 'Heavy Hitter', 'Deal 10,000 damage in the arenas.', () => S.st.dmg >= 1e4, 3000, () => n2(S.st.dmg, 10000)],
 ['d100k', 'Demolition Expert', 'Deal 100,000 damage in the arenas.', () => S.st.dmg >= 1e5, 20000, () => n2(S.st.dmg, 100000)],
 ['r5', 'Moving Up', 'Win 5 career rounds.', () => rounds() >= 5, 3000, () => n2(rounds(), 5)],
 ['b0', 'Hauled Off', 'Beat Big Bertha, the boss of Backyard Brawl.', () => boss(0), 4000, () => n2(boss(0) ? 1 : 0, 1)],
 ['b1', 'Curb Stomped', 'Beat The Compactor, the boss of Street Wars.', () => boss(1), 8000, () => n2(boss(1) ? 1 : 0, 1)],
 ['b2', 'Brick Breaker', 'Beat Iron Curtain, the boss of Death Circuit.', () => boss(2), 15000, () => n2(boss(2) ? 1 : 0, 1)],
 ['b3', 'Lord Of The Dome', 'Beat The Warlord, the boss of Legend Circuit.', () => boss(3), 40000, () => n2(boss(3) ? 1 : 0, 1)],
 ['r20', 'Every Round', 'Win every career round and boss.', () => rounds() >= 20, 30000, () => n2(rounds(), 20)],
 ['v5', 'Still Standing', 'Last 5 waves in a Survival match.', () => S.st.wave >= 5, 2500, () => n2(S.st.wave, 5)],
 ['v10', 'Last One Standing', 'Last 10 waves in a Survival match.', () => S.st.wave >= 10, 10000, () => n2(S.st.wave, 10)],
 ['dist', 'Tourist', 'Find all 6 districts of Scrap City.', () => (S.disc || []).length >= 6, 5000, () => n2((S.disc || []).length, 6)],
 ['t1', 'Turf War', 'Take a gang turf in Scrap City.', () => (S.turf || []).length >= 1, 3000, () => n2((S.turf || []).length, 1)],
 ['t6', 'Kingpin', 'Take all six gang turfs.', () => (S.turf || []).length >= 6, 30000, () => n2((S.turf || []).length, 6)],
 ['j10', 'Odd Jobs', 'Finish 10 side jobs in Scrap City.', () => (S.jobs || 0) >= 10, 3000, () => n2(S.jobs, 10)],
 ['j50', 'Career Criminal', 'Finish 50 side jobs.', () => (S.jobs || 0) >= 50, 15000, () => n2(S.jobs, 50)],
 ['c3', 'Car Guy', 'Own 3 cars.', () => own() >= 3, 2000, () => n2(own(), 3)],
 ['c10', 'Collector', 'Own 10 cars.', () => own() >= 10, 10000, () => n2(own(), 10)],
 ['call', 'Full Garage', 'Own every car.', () => own() >= ownAll(), 60000, () => own() + '/' + ownAll()],
 ['v8', 'New Parts', 'Fill a salvage meter halfway to fit your first new part.', () => svHalf(), 4000, () => svHalf() ? '1/1' : '0/1'],
 ['ff', 'Final Form', 'Unlock Final Form on any car.', () => ffAny(), 15000, () => ffAny() ? '1/1' : '0/1'],
 ['e1', 'Payday', 'Earn $100,000 in total.', () => (S.earned || 0) >= 1e5, 5000, () => fmt(M.min(S.earned || 0, 1e5))],
 ['e2', 'Millionaire', 'Earn $1,000,000 in total.', () => (S.earned || 0) >= 1e6, 50000, () => fmt(M.min(S.earned || 0, 1e6))],
 ['hr', 'Time Well Wasted', 'Play for 10 hours.', () => (S.pt || 0) >= 36000, 10000, () => hm(M.min(S.pt || 0, 36000))]];
// where each trophy is earned, for its Go button (0.13.18)
const trGo = id => /^(w\d|d10k|d100k)/.test(id) ? 'brawl' : /^(r5|r20|b\d)$/.test(id) ? 'career' : /^v(5|10)$/.test(id) ? 'survival' : /^(c3|c10|call|v8|ff)$/.test(id) ? 'garage' : 'city';
const trReady = () => TROPH.filter(t => !(S.troph || []).includes(t[0]) && t[3]()).length;
let rtab = 'tro';
function recordsHTML() {
 const wr = S.st.matches ? M.round(S.st.wins / S.st.matches * 100) : 0;
 const R1 = [['Play Time', hm(S.pt)], ['Matches', S.st.matches], ['Wins', S.st.wins + ' (' + wr + '%)'], ['Cars Wrecked', wrk()], ['Damage Dealt', (S.st.dmg || 0).toLocaleString('en-CA')], ['Best Survival', (S.st.wave || 0) + ' Waves'], ['Total Earned', fmt(S.earned || 0)]];
 const R2 = [['Circuit', TIERS[S.tier].n], ['Rounds Won', rounds() + '/20'], ['Bosses Beaten', bosses() + '/4'], ['Districts Found', (S.disc || []).length + '/6'], ['Gang Turfs', (S.turf || []).length + '/6'], ['Side Jobs', S.jobs || 0], ['Cars Owned', own() + '/' + ownAll()], ['Trophies', (S.troph || []).length + '/' + TROPH.length]];
 const col = r => r.map(q => `<div class="rrow"><span>${q[0]}</span><b>${q[1]}</b></div>`).join('');
 return `<div class="recs"><div class="rcol">${col(R1)}</div><div class="rcol">${col(R2)}</div></div>` }
function trophyHTML() {
 const got = S.troph || [];
 const ord = [...TROPH].sort((a, b) => { const r = t => got.includes(t[0]) ? 2 : t[3]() ? 0 : 1; return r(a) - r(b) });
 const rows = ord.map(t => { const has = got.includes(t[0]), rdy = !has && t[3]();
  return `<div class="trow${has ? ' got' : rdy ? ' rdy' : ''}"><div class="tic">${has ? '★' : rdy ? '!' : '☆'}</div><div class="ttx"><b>${t[1]}</b><span>${t[2]}</span></div><div class="tpr">${has ? '<span class="mut">Claimed</span>' : rdy ? `<button class="btn" data-tr="${t[0]}">Claim ${fmt(t[4])}</button>` : `<span class="mut">${t[5]()} · <span class="tcash">${fmt(t[4])}</span></span>${goBtn(trGo(t[0]), 'tgo')}`}</div></div>` }).join('');
 const nr = trReady();
 return `<p class="tsum"><b>${got.length}/${TROPH.length}</b> Claimed${nr ? ` · <b class="trdy">${nr} Ready To Claim</b>` : ''}</p><div class="tlist">${rows}</div>` }
function trophies() {
 const n = trReady();
 modal(`<h2>Records And Trophies</h2><div class="stabs" role="tablist"><button data-rtab="tro" role="tab" aria-selected="${rtab === 'tro'}" class="${rtab === 'tro' ? 'on' : ''}">Trophies${n ? ' <em class="tdot">' + n + '</em>' : ''}</button><button data-rtab="rec" role="tab" aria-selected="${rtab === 'rec'}" class="${rtab === 'rec' ? 'on' : ''}">Records</button></div>${rtab === 'rec' ? recordsHTML() : trophyHTML()}`) }
function trophyChip() { const e = $('tTro'); if (e) { const n = trReady(); e.innerHTML = 'Trophies' + (n ? ' <em class="tdot">' + n + '</em>' : '') } }
$('mBody').addEventListener('click', e => {
 const t = e.target.closest('[data-rtab]'); if (t) { audio(); sfx.click(); rtab = t.dataset.rtab; trophies(); return }
 const b = e.target.closest('[data-tr]'); if (!b) return; const T = TROPH.find(x => x[0] === b.dataset.tr); S.troph = S.troph || [];
 if (!T || S.troph.includes(T[0]) || !T[3]()) return; S.troph.push(T[0]); S.money += T[4]; save(); sfx.cash(); trophies(); trophyChip(); try { cashChips() } catch (er) {} });
$('tTro').onclick = () => { audio(); sfx.click(); trophies() };
// play time: counted only while actually playing (not menus, pauses, the demo or a hidden tab)
setInterval(() => { try { if (G && !G.demo && G.state === 'run' && !paused && !document.hidden) S.pt = (S.pt || 0) + 5 } catch (e) {} }, 5000);
