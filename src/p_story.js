// ---------- story mode: Scrap City ----------
// One goal at a time, set in Scrap City, the last city under the Dome. The goals run through the city, the four
// career circuits and their bosses, salvage parts and Final Form. Each pays cash; finishing one shows the next.
// Goals only ask for things the game already has you doing, so the story never makes it harder (Jacob: more fun,
// never harder). Older saves skip straight past anything already done.
const svAny = n => CARS.some((c, i) => S.owned[i] && (S.sv[i] || []).some(v => v >= n));
const STORY = [
 ['Welcome To The Dome', 'Drive into Scrap City. Big Lou says the Dome keeps the weather out and the wreckers in.', () => !!S.cityIn, () => S.cityIn ? '1/1' : '0/1', 500],
 ['Make Some Noise', 'Wreck 10 cars, in the arenas or out on the streets. Big Lou needs highlights.', () => wrk() >= 10, () => n2(wrk(), 10), 1000],
 ['First Blood', 'Win the first round of Backyard Brawl in Career.', () => evWon(0, 0), () => evWon(0, 0) ? '1/1' : '0/1', 1000],
 ['Odd Job', 'Drive into a glowing job beacon in Scrap City and finish the job.', () => (S.jobs || 0) >= 1, () => n2(S.jobs, 1), 1500],
 ['Bertha Has To Go', 'Beat Big Bertha, the Junkyard Hauler, at the end of Backyard Brawl.', () => boss(0), () => boss(0) ? '1/1' : '0/1', 3000],
 ['Bolt-On', 'Grab salvage from wrecks until a meter is half full and a new part bolts onto your car.', () => svAny(50), () => svAny(50) ? '1/1' : '0/1', 2000],
 ['Sightseeing', 'Find 3 districts of Scrap City.', () => (S.disc || []).length >= 3, () => n2((S.disc || []).length, 3), 2000],
 ['Turf War', 'Wreck 8 gang cars in one district to run that gang out of town.', () => (S.turf || []).length >= 1, () => n2((S.turf || []).length, 1), 3000],
 ['Curb Appeal', 'Beat The Compactor, King Of The Curb, at the end of Street Wars.', () => boss(1), () => boss(1) ? '1/1' : '0/1', 6000],
 ['Two Car Garage', 'Own 3 cars. The Dome is big; you need options.', () => own() >= 3, () => n2(own(), 3), 3000],
 ['Fully Fitted', 'Fill one salvage meter all the way to fit the top part.', () => svAny(100), () => svAny(100) ? '1/1' : '0/1', 4000],
 ['Lay Down The Brick', 'Beat Iron Curtain, the Armoured Brick, at the end of Death Circuit.', () => boss(2), () => boss(2) ? '1/1' : '0/1', 10000],
 ['Half The City', 'Take 3 gang turfs.', () => (S.turf || []).length >= 3, () => n2((S.turf || []).length, 3), 8000],
 ['Final Form', 'Fill all four salvage meters on one car. It turns into its Final Form.', () => ffAny(), () => ffAny() ? '1/1' : '0/1', 15000],
 ['Lord Of The Pit', 'Beat The Warlord at the end of Legend Circuit.', () => boss(3), () => boss(3) ? '1/1' : '0/1', 30000],
 ['King Of Scrap City', 'Take all six gang turfs. The whole Dome answers to you now.', () => (S.turf || []).length >= 6, () => n2((S.turf || []).length, 6), 50000]];
// where each story goal is played, for the current goal's Go button (0.13.18)
const STORY_GO = ['city', 'city', 'career', 'city', 'career', 'city', 'city', 'city', 'career', 'garage', 'city', 'career', 'city', 'city', 'career', 'city'];
let storyNew = [];
function storyCheck() {
 if (!S || /showcase/.test(location.hash)) return 0; S.story = S.story || 0; let got = 0;
 while (S.story < STORY.length && STORY[S.story][2]()) { const g = STORY[S.story]; got += g[4]; storyNew.push(g); S.story++ }
 if (!got) return 0; S.money += got; save(); try { cashChips() } catch (e) {}
 if (G && G.mode === 'city' && !G.demo) { for (const g of storyNew) feed(`<b style="color:#ffd23f">★ Story: ${g[0]} · +${fmt(g[4])}</b>`); storyNew = [];
  say('STORY GOAL', 2, 'good'); const n = STORY[S.story]; setTimeout(() => { if (G && G.mode === 'city') sub(n ? 'Next goal: ' + n[0] : 'Story complete. Scrap City is yours') }, 2200); sfx.rank && sfx.rank() }
 return got }
function storyBar() {
 const g = STORY[S.story || 0], done = storyNew.length ? storyNew[storyNew.length - 1] : null;
 const top = done ? `<i class="sdone">✓ ${done[0]} · +${fmt(storyNew.reduce((a, x) => a + x[4], 0))}</i>` : '';
 return `<button class="sgoal" id="tStory">${top}<h5>Story ${M.min((S.story || 0) + 1, STORY.length)}/${STORY.length}</h5>${g ? `<b>${g[0]}</b><span>${g[3]()}</span>` : '<b>Story Complete</b><span>Scrap City is yours</span>'}</button>` }
function storyPage() {
 const n = S.story || 0;
 modal(`<h2>Scrap City Story</h2><p class="mut sintro" style="margin:0 0 8px;font-size:14px">The last city on Earth, safe under the Dome. The gangs run the streets, the circuits run the arenas, and Big Lou wants a champion. One goal at a time.</p><div class="tlist">${STORY.map((g, i) => { const has = i < n, cur = i === n;
  return `<div class="trow${has ? ' got' : cur ? ' rdy' : ''}"${cur ? ' id="stCur"' : ''}><div class="tic">${has ? '★' : cur ? '▶' : '☆'}</div><div class="ttx"><b>${i + 1}. ${g[0]}</b><span>${i <= n ? g[1] : 'Finish the goal before this one to see it.'}</span></div><div class="tpr">${has ? '<span class="mut">Done</span>' : cur ? `<span class="mut">${g[3]()} · <span class="tcash">${fmt(g[4])}</span></span>${goBtn(STORY_GO[i] || 'city', 'tgo')}` : `<span class="tcash">${fmt(g[4])}</span>`}</div></div>` }).join('')}</div>`); requestAnimationFrame(() => { const c = $('stCur'); if (c && n > 1) c.scrollIntoView({block: 'center'}) }) }
document.addEventListener('click', e => { if (!e.target.closest('#tStory')) return; audio(); sfx.click(); storyNew = []; storyPage() });
// check the story every couple of seconds while driving around Scrap City, so goals pay out on the spot
setInterval(() => { try { if (G && G.mode === 'city' && !G.demo && G.state === 'run') storyCheck() } catch (e) {} }, 2000);
