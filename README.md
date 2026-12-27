# DIY

**See how it's built. Then build it yourself.** A free browser game where you open up 73 real machines across 14 worlds, watch them work, rebuild them step by step, and learn to make your own version from scrap.

**Play:** https://diysandbox.vercel.app

![A tractor in its cornfield](docs/screenshots/tractor.png)

## Try it in two minutes
1. Press **ALL MACHINES** and choose **SUBMARINE**.
2. Press **TEST ME** and take the BEFORE check. "Not sure yet" is a fine answer.
3. Press **HOW IT WORKS**. The hull is see-through, so you can watch the tanks flood and the crew at work.
4. Press **TEST ME** again for the AFTER check, and see what changed.
5. Press **BUILD** and put the submarine back together.

No account is needed. Progress stays on your device.

## Ways to use it
| Need | What to use |
| --- | --- |
| No mouse | Tab, Enter, Esc and the arrow keys; **PARTS LIST** and **ALL MACHINES** replace clicking on the 3D model |
| Hard to read | **EASY ACCESS**: read aloud (device voice, or one studio voice for every device), easy-read letters |
| Motion is uncomfortable | **EASY ACCESS**: calm motion (on by itself if your device asks for less motion) |
| Slow connection, old device, or printing | `/lite/`: each lesson is a page of text of 7 KB or less, with no scripts |

## Run it
Needs Node 20.19 or newer.

```bash
npm install
npm run dev      # play while you edit
npm run build    # writes the site to dist/, including the low-data pages
```

## Where things are
- `src/game.js`: screens, controls and the build mode
- `src/learn.js`, `src/access.js`: the before/after check and the access settings
- `src/diorama.js`: the world each machine stands in
- `src/vehicles`, `src/robots`, `src/structures`, `src/space`, `src/power`, `src/med`, `src/chem`: the machines
- `text/en.json`: every word in the game
- `scripts/lite.mjs`: the low-data pages

See [docs/LEARNING_STORY.md](docs/LEARNING_STORY.md) for who this is for, what it changes, its limits and its credits.
