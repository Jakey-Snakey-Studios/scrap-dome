# Scrap Dome Credits

3D car combat and demolition derby, built from the Wreck Rally and Crumple Zone garages. Gameplay ideas inspired by 90s car-combat games; all names, characters and art are original or freely licensed.

## Car Models
Built from the shared base fleet (`fleet/` in this repo): detailed low-poly cars by Daniel Zhabotinsky (Sketchfab, CC BY 4.0, listed in crumple-zone/assets/CREDITS.txt) and "Fictional supercar - V12 Goblin" by ollitei (Sketchfab, CC BY 4.0). Re-centred, scaled, repainted and fitted with the Wreck Rally weapon and upgrade kit. 

## Announcer
- "Big Lou" Mayhem (assets/vox.mp3), lines written for Scrap Dome (src/voice/biglou_lines.json).
- 0.14.20 recording: performed with Chatterbox TTS by Resemble AI (MIT), voice-matched to the first recording, each take checked word by word with Whisper, arena PA effect. Chatterbox adds Resemble's inaudible Perth watermark.
- First recording (Dec 10, 2026): Kokoro-82M by hexgrad (Apache 2.0), voice am_onyx.

## Music
From Pixabay Music, under the Pixabay Content License (free for games, no attribution required; credited anyway). Picked by Jacob (Dec 12, 2026), level-matched to about -16 LUFS.
- High Energy Rock (Catchy Music) by 331music — https://pixabay.com/music/hard-rock-high-energy-rock-catchy-music-635049/
- Action Rock by JonasBlakewood — https://pixabay.com/music/rock-action-rock-626833/
- Sport Intense Metal (Fast And Strong) by Strawberry_Candy — https://pixabay.com/music/metal-sport-intense-metal-fast-and-strong-622134/
- Thrash Metal by alex-morgan — https://pixabay.com/music/metal-thrash-metal-591343/
- Action Heavy Metal (Burning Up) by Strawberry_Candy — https://pixabay.com/music/metal-action-heavy-metal-burning-up-640297/
- Battle by JonasBlakewood — https://pixabay.com/music/metal-battle-battle-music-595522/

## Effects And Sound
Muzzle flash, tracer, smoke, flame, lightning and spark textures from the Kenney Particle Pack (kenney.nl), CC0 (fx/KENNEY-LICENSE.txt). Gun, impact, crash and special-weapon sounds are generated for this game by src/sfx_gen.py.

## UI And Heal Sounds (0.14.18)
Click: 344 Audio, Car Foley (headlight switch). Pickup: BluezoneCorp, Industrial Lever Switch. Rank: Mechanical Wave, Cinematic Hits. Heal: Justsoundeffects, Steampunk Gadgets (steam release short). All Sonniss GDC Game Audio Bundle, royalty free. Cash: "drop coins 2" by FlatHill, CC0 — https://freesound.org/s/211454/

## Bullet Hits (0.14.13)
Hammer on an oil barrel: Pole Position, The Metal Hit Sweeteners Library (Sonniss GDC Game Audio Bundle, royalty free), written into sfx2.mp3 by src/hits_barrel.py.

## Sound, Textures, Fonts, Code
Impact sounds by Kenney (kenney.nl), CC0. Ground textures and sky lighting (HDRI) from Poly Haven, CC0. Asphalt and street decal textures from ambientCG, CC0. Russo One and Barlow, SIL Open Font License 1.1. three.js, MIT licence (lib/THREE-LICENSE.txt).

Explosion flipbooks and painted fire, smoke, flash and dust puffs: Kenney Explosion Pack and Smoke Particles (kenney.nl), CC0 (fx/kx_*.webp).
Parked town cars: light versions of base-fleet cars (shared with Crumple Zone).
Recorded gunfire, bullet impacts, metal crashes, glass and explosions: CC0 public-domain sounds collected in EternityForest/Free-SFX (Superpowers asset packs and rubberduck on OpenGameArt), mixed in src/sfx_gen.py (src/rec/). Rocket launches, cannon thumps, falling metal and the flamethrower come from the same packs. The engine is the recorded Corvette Z06 (Wikimedia Commons, CC BY 3.0), cut into loops by src/eng_rec.py.

Weapon models: Quaternius (quaternius.com), CC0 public domain: Sci-Fi Modular Gun Pack and Cyberpunk Game Kit turrets, reskinned in-game with procedural brushed-metal finishes.

## Props (Meshy)
- Oil drum, tyre stack and scrap ramp: made for Jakey Snakey Studios with Meshy (meshy.ai, studio subscription), Dec 2026. `models/meshy/`

