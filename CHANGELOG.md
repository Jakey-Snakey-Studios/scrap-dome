# Scrap Dome Changelog

## 0.19.3 — 2026-12-29 · Max Stops At 120 (test page only)
Jacob, Dec 29: "Cap at 120", after 144 reached 85 C. This replaces the 144 cap in 0.19.1.
- 60 and 120 Hz screens draw every refresh, and 240 Hz draws an even 120. A 165 Hz screen averages 120 by skipping about three refreshes in eight, so motion is less even there than at 144.
- One real run in Scrap City on the RTX 4060 laptop, in a hidden browser: 118 to 120 frames a second and the game's clock exact. It was stopped at 86 C after about 26 seconds, so 120 does not keep Max under 85 C either.

## 0.19.2 — 2026-12-29 · Max Keeps Time (test page only)
- Fixed: in Max, the game ran slow when pictures came slower than 60 a second (about 0.85 speed in one test at 57). It now keeps time from 21 to 144 pictures a second, checked in a simulation. Standard and iOS were never affected.
- Max at the 144 cap is still hot. Two real runs in Scrap City on the RTX 4060 laptop, both in a hidden browser: the first (0.19.1, 75 seconds) drew 57 a second, held back by the test setup, and peaked at 78 C. The second (0.19.2) reached 85 C about 10 seconds into play and was stopped, so it gave no frame rate. A full minute at the cap has not been measured.

## 0.19.1 — 2026-12-29 · Max Stops At 144 (test page only)
Jacob, Dec 29: "ok cap max at 144 fp". This replaces "no speed limit on Max" in 0.19.0.
- Max draws up to 144 pictures a second. The picture itself is unchanged, and the game still steps 60 times a second.
- 60, 120 and 144 Hz screens draw every refresh. A 240 Hz screen draws an even 120. A 165 Hz screen averages 144, so about one refresh in eight is skipped.
- Standard and iOS keep their 60.
- Checked in slow motion, with the game told the screen's rate: 143.9 a second at 144 Hz, 119.7 at 240 Hz, 144.1 at 165 Hz, and the game's clock kept time in all three. No real 144, 165 or 240 Hz screen was used for this.

## 0.19.0 — 2026-12-29 · Graphics Modes (test page only)
Jacob, Dec 29: "can we make iOS modes for our games so that they can play at the right setting on iOS but at max graphics on web browser using RTX when available?" and "remove the speed limit on max, I don't think we need it."
- The game picks its own graphics: iOS on phones and tablets, Max on a PC with an RTX card, Standard on other computers. It goes by device, then the card's name, then a short speed check.
- iOS: exactly the iPhone and iPad picture and memory as before. No new button there.
- Standard: the same picture as the live game, still 60 frames a second.
- Max: real sun shadows from cars, buildings and props; drawn at 1.5 times the screen's sharpness or more; ground and signs stay sharp into the distance; full car detail about twice as far away. Nothing lowers it while you play; if it stays under 45 frames a second it says so once.
- Max has no speed limit: it draws at the screen's own speed. The 60 fps lock (Jacob, Dec 12) stays in the other modes. The game itself still steps 60 times a second, so driving and damage are the same on every screen.
- Settings, Display: Graphics Mode steps through Auto, Standard and Max, and needs a restart. The old Graphics row is hidden in Max. Anyone who had picked Fast or Pretty stays on Standard.
- Links for testing: `?gfx=max`, `?gfx=standard` (the old look), `?gfx=ios` (iPad mini) and `?gfx=ios&dev=phone`.

| Mode (Scrap City, on the RTX 4060 laptop) | Drawn at | Time for one frame | Graphics memory, screen included |
|---|---|---|---|
| Live 0.18.0 | 1843x1036 | 6.1 ms | 1,262 MB |
| Standard | 1920x1080 | 6.5 ms | 1,297 MB |
| Max | 2880x1620 | 8.1 ms (10.5 in Junk Bowl; live 8.5) | 1,923 MB |
| iOS, iPad mini settings | 1586x1041 | 5.8 ms (live 5.7) | 204 MB (live 204, budget 250) |
| iOS, iPhone settings | 1704x786 | 7.0 ms (live 7.0) | 184 MB (live 191, budget 200) |

Speed over 20 seconds, with tests capped at 60: every mode averaged 54 to 55. The live page and Standard change their own sharpness with speed, which is why their sizes differ. Max was not timed uncapped: that run was stopped at 86 C. Its even drawing was checked in slow motion, with the game told the screen runs at 144 Hz. The iPhone and iPad rows are their settings on a PC: no real phone or tablet was used.

## 0.18.0 — 2026-12-24 · Trigger Shoots (live 25 Dec 2026)
Jacob, 24 Dec: "Remap the controls and optimise. Trigger shoot, bumpers do whatever."
- **Right trigger shoots.** New layout: RT hood guns, LT brake and reverse, RB rear weapon, LB drift, A gas, B boost, X shockwave, Y turret or special. The camera stays on the D-pad and right stick.
- Steering is finer near the centre and reaches full lock just before the stick's rim.
- The controller rumbles on hits.
- The on-screen control list matches the new layout. Keyboard and touch are unchanged.

## 0.17.5 — 2026-12-21 · Pointer Rule
Jacob: "When you hide the cursor, don't hide it on the menu, hide it once gameplay starts and the controls are identified."
- Pointer stays visible on menus; hides only in play once a controller or light gun is used (Jacob, 21 Dec).

## 0.17.4 — 2026-12-20 · Jakey Out Of The Car
Jacob, Dec 20: "take him out".
- Jakey is out of the driver's seat for now. Cars drive with their own empty cabins again, and their steering wheels and seats are back in place.
- The clear window glass stays.

## 0.17.3 — 2026-12-20 · Jakey On The Real Wheel
Jacob, Dec 20: Jakey had his own steering wheel instead of the car's, and needed to sit back in the seat.
- Jakey now drives with each car's own steering wheel, cut out of the dash; it turns as you steer and his extra wheel is gone.
- Jakey now sits back in the car's own seat, leaning back to match it. The driver's seat is cut out of the cabin and slides forward with him (as a real seat would) until his hands reach the wheel, so he no longer floats in front of the seat.
- His head stays level when he leans back.
- Cars where no wheel is found keep his own wheel.

## 0.17.2 — 2026-12-20 · Clear Glass
Jacob, Dec 20: windows should be see-through so you can see Jakey driving.
- Car windows are now clear, lightly tinted glass instead of near-black solid glass, so Jakey shows through the windscreen and side windows.
- Applies to every car.
## 0.17.1 — 2026-12-20 · Jakey Kid-Sized
Jacob, Dec 20: he looked adult-size and a foot stuck out below the car.
- Jakey is now kid-sized (he was drawn at adult size).
- He sits on the seat: rays find the seat under him, keep his feet and toes inside the car (a foot could poke out below the car) and his head under the roof; in cramped cars he is a touch smaller.

## 0.17.0 — 2026-12-20 · Jakey At The Wheel
Jacob, Dec 20: put Jakey in the driver's seat.
- Jakey (the 3D Jacob character) now drives your car, seated at the driver's side and fitted to each car between its floor and roof (a touch smaller in cramped cars). Best seen in open-top cars and through the windows.
- He holds his own steering wheel, which turns as you steer; his hands follow it up to about 40°, then the wheel slides under his grip.
- Hidden in the Cockpit view and once your car is wrecked. AI cars are unchanged.
- Open: check the frame rate on the iPad mini with him in the car (a 1.5 MB, detailed model).

