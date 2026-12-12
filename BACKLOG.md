# Scrap Dome Backlog

Goal: Release 1.0 on the App Store, paid up front, no in-app purchases (Jacob, Dec 10, 2026).
Jacob's notes: Jakey's favourite game; make it more fun, never harder. Dec 11: optimize compression and loading, graphics and gameplay; revamp the controls.

P1 = blocks 1.0. P2 = Jacob asked for it. P3 = polish.

## Done In 0.12.1 (Dec 11, 2026)
- [x] iPad mini crash at the title screen (Jacob, Dec 11): cars that left the scene were never freed; phones and tablets no longer load the whole fleet on the title screen; the menu backdrop keeps one arena at a lower resolution.

## iPad Mini 6 Budget (Jacob, Dec 11: "these games all need to run on the ipad flawlessly", iPad mini 6)
- [ ] Throttled test profile on the laptop: 1133x744 landscape at 2x, CPU slowed 4x, muted; read JSS_DIAG() (textures, geometries, draw calls) at the title after 10 minutes and after 3 city visits. Geometry and texture counts must stay flat.
- [x] Draw calls (Jacob, Dec 12 performance pass, XCOM tricks): far rivals as merged stand-ins, arenas baked per material, flashes only while lit, pickup distance tiers, barricades instanced with pre-broken rubble — 0.12.13 (match ~110-155, city ~130, title ~200 on the iPad mini profile)
- [ ] Title screen still about 200 draw calls (budget 150): the menu backdrop match keeps one near rival at full detail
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
- [ ] Real-device pass on the iPad mini: 30 minutes for heat, memory and frame drops
- [x] Laptop iPad check fixes: car picture cards, garage frees the arena, Frame Counter on menus, salvage bar values, Auto Gas with keys, name tags, kill feed — 0.12.8
- [x] Scrap City at iPad mini speed: traffic built behind the load screen, undamaged traffic reused, one sharpness step if still slow — 0.12.9 (needs the laptop recheck)
- [ ] Scrap City: long green and magenta bars seen on screen (needs a screenshot to find)
- [x] Laptop check of 0.12.10: kill feed behind the Turret button, Auto Fire label over the feed, Frame Counter's garage memory, salvage hint on touch — 0.12.11
- [ ] Stutters still to chase (laptop, 0.12.10, 2x CPU): Scrap City entry 2.2 s then 0.4-1 s frames for 5 s; match start 1.5 s then 0.6-1 s; Scrap City 22-29 fps on the laptop's Intel chip (Garage now opens in 0.5 s). Needs a performance profile naming the long tasks
- [ ] A flat dark-red square on one road in Scrap City (laptop screenshot, worth a look)

- [ ] Credits: the announcer voice ("Big Lou", assets/vox.mp3) has no source written down; find out how it was made and credit it if needed

## Meshy Assets (Dec 12, 2026)
- [x] Oil drum and tyre stack props, scrap steel ramps in the Junk Bowl — 0.12.14
- [ ] Wreck pile (fixed so the top car sits on the others) not used: anything behind the barrier is hidden by the bowl wall, and Jacob doesn't want solid static props in arenas. Possible home: a Scrap City scrapyard lot

## P2: Jacob Asked For
- [ ] App icon at full 1024 px (the app uses the 512 px web icon scaled up)
- [ ] Graphics pass on the arenas and the city
- [ ] Gameplay pass for fun (not difficulty)
- [ ] Upgrade tokens instead of money for upgrades (he leaned this way)
- [ ] No solid static props that don't move in arenas; no turbo tanks on the cars
