# Scrap Dome Backlog

Target device (Jacob, Dec 20, 2026): **stays iPad mini first, as it is.** Every other studio game is now PC first; Scrap Dome keeps the iPad mini as its target and final test.

Goal: Release 1.0 on the App Store, paid up front, no in-app purchases (Jacob, Dec 10, 2026).
Jacob's notes: Jakey's favourite game; make it more fun, never harder. Dec 11: optimize compression and loading, graphics and gameplay; revamp the controls.

P1 = blocks 1.0. P2 = Jacob asked for it. P3 = polish.

## Done In 0.19.0 (Graphics Modes, Dec 29, 2026, Test Page Only)
- [x] P2 iOS, Standard and Max graphics modes (Jacob, Dec 29)
- [x] (0.19.1, test page) P2 Max stops at 144 frames a second (Jacob, Dec 29)
- [ ] Jacob: judge Max on the laptop, check the iPad mini and iPhone, then say if it goes live
- [x] (0.19.2, test page) P1 Max lost game time below 60 pictures a second
- [x] (0.19.3, test page) P1 Max stops at 120 frames a second (Jacob, Dec 29)
- [ ] P1 Heat: Max still passes 85 C at the 120 cap (86 C after about 26 seconds in Scrap City, hidden browser). Next thing to try, if Jacob wants it: less sharpness than 1.5x
- [ ] The source is on the branch `claude/graphics-modes`, not in `src/` on main. To go live: merge the branch, run `src/build.sh`, push
- [ ] P3 Frame Counter: its memory figure needs the garage to have been opened once

## Done In 0.16.2 (Controller Overhaul, Dec 20, 2026)
- [x] P0 Can't select anything in menus with a real controller (Jacob): read the active pad, not the first listed; Start also picks
- [x] P1 No camera change on the controller (Jacob): D-pad Up
- [x] P1 Map the buttons better (Jacob): face buttons for guns / boost / drift, RB rear weapon, D-pad camera and look back
- [ ] Jacob: try 0.16.2 with the real controller and say what still feels off

## Done In 0.16.1 (Smoother Menus And Controller Prompts, Dec 20, 2026)
- [x] P1 Menu load choppy on PC (Jacob, Dec 20): fleet loads in idle time, lighter attract match, no glow behind menus
- [x] P2 Controller prompts in menus (A Select, B Back, LB RB Tabs) in the pad's own symbols
- [ ] Later: KTX2 / Basis compressed textures (all textures are WebP today, unpacked to full size on the graphics card)
- [ ] Later, Jacob's call: replace the live attract match behind the menus with a slow camera pass over the arena (lightest option)

## Done In 0.16.0 (Controller Menus And Camera, Dec 20, 2026)
- [x] P2 Every menu works with a controller (Jacob, Dec 20: "Confirm that all games have controller support and are fully mapped"): directional focus instead of the flat list, focus stays put after A, Daily Challenges and the title's Trophies / Move Progress / Credits links reachable, LB / RB tabs, slider nudge
- [x] Right stick swings and zooms the match camera (R3 resets); turns the car in the Garage and Arcade
- [x] Settings lists the real controller map; keyboard help adds G shockwave
- [ ] Jacob: try the menus and the camera with a real Xbox or PlayStation controller (not testable here)

## Done In 0.15.3 (Road Handling, Dec 16, 2026)
- [x] Road handling as the default, from Crumple Zone (Jacob: "change the drive physics to match these in all driving games"); Arcade and Sim kept in Settings
- [ ] Jacob to feel: does Road still feel fun in a brawl, and do the AI cars still find you?

## Done In 0.15.0 (Real City Buildings, Dec 15, 2026)
- [x] P2 Replace the drawn city buildings (Jacob, Dec 14; his pick: a mix). Real photo facades on the building boxes, plus 18 real buildings (Kinnaird House, Soviet panel block, brick tenement) on their own lots.
- [ ] P2 Jacob's iPad check of Scrap City on 0.15.0: tablet profile measured +5 MB texture memory and 15% more triangles at the same spot, same draw calls. The iPad sat at 200-213 of 250 MB after 0.14.31.
- [ ] P3 More real buildings: cut the Chicago row pack (major-invasion assets/city-real/chicago.glb) into single buildings in Blender (its buildings sit in rows on both axes, so cutting by gaps fails); look for downtown towers and warehouses on Poly Haven, then Sketchfab CC BY.
- [ ] P3 Night windows on the real buildings: only Kinnaird House has lit windows; the panel block and tenement go dark at night.

