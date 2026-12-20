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

### Clean look (now the default)
Full-resolution drawing with 4x anti-aliasing, round shapes with smooth shading, flat crisp textures
and real shadows (src/clean.js). Same menus, colors and pixel lettering. Add ?look=ps1 to the address
for the original PS1 look.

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