## 0.16.4 — 2026-12-20 · Menus Answer Any Controller Setup
Jacob, Dec 20: still couldn't select anything in the menus with a controller in Chrome on the laptop (no gold frame at all). Gameplay worked.
- Menus now also work from the keyboard: arrows or WASD move the gold frame, Enter or Space picks, Esc or Backspace goes back, Q / E switch tabs. When Steam is running it often turns a controller into arrow keys and Enter on the desktop, which gameplay understood but the menus ignored.
- The game picks the controller whose button was just pressed, so a pad with a stuck button or trigger can't take over.
- Quick key taps are kept until the next frame reads them.
- Open: a black rectangle that flashes in the middle of the screen during gameplay. Not reproduced in testing yet; waiting on a screenshot.

## 0.16.3 — 2026-12-20 · Hidden Pointer
Mouse pointer hides once a controller or light gun is used; moving the mouse brings it back.

## 0.16.2 — 2026-12-20 · Controller Overhaul: Menus Select, Better Button Map, Camera Button
From Jacob's Dec 20 playtest with a real controller: "can't select anything from any menus", "no camera change?", "map the buttons better".
- Menus select again with a real controller. The game used to read only the first controller Windows listed. With Steam running, that's often an idle virtual pad, so nothing you pressed reached the menus. It now reads whichever controller you're pressing. Start also picks the highlighted button (and still resumes from Pause).
- New in-match button map. Weapons and boost moved to the face buttons, so you can hold gas on RT and fire with your thumb (before, gas and the guns were both under your right index finger):
  - A: hood guns · B: boost · X: drift · Y: turret or special
  - RB: rear weapon (tap twice for the alternate) · LB: shockwave
  - D-pad Up: change camera (View / Back still works) · D-pad Down or L3: look back
  - RT gas, LT brake, right stick swings and zooms the camera, R3 resets it, Start pauses
- The on-screen button strip and Settings > Controls show the new map.
- Checked headless with two pretend controllers, the first one idle like Steam's: A, B and Start work in menus, D-pad Up changes the camera in a match, no errors.

## 0.16.1 — 2026-12-20 · Smoother Menus And Controller Prompts
From Jacob's Dec 20 report: "scrap dome was choppy on the menu load", and controller support on every UI.
- The title screen no longer stutters on PC while the rest of the cars load. Each car now waits for a quiet moment, never right after you move through a menu, and its two thumbnails are drawn on separate beats. Before, a car loaded every 120 ms with both thumbnails at once, on the same beat as the match behind the menu.
- The attract match behind the menus has 4 cars on PC (was 5) and 3 on phones (was 4), and skips the glow pass. The glow is built behind the load screen instead, so the first real match doesn't hitch building it.
- With a controller, a small strip in the bottom-right corner of every menu shows what the buttons do there: A Select, B Back / Close / Resume / Continue, and LB RB Tabs where a page has tabs. It uses PlayStation symbols on a PlayStation pad and hides during play.
- Checked headless on the RTX: 20 seconds on the title screen with no frame over 33 ms (worst 30 ms), no errors. A pretend controller checked the title and pause prompts, and B resuming from pause.

## 0.16.0 — 2026-12-20 · Controller Menus And Camera
From Jacob's Dec 20 request: "Confirm that all games have controller support and are fully mapped."
- Menus with a controller now move the way you point: the D-pad or left stick jumps the gold frame to the nearest button in that direction (before, every direction just stepped through one long list).
- After you press A the frame stays on that button, also when the page redraws it (picking a car, a paint or a setting). Before, it jumped back to the first button every time.
- The Daily Challenges on the title screen and the Trophies, Move Progress and Credits links can be picked with the controller now. LB / RB switch tabs (Settings, Garage, Career), left / right nudge the volume sliders, the right stick scrolls long lists.
- In a match the right stick swings the camera round your car and zooms (up closer, down wider), like a mouse drag and the wheel; R3 resets the view. In the Cockpit view it looks round the cab. In the Garage and Arcade it turns the car.
- A button still held when a match starts or resumes (A on Resume) no longer boosts until you let go and press it again.
- Settings > Controls lists the full controller map, and the keyboard help now includes G (shockwave), Ctrl drift, Esc pause and the mouse camera.
- The gallery's attract demo (#showcase) ignores the controller completely.