## Premium Cars (Sketchfab)
- Vector: "FREE Ai based ConceptCar 050" by Unity Fan (@unityfan777), CC0 - https://sketchfab.com/3d-models/3f7a98a53efe48068adddf0c0f3ddbae
- Silverline: "FREE ConceptCar 051" by Unity Fan (@unityfan777), CC0 - https://sketchfab.com/3d-models/b1dd9c762c5a4d1c8441525d808125eb
- Dust Devil: "Sci - Fi Buggy" by tiyamakes, CC BY 4.0 - https://sketchfab.com/3d-models/085bd97876a64eacbc041299ac945e9c
- Specter: "FREE Sci-Fi Vehicle 022" by Unity Fan (@unityfan777), CC0 - https://sketchfab.com/3d-models/eba7965b617d4b97a79dbb0a673934c4
- Levitator: "Hover car" by Ihor SDK (@Igor.Friedman), CC BY 4.0 - https://sketchfab.com/3d-models/703eba5d2b60405dbeaf53552331ec24
Wheels split out, body paint mapped to the game's paint, sized and reduced for phones and tablets.

## Cockpit View (0.13.0)
Shared cabins from the studio's Car Interiors kit, cut down to the dash, wheel, seats, pillars, roof and hood, with the phone-app centre screens replaced by a plain screen:
- Sedan: "Generic Sedan Car" by mmcworks, CC BY 4.0 - https://sketchfab.com/3d-models/58c33766470d46e7b2aed542650494e5
- Sports: "Generic Sport Coupé Car" by mmcworks, CC BY 4.0 - https://sketchfab.com/3d-models/820a13c4831c41959ce75e6c2014e882
- Truck: "American pickup truck" by local.yany, CC BY 4.0 - https://sketchfab.com/3d-models/2a3afc6780614a819fb575fee959b3ab
- Seat leather and headliner fabric: "Leather White" by Rob Tuytel and "Poly Wool Herringbone" by Rico Cilliers / colormass, Poly Haven, CC0

## World Sounds
Crowd applause, car horn, thunder, rain, wind, glass, iron bar, hammer on concrete and fire: Joseph Sardin, BigSoundBank (bigsoundbank.com), CC0, via free-sfx-download (github.com/mydevspace2/free-sfx-download).

## Engine
Engine sound made from "Chevrolet Corvette Z06 - engine and exhaust sound" by Odonnell Chevy Buick (YouTube), via Wikimedia Commons, licensed CC BY 3.0 (creativecommons.org/licenses/by/3.0). Changed: cut into five loops, held to a steady pitch, levelled and filtered (src/eng_rec.py).

## Weapon And Ability Sounds
Horn, boost, shield, zap, freeze, lock-on, rail, lightning strike, implode, blink, tow, splat, spit, ghost, siren, spin, wind, roar, jet, black hole, boing and HUD beep are built from recordings by Joseph Sardin, BigSoundBank (bigsoundbank.com), CC0, via free-sfx-download (github.com/mydevspace2/free-sfx-download).

## Gun Sounds (0.14.7)
Recorded weapon sounds from the Sonniss GDC Game Audio Bundle (royalty-free licence, see `Game Assets/Audio/Sonniss GDC License.pdf`), cut and levelled into `assets/guns.mp3`:
- Pole Position Production, The Indoor Gun Acoustics 2 Library: AK5 7.62 mm bursts (Twin Gatling, Turret Gun, Rear Gun), MP5 9 mm bursts (Minigun)
- Pole Position Production, Lynx 50 Cal Sniper Rifle (Heavy Cannon)
- Dramatic Cat, Saiga-12 (Shredder)
- Rescopic Sound, Sci-Fi Energy Weapons, and BluezoneCorp, Sci-Fi Weapon (Pulse Laser, Laser Turret)

## City Models (added Dec 14, 2026; in Scrap City from 0.15.0)
From Sketchfab, licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Changed: textures resized to 512 px and converted to WebP with glTF-Transform.
- soviet.glb: "Soviet Panel Brutal building (Baked)" by Blenderust, https://sketchfab.com/3d-models/soviet-panel-brutal-building-baked-deb2133873534b8ebec4c97e5c7f6c3b
- lights.glb: "Abandoned street lights pack" by sergeilihandristov, https://sketchfab.com/3d-models/abandoned-street-lights-pack-c853eca300e8435d8fe9206bcb524eda
- barrier.glb: "Concrete Barrier / Drum Barrel / Fences" by Myjato, https://sketchfab.com/3d-models/concrete-barrier-drum-barrel-fences-0b6775113093414c8174982c4d9337a4
- kit.glb and kit_lo.glb (0.15.0) hold three of these buildings, cut from their lots in Blender, scaled to metres, reduced in detail, with only their colour and glow textures (kit_lo at 256 px). Kinnaird House and the old apartment building are also CC BY 4.0:
  - "[FREE] London, Kinnaird House" by 99.Miles, https://sketchfab.com/3d-models/free-london-kinnaird-house-ff13d8c9407f4796886a689a758dc862
  - "Old Apartment Building" by jimbogies, https://sketchfab.com/3d-models/old-apartment-building-a2a27bec2e364496b34ae399ee93cb67
  - the Soviet panel block above (soviet.glb)
- Building facades (0.15.0): Facade017, Facade021A and Facade022A from ambientCG (ambientcg.com), CC0. The night-window maps for 021A and 022A were made from their window grid.