## Done In 0.14.31 (iPad Graphics Reset, Dec 13, 2026)
- [x] P1 Scrap City graphics memory on the iPad threw an error (Jacob, Dec 13). Bench (iPad mini 6 profile): 240 MB of 250 graphics, 499 MB page. Now about 200-213 MB and 430-442 MB: tablets get the light smashables limits, half-size shop-front sheets and 512 px cockpit surface maps. Needs Jacob's iPad check.

## Done In 0.14.18 (Last Code-Made Sounds, Dec 12, 2026)
- [x] No synthesised sound (studio rule, sound sweep): recorded click, pickup, cash, rank and heal; tone() and noise() removed

## Done In 0.14.13 (Bullet Hits, Dec 12, 2026)
- [x] Bullet hits need to change (Jacob, Dec 12): oil-barrel hammer hit, same as Wreck Rally

## Done In 0.14.12 (New Music, Dec 12, 2026)
- [x] Music is bad and fake (Jacob, Dec 12): six Pixabay rock and metal tracks he picked replace the synthesised techno

## Next Up (Jacob, Dec 12, 2026)

- [x] (0.14.6) Cockpit camera a little higher
- [x] (0.14.7: recorded shot per gun; Jacob, Dec 12: the complaint was about Wreck Rally, keep these) P1 Replace the fake (synthesized) gun sounds with recorded ones ("lets look at replacing these fake gun sounds")
- [x] (0.14.6: cockpit drawn last, overlapping cars hidden) P2 Cockpit: other cars clip into the cabin when they touch you ("the cars clip into the interior")
- [x] (0.14.5: model screen part hidden, housing, new face) P2 Cockpit: the gauge cluster looks wrong (Jacob circled it: "no good"); find out what he wants changed
- [x] (0.14.4) Springs replaced: Shockwave default, rivals use every blast type
- [x] (0.14.4) P2 Cockpit view: first switch freezes the game (cockpit model loads, textures and shaders built mid-match); move it behind the match load
- [x] (0.14.4: inner tub) P2 Cockpit interiors have no floor: the road shows through ("the interiors have no floors I can see the road")
- [x] (0.13.19: 60 fps lock, stall guard with Loading screen, lighter prop and ramp physics; still wants a real iPad check) P2 Hold 60 fps at all times; any time it can't (loading, building cars, a big hitch), show a loading screen instead of stuttering ("ensure that this game is locked to 60 fps at all times, and that any time it can't be there there's a loading screen")
- [x] (0.14.1: the stand-in skipped the visible lower body) P2 Faraway cars show gaps, then fix themselves when redrawn ("the cars drawn in the distance have gaps and then get fixed when they get redrawn"): likely the stand-in leaving out parts it skips (badges, plates, underbody) or a stale dent copy
- [x] P2 Destructible environment: Jacob says it was built at some point but never shipped. Found: it was Wreck Rally's 2D Smash Zones (0.9.3/0.9.4); rebuilt in 3D as Scrap City Smash Zones in 0.14.0 (needs an iPad feel check)
- [x] P2 Garage (Dec 13): rims never changed, no side stripe, Bull Bar hidden at Armour 3, ugly Ram Plate, roof parts silently hidden by the turret, decals clashing with side plates, confusing Gears slider. Fixed in 0.14.28, plus Epic paid parts (cash now; in-game currency later).
- [x] P2 Smashables (Dec 13): better trees, every lamp post and signal mast breakable, more kinds (cafe tables, fruit stands, phone boxes, bus shelters, dumpsters, pallets, barriers). Shipped in 0.14.29.
- [ ] P3 Epic parts: switch the price from cash to the in-game currency when it exists.
- [x] Goal buttons, boss colour, floating stack caps, cockpit look, kerb hops, locked stick: shipped 0.13.15 to 0.13.18

## Done In 0.13.3 (Dec 12, 2026)
- [x] Dust Devil hood guns and exhaust floating (Jacob, screenshot, Dec 12); all 54 cars checked fully kitted
- [x] Cockpit interiors need to render better (Jacob, Dec 12): lighting baked in Blender — 0.13.5
- [x] Some textures flicker in the menu demo (Jacob, Dec 12): crowd shimmer softened — 0.13.4; Jacob to confirm on his device

## Done In 0.13.2 (Dec 12, 2026)
- [x] Levitator shiny, streaky paint; guns, exhaust and sill bar floating off the hover cars (Jacob, screenshot, Dec 12)