## 0.15.4 — 2026-12-18 · iPad Screen Fit
- On the iPad played from the Home Screen, the game no longer runs past the bottom of the screen. The Home Screen fix from Dec 16 (stretch to the full screen height, made for the iPhone's black strip) now runs on phones only; on the iPad it pushed the bottom controls off the screen and made the HUD jump. Same fix as Crumple Zone 0.9.19, which Jacob confirmed on the iPad.

## 0.15.3 — 2026-12-16 · Road Handling
Jacob drove Crumple Zone's new Road handling and asked for the same driving physics in every driving game.
- New default handling, Road (Settings > Controls > Handling: Road, Arcade, Sim). It is the Sim tyre model with the turn rate held to what the tyres can grip, so the car understeers gently at the limit instead of snapping round. It keeps Arcade's pace (pull and top speed), and the handbrake still drifts, charges the tank and fires a Drift Boost when you let go.
- Saves on Arcade (the old default) move to Road once; Sim stays Sim. Arcade is still in Settings.
- AI drivers use the same physics.

## 0.15.2 — 2026-12-16 · Home Screen Fix
- Fills the whole iPhone screen when played from the Home Screen. Newer iOS left a black strip along the bottom that could hide bottom buttons; the game now stretches to the full screen height (the fix Storm Talon got on Dec 13, now in every studio game).
- After turning the phone, full-screen layers no longer keep the height from the other way round (which pushed menus and the turn card's message off the screen).
- The Turn Your Phone card clears promptly after you turn the phone, and looks again once the turn settles, so it can't hang around when iOS reports the old screen size for a moment.

## 0.15.1 — 2026-12-15 · Faster Download
- Faster download: the three cockpits and the Scrap City building kit now ship compressed (Draco), 19.2 MB down to 8.3 MB. They look the same: each was rendered before and after and compared, with no visible difference. Graphics memory is unchanged.

## 0.15.0 — 2026-12-15 · Real City Buildings
- Scrap City's buildings were drawn in code. They now wear real photo facades (ambientCG), with lit windows at night that line up with the real ones. Warehouses get real corrugated iron.
- 18 real buildings stand among them: London's Kinnaird House takes a whole block downtown, and a Soviet panel block and a brick tenement line the streets of the brick, housing and industrial districts. Each kind appears at most 7 times.
- The real buildings are cut from their lots in Blender and scaled to metres; phones and tablets get 256 px textures and no shadows from them.
- Measured headless at the same spot on the tablet profile: draw calls unchanged (140), 15% more triangles, 5 MB more texture memory. Needs Jacob's iPad check.

## 0.14.31 — 2026-12-13 · iPad Graphics Reset Fix
- Fixed Scrap City running the iPad out of graphics memory (the Graphics Reset screen). Measured on the iPad mini profile it sat at about 240 MB of its 250 MB budget, with the page at 495 MB of the ~500 MB where Safari reloads.
- 0.14.29's new smashables gave tablets the full computer amount; phones and tablets now share the lighter amount (fewer pavement props, fewer loose pieces at once).
- The shop-front pictures were the only city textures that skipped the iPad's size limit (two 2048 px sheets, 23 MB); tablets now get the half-size copy phones use.
- The cockpit's surface maps (bumps, shine, baked shadow) load at 512 px on tablets; its colour pictures stay at 1024 so the gauges stay readable.
- Computers are unchanged.

## 0.14.30 — 2026-12-13 · Gearbox Setting Removed
- The Gearbox choice is gone from Settings. Every car runs a 5-speed gearbox (the old default), so there's nothing to set.

## 0.14.29 — 2026-12-13 · Smash The City
- Every lamp post in Scrap City (672 of them) can be knocked down now, by any car, by gunfire or by explosions. They fall the way you hit them, their light goes out and the glass shatters. Before, only your own car could bend them and they had no collision.
- Every traffic-signal mast (314) can be knocked flat too, lights and all ("RED LIGHT" in the mayhem chain). They used to be solid scenery you drove straight through.
- New trees: a full broadleaf with a lumpy crown in several shades, and a tall pine. Parks have both, and the shopping streets now have a row of street trees along the kerb. Every tree can be felled.
- New smashable things on the pavements: café tables with umbrellas, fruit stands outside the shops, phone boxes and bus shelters (glass everywhere). Dumpsters in yards, car parks and gas stations. Pallet stacks and road-works barriers on the building sites. Each has its own mayhem-chain name ("MISSED THE BUS", "WRONG NUMBER", "FIVE A DAY" and more).
- Performance: every new piece costs nothing until it's hit (one shared mesh per kind, a fixed number per kind, about half as many on phones). Measured in Scrap City: frame times match 0.14.28.

## 0.14.28 — 2026-12-13 · Garage Customization Fixed, Epic Parts
- Rims now really change colour: Chrome, White, Red, Black, and Neon, which glows cyan. Before, the wheel picture never changed whatever you picked.
- Side stripes show: Sides and Neon now run down both doors. The old side stripe was hidden under the car.
- The Bull Bar shows on every car in dark steel, armour upgrades included. It used to vanish at Armour 3.
- New Ram Plate: a curved steel blade on two arms with a hazard edge and bolts, replacing the crude orange boxes. The Plow bumper weapon uses the same blade.
- Decals no longer clash with the side armour plates. With plates fitted, the side decal and stripe are painted onto the plates.
- Roof parts and the roof turret: the Wing fits alongside a turret. Lights, Rack, Scoop and Jet Wing are crossed out while a turret is fitted, with a note saying why, instead of silently not showing.
- ★ Epic parts: the top option of every row is now Epic and costs cash once, then it's yours on every car. Chrome finish $6,000, Neon stripe $4,000, Neon rims $5,000, Jet Wing $8,000, Ram Plate $6,000, glowing Lightning decal $4,000. Everything else stays free.
- Gears: the confusing 1–10 slider is gone from the garage. Settings now has a Gearbox choice of 3-Speed, 5-Speed or 7-Speed, with a line explaining what it changes (shift feel and engine sound; top speed stays the same).
- Cockpit view: the first switch to it no longer freezes for about half a second. Its shaders are now really built during the loading screen (the game was taking the cockpit off before they were built).

## 0.14.27 — 2026-12-13 · Boost Fixed
- Boost kicks the moment you press it: an instant shove forward (about +5.5 m/s) with a camera jolt, then it keeps pulling hard right up to its top speed. Before, it eased in and pulled weakest at speed, exactly when you use it to ram. Measured: 11.4 → 18.4 m/s in the first fifth of a second (was a slow climb).
- The Boost tank refills twice as fast: an empty tank is full again in about 11 s (was 21 s). Each fresh press costs a little extra fuel, so tapping it isn't free.
- AI drivers get the same boost.

## 0.14.26 — 2026-12-13 · Scrap City Readability
- The gold subtitle line under the big banners (tips, story goals, gang turf names, police warnings) was about 9 px tall on phones with nothing behind it. It's bigger now, sits on a dark band and wraps instead of running off the screen.
- On phones the message list on the right (new districts, wrecks, story goals) sat underneath the Rear and Blast buttons. It now sits just to their left.
- Drove the six districts at street level: no broken buildings or blocked roads found.

## 0.14.25 — 2026-12-13 · First Five Minutes
- Fixed: a new player could start Scrap City parked inside a Repair pickup, and the screen was washed bright green until they drove off. Pickups never spawn on top of you now.
- Power-up beams and glows fade out as the camera reaches them, so driving through one (or the camera swinging through one) no longer tints the whole screen.
- First visit to Scrap City shows four short tips, one at a time: how to drive (matched to your control setup, or the keys on a laptop), ramming for salvage, Boost and Blast, and job beacons. They show once and never again; existing saves don't see them.

## 0.14.24 — 2026-12-13 · Title Menu Tidy
- The title menu is two columns on every screen. On iPad and laptop it was one tall stack of six cards that covered half the arena match behind it; it now matches the phone layout and leaves more of the arena on show.
- Settings is a slim full-width bar under the main cards.

## 0.14.23 — 2026-12-13 · Crash Feel Pass
- Your big hits land harder: the freeze on impact is longer (up to 0.1 s, and it starts on medium hits now), and the camera lens punches out and settles back on hard crashes.
- Hard crashes flash warm light at the point of impact, kick up a dust burst off the floor and add a heavy recorded thud under the metal crunch.
- More sparks and more flying debris on big hits.
- The lens punch is off with Reduce Motion and in the cockpit view.

## 0.14.22 — 2026-12-13 · Junk Bowl Ramps All Steel
- Junk Bowl ramps no longer have a plain grey concrete wedge stuck to the back. The back and sides are now scrap steel like the front, so the ramp reads as one welded piece instead of a shiny plate on a grey block. Ramp shape and jumps are unchanged.

## 0.14.21 — 2026-12-12 · Graphics Pass: Floors, Mud And Glow
- Neon Dome floor is black glass again: it was lit mid-grey by the indoor-room reflections every arena uses. It now gets its own dim copy, so the cyan grid pops.
- Mud pits look like mud, not flat brown discs: ragged soft edges, a wet sheen and a look that suits each arena. Brown mud in Junk Bowl, an oily puddle in Night Lot, dark ash mud in Fire Pit, a faint magenta ooze on the Neon Dome grid. They slow you exactly as before.
- Power-up halos are smaller and softer (3.8 m at 36%, was 5.2 m at 55%). Driving through one no longer turns your car into a white blob, and they no longer drown out the arena in every shot.
- Scrap City checked at street level: no changes needed.

## 0.14.20 — 2026-12-12 · Big Lou, Re-Recorded
- Big Lou has a new, more expressive voice: re-recorded with Chatterbox, matched to his original voice and through a punchier arena PA with a little stadium echo.
- 105 lines, up from 76: more variety on every call (5 takedown lines, 5 eulogies when a car dies, 4 ways to start a round), all rewritten punchier.
- New calls: Second Wind, Flipped, Lost A Wheel, Final Form, Sudden Death, Lava, Bomb On You, Swarm, New Part, plus his first lines in Scrap City (welcome, Turf Taken, Job Done).
- Every take was checked word by word with Whisper; the best of 2–5 takes was kept for each line.

## 0.14.19 — 2026-12-12 · Night Arenas Clear Up, New Screenshots
- Neon Dome, Night Lot and Fire Pit no longer sit under a see-through cyan or orange film. Their sky glow was a 400 m glow placed at the arena centre: it always faced the camera, and the camera sat inside it, so it washed out the whole picture. The glow is now a soft tint on the sky's horizon. Skies are dark again, and the neon grid and the cars stand out.
- New arena and Scrap City screenshots on the arena picker and loading screens, taken from today's game (the old ones were from Dec 11, and the city shot was blown out).

## 0.14.18 — 2026-12-12 · Last Code-Made Sounds Gone
Studio rule: recorded or licensed sound only.
- Menu clicks, pickups, cash and rank-ups play recordings (a car headlight switch, a lever switch, coins and a cinematic hit, the same as Wreck Rally). They were short synthesised notes, with beeps made in code as a fallback.
- Healing plays a recorded steam release in place of the five-note chime made in code.
- The code that made beeps and hiss is removed (src/ui_rec.py builds assets/ui.mp3).

## 0.14.17 — 2026-12-12 · Big Lou Prep
- Big Lou's voice source is now in Credits: Kokoro by hexgrad (Apache 2.0), voice am_onyx, through an arena PA effect.
- Big Lou script v2 written (src/voice/biglou_lines.json): punchier lines with more variety for every call, plus new calls for Second Wind, Flipped, Lost A Wheel, Final Form, Sudden Death, Lava, Bomb On You, Swarm, New Part, and his first lines in Scrap City (welcome, Turf Taken, Job Done). The game is wired for them; they play once the new recording lands.

## 0.14.16 — 2026-12-12 · Faster, Smoother Scrap City Load
- Scrap City loads in about 5.5 s at iPad speed (was 8.5–9.5 s), and the loading bar no longer freezes for up to a second (Jacob picked the "load split" item):
  - While the loading screen is up and the streets and traffic are still being placed, the game no longer draws the half-built city behind it. Each half-built batch was building its shaders on the spot (0.3–0.55 s freezes).
  - The warm-up builds shaders a few materials at a time, a frame apart, instead of all at once (was one 0.8 s freeze at the end of the bar). Shadows are drawn once afterwards.
  - Nothing new gets built after the screen lifts, so the first seconds of play stay smooth. Arena matches load in about 3 s the same way.
- Still left: a 0.35–0.45 s pause while the traffic is being built.

## 0.14.15 — 2026-12-12 · Scrap City Oddities Fixed
- The long green, red and magenta bars in Scrap City are gone. They were full-height neon tubes on building corners; where two buildings stand flush, the shared corner showed as a bar down the middle of one wall. Rooflines, floor bands and shop strips keep their neon. Vertical neon signs are now 2.4–4.6 m (were up to 9 m) and fixed to the wall.
- The flat squares on the roads are gone: the road patch decal was a solid light square that read as a tile (dark red under red light). It is now a darker patch with a ragged edge that blends into the asphalt.

## 0.14.14 — 2026-12-12 · Sports And Truck Cockpits Fixed
- Sports and truck cockpits checked after today's cockpit work (they had only been checked in the sedan):
  - Steering wheel no longer in your face: the seat moves forward by cockpit (16 cm in the sedan, 2 cm in the sports car, none in the truck). The sports car's radar screen now fits on screen.
  - Hood guns show in every cockpit. They were drawn before the cockpit, so the taller sports and truck dashes painted over them; now they draw after it and sit on the cockpit's own hood.
  - The sports cockpit's partial roof, which hung over the top right like a broken panel, is gone (open top, like the driver's side).
  - The truck wheel's white button print no longer glows.

## 0.14.13 — 2026-12-12 · Bullet Hits Without The Ting
- Bullet hits are a hammer striking an oil barrel (Pole Position, Metal Hit Sweeteners), the hit Jacob picked for Wreck Rally (Jacob: "bullet hit needs to change in scrap dome"). The ringing metal "ting" is gone. Only the three hit sounds changed; the 0.14.7 guns he kept and every other sound are as they were (src/hits_barrel.py).

## 0.14.12 — 2026-12-12 · New Music
- Real rock and metal replace the five synthesised techno tracks (Jacob: "the music is so bad and fake find some free stufff"). Six Pixabay tracks he picked, the same set as Wreck Rally: High Energy Rock, Action Rock, Fast And Strong, Thrash Metal, Burning Up and Battle. Menus play Burning Up.

## 0.14.11 — 2026-12-12 · Cockpit Replaces The Hood View
- The Hood camera is gone (Jacob: "get rid of the hood views and replace them with the interior views"). The camera button cycles Close, Normal, Far, Very Far, Cockpit, and Settings lists the same five. A save left on Hood opens in Cockpit.

## 0.14.10 — 2026-12-12 · Cockpit View Feels Like Sitting In The Car
- The cockpit view no longer has a fisheye stretch on phones (Jacob: "the in car view still feels weird"). The view was set top-to-bottom, so a wide phone saw 124 degrees across, which made speed and distances feel wrong. It is now set side-to-side, the way racing games set a cockpit: 92 degrees across on every screen, opening to about 104 with speed and boost.
- Head levelling: your view takes out 40% of the car's roll and pitch over bumps, in corners and on landings, the way a driver's head stays nearer level than the car. A roll-over still rolls the view.

## 0.14.9 — 2026-12-12 · Wider Cockpit View
- The cockpit view sees more of the road (Jacob: "the interior view is too far back or the field of view isn't seeing enough and is blocked by the pillars"). Your eye sits 16 cm further forward in the seat, the view is wider (82 degrees at rest, was 74), and the eye is 5 cm lower within the cabin, so the roof lining no longer fills the top third of the screen. The windscreen pillars sit further out to the sides.

## 0.14.8 — 2026-12-12 · Guns Stay On The Hood In Cockpit View
- In cockpit view the hood guns no longer float up over the windscreen (Jacob: "took a jump and this happened"). The hover power-up lifts the car's body, with the guns on it, while the wheels fold under, but the cockpit stayed on the car frame below. The cockpit now rides on the body too, so everything rises together.

## 0.14.7 — 2026-12-12 · Real Gun Sounds
- Every gun has its own recorded shots (Jacob: "lets look at replacing these fake gun sounds"). Before, every bullet gun played the same short clip at different pitches, and the lasers played a generic zap. Now:
  - Twin Gatling, Turret Gun and Rear Gun: AK5 7.62 mm rifle shots (the turret pitched slightly higher so you can tell them apart)
  - Minigun: MP5 9 mm shots
  - Heavy Cannon: a .50 cal sniper rifle
  - Shredder: a Saiga-12 shotgun
  - Pulse Laser and Laser Turret: recorded energy-weapon pulses
- All from the licensed Sonniss GDC library (credits in CREDITS.md), cut, levelled and packed into one 93 KB file that loads alongside the other sounds.

## 0.14.6 — 2026-12-12 · No Cars Inside Your Cockpit
- Other cars no longer clip into the cockpit (Jacob: "the cars clip into the interior"). The cockpit is now drawn last, on top of the world, the way first-person games draw the player's own car. Nothing outside can show through its panels. A car whose body overlaps your cabin (a crash, a car shoved into your door) is hidden while it overlaps, so it never shows through the window openings either.
- The cockpit camera sits 8 cm higher (Jacob: "move the camera up on the interior view a little bit"). The whole cabin rises with it, so you see more road over the dash and the roof lining stays out of the way.

## 0.14.5 — 2026-12-12 · Clean Gauge Cluster
- The cockpit gauge cluster no longer looks broken (Jacob: "make it better it looks like there's something wrong with it"). The cabin model's own printed screen part, a grey frame with a blurry picture of gauges, leaned out in front of the live gauges and covered their lower half. It is now hidden wherever the live displays replace it.
- Both cockpit screens sit in a matte black housing, so no grey model pieces poke out around them. They have a proper screen face: dark glass, a soft top sheen, a thin frame and darker edges.
- The dials sit just below the cluster hood's lip, so they show in full behind the steering wheel.

## 0.14.4 — 2026-12-12 · Solid Cockpits And Bigger Blasts
- Cockpit view has a floor and sides (Jacob: "the interiors have no floors I can see the road", "the sides of the car are missing in interiors too"). The cabin models only covered the driver's side, the dash and the seats, so a dark inner tub now sits behind them: floor, both door panels up to the window line, the back wall and the footwell under the dash.
- Switching to cockpit view no longer freezes the game (Jacob: "a loading screen showed up when I changed view to cockpit"). The cockpit is now downloaded, fitted and readied behind the opening loading screen. The first switch went from a 0.44 s freeze to a normal frame (simulated iPad).
- The opening warm-up now builds shaders for the buffer the game really draws into. Before, they were built for the screen and did not match, so every material built a second shader in play: a source of hitches early in a match. About 40 fewer shaders built at load.
- The springs are gone (Jacob: "we should get rid of the springs and go with epic aoe attacks"). The default blast is now a plain Shockwave with a bigger burst: white flash, starburst and a second rolling ring (no smoke ball hiding your car). EMP, Gravity Well, Flame Nova and Frost Nova got the same bigger burst. Rivals now use all five blast types instead of only springs. A saved Springs choice becomes Shockwave.

## 0.14.3 — 2026-12-12 · Loading Screens Only When Loading
- No more loading screens during gameplay (Jacob: "a loading screen showed up when I changed view to cockpit", "more loading screens during gameplay"). The mid-game stutter guard from 0.13.19 is removed. Loading screens only cover starting a match or entering Scrap City, as before. Slow stretches during play are handled quietly by the automatic resolution step-down, and the 60 fps lock stays.

## 0.14.2 — 2026-12-12 · No Random Loading Screens
- Random short loading screens during play are gone (Jacob: "something wrong, now there are random short load screens"). The stutter guard from 0.13.19 fired on a few slow frames close together, which also caught single hitches and the browser slowing the game while its window was in the background, then lifted straight away.
- It now fires only when the game has really bogged down: the last 2 seconds of play averaged under 30 fps, the window is in front, and the match has run at least 5 seconds. A brief hitch or a background pause never shows it. If it does show, it stays at least 1.2 seconds instead of flashing, and it appears at most once a minute and twice a session.

## 0.14.1 — 2026-12-12 · No More Gaps In Far Cars
- Far-away cars no longer show see-through gaps along the bottom that vanish when they swap back to the full model (Jacob: "the cars drawn in the distance have gaps and then get fixed when they get redrawn"). The far-away stand-in left out every part made of the car models' "BOTTOM" material, thinking it was the underside, but that material is the visible lower body: sills, lower bumpers and wheel-arch trim. It is now included, and the stand-in is drawn from both sides like the parts it copies. Still one draw per far car.

## 0.14.0 — 2026-12-12 · Smash Zones
- Destructible scenery in Scrap City (Jacob: "We added destructible environment to this at some point but I guess it didn't get pushed through"). The destruction he remembered was Smash Zones from Wreck Rally (0.9.3 and 0.9.4), a 2D game, so its code couldn't move across. The same design is rebuilt here in 3D:
  - Vacant lots, building sites and junkyards are fenced with wooden panels and hold unfinished brick walls, crate stacks and tyre stacks. Plazas have a row of market stalls.
  - Ram them and they break into real pieces: planks, posts, bricks, tyres and awning cloth. The pieces fly, bounce and settle as rubble you can plough through again. Light pieces break at any real speed and cost a little speed; brick walls only give way to a hard hit and hold like a wall otherwise.
  - Gunfire chews pieces down (about a second for light ones, three for brick), and explosions smash everything nearby.
  - Park trees come down: ram one hard, shoot it enough or blow it up, and it falls away from the hit in a burst of leaves.
  - Every smash feeds the mayhem chain and counts toward the Smash daily and side jobs. Every 40 smashes pays $400.
- iPad budget: every kind of intact piece is one shape for the whole city, and pieces cost nothing until something touches them. At most 160 broken pieces fly at once (90 on phones), and the oldest rubble is reused. Normal driving costs the same as before.
- `?smash=0` in the address turns Smash Zones off on a device, and `?smash=1` turns them back on.
- The car builder's cache stamp is automatic again (0.13.17 had pinned it by hand).

## 0.13.19 — 2026-12-12 · Locked To 60
- The game now runs at exactly 60 fps on every screen (Jacob: "ensure that this game is locked to 60 fps at all times, and that any time it can't be there there's a loading screen"). 90, 120 and 144 Hz displays no longer run it faster, which also saves battery and heat.
- Stall guard: if live play stutters (several slow frames close together, or one long freeze), the match freezes behind the Loading screen, the resolution steps down one notch, and play resumes once frames are smooth again. It triggers at most once every 20 seconds and three times a session.
- Lighter physics: street props skip far-away cars with one distance check, and ramp heights skip far ramps. At simulated iPad speed, Scrap City went from about 55 fps with frequent stutters to about 59 fps.

## 0.13.18 — 2026-12-12 · Goals Take You There
- Every open goal now has a button that goes straight to the mode for it (Jacob: "when I click on a goal on the menu i should have a button that takes me right to the game mode to get it").
  - Daily Challenges on the title menu: tap a challenge to go to Scrap City, or to Quick Match for "Win An Arena Match".
  - Story: the current goal on the Story page has a Go button (Scrap City, Career or Garage).
  - Trophies: each unclaimed trophy has a Go button (Scrap City, Quick Match, Career, Survival or Garage).

## 0.13.17 — 2026-12-12 · Seated Stacks, Boss Colours
- The chrome caps on the diesel exhaust stacks floated about 8 cm off the pipes (Jacob: "i see a floating accessory on this car"). They now sit on the pipe ends and bend back.
- Bosses no longer turn red all over (Jacob: "the boss was red for some reason"). Only their real glow strips and lights turn boss red.
- The car builder file now carries a version tag, so phones load the new one instead of a cached copy.

## 0.13.16 — 2026-12-12 · Cockpit Look Works
- The cockpit view looked out the side window and ignored drags (Jacob: "You didn't fix the interior camera"). A line of the 0.13.15 look-around code was cut off by a comment, so the view never turned to face forward. It now faces the road and looks left, right, up and down with a drag, then glides back.

## 0.13.15 — 2026-12-12 · Steady Stick, No Kerb Hops
- Cars no longer jump over every kerb in Scrap City (Jacob: "why do i keep jumping"). The 0.13.12 sidewalk height went up in one 6 cm step, which the physics read as a ramp at speed. It now rises over the first 1.2 m.
- The touch stick is locked in place (Jacob: "lock the stick to position don't let it move"). It no longer jumps to where your thumb lands or follows it; a touch steers from the stick's own centre.
- Cockpit look-around: drag (mouse, one finger on the open screen, or two fingers) to look left and right as before and now also up and down, within limits. It glides back to the road 1.6 s after you stop (Jacob: "off the horizontal rail so you could look around the interior more").
- Fixed the cockpit view getting stuck looking out the side window: a mouse release that never arrived used to turn every later mouse movement into a head turn.

## 0.13.14 — 2026-12-12 · No More White Cars
- Fixed Scrap City cars turning plain white up close (Jacob, Dec 12: "cars lose textures", "i see a missing texture"). Traffic cars are reused when they respawn, and the simple far-distance copy from a car's last life stayed on it. The next copy then included it, and up close it showed as a white shell over the car. A reused car now comes back clean, and any leftover copy is removed before a new one is made.

## 0.13.13 — 2026-12-12 · Guns In The Cockpit
- Cockpit view now shows your hood guns and roof turret through the windscreen (Jacob, Dec 12: "can we add the guns to the hoods while in interior view"). Only the car's own shell and wheels are hidden inside; a wheel knocked off while you are in the cockpit stays gone when you switch back.

## 0.13.12 — 2026-12-12 · Tyres On Top
- Scrap City treated every sidewalk, lot and park as road height, so a car that drove up the kerb sank its tyres about 6 cm into the slab (Jacob, Dec 12: "the tires are clipping into the road"). Cars and props now stand on top of the raised blocks.

## 0.13.11 — 2026-12-12 · Today's Haul, Bigger Drifts
- Quitting Scrap City with money made shows Today's Haul: what you earned and the cars you wrecked count up into your bank with the cash sound, then Go To Garage or Main Menu (Jacob, Dec 12).
- The Turret/Special button is gone from the touch controls (Jacob, Dec 12). The turret already fires itself with Auto Fire; cars without a turret now fire their special on their own when it is ready and a rival is lined up in front. Space, E and the controller still fire it by hand.
- Drift has more to it (Jacob, Dec 12: "underwhelming"): the tail kicks out when you pull it, the car slides further and turns tighter without scrubbing off speed, white tyre smoke pours off both rear wheels, boost charges faster, and letting go after a slide of about a second fires a Drift Boost (Super Drift Boost after two seconds). The Drift button is full size now.

## 0.13.10 — 2026-12-12 · Smoke Fixed
- Explosion smoke, fireballs, puffs and flashes drew as flat see-through squares. The loading warm-up built their shaders before they had a picture, so the picture was never used. Every effect sprite now starts with its picture, and explosions show rolling fire and smoke clouds again (Jacob, Dec 12: "the smoke is broken, it's squares").
- The striped hazard barrels get the same fix for their painted label.

## 0.13.9 — 2026-12-12 · Smoother Scrap City Load
- The last stretch of the loading screen no longer freezes: textures go up to the graphics chip in small slices with a frame between each, so the bar keeps moving.
- Each car's body measurements (where its hood guns, roof gear and exhausts sit) are kept on the device after the first visit, so later trips into Scrap City skip about 1.5 s of measuring. A changed car model measures itself again.

## 0.13.8 — 2026-12-12 · Tidy Phone Buttons
- On phones held sideways with Pedals or Auto Gas, the action buttons were pushed left of the pedals into the middle of the road. They now sit in two neat rows right above the pedals along the right edge: Boost and Drift on the lower row, Turret, Rear and Blast above.
- Gas and Brake are a little slimmer on short phone screens so both rows fit under the map.
- The kill feed moves left of the buttons on those screens so lines never run behind them.
- iPad and Stick layouts are unchanged.

## 0.13.7 — 2026-12-12 · Working Gauges And Dash Screen
- The cockpit's gauge cluster is live: a speedometer and rev counter with moving needles, digital speed, the gear (R, N, 1 and up), and armour and boost bars. It sits exactly over each cabin's own cluster (found from the driver's eye when the cabin loads) and covers the printed gauges.
- The dash screen shows the live radar: the arena or city map with every car on it, plus your armour.
- Both are small textures redrawn about 15 times a second, only while you are in Cockpit view.
- Cabins now take the sun and sky but only a tenth of the arena's coloured point lights, so driving past a green pickup or neon no longer turns the dash green.

## 0.13.6 — 2026-12-12 · Full-Detail Cockpits
- Jacob: "these interiors are so low resolution". The cockpits are rebuilt in Blender at full detail: the sedan and sports cabins come straight from the original models (no reduction, about 27k and 40k triangles), with real leather seats, a soft-touch dash and a fabric headliner (Poly Haven textures that stay sharp close up), and the truck is now a detailed pickup cab with modelled vents, buttons, stitching and a proper centre stack.
- Contact shadows are baked in Blender on their own layer, so they add depth without blurring the materials.
- The cabins light half from the arena and half from their own colour, so coloured glows (pickups, neon) no longer tint them green or orange.
- Textures are capped at 2048 px on the PC and 1024 px on the iPad.

## 0.13.5 — 2026-12-12 · Baked Cockpits
- The three cockpits (Sedan, Sports, Truck) now have real lighting baked in Blender: sky through the windshield, soft shade under the roof and dash, a shaded steering wheel. They are drawn exactly as baked, so arena glows no longer tint the dash, and they cost less to draw than before (one piece per cabin).
- Sharper cabin pictures (1024 px on the iPad, 2048 on the PC) so the sports gauges are readable.

## 0.13.4 — 2026-12-12 · Calmer Crowd
- Menu demo flicker (Jacob): the crowd in the stands is thousands of tiny bright fans, and as the menu camera orbits they sparkled. The crowd picture is softened slightly; it looks the same from the seats but no longer shimmers. With the camera held still nothing else in the scene flickers (checked frame by frame), apart from smoke and fire, which are meant to move.

## 0.13.3 — 2026-12-12 · Nothing Floats
- Dust Devil (Jacob's screenshot): the hood guns floated above its sloped nose and the exhaust tips hung in the air under its open chassis. On every car now, hood guns sit on the body right under them, and exhaust tips come out of the real tail instead of a fixed height.
- Checked all 54 cars fully kitted (engine, armour and exhaust at level 3, hood, roof and rear weapons) from three sides: nothing hangs off any of them.

## 0.13.2 — 2026-12-12 · Levitator Clean-Up
- The Levitator's paint was shiny and streaky (Jacob: "that shiny texture is terrible"). It now has a flat satin finish like the Specter: no clear coat, no mirror, and the glow texture that streaked white across the body is turned right down. The panel detail from the original model shows under the paint.
- Parts no longer float off the hover cars (Levitator and Specter): the hood guns sit on the hood (the pointed nose left them hanging in the air), the exhaust tips are tucked under the real tail, rear weapons mount on the actual back of the body, and the armour sill blades (which run between wheels) are left off cars with no wheels.

## 0.13.1 — 2026-12-12 · Solid Levitator
- The Levitator looked see-through in the garage (Jacob's screenshot). Its body texture is dark red, which multiplied by the paint came out almost black, under a mirror clear coat and a mirror-metal finish, so all you saw was the room reflected. The body now shows its paint colour, and the metal parts have a satin finish instead of a mirror.

## 0.13.0 — 2026-12-12 · Cockpit View
- New Cockpit camera (Jakey's request): sit inside your car. It is the sixth Camera choice in Settings and on the camera button, after Hood.
- Three real cabins shared across the cars: Sedan, Sports and Truck. Each car picks the one that suits it (vans and trucks sit high in the truck cab, the fast cars get the sports cockpit) and it is stretched to fit the car's width and roof.
- The steering wheel turns as you steer, the bodywork you can see from inside is your car's paint, and a swipe turns your head. Screen shake and hit kicks are softer inside so the camera never goes through the dash.
- Each cabin is about 7k–13k triangles and 0.4–0.6 MB, loaded only the first time you pick Cockpit; phones and tablets get 512 px pictures.

## 0.12.16 — 2026-12-12 · Calmer Top Speed, No More Dials
- Top speed (Jacob's note from Scrap City: "this car is way too fast"): the Gears setting was lifting every car to the same top speed once it was above 5 gears, about 320 km/h in Scrap City and the arenas alike (about 450 on boost), so even the Rustbucket went faster than the best car. Gears now only change the gear shifts and the engine sound. Every car keeps its own top speed: in Scrap City about 70 km/h for the Rustbucket up to about 160 for the fastest cars stock.
- Scrap City still makes your car a little quicker than in the arenas (18% more top speed, 22% more pull), but no faster than 144 km/h (158 with Arcade handling) unless the car is already that fast in the arenas. Fully upgraded top cars there drop from about 185–205 to about 160–175 km/h. Slower cars are unchanged.
- The speedometer and rev counter dials are gone from the driving HUD, with the Rev Counter, Rev Needle and Rev Dial Max settings and the garage Rev Dial card. Gears is still in Settings and the garage Paint tab. The kill feed sits under the map.

## 0.12.15 — 2026-12-12 · Second Wind And A Smoother Scrap City
- Second Wind (fun pass): the first time your car would be wrecked in an arena match (Brawl or Derby, Career, Quick Match and Arcade), it blows up outward instead. Every car within 14 m is thrown back and hurt (wrecks it causes count as yours), your dents pop back out and you carry on at 60% armour with a 4 s shield. Once per match. Survival and Scrap City are unchanged (Scrap City already has its tow truck).
- Scrap City stutter, profiled on the iPad mini profile (4x slower CPU): the biggest cost while driving was every car checking every lamp post, hydrant and tree in the city on every physics step. A quick distance test now skips the far ones. Long frames (over 80 ms) while driving went from 21 (4.6 s in total, worst 642 ms) to 15 (2.0 s, worst 184 ms) in the same 9 s of driving.
- Far stand-ins: a far car no longer rebuilds its stand-in every time it takes a dent (the dents show again once it is close), rebuilds reuse every unchanged part, and at most one is rebuilt every 0.15 s. In the menu backdrop the stand-in work went from about 800 ms to almost nothing over 14 s.
- Title screen on phones and tablets: the backdrop match now really keeps its far cars as stand-ins (dents kept knocking them back to full detail) and uses them from 14 m. Measured across all four arenas: about 95–175 draw calls, mostly 115–160 (was 100–270).
- Cars build faster the second time: the roof and hood measurements for each car model are remembered, so traffic built while you drive skips them.

## 0.12.14 — 2026-12-12 · Real Drums, Tyres And A Scrap Ramp
- The explosive barrels are now a modelled red oil drum (dents, rust, hazard stripes) and the tyre stacks are four real worn tyres, made with Meshy. They are used in every arena and in Scrap City. Each is still one draw for all of them, as before.
- Junk Bowl: both ramps have a scrap steel face on a steel frame, with the concrete back kept behind it. The ride follows the steel face, which curves up and is steepest at the lip, so jumps launch a little higher.
- Phones and tablets load 256 px pictures for these (about 35–80 KB a file); the PC gets 512 px.
- Measured on the iPad mini profile: draw calls unchanged (Junk Bowl about 100, Fire Pit about 130–145), about 20k more triangles in the Junk Bowl, about 1 MB more graphics memory, no slower frames.

## 0.12.13 — 2026-12-12 · Fewer Draw Calls On The iPad
Measured on the iPad mini profile (draw calls per frame, budget 150): a match went from about 300–330 to about 110–155, Scrap City from 250 to about 130, the title from about 380 to about 200.
- Rival cars more than about 25 m from the camera draw as one merged stand-in of themselves (1 draw instead of 45–60), coloured from their own paint. The parts you can't see from there (underbody, interior, badges, plates) are left out. A car you're hitting or that is being repaired always shows the full model, and the stand-in is rebuilt only when the car changes: a dent, a lost wheel or panel, a repair or a wreck.
- Arenas are baked after they load: every fixed piece (walls, fences, floodlight towers, ramps, tyre stacks, rocks) is merged into one shape per material.
- Crowd camera flashes were drawn every frame even when off (48 of them). They now draw only while flashing.
- Pickups far away show just their light beam and glow; the pad and hologram appear as you get closer.
- Breakable barricades are one shape for all the blocks. Ramming one swaps the block for pre-broken rubble on the ground, with dust and debris, instead of the block just vanishing.
- Grate hazards' four bars are one shape.

## 0.12.12 — 2026-12-11 · Steadier Starts On Phones And Tablets
- Phones and tablets: the Garage's 3D car view now goes to sleep behind the loading screen when a match or Scrap City starts. Before, it went to sleep on a 6 second idle timer, which could fire a few seconds into play and stall the game while the graphics chip let it go.

## 0.12.11 — 2026-12-11 · HUD Fixes From The iPad Check
- Kill feed: it no longer runs down behind the touch buttons. When a new line would reach the top of the button wheel, the oldest line goes first.
- The "Auto Fire" label now sits to the left of the button wheel instead of above it, so it no longer prints over the kill feed or the Daily Challenge lines.
- Frame Counter: the graphics memory on the Garage, Quick Match and Arcade pages now counts the garage's 3D car view too (it showed about 40 MB when the real total was about 88 MB).
- Garage on phones and tablets: a line under the salvage bars says how to fill them (the hint only showed when a mouse hovered over them).

## 0.12.10 — 2026-12-11 · Bigger iPad Screens And Real Shop Windows
- iPad and other tablets: the menus, HUD and touch controls were drawn at phone size on the bigger screen. The whole game is now laid out for the tablet and scaled up to fit (about a quarter bigger on the iPad mini, up to 40% on a 13 inch iPad). The 3D view draws the same number of pixels as before, so it costs nothing extra.
- Scrap City shop windows: each window now shows a lit room behind the glass with depth, the shop's goods, then the glass itself (sky reflection, streaks, grime), a bevelled frame, a sill and a small door sign. The shop doors get a glass panel, push bar and kick plate. Before, they were flat blue-grey boxes that looked like placeholders.

## 0.12.9 — 2026-12-11 · Scrap City On The iPad Mini
- Scrap City: the first traffic is built behind the load screen, so it is ready on the graphics card when you start driving (building it in the first seconds of play froze the game for over a second).
- Scrap City: traffic that drives off undamaged is reused for the next car on the road instead of being thrown away and rebuilt, so driving around makes fewer hitches and holds less graphics memory. Each visit no longer adds more parked spare cars.
- Scrap City on the iPad mini and other family devices: if it still runs slow with the glow already off, the picture drops one step in sharpness, once.

## 0.12.8 — 2026-12-11 · iPad Mini Laptop Check Fixes
- Garage and Arcade cards on phones and tablets: each card is now a picture of the real car in your paint colour (they all showed the same drawn sedan, sometimes in the wrong colour). No 3D, so nothing extra on the graphics card.
- Garage on phones and tablets: going to the Garage after a match clears the arena and cars from the graphics card (about 68 MB was held); the car view only redraws when you pick, paint or turn the car, and a new car gets ready in the background instead of freezing the screen.
- Menu match on phones and tablets: rounds last about four times longer, so its restart hitch comes far less often.
- Frame Counter: keeps counting on the Garage, Quick Match and Arcade pages and shows the garage view's own numbers.
- Salvage bars (Speed, Armour, Accel, Dodge) show their value out of 100 and say how to fill them.
- Auto Gas keeps driving when you steer with the keyboard or a controller (steering with the arrow keys stopped the car).
- Name tags stay fully on screen at the edges, are cut short if a name is long, and no longer show over the results page.
- The kill feed sits under the speed dials instead of behind them.
- Fewer console warnings when the garage view goes to sleep.

## 0.12.7 — 2026-12-11 · iPad Mini Full Pass, Part 2
- Garage and Arcade on phones and tablets: the drawn car cards appear as soon as the page opens (they waited for the next 3D frame, so they could show up blank).
- Settings, Trophies and Story open at the top of their list every time (they kept the last page's scroll position, so Trophies could open halfway down).
- Tablets: Settings, Trophies and Story use bigger text and buttons, the Settings box is wider, and the keyboard help is hidden.
- The Settings tabs stay at the top while the list scrolls, with the title scrolling away instead of sitting behind them.

## 0.12.6 — 2026-12-11 · iPad Mini Full Pass, Part 1
- Graphics memory on phones and tablets: the game's main 3D view and the garage view no longer keep edge-smoothing buffers (about 45 MB on the iPad mini). The garage view's shadow is a quarter of the size.
- Graphics memory on phones and tablets: the shrunk car pictures are kept as plain bitmaps instead of drawing canvases, which Safari counts against its own canvas memory limit.
- The Frame Counter now splits the memory figure into pictures, shapes and screen, so a screenshot shows where it goes.
- Less stutter in the first minute of a match: every part of the arena is sent to the graphics chip behind the loading screen, not the first time the camera turns toward it.
- Settings: the tabs stay at the top while the list scrolls, nothing sits under the scrollbar, Touch Controls shows Stick picked until you choose, Frame Counter reads On | Off like the rest, and the camera help talks about fingers on touch screens.
- Trophies: the count reads "2 Ready To Claim" next to how many you've claimed, and trophies ready to claim are listed first.
- Story: the intro is smaller on short screens and the page opens at your current goal.
- In a match: the touch buttons sit a little further apart so their labels never touch, and long kill feed lines are cut short instead of running off the screen.

## 0.12.5 — 2026-12-11 · iPad Mini Garage, Surest Route
- Phones and tablets: the garage and Arcade car lists show flat drawn cards (the car's shape in its paint colour) instead of live 3D thumbnails. Only the one car on show is drawn in 3D, so the garage never holds more than one car on the graphics card.
- Phones and tablets: the match behind the menu stops while you're in the garage or Arcade, so the two 3D views never run at once. It starts again when you go back to the title.
- Phones and tablets: the garage loads only the car on show, not the whole page of cars.

## 0.12.4 — 2026-12-11 · iPad Mini Garage Fix
- Fixed the garage crash on the iPad mini. The garage's 3D view now holds one car at a time on phones and tablets: each thumbnail's car is let go as soon as it is drawn, and the big view lets the last car go when you pick another. Before, every car it drew stayed on the graphics card.
- Thumbnails draw one a frame on phones and tablets, into a corner of the garage view instead of resizing it (two resizes a frame made the iPad set up its drawing memory again each time).
- The garage view no longer drops and rebuilds itself every few thumbnails.

## 0.12.3 — 2026-12-11 · iPad Mini Start-Up Fix
- Fixed the "ran short of graphics memory" screen on the iPad mini as the title screen comes up. At start-up the game drew a garage thumbnail of about 15 cars, in two looks each, on its second 3D view (the one that draws the garage cars) without ever letting any of them go, about 30 cars on the graphics card at once.
- Phones and tablets now load only your own cars at start-up. Garage and Arcade thumbnails are drawn when you open those pages, at most 6 cars at a time before the garage view lets them go.

## 0.12.2 — 2026-12-11 · iPad Mini Graphics Memory
- Phones and tablets: when you change arenas, the last arena's ground and wall pictures leave the graphics card (every arena you visited used to stay there).
- Phones and tablets: when a match ends, its cars' pictures leave the graphics card too, not just their shapes.
- The Frame Counter (Settings, Display) now also shows roughly how much graphics memory the game is using. The iPad mini 6 budget is 250 MB.

## 0.12.1 — 2026-12-11 · iPad Mini Crash Fix
- Fixed the crash at the title screen on the iPad mini. Every car that left the screen (each round of the match behind the menu, each survival wave, each car that drove out of Scrap City) stayed in memory for good, so memory kept climbing until iPad Safari closed the game. Cars are now let go of as soon as they leave.
- Phones and tablets no longer load the whole fleet in the background while the title screen is up. A garage page loads its own cars when you open it.
- On phones and tablets the match behind the menu keeps one arena and draws at a lower resolution, so the menus run smoother.

## 0.12.0 — 2026-12-11 · App Store Kit
- Scrap Dome now has its own iPhone and iPad app project (in the app folder), set up the same way as Wreck Rally's: bundle ID com.jakeysnakeystudios.scrapdome, Scrap Dome icon and launch screen, landscape only, works fully offline.
- A cloud build file (codemagic.yaml) builds the app and sends it to TestFlight, so no Mac is needed.
- The App Store listing text is written (store/listing.md), and the game has a privacy page: it collects nothing.
- In the app, hits and wrecks give a little phone vibration.

## 0.11.0 — 2026-12-11 · Story Mode
- New story set in Scrap City, the last city under the Dome: 16 goals, one at a time, each paying cash ($500 up to $50,000).
- The goals run through everything: driving into the city, side jobs, districts and gang turfs, all four career circuits and their bosses, salvage parts, buying cars and Final Form, ending with King Of Scrap City.
- The current goal shows on the title screen above the daily challenges. Tap it to see the whole story.
- In Scrap City the goal pops up when you arrive, and a finished goal pays out on the spot with the next one shown.
- Goals only ask for things you already do, so the story never makes the game harder. Saves that are further along skip ahead and collect the cash for goals already done.
- The salvage trophy is now New Parts: fill a salvage meter halfway (the old one was the same as Final Form).
- Daily challenge text is a little bigger.

## 0.10.0 — 2026-12-11 · Records And Trophies
- New Trophies link on the title screen (next to Credits). A red number shows how many are ready to claim.
- Trophies: 30 of them, each paying cash when you claim it. They're for things you'd do anyway: wins, wrecks, beating each circuit's boss, Scrap City districts, gang turfs and side jobs, cars owned, V8 upgrades, Final Form, money earned and play time.
- Records: your career in one page, including play time, wins, cars wrecked, damage dealt, best survival wave, total earned, bosses beaten and more.
- Cars you wreck in Scrap City now count toward your wreck total, and finished side jobs are counted too.
- Play time and total earned start counting from this version.

## 0.9.0 — 2026-12-11 · Settings Tidy-Up
- Settings now has four tabs: Controls, Camera, Sound and Display, instead of one long page of 20 options.
- Sound: a Volume slider and a separate Music Volume slider. Slide either to 0% to turn it off.
- New Reduce Motion (Camera tab): Auto follows the iPad or iPhone's own setting; On stops screen shake and the slow-motion takedown camera.
- Every settings button is now at least 44 px tall, so it's easier to hit with a thumb.
- Developer Mode is left out of the App Store version of the game.

## 0.8.1 — 2026-12-11 · Credits And Version
- The title screen shows the version (next to Credits), and so does the Credits page.
- Credits now name everyone whose work needs credit: the two Sketchfab premium cars, the Corvette engine recording, the button icons, plus the weapon models, effects and recorded sounds.

## 0.8.0 — 2026-12-11 · Faster Loading And New Controls
- Car and part models are 57% smaller (77 MB down to 33 MB). Textures that many cars share now download once instead of inside every car, and geometry is stored as binary instead of text. The cars look exactly the same.
- New touch controls, three layouts (Settings > Touch Controls):
  - **Auto Gas** (easiest): the car drives itself; the stick only steers; hold Brake to slow down or back up.
  - **Pedals**: the stick steers; hold Gas to go and Brake to stop or reverse.
  - **Stick**: the old one-stick layout (up drives, down reverses).
- The first time you start a match or Scrap City on a touchscreen, a Pick Your Controls card asks which one you want.
- With pedals on, the weapon buttons sit above the pedals on iPads and to their left on phones, clear of the map and gauges.
- The handbrake button is labelled Drift (it drifts and charges boost).
