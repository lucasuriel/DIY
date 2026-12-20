# DIY — design

What it is (the person's words): "an interactive educational game. Learners explore how real
machines work and learn to build their own." DIY teaches how industry builds machines, then how to
build your own from scrap.

## Loop
Pick one of five machines (Car, Robotic Arm, 3D Printer, Prosthetic, Bioreactor) → explore it in 3D →
watch it work → take it apart → rebuild it step by step with Ziji → real-world scrap tutorial.

## Screens (as asked)
1. HOME: title "DIY", tagline "See how it's built. Then build it yourself." Five machines on glowing
   pedestals in a low-poly workshop, slowly rotating. Hover = lights up + name. Click = enter.
2. MACHINE: tabs EXPLORE / HOW IT WORKS / BUILD.
   - EXPLORE: orbit, zoom, pan. Click a part: highlight, name, one plain sentence.
   - HOW IT WORKS: looping working animation, pause, slow motion.
   - BUILD: machine explodes into parts. Ziji: "Step 1 of 6: place the chassis." Click or drag each
     part into place in real build order. Wrong part shakes + hint; right part snaps + sound. Last
     part locks in → machine runs, Ziji celebrates.
3. ZIJI: small neon-green mascot with a floating orb, in the corner. One-sentence part explanations,
   build hints, and at the end a real-world tutorial: parts and tools to build your own from scrap.
4. PROGRESS: checkmark on each built machine. Back button to home at all times.

## Style (as asked)
PS1-era low-poly, 1998 console. Chunky faceted models, pixelated textures, slight vertex wobble,
dark charcoal #1A1A22 world, neon lime #39FF14 highlights. Big simple readable menus, chunky pixel
text. Short snappy sound on every click.

### PS1 look (the default)
Few-sided models, painted pixel textures, 15-bit color with an ordered dither and real shadows, drawn
sharp the way a modern emulator shows a PS1 game: clean edges, no wobble, and pixel blocks that are
always a whole number of screen pixels (src/ps1.js). Slow devices get bigger blocks, never a blurry
stretch. ?look=clean is the smooth, round look.

### Crisp text
VT323 and Press Start 2P are pixel fonts, sharp only at whole multiples of 16 and 8 screen pixels.
src/crisp.js works those sizes out for every display as --v (reading) and --p (titles, buttons).
Never give these fonts a size in px. Icons are shown at multiples of their own 20 px.

### The world in the circle
Every machine stands in the place it belongs (src/diorama.js, HOME_OF): a painted pixel ground and
low-poly scenery. Vehicles and walking robots have moving worlds, which slide past by exactly the
distance travelled (`travel` in the machine's definition). `float` lets a boat ride its sea.
Scenery stays low in front and is hidden while parts are spread out for the build.

### People and see-through bodies
People come from person() in src/structures/sk.js: shoulders set into the chest, elbows, knees,
hands and a face. Parts listed in a machine's `xray` turn to glass in How It Works, so crew and
machinery inside show; SEE-THROUGH switches it off.

## Learning and access
- TEST ME (src/learn.js): the same 4 "which part does this job?" questions before and after, made
  from the part descriptions. "Not sure yet" is always an answer. Kept on the device only.
- EASY ACCESS (src/access.js): read aloud, easy-read letters, calm motion.
- ALL MACHINES and PARTS LIST: everything the mouse does to a model, from the keyboard.
- public/lite (scripts/lite.mjs, made on each build): every lesson as a small page of text.

## Worlds
Workshop (car, motorcycle, airplane, tractor, submarine), Bot Forge (robot arm, 3D printer, prosthetic
hand, humanoid, quadruped, drone, delta robot), Civil Yard, Space Port, Power Yard, Med Lab and Chem
Plant (which now also holds the bioreactor).

## Decisions
- Ziji speaks from a written script (offline, accurate). A live AI chat could be added later.
- Car first, fully working; the other four pedestals show "coming soon" until their models exist.
- Explore adds "Hide part" / "Show all" so inner parts (pistons) can be reached.
- The car's build is grouped into 6 real-order steps (frame, suspension, engine, drivetrain,
  wheels & brakes, body).

## Waiting
Robotic Arm, 3D Printer, Prosthetic, Bioreactor: models + animations + game data, same setup.