## Done In 0.13.1 (Dec 12, 2026)
- [x] Levitator looked translucent in the garage (Jacob, screenshot, Dec 12)

## Done In 0.13.0 (Cockpit View, Dec 12, 2026)
- [x] Cockpit camera with shared Sedan, Sports and Truck cabins, turning wheel and car paint (Jakey, via Jacob, Dec 12)
- [x] Jacob checks the Cockpit view on the iPad mini (Dec 12: iPad testing all good)
- [x] Live gauges in the cockpit and the radar on the dash screen — 0.13.7
- [x] Phone sideways with pedals: action buttons sprawled into the road (Jacob's iPhone screenshot) — 0.13.8

## Done In 0.12.1 (Dec 11, 2026)
- [x] iPad mini crash at the title screen (Jacob, Dec 11): cars that left the scene were never freed; phones and tablets no longer load the whole fleet on the title screen; the menu backdrop keeps one arena at a lower resolution.

## iPad Mini 6 Budget (Jacob, Dec 11: "these games all need to run on the ipad flawlessly", iPad mini 6)
- [ ] Throttled test profile on the laptop: 1133x744 landscape at 2x, CPU slowed 4x, muted; read JSS_DIAG() (textures, geometries, draw calls) at the title after 10 minutes and after 3 city visits. Geometry and texture counts must stay flat.
- [x] Draw calls (Jacob, Dec 12 performance pass, XCOM tricks): far rivals as merged stand-ins, arenas baked per material, flashes only while lit, pickup distance tiers, barricades instanced with pre-broken rubble — 0.12.13 (match ~110-155, city ~130, title ~200 on the iPad mini profile)
- [x] Title screen still about 200 draw calls (budget 150): far rivals were stuck at full detail after every dent; stand-ins now hold and start at 14 m on the menu — 0.12.15 (about 115–160, peaks near 175 during big explosions)
- [ ] Budget: graphics memory under 250 MB (shown on the Frame Counter since 0.12.2), model textures 256 px (512 px for your own car), at most ~150 draw calls and 300k triangles on the title. Estimate for 0.12.2 at the title: about 150 MB (screen 76, arena 20, cars 8, effects 15, skies 10, shapes 10-30).
- [x] If the iPad mini still runs short: turn off antialiasing on tablets (saves about 50 MB at the screen) and check the look — 0.12.6 (look not yet checked on the device)
- [x] Laptop graphics check (Dec 11): Settings tabs and scrollbar, Touch Controls default, Frame Counter order, camera help, Trophies badge wording, Story intro, button labels, kill feed, first-minute stutter — 0.12.6
- [x] Laptop graphics check (Dec 11): menus and HUD at phone size on iPad (whole layout scaled up on tablets); City shop windows look like placeholders (lit rooms, glass, frames) — 0.12.10 (needs a look on the iPad and the laptop)

## Done In 0.8.0 (Dec 11, 2026)
- [x] Models 77 MB to 33 MB (shared textures, binary geometry)
- [x] Touch controls revamp: Auto Gas, Pedals, Stick; first-run picker

## P1: Before 1.0
- [x] Story mode set in Scrap City (Jacob asked; city is playable now) with goals that run through the career circuits, bosses, V8 upgrades and Final Form — 0.11.0
- [x] Records page and Trophies with rewards (same system as Wreck Rally) — 0.10.0
- [x] Settings tidy-up: group the 20 options into Controls, Camera, Sound and Display; Volume and Music Volume sliders; Reduce Motion — 0.9.0
- [x] Hide Developer Mode in the App Store build (hidden when the game runs inside the Capacitor app) — 0.9.0
- [x] App Store kit: Capacitor project, `com.jakeysnakeystudios.scrapdome`, copy script, codemagic.yaml, listing, privacy page — 0.12.0
- [ ] App Store screenshots (iPhone 6.9 inch and iPad 13 inch, landscape) from the 1.0 build on a device or the iOS Simulator
- [ ] Jacob: create the app in App Store Connect, put its Apple ID in codemagic.yaml, run the first TestFlight build, pick the price tier
- [x] Credits: list every CC BY asset (Sketchfab premium cars, Corvette engine recording, game-icons.net) — 0.8.1
- [x] Version shown on the title and in Credits — 0.8.1
- [x] Real-device pass on the iPad mini (Jacob, Dec 12: "The ipad testing is all good")
- [x] Laptop iPad check fixes: car picture cards, garage frees the arena, Frame Counter on menus, salvage bar values, Auto Gas with keys, name tags, kill feed — 0.12.8
- [x] Scrap City at iPad mini speed: traffic built behind the load screen, undamaged traffic reused, one sharpness step if still slow — 0.12.9 (needs the laptop recheck)
- [x] (0.14.15: full-height neon corner tubes) Scrap City: long green and magenta bars seen on screen
- [x] Laptop check of 0.12.10: kill feed behind the Turret button, Auto Fire label over the feed, Frame Counter's garage memory, salvage hint on touch — 0.12.11
- [x] Stutters still to chase: profiled 0.12.14 at 4x CPU. While driving: collision checks against every city post (fixed), stand-in rebuilds after dents (fixed) — 0.12.15
- [x] Scrap City entry: texture warm-up split into ~12 ms slices; car body rays kept on the device between visits (checksummed per model) — 0.13.9. The very first visit still measures every model once; baking the numbers into the car files would remove that too
- [x] (0.14.15: road patch decal was a solid square) A flat dark-red square on one road in Scrap City

- [x] (0.14.17: Kokoro am_onyx, Apache 2.0) Credits: the announcer voice ("Big Lou", assets/vox.mp3) has no source written down

## Meshy Assets (Dec 12, 2026)
- [x] Oil drum and tyre stack props, scrap steel ramps in the Junk Bowl — 0.12.14
- [ ] Wreck pile (fixed so the top car sits on the others) not used: anything behind the barrier is hidden by the bowl wall, and Jacob doesn't want solid static props in arenas. Possible home: a Scrap City scrapyard lot

## Proposals (Jacob To Decide)
- Upgrade Tokens instead of money: every win, wreck milestone and daily challenge pays a token; any upgrade step costs 1–3 tokens; cash stays for cars and paint only. A 6-year-old can count tokens but not $4,500. Size: medium (save migration turns current cash spent on upgrades into tokens; Garage Upgrade tab and results screen). Cheap experiment first: show the upgrade price as tokens in the Garage (1 token = $1,000) without changing the economy, and see if Jakey picks upgrades on his own.
- Arena Pickups Rain: every 20 s a crate drop with a big beam lands near the player (weapons, repair, the shield), V8 Second Offense style, so there is always something to drive at. Size: small to medium.
- (Done in 0.14.16 differently: the freeze was shaders built mid-load, not the measurements. City load 5.5 s at iPad speed, worst pause 0.35-0.45 s while traffic is built) Scrap City warm-up split

## Done In 0.12.16 (Dec 12, 2026, Jacob's Scrap City Notes)
- [x] "This car is way too fast, we have to tone it down a bit": the Gears setting (6-10 gears) lifted every car's top speed to about 320 km/h in Scrap City and the arenas (about 450 km/h on boost). Gears now change the shifts and engine sound only; every car keeps its own top speed. Scrap City's speed lift is held to 144 km/h for the fastest cars — 0.12.16
- [x] "Remove these gauges, that was Jakey": the speedometer and rev counter dials (added Dec 8 at Jakey's request) are gone from the driving HUD, with their Settings (Rev Counter, Rev Needle, Rev Dial Max) and the garage Rev Dial card. Gears stays in Settings and the Paint tab. The kill feed now sits under the map — 0.12.16

## P2: Jacob Asked For
- [x] Smoke drew as squares (Jacob, Dec 12) — 0.13.10
- [x] Remove the Turret button; Drift button underwhelming; count the money when leaving Scrap City (Jacob, Dec 12) — 0.13.11 (Jacob to feel-check the new drift)
- [x] Cars lose textures (Jacob, Dec 12): leftover far-distance stand-in on reused traffic cars showed as a white shell up close. Fixed in 0.13.14
- [ ] "A lot is broken here" (Jacob, Dec 12, playing Scrap City on the laptop): needs his list or screenshots of what else looks wrong
- [x] (0.14.20) Announcer voice and lines need an upgrade (Jacob, Dec 12): re-record Big Lou with a better voice (Chatterbox, as Storm Talon's radio) and write more, punchier lines; also settle the voice's source for Credits
- [ ] App icon at full 1024 px (the app uses the 512 px web icon scaled up)
- [ ] Graphics pass on the arenas and the city
- [ ] Gameplay pass for fun (not difficulty) — first step: Second Wind, 0.12.15 (Jacob to try with Jakey)
- [ ] Upgrade tokens instead of money for upgrades (he leaned this way)
- [ ] No solid static props that don't move in arenas; no turbo tanks on the cars
